"""
Group trip payments through Razorpay (or demo mode when no keys are set).

POST /api/payments/order     create an order for (part of) your share   -> open checkout with it
POST /api/payments/verify    send back what checkout returned; the signature is checked here
POST /api/payments/fail      checkout reported a failure / was closed
POST /api/payments/webhook   Razorpay server-to-server notice (backup if the browser closed early)
GET  /api/payments/config    which mode is active + public key id
"""
import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request

from db import get_cursor, new_id
from models.payments import CreateOrderRequest, FailPaymentRequest, VerifyPaymentRequest
from routes.trips import get_member_trip
from services import payments as gateway
from services.security import current_user_id

router = APIRouter(prefix="/api/payments", tags=["Payments"])

PAYMENT_COLUMNS = "payment_id, trip_id, user_id, amount, currency, note, status, provider, provider_order_id, provider_payment_id, created_at, paid_at"


@router.get("/config")
def config(me: str = Depends(current_user_id)):
    return {"success": True, **gateway.public_config()}


@router.post("/order")
def create_order(request: CreateOrderRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_member_trip(cur, request.trip_id, me)
        cur.execute(
            """SELECT c.share_amount, c.remaining, u.name, u.email
               FROM member_contributions c JOIN users u USING (user_id)
               WHERE c.trip_id = %s AND c.user_id = %s""",
            (trip["trip_id"], me),
        )
        mine = cur.fetchone()

    # The amount always comes from the database, never trusted from the browser blindly
    if mine["share_amount"] > 0:
        if mine["remaining"] == 0:
            raise HTTPException(status_code=422, detail="You've already paid your full share. 🎉")
        amount = request.amount or mine["remaining"]
        if amount > mine["remaining"]:
            raise HTTPException(status_code=422, detail=f"You only owe ₹{mine['remaining']:,} for this trip.")
    else:
        if not request.amount:
            raise HTTPException(status_code=422, detail="This trip has no budget split yet. Enter an amount to contribute.")
        amount = request.amount

    payment_id = new_id("PAY")
    try:
        order_id = gateway.create_order(amount, receipt=payment_id,
                                        notes={"trip_id": trip["trip_id"], "user_id": me})
    except gateway.GatewayError as e:
        raise HTTPException(status_code=502, detail=str(e))

    with get_cursor() as cur:
        cur.execute(
            """INSERT INTO payments (payment_id, trip_id, user_id, amount, note, provider, provider_order_id)
               VALUES (%s, %s, %s, %s, %s, %s, %s)""",
            (payment_id, trip["trip_id"], me, amount, request.note, gateway.mode(), order_id),
        )

    return {
        "success": True,
        "payment_id": payment_id,
        "order_id": order_id,
        "amount": amount,
        "amount_paise": amount * 100,
        **gateway.public_config(),
        "name": "YatriX",
        "description": f"Your share · {trip['destination']} trip",
        "prefill": {"name": mine["name"], "email": mine["email"]},
    }


def _mark_paid(cur, payment_id: str, provider_payment_id: str, signature: str | None):
    cur.execute(
        f"""UPDATE payments SET status = 'paid', provider_payment_id = %s, provider_signature = %s,
                                paid_at = %s, failure_reason = NULL
            WHERE payment_id = %s RETURNING {PAYMENT_COLUMNS}""",
        (provider_payment_id, signature, datetime.now(timezone.utc), payment_id),
    )
    return cur.fetchone()


@router.post("/verify")
def verify(request: VerifyPaymentRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        cur.execute(f"SELECT {PAYMENT_COLUMNS} FROM payments WHERE payment_id = %s AND user_id = %s",
                    (request.payment_id, me))
        payment = cur.fetchone()
        if payment is None or payment["provider_order_id"] != request.razorpay_order_id:
            raise HTTPException(status_code=404, detail="Payment not found.")
        if payment["status"] == "paid":
            return {"success": True, "message": "Payment already confirmed.", "payment": payment}

        if payment["provider"] == "razorpay":
            if not gateway.signature_ok(request.razorpay_order_id, request.razorpay_payment_id, request.razorpay_signature):
                raise HTTPException(status_code=400, detail="Payment signature didn't match, so it wasn't recorded.")
        elif not request.razorpay_payment_id.startswith("demo_pay_"):
            raise HTTPException(status_code=400, detail="Invalid demo payment.")

        payment = _mark_paid(cur, payment["payment_id"], request.razorpay_payment_id, request.razorpay_signature or None)

    return {"success": True, "message": f"Payment of ₹{payment['amount']:,} received. Thank you!", "payment": payment}


@router.post("/fail")
def fail(request: FailPaymentRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        cur.execute(
            """UPDATE payments SET status = 'failed', failure_reason = %s
               WHERE payment_id = %s AND user_id = %s AND status = 'created' RETURNING payment_id""",
            ((request.reason or "Cancelled")[:200], request.payment_id, me),
        )
        updated = cur.fetchone()
    return {"success": True, "updated": updated is not None}


@router.post("/webhook")
async def webhook(request: Request):
    raw = await request.body()
    if not gateway.webhook_ok(raw, request.headers.get("X-Razorpay-Signature", "")):
        raise HTTPException(status_code=400, detail="Bad webhook signature.")
    event = json.loads(raw)
    if event.get("event") not in ("payment.captured", "order.paid"):
        return {"success": True, "ignored": True}

    entity = event.get("payload", {}).get("payment", {}).get("entity", {})
    order_id, provider_payment_id = entity.get("order_id"), entity.get("id")
    if not order_id or not provider_payment_id:
        return {"success": True, "ignored": True}

    with get_cursor() as cur:
        cur.execute("SELECT payment_id, status FROM payments WHERE provider_order_id = %s", (order_id,))
        payment = cur.fetchone()
        if payment and payment["status"] != "paid":
            _mark_paid(cur, payment["payment_id"], provider_payment_id, None)
    return {"success": True}
