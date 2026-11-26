"""
Smart Travel Planning + Adaptive Travel Management.

GET    /api/trip-plans/{trip_id}                  plan items, budget split, route
POST   /api/trip-plans/{trip_id}/generate         (re)build the plan from OpenStreetMap places
POST   /api/trip-plans/{trip_id}/items            add your own activity
PUT    /api/trip-plans/{trip_id}/items/{item_id}  move / rename an activity
DELETE /api/trip-plans/{trip_id}/items/{item_id}  remove an activity
POST   /api/trip-plans/{trip_id}/swap             swap two activities (used by adaptive suggestions)
POST   /api/trip-plans/{trip_id}/replace          replace an activity with a spare indoor place
GET    /api/trip-plans/{trip_id}/adaptive         weather alerts for the trip days
"""
from fastapi import APIRouter, Depends, HTTPException

from db import get_cursor, new_id
from models.trips import PlanItemRequest, ReplaceItemRequest, SwapItemsRequest, UpdatePlanItemRequest
from routes.trips import get_member_trip, get_owned_trip
from services import geo, planner
from services.security import current_user_id

router = APIRouter(prefix="/api/trip-plans", tags=["Trip Planning"])

ITEM_COLUMNS = "item_id, trip_id, day_number, slot, title, category, is_indoor, latitude, longitude, notes, is_custom"
SLOT_ORDER = "CASE slot WHEN 'morning' THEN 1 WHEN 'afternoon' THEN 2 ELSE 3 END"
# Journey there comes first in its slot, journey back comes last
JOURNEY_ORDER = "CASE WHEN category = 'transport' AND slot = 'morning' THEN 0 WHEN category = 'transport' THEN 2 ELSE 1 END"


def load_items(cur, trip_id: str) -> list[dict]:
    cur.execute(
        f"SELECT {ITEM_COLUMNS} FROM trip_plan_items WHERE trip_id = %s ORDER BY day_number, {SLOT_ORDER}, {JOURNEY_ORDER}, created_at",
        (trip_id,),
    )
    return cur.fetchall()


def plan_response(trip: dict, items: list[dict]) -> dict:
    return {
        "success": True,
        "trip": trip,
        "days": planner.trip_days(trip["start_date"], trip["end_date"]),
        "items": items,
        "budget": planner.budget_breakdown(trip),
        "transport": planner.transport_suggestion(trip["route_km"], trip["route_minutes"]),
    }


def check_day(trip: dict, day_number: int):
    if day_number > planner.trip_days(trip["start_date"], trip["end_date"]):
        raise HTTPException(status_code=422, detail=f"This trip doesn't have a Day {day_number}.")


@router.get("/{trip_id}")
def get_plan(trip_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_member_trip(cur, trip_id, me)
        items = load_items(cur, trip_id)
    return plan_response(trip, items)


@router.post("/{trip_id}/generate")
def generate_plan(trip_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)

    if trip["dest_latitude"] is None:
        raise HTTPException(status_code=422,
                            detail=f"Couldn't find “{trip['destination']}” on the map. Edit the trip with a more specific place name.")

    # Network call happens outside the DB transaction
    elements = geo.nearby_places(trip["dest_latitude"], trip["dest_longitude"], trip["interests"])
    places = planner.places_from_osm(elements)
    new_items = planner.build_itinerary(trip, places)
    backups = planner.backup_places(places, new_items)

    with get_cursor() as cur:
        # Replace generated items; keep the user's own custom activities
        cur.execute("DELETE FROM trip_plan_items WHERE trip_id = %s AND is_custom = FALSE", (trip_id,))
        for it in new_items:
            cur.execute(
                """
                INSERT INTO trip_plan_items (item_id, trip_id, day_number, slot, title, category,
                                             is_indoor, latitude, longitude, notes)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (new_id("ITEM"), trip_id, it["day_number"], it["slot"], it["title"][:200], it["category"],
                 it["is_indoor"], it["latitude"], it["longitude"], it["notes"]),
            )
        cur.execute("DELETE FROM trip_backup_places WHERE trip_id = %s", (trip_id,))
        for b in backups:
            cur.execute(
                """INSERT INTO trip_backup_places (backup_id, trip_id, title, category, latitude, longitude)
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (new_id("BKP"), trip_id, b["title"][:200], b["category"], b["latitude"], b["longitude"]),
            )
        items = load_items(cur, trip_id)

    response = plan_response(trip, items)
    response["places_found"] = len(places)
    return response


@router.post("/{trip_id}/items")
def add_item(trip_id: str, request: PlanItemRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)
        check_day(trip, request.day_number)
        cur.execute(
            f"""
            INSERT INTO trip_plan_items (item_id, trip_id, day_number, slot, title, category, is_indoor, notes, is_custom)
            VALUES (%s, %s, %s, %s, %s, 'custom', %s, %s, TRUE)
            RETURNING {ITEM_COLUMNS}
            """,
            (new_id("ITEM"), trip_id, request.day_number, request.slot, request.title.strip(),
             request.is_indoor, request.notes),
        )
        item = cur.fetchone()
    return {"success": True, "message": "Activity added.", "item": item}


@router.put("/{trip_id}/items/{item_id}")
def update_item(trip_id: str, item_id: str, request: UpdatePlanItemRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)
        if request.day_number is not None:
            check_day(trip, request.day_number)
        cur.execute(
            f"""
            UPDATE trip_plan_items
            SET day_number = COALESCE(%s, day_number),
                slot       = COALESCE(%s, slot),
                title      = COALESCE(%s, title),
                notes      = COALESCE(%s, notes)
            WHERE item_id = %s AND trip_id = %s
            RETURNING {ITEM_COLUMNS}
            """,
            (request.day_number, request.slot, request.title, request.notes, item_id, trip_id),
        )
        item = cur.fetchone()
        if item is None:
            raise HTTPException(status_code=404, detail="Activity not found.")
    return {"success": True, "message": "Activity updated.", "item": item}


@router.delete("/{trip_id}/items/{item_id}")
def delete_item(trip_id: str, item_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_owned_trip(cur, trip_id, me)
        cur.execute("DELETE FROM trip_plan_items WHERE item_id = %s AND trip_id = %s RETURNING item_id",
                    (item_id, trip_id))
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="Activity not found.")
    return {"success": True, "message": "Activity removed."}


@router.post("/{trip_id}/swap")
def swap_items(trip_id: str, request: SwapItemsRequest, me: str = Depends(current_user_id)):
    """Swap the day and time slot of two activities (one UPDATE, done atomically)."""
    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)
        cur.execute(
            """
            UPDATE trip_plan_items AS t
            SET day_number = o.day_number, slot = o.slot
            FROM trip_plan_items AS o
            WHERE t.trip_id = %s AND o.trip_id = %s
              AND ((t.item_id = %s AND o.item_id = %s) OR (t.item_id = %s AND o.item_id = %s))
            RETURNING t.item_id
            """,
            (trip_id, trip_id, request.item_a, request.item_b, request.item_b, request.item_a),
        )
        if len(cur.fetchall()) != 2:
            raise HTTPException(status_code=404, detail="Activity not found.")
        items = load_items(cur, trip_id)
    return {**plan_response(trip, items), "message": "Activities swapped."}


@router.post("/{trip_id}/replace")
def replace_with_backup(trip_id: str, request: ReplaceItemRequest, me: str = Depends(current_user_id)):
    """Put a spare indoor place into an outdoor activity's slot (the spare is used up)."""
    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)
        cur.execute(f"SELECT {ITEM_COLUMNS} FROM trip_plan_items WHERE item_id = %s AND trip_id = %s",
                    (request.item_id, trip_id))
        item = cur.fetchone()
        cur.execute("SELECT * FROM trip_backup_places WHERE backup_id = %s AND trip_id = %s",
                    (request.backup_id, trip_id))
        backup = cur.fetchone()
        if item is None or backup is None:
            raise HTTPException(status_code=404, detail="Activity or backup place not found.")

        cur.execute(
            """UPDATE trip_plan_items
               SET title = %s, category = %s, is_indoor = TRUE, latitude = %s, longitude = %s,
                   notes = 'Indoor alternative (bad weather)'
               WHERE item_id = %s""",
            (backup["title"], backup["category"], backup["latitude"], backup["longitude"], item["item_id"]),
        )
        cur.execute("DELETE FROM trip_backup_places WHERE backup_id = %s", (backup["backup_id"],))
        items = load_items(cur, trip_id)
    return {**plan_response(trip, items), "message": f"Replaced with {backup['title']}."}


@router.get("/{trip_id}/adaptive")
def adaptive(trip_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_member_trip(cur, trip_id, me)
        items = load_items(cur, trip_id)
        cur.execute("SELECT backup_id, title, category FROM trip_backup_places WHERE trip_id = %s ORDER BY created_at",
                    (trip_id,))
        backups = cur.fetchall()

    if trip["dest_latitude"] is None:
        return {"success": True, "status": "unknown_place", "alerts": [],
                "message": "Destination not found on the map, so weather can't be checked."}

    daily = geo.daily_forecast(trip["dest_latitude"], trip["dest_longitude"])
    if daily is None:
        raise HTTPException(status_code=502, detail="Weather service is unavailable right now.")

    result = planner.adaptive_alerts(trip, items, daily, backups)
    return {"success": True, **result}
