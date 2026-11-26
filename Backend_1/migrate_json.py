"""
One-time import of the old JSON data (data/*.json) into PostgreSQL.

    python migrate_json.py

Old plain-text passwords are hashed on the way in. Rows that already exist are skipped,
so it is safe to run more than once.
"""
import json

from config import BASE_DIR
from db import get_cursor, init_db
from services.security import hash_password


def load(name):
    path = BASE_DIR / "data" / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def main():
    init_db()
    users, trips, places = load("users.json"), load("trips.json"), load("saved_places.json")
    counts = {"users": 0, "trips": 0, "places": 0}

    with get_cursor() as cur:
        for u in users:
            cur.execute(
                """INSERT INTO users (user_id, name, email, password_hash) VALUES (%s, %s, %s, %s)
                   ON CONFLICT DO NOTHING RETURNING user_id""",
                (u["user_id"], u["name"], u["email"].lower(), hash_password(u["password"])),
            )
            counts["users"] += cur.fetchone() is not None

        cur.execute("SELECT user_id FROM users")
        known = {row["user_id"] for row in cur.fetchall()}

        for t in trips:
            if t["user_id"] not in known:
                print(f"  skipped trip {t['trip_id']}: its user {t['user_id']} doesn't exist")
                continue
            cur.execute(
                """INSERT INTO trips (trip_id, user_id, destination, start_location, start_date, end_date)
                   VALUES (%s, %s, %s, %s, %s, %s) ON CONFLICT DO NOTHING RETURNING trip_id""",
                (t["trip_id"], t["user_id"], t["destination"], t["start_location"], t["start_date"], t["end_date"]),
            )
            counts["trips"] += cur.fetchone() is not None

        for p in places:
            if p["user_id"] not in known:
                continue
            cur.execute(
                """INSERT INTO saved_places (place_id, user_id, name, latitude, longitude, category)
                   VALUES (%s, %s, %s, %s, %s, %s) ON CONFLICT DO NOTHING RETURNING place_id""",
                (p["place_id"], p["user_id"], p["name"], p["latitude"], p["longitude"], p["category"]),
            )
            counts["places"] += cur.fetchone() is not None

    print(f"Imported {counts['users']} users, {counts['trips']} trips, {counts['places']} saved places.")


if __name__ == "__main__":
    main()
