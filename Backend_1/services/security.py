"""
Password hashing and login tokens, using only Python's standard library.

- Passwords are stored as PBKDF2-SHA256 hashes with a random salt, never as plain text.
- A token is "user_id.expiry.signature", signed with SECRET_KEY (HMAC-SHA256).
  The frontend sends it as "Authorization: Bearer <token>" on every request.
"""
import base64
import hashlib
import hmac
import os
import time

from fastapi import Header, HTTPException

from config import SECRET_KEY, TOKEN_DAYS

_ITERATIONS = 200_000


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, _ITERATIONS)
    return f"pbkdf2${_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, iterations, salt_hex, digest_hex = stored.split("$")
        digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt_hex), int(iterations))
        return hmac.compare_digest(digest.hex(), digest_hex)
    except ValueError:
        return False


def _sign(message: str) -> str:
    sig = hmac.new(SECRET_KEY.encode(), message.encode(), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(sig).decode().rstrip("=")


def create_token(user_id: str) -> str:
    expires = int(time.time()) + TOKEN_DAYS * 86400
    message = f"{user_id}.{expires}"
    return f"{message}.{_sign(message)}"


def read_token(token: str) -> str | None:
    """Return the user_id inside a valid, unexpired token, else None."""
    try:
        user_id, expires, signature = token.split(".")
    except ValueError:
        return None
    if not hmac.compare_digest(signature, _sign(f"{user_id}.{expires}")):
        return None
    if int(expires) < time.time():
        return None
    return user_id


def current_user_id(authorization: str | None = Header(default=None)) -> str:
    """FastAPI dependency: the logged-in user's id, or 401."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please log in to continue.")
    user_id = read_token(authorization.removeprefix("Bearer ").strip())
    if user_id is None:
        raise HTTPException(status_code=401, detail="Your session has expired. Please log in again.")
    return user_id


def ensure_same_user(path_user_id: str, current: str):
    if path_user_id != current:
        raise HTTPException(status_code=403, detail="You can only access your own data.")
