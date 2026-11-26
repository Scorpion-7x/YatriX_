"""Group trip helpers: members and how the budget is split between them."""


def add_owner(cur, trip: dict):
    cur.execute(
        "INSERT INTO trip_members (trip_id, user_id, role, share_amount) VALUES (%s, %s, 'owner', %s)",
        (trip["trip_id"], trip["user_id"], trip["budget"] or 0),
    )


def resplit_equally(cur, trip_id: str):
    """Divide the trip budget equally; the owner takes the leftover rupees from rounding."""
    cur.execute("SELECT COALESCE(budget, 0) AS budget FROM trips WHERE trip_id = %s", (trip_id,))
    budget = cur.fetchone()["budget"]
    cur.execute(
        "SELECT user_id, role FROM trip_members WHERE trip_id = %s ORDER BY role = 'owner' DESC, joined_at",
        (trip_id,),
    )
    members = cur.fetchall()
    if not members:
        return
    base = budget // len(members)
    leftover = budget - base * len(members)
    for i, m in enumerate(members):
        cur.execute(
            "UPDATE trip_members SET share_amount = %s WHERE trip_id = %s AND user_id = %s",
            (base + (leftover if i == 0 else 0), trip_id, m["user_id"]),
        )


def group_summary(cur, trip: dict, me: str) -> dict:
    """Members with what they owe and have paid, plus totals for the progress bar."""
    cur.execute(
        """SELECT c.user_id, u.name, u.email, c.role, c.share_amount, c.paid_amount, c.remaining
           FROM member_contributions c JOIN users u ON u.user_id = c.user_id
           WHERE c.trip_id = %s
           ORDER BY c.role = 'owner' DESC, c.joined_at""",
        (trip["trip_id"],),
    )
    members = cur.fetchall()

    cur.execute(
        """SELECT p.payment_id, p.user_id, u.name, p.amount, p.status, p.provider, p.note,
                  p.provider_payment_id, p.created_at, p.paid_at
           FROM payments p JOIN users u ON u.user_id = p.user_id
           WHERE p.trip_id = %s AND p.status <> 'created'
           ORDER BY COALESCE(p.paid_at, p.created_at) DESC
           LIMIT 50""",
        (trip["trip_id"],),
    )
    payments = cur.fetchall()

    shares_total = sum(m["share_amount"] for m in members)
    collected = sum(m["paid_amount"] for m in members)
    target = trip["budget"] if trip["budget"] is not None else shares_total
    return {
        "members": members,
        "payments": payments,
        "is_owner": trip["user_id"] == me,
        "split_mode": trip["split_mode"],
        "totals": {
            "budget": trip["budget"],
            "shares_total": shares_total,
            "collected": collected,
            "remaining": max(target - collected, 0),
            "percent": min(round(collected * 100 / target), 100) if target else 0,
            "fully_funded": bool(target) and collected >= target,
        },
    }
