from fastapi import APIRouter, HTTPException
from models.trips import CreateTripRequest
from services.storage import read_json, write_json
from models.trips import CreateTripRequest, UpdateTripRequest
import uuid


router = APIRouter(
    prefix="/api/trips",
    tags=["Trips"]
)

@router.post("/")
def create_trip(request: CreateTripRequest):

    users = read_json("users.json")

    user = next(
        (
            user for user in users
            if user["user_id"] == request.user_id
        ),
        None
    )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="Error 404 : User not found."
        )

    trips = read_json("trips.json")

    trip_id = "TRIP-" + uuid.uuid4().hex[:8].upper()

    new_trip = {
        "trip_id": trip_id,
        "user_id": request.user_id,
        "destination": request.destination,
        "start_location": request.start_location,
        "start_date": request.start_date,
        "end_date": request.end_date
    }

    trips.append(new_trip)

    write_json("trips.json", trips)

    return {
        "success": True,
        "message": "Trip created successfully.",
        "trip": new_trip
    }

@router.get("/{user_id}")
def get_user_trips(user_id: str):

    users = read_json("users.json")

    # Check that the user exists
    user = next(
        (
            user for user in users
            if user["user_id"] == user_id
        ),
        None
    )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    trips = read_json("trips.json")

    user_trips = [
        trip for trip in trips
        if trip["user_id"] == user_id
    ]

    return {
        "success": True,
        "user_id": user_id,
        "trips": user_trips
    }

@router.get("/{user_id}/{trip_id}")
def get_specific_trip(user_id: str, trip_id: str):

    users = read_json("users.json")

    # Checking if user exists or not
    user = next(
        (
            user for user in users
            if user["user_id"] == user_id
        ),
        None
    )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    trips = read_json("trips.json")

    # Find the trip belonging to this user
    trip = next(
        (
            trip for trip in trips
            if trip["trip_id"] == trip_id
            and trip["user_id"] == user_id
        ),
        None
    )

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found."
        )

    return {
        "success": True,
        "trip": trip
    }

@router.put("/{trip_id}")
def update_trip(
    trip_id: str,
    request: UpdateTripRequest
):

    trips = read_json("trips.json")

    trip = next(
        (
            trip for trip in trips
            if trip["trip_id"] == trip_id
        ),
        None
    )

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found."
        )

    # Update only fields that were provided
    if request.destination is not None:
        trip["destination"] = request.destination

    if request.start_location is not None:
        trip["start_location"] = request.start_location

    if request.start_date is not None:
        trip["start_date"] = request.start_date

    if request.end_date is not None:
        trip["end_date"] = request.end_date

    write_json("trips.json", trips)

    return {
        "success": True,
        "message": "Trip updated successfully.",
        "trip": trip
    }

@router.delete("/{trip_id}")
def delete_trip(trip_id: str):

    trips = read_json("trips.json")

    trip = next(
        (
            trip for trip in trips
            if trip["trip_id"] == trip_id
        ),
        None
    )

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found."
        )

    trips.remove(trip)

    write_json("trips.json", trips)

    return {
        "success": True,
        "message": "Trip deleted successfully."
    }