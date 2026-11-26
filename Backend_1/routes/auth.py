from fastapi import APIRouter, HTTPException

from db import get_cursor, new_id
from models.users import LoginRequest, RegisterRequest
from services.security import create_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register")
def register(request: RegisterRequest):
    email = request.email.lower()

    with get_cursor() as cur:
        cur.execute("SELECT 1 FROM users WHERE email = %s", (email,))
        if cur.fetchone():
            raise HTTPException(status_code=409, detail="Email is already registered.")

        cur.execute(
            """
            INSERT INTO users (user_id, name, email, password_hash)
            VALUES (%s, %s, %s, %s)
            RETURNING user_id, name, email
            """,
            (new_id("USR"), request.name.strip(), email, hash_password(request.password)),
        )
        user = cur.fetchone()

    return {
        "success": True,
        "message": "Registration successful.",
        "user": user,
        "token": create_token(user["user_id"]),
    }


@router.post("/login")
def login(request: LoginRequest):
    with get_cursor() as cur:
        cur.execute(
            "SELECT user_id, name, email, password_hash FROM users WHERE email = %s",
            (request.email.lower(),),
        )
        user = cur.fetchone()

    if user is None:
        raise HTTPException(status_code=404, detail="Account not found. Please register first.")

    if not verify_password(request.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect password.")

    return {
        "success": True,
        "message": "Login successful.",
        "user": {"user_id": user["user_id"], "name": user["name"], "email": user["email"]},
        "token": create_token(user["user_id"]),
    }
