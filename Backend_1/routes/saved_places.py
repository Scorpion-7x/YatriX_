import psycopg
from fastapi import APIRouter, Depends, HTTPException

from db import get_cursor, new_id
from models.places import SavePlaceRequest
from services.security import current_user_id, ensure_same_user

router = APIRouter(prefix="/api/saved-places", tags=["Saved Places"])

PLACE_COLUMNS = "place_id, user_id, name, latitude, longitude, category, created_at"


@router.post("/")
def save_place(request: SavePlaceRequest, me: str = Depends(current_user_id)):
    if request.user_id is not None:
        ensure_same_user(request.user_id, me)

    try:
        with get_cursor() as cur:
            cur.execute(
                f"""
                INSERT INTO saved_places (place_id, user_id, name, latitude, longitude, category)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING {PLACE_COLUMNS}
                """,
                (new_id("PLACE"), me, request.name.strip(), request.latitude, request.longitude, request.category),
            )
            place = cur.fetchone()
    except psycopg.errors.UniqueViolation:
        raise HTTPException(status_code=409, detail="Place is already saved.")

    return {"success": True, "message": "Place saved successfully.", "place": place}


@router.get("/{user_id}")
def get_saved_places(user_id: str, me: str = Depends(current_user_id)):
    ensure_same_user(user_id, me)

    with get_cursor() as cur:
        cur.execute(
            f"SELECT {PLACE_COLUMNS} FROM saved_places WHERE user_id = %s ORDER BY created_at",
            (user_id,),
        )
        places = cur.fetchall()

    return {"success": True, "user_id": user_id, "places": places}


@router.delete("/{place_id}")
def delete_saved_place(place_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        cur.execute(
            "DELETE FROM saved_places WHERE place_id = %s AND user_id = %s RETURNING place_id",
            (place_id, me),
        )
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="Saved place not found.")

    return {"success": True, "message": "Saved place deleted successfully."}
