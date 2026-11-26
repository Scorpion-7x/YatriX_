from fastapi import APIRouter, Depends, HTTPException

from db import get_cursor, new_id
from models.trips import CreateTripRequest, UpdateTripRequest
from services import geo
from services.group import add_owner, resplit_equally
from services.security import current_user_id, ensure_same_user

router = APIRouter(prefix="/api/trips", tags=["Trips"])

TRIP_COLUMNS = """trip_id, user_id, destination, start_location, start_date, end_date,
    budget, travellers, travel_type, interests,
    start_latitude, start_longitude, dest_latitude, dest_longitude, route_km, route_minutes, split_mode, created_at"""


def locate(start_location: str, destination: str) -> dict:
    """Coordinates for both places + road route between them (None where unknown)."""
    start, dest = geo.geocode(start_location), geo.geocode(destination)
    route = None
    if start and dest:
        route = geo.road_route(start["latitude"], start["longitude"], dest["latitude"], dest["longitude"])
    return {
        "start_latitude": start and start["latitude"],
        "start_longitude": start and start["longitude"],
        "dest_latitude": dest and dest["latitude"],
        "dest_longitude": dest and dest["longitude"],
        "route_km": route and route["km"],
        "route_minutes": route and route["minutes"],
    }


def get_owned_trip(cur, trip_id: str, user_id: str) -> dict:
    """Fetch a trip, or raise 404 if it doesn't exist / belongs to someone else."""
    cur.execute(f"SELECT {TRIP_COLUMNS} FROM trips WHERE trip_id = %s AND user_id = %s", (trip_id, user_id))
    trip = cur.fetchone()
    if trip is None:
        raise HTTPException(status_code=404, detail="Trip not found.")
    return trip


def get_member_trip(cur, trip_id: str, user_id: str) -> dict:
    """Fetch a trip the user owns OR is a group member of (read-only access), else 404."""
    cur.execute(
        f"""SELECT {TRIP_COLUMNS} FROM trips
            WHERE trip_id = %s
              AND EXISTS (SELECT 1 FROM trip_members m WHERE m.trip_id = trips.trip_id AND m.user_id = %s)""",
        (trip_id, user_id),
    )
    trip = cur.fetchone()
    if trip is None:
        raise HTTPException(status_code=404, detail="Trip not found.")
    return trip


@router.post("/")
def create_trip(request: CreateTripRequest, me: str = Depends(current_user_id)):
    if request.user_id is not None:
        ensure_same_user(request.user_id, me)

    where = locate(request.start_location, request.destination)

    with get_cursor() as cur:
        cur.execute(
            f"""
            INSERT INTO trips (trip_id, user_id, destination, start_location, start_date, end_date,
                               budget, travellers, travel_type, interests,
                               start_latitude, start_longitude, dest_latitude, dest_longitude,
                               route_km, route_minutes)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING {TRIP_COLUMNS}
            """,
            (
                new_id("TRIP"), me, request.destination.strip(), request.start_location.strip(),
                request.start_date, request.end_date,
                request.budget, request.travellers, request.travel_type, list(request.interests),
                where["start_latitude"], where["start_longitude"], where["dest_latitude"], where["dest_longitude"],
                where["route_km"], where["route_minutes"],
            ),
        )
        trip = cur.fetchone()
        add_owner(cur, trip)  # the creator is the first member of the trip group

    return {"success": True, "message": "Trip created successfully.", "trip": trip}


@router.get("/{user_id}")
def get_user_trips(user_id: str, me: str = Depends(current_user_id)):
    ensure_same_user(user_id, me)

    with get_cursor() as cur:
        # Your own trips + group trips you were added to
        cur.execute(
            f"""SELECT t.*, m.role AS my_role,
                       (SELECT COUNT(*) FROM trip_members x WHERE x.trip_id = t.trip_id)::INTEGER AS member_count,
                       u.name AS owner_name
                FROM (SELECT {TRIP_COLUMNS} FROM trips) AS t
                JOIN trip_members m ON m.trip_id = t.trip_id AND m.user_id = %s
                JOIN users u ON u.user_id = t.user_id
                ORDER BY t.start_date""",
            (user_id,),
        )
        trips = cur.fetchall()

    return {"success": True, "user_id": user_id, "trips": trips}


@router.get("/{user_id}/{trip_id}")
def get_specific_trip(user_id: str, trip_id: str, me: str = Depends(current_user_id)):
    ensure_same_user(user_id, me)

    with get_cursor() as cur:
        trip = get_member_trip(cur, trip_id, user_id)

    return {"success": True, "trip": trip}


@router.put("/{trip_id}")
def update_trip(trip_id: str, request: UpdateTripRequest, me: str = Depends(current_user_id)):
    changes = request.model_dump(exclude_unset=True)
    changes = {k: v for k, v in changes.items() if v is not None}

    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)

        start = changes.get("start_date", trip["start_date"])
        end = changes.get("end_date", trip["end_date"])
        if end < start:
            raise HTTPException(status_code=422, detail="Return date can't be before the departure date.")

        # Places changed -> look up new coordinates and route
        if "destination" in changes or "start_location" in changes:
            changes.update(locate(changes.get("start_location", trip["start_location"]),
                                  changes.get("destination", trip["destination"])))

        if changes:
            columns = ", ".join(f"{col} = %s" for col in changes)  # column names come from our own model
            cur.execute(
                f"UPDATE trips SET {columns} WHERE trip_id = %s RETURNING {TRIP_COLUMNS}",
                (*changes.values(), trip_id),
            )
            trip = cur.fetchone()
            if "budget" in changes and trip["split_mode"] == "equal":
                resplit_equally(cur, trip_id)

    return {"success": True, "message": "Trip updated successfully.", "trip": trip}


@router.delete("/{trip_id}")
def delete_trip(trip_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_owned_trip(cur, trip_id, me)
        cur.execute("SELECT 1 FROM payments WHERE trip_id = %s AND status = 'paid' LIMIT 1", (trip_id,))
        if cur.fetchone():
            raise HTTPException(status_code=409,
                                detail="This trip has payments from the group, so it can't be deleted (the payment records are kept).")
        cur.execute("DELETE FROM trips WHERE trip_id = %s AND user_id = %s RETURNING trip_id", (trip_id, me))
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="Trip not found.")

    return {"success": True, "message": "Trip deleted successfully."}
