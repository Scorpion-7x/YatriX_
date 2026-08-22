from fastapi import APIRouter, HTTPException
from uuid import uuid4

from models.users import RegisterRequest, LoginRequest
from services.storage import read_json, write_json


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post("/register")
def register(request: RegisterRequest):

    users = read_json("users.json")

    # Check whether email is already registered
    existing_user = next(
        (
            user for user in users
            if user["email"].lower() == request.email.lower()
        ),
        None
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    # Create new user
    new_user = {
        "user_id": "USR-" + uuid4().hex[:8].upper(),
        "name": request.name,
        "email": request.email.lower(),
        "password": request.password
    }

    users.append(new_user)

    write_json("users.json", users)

    return {
        "success": True,
        "message": "Registration successful.",
        "user": {
            "user_id": new_user["user_id"],
            "name": new_user["name"],
            "email": new_user["email"]
        }
    }


@router.post("/login")
def login(request: LoginRequest):

    users = read_json("users.json")

    # Find user using email
    user = next(
        (
            user for user in users
            if user["email"].lower() == request.email.lower()
        ),
        None
    )

    # Email not registered
    if user is None:
        raise HTTPException(
            status_code=404,
            detail="Account not found. Please register first."
        )

    # Password doesn't match
    if user["password"] != request.password:
        raise HTTPException(
            status_code=401,
            detail="Incorrect password."
        )

    return {
        "success": True,
        "message": "Login successful.",
        "user": {
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"]
        }
    }