from fastapi import APIRouter, HTTPException
from models.places import SavePlaceRequest
from services.storage import read_json, write_json
import uuid


router = APIRouter(
    prefix="/api/saved-places",
    tags=["Saved Places"]
)


@router.post("/")
def save_place(request: SavePlaceRequest):

    users = read_json("users.json")

    # Check that the user exists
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
            detail="User not found."
        )

    saved_places = read_json("saved_places.json")

    # Prevent the same user from saving the same place twice
    already_saved = any(
        place["user_id"] == request.user_id
        and place["name"].lower() == request.name.lower()
        for place in saved_places
    )

    if already_saved:
        raise HTTPException(
            status_code=409,
            detail="Place is already saved."
        )

    place_id = "PLACE-" + uuid.uuid4().hex[:8].upper()

    new_place = {
        "place_id": place_id,
        "user_id": request.user_id,
        "name": request.name,
        "latitude": request.latitude,
        "longitude": request.longitude,
        "category": request.category
    }

    saved_places.append(new_place)

    write_json("saved_places.json", saved_places)

    return {
        "success": True,
        "message": "Place saved successfully.",
        "place": new_place
    }

@router.get("/{user_id}")
def get_saved_places(user_id: str):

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

    saved_places = read_json("saved_places.json")

    user_places = [
        place for place in saved_places
        if place["user_id"] == user_id
    ]

    return {
        "success": True,
        "user_id": user_id,
        "places": user_places
    }

@router.delete("/{place_id}")
def delete_saved_place(place_id: str):

    saved_places = read_json("saved_places.json")

    place = next(
        (
            place for place in saved_places
            if place["place_id"] == place_id
        ),
        None
    )

    if place is None:
        raise HTTPException(
            status_code=404,
            detail="Saved place not found."
        )

    saved_places.remove(place)

    write_json("saved_places.json", saved_places)

    return {
        "success": True,
        "message": "Saved place deleted successfully."
    }