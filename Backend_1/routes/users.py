from fastapi import APIRouter, HTTPException

from models.users import UpdateUserRequest
from services.storage import read_json, write_json


router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)


@router.get("/{user_id}")
def get_user(user_id: str):

    users = read_json("users.json")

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

    return {
        "success": True,
        "user": {
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"]
        }
    }


@router.put("/{user_id}")
def update_user(
    user_id: str,
    request: UpdateUserRequest
):

    users = read_json("users.json")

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

    # Update name if provided
    if request.name is not None:
        user["name"] = request.name

    # Update email if provided
    if request.email is not None:

        # Check whether another user already has this email
        email_exists = any(
            existing_user["email"].lower() == request.email.lower()
            and existing_user["user_id"] != user_id
            for existing_user in users
        )

        if email_exists:
            raise HTTPException(
                status_code=409,
                detail="Email is already registered by another user."
            )

        user["email"] = request.email.lower()

    write_json("users.json", users)

    return {
        "success": True,
        "message": "User profile updated successfully.",
        "user": {
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"]
        }
    }

@router.delete("/{user_id}")
def delete_user(user_id: str):

    users = read_json("users.json")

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

    users.remove(user)

    write_json("users.json", users)

    return {
        "success": True,
        "message": "User deleted successfully."
    }