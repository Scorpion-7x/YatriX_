"""
Payment gateway helpers (Razorpay).

Flow for one member paying their share:
  1. Backend creates a Razorpay *order* for the amount (in paise) -> order_id
  2. Browser opens Razorpay Checkout with that order_id, the member pays
  3. Razorpay gives the browser payment_id + signature
  4. Backend checks  signature == HMAC_SHA256(order_id + "|" + payment_id, KEY_SECRET)
     and only then marks the payment as paid.

Without Razorpay keys in .env the app runs in *demo mode*: orders get a local id
and the frontend shows a pretend checkout, so the whole flow can still be shown.
"""
import hashlib
import hmac
import uuid

import httpx

from config import RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET

RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders"


class GatewayError(Exception):
    pass


def mode() -> str:
    return "razorpay" if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET else "demo"


def public_config() -> dict:
    """Safe to send to the browser: never includes the secret."""
    return {"mode": mode(), "key_id": RAZORPAY_KEY_ID if mode() == "razorpay" else None, "currency": "INR"}


def create_order(amount_inr: int, receipt: str, notes: dict) -> str:
    """Create an order with the gateway and return its order id."""
    if mode() == "demo":
        return f"demo_order_{uuid.uuid4().hex[:14]}"
    try:
        response = httpx.post(
            RAZORPAY_ORDERS_URL,
            json={"amount": amount_inr * 100, "currency": "INR", "receipt": receipt, "notes": notes},
            auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET),
            timeout=15,
        )
    except httpx.HTTPError as e:
        raise GatewayError("Couldn't reach Razorpay. Check your internet connection.") from e
    if response.status_code != 200:
        try:
            reason = response.json()["error"]["description"]
        except Exception:
            reason = f"status {response.status_code}"
        raise GatewayError(f"Razorpay refused the order: {reason}")
    return response.json()["id"]


def _hmac_hex(secret: str, message: bytes) -> str:
    return hmac.new(secret.encode(), message, hashlib.sha256).hexdigest()


def signature_ok(order_id: str, payment_id: str, signature: str) -> bool:
    """Checks the signature Razorpay Checkout returns after a successful payment."""
    if not signature:
        return False
    expected = _hmac_hex(RAZORPAY_KEY_SECRET, f"{order_id}|{payment_id}".encode())
    return hmac.compare_digest(expected, signature)


def webhook_ok(raw_body: bytes, signature: str) -> bool:
    if not RAZORPAY_WEBHOOK_SECRET or not signature:
        return False
    return hmac.compare_digest(_hmac_hex(RAZORPAY_WEBHOOK_SECRET, raw_body), signature)
