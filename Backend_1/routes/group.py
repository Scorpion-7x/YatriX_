"""
Group trips: add travel buddies to a trip and split its budget.

GET    /api/trip-groups/{trip_id}                     members, shares, paid so far, payment history
POST   /api/trip-groups/{trip_id}/members             owner adds a registered user by email
PUT    /api/trip-groups/{trip_id}/members/{user_id}   owner sets someone's share (custom split)
DELETE /api/trip-groups/{trip_id}/members/{user_id}   owner removes a member, or a member leaves
POST   /api/trip-groups/{trip_id}/split-equally       owner goes back to an equal split
"""
from fastapi import APIRouter, Depends, HTTPException

from db import get_cursor
from models.payments import AddMemberRequest, UpdateShareRequest
from routes.trips import get_member_trip, get_owned_trip
from services import payments as gateway
from services.group import group_summary, resplit_equally
from services.security import current_user_id

router = APIRouter(prefix="/api/trip-groups", tags=["Group Trips"])


def summary_response(cur, trip_id: str, me: str, message: str | None = None) -> dict:
    trip = get_member_trip(cur, trip_id, me)
    out = {"success": True, "trip_id": trip_id, **group_summary(cur, trip, me), "gateway": gateway.public_config()}
    if message:
        out["message"] = message
    return out


@router.get("/{trip_id}")
def get_group(trip_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        return summary_response(cur, trip_id, me)


@router.post("/{trip_id}/members")
def add_member(trip_id: str, request: AddMemberRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_owned_trip(cur, trip_id, me)
        cur.execute("SELECT user_id, name FROM users WHERE LOWER(email) = LOWER(%s)", (request.email,))
        friend = cur.fetchone()
        if friend is None:
            raise HTTPException(status_code=404, detail="No YatriX account uses that email. Ask them to sign up first.")
        cur.execute(
            "INSERT INTO trip_members (trip_id, user_id, role) VALUES (%s, %s, 'member') ON CONFLICT DO NOTHING RETURNING user_id",
            (trip_id, friend["user_id"]),
        )
        if cur.fetchone() is None:
            raise HTTPException(status_code=409, detail=f"{friend['name']} is already in this trip.")
        # Keep the traveller count at least as big as the group
        cur.execute(
            """UPDATE trips SET travellers = GREATEST(travellers,
                   (SELECT COUNT(*) FROM trip_members WHERE trip_id = %s)) WHERE trip_id = %s""",
            (trip_id, trip_id),
        )
        if trip["split_mode"] == "equal":
            resplit_equally(cur, trip_id)
        return summary_response(cur, trip_id, me, f"{friend['name']} joined the trip.")


@router.put("/{trip_id}/members/{user_id}")
def set_share(trip_id: str, user_id: str, request: UpdateShareRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_owned_trip(cur, trip_id, me)
        cur.execute(
            "UPDATE trip_members SET share_amount = %s WHERE trip_id = %s AND user_id = %s RETURNING user_id",
            (request.share_amount, trip_id, user_id),
        )
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="That person isn't in this trip.")
        cur.execute("UPDATE trips SET split_mode = 'custom' WHERE trip_id = %s", (trip_id,))
        return summary_response(cur, trip_id, me, "Share updated.")


@router.post("/{trip_id}/split-equally")
def split_equally(trip_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_owned_trip(cur, trip_id, me)
        cur.execute("UPDATE trips SET split_mode = 'equal' WHERE trip_id = %s", (trip_id,))
        resplit_equally(cur, trip_id)
        return summary_response(cur, trip_id, me, "Budget split equally.")


@router.delete("/{trip_id}/members/{user_id}")
def remove_member(trip_id: str, user_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        trip = get_member_trip(cur, trip_id, me)
        is_owner = trip["user_id"] == me
        if user_id == trip["user_id"]:
            raise HTTPException(status_code=422, detail="The trip owner can't leave. Delete the trip instead.")
        if not is_owner and user_id != me:
            raise HTTPException(status_code=403, detail="Only the trip owner can remove other people.")

        cur.execute("SELECT name, paid_amount FROM member_contributions c JOIN users u USING (user_id) "
                    "WHERE c.trip_id = %s AND c.user_id = %s", (trip_id, user_id))
        member = cur.fetchone()
        if member is None:
            raise HTTPException(status_code=404, detail="That person isn't in this trip.")
        if member["paid_amount"] > 0:
            raise HTTPException(status_code=409,
                                detail=f"{member['name']} has already paid towards this trip, so they can't be removed.")

        cur.execute("DELETE FROM trip_members WHERE trip_id = %s AND user_id = %s", (trip_id, user_id))
        cur.execute("DELETE FROM payments WHERE trip_id = %s AND user_id = %s AND status <> 'paid'", (trip_id, user_id))
        if trip["split_mode"] == "equal":
            resplit_equally(cur, trip_id)

        if user_id == me:
            return {"success": True, "left": True, "message": "You left the trip."}
        return summary_response(cur, trip_id, me, f"{member['name']} was removed from the trip.")
