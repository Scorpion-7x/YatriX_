from fastapi import APIRouter, Depends, HTTPException

from db import get_cursor
from models.users import UpdateUserRequest
from services.security import current_user_id, ensure_same_user

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/{user_id}")
def get_user(user_id: str, me: str = Depends(current_user_id)):
    ensure_same_user(user_id, me)

    with get_cursor() as cur:
        cur.execute("SELECT user_id, name, email, created_at FROM users WHERE user_id = %s", (user_id,))
        user = cur.fetchone()

    if user is None:
        raise HTTPException(status_code=404, detail="User not found.")

    return {"success": True, "user": user}


@router.put("/{user_id}")
def update_user(user_id: str, request: UpdateUserRequest, me: str = Depends(current_user_id)):
    ensure_same_user(user_id, me)

    with get_cursor() as cur:
        cur.execute("SELECT user_id FROM users WHERE user_id = %s", (user_id,))
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="User not found.")

        if request.email is not None:
            cur.execute(
                "SELECT 1 FROM users WHERE email = %s AND user_id <> %s",
                (request.email.lower(), user_id),
            )
            if cur.fetchone():
                raise HTTPException(status_code=409, detail="Email is already registered by another user.")

        # COALESCE keeps the old value when a field wasn't sent
        cur.execute(
            """
            UPDATE users
            SET name  = COALESCE(%s, name),
                email = COALESCE(%s, email)
            WHERE user_id = %s
            RETURNING user_id, name, email
            """,
            (
                request.name.strip() if request.name else None,
                request.email.lower() if request.email else None,
                user_id,
            ),
        )
        user = cur.fetchone()

    return {"success": True, "message": "User profile updated successfully.", "user": user}


@router.delete("/{user_id}")
def delete_user(user_id: str, me: str = Depends(current_user_id)):
    ensure_same_user(user_id, me)

    # ON DELETE CASCADE also removes this user's trips, plan items and saved places
    with get_cursor() as cur:
        cur.execute("DELETE FROM users WHERE user_id = %s RETURNING user_id", (user_id,))
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="User not found.")

    return {"success": True, "message": "User deleted successfully."}
