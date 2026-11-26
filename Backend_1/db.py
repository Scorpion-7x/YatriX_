import uuid
from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row

from config import BASE_DIR, DATABASE_URL


@contextmanager
def get_cursor():
    """
    Open a connection and give back a cursor whose rows are dicts.
    Commits automatically if the block finishes, rolls back if it raises.

        with get_cursor() as cur:
            cur.execute("SELECT * FROM users WHERE user_id = %s", (user_id,))
            user = cur.fetchone()
    """
    with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
        with conn.cursor() as cur:
            yield cur


def init_db():
    """Create all tables from schema.sql (safe to run on every startup)."""
    schema = (BASE_DIR / "schema.sql").read_text(encoding="utf-8")
    with get_cursor() as cur:
        cur.execute(schema)


def new_id(prefix: str) -> str:
    """new_id("TRIP") -> "TRIP-1A2B3C4D" """
    return f"{prefix}-{uuid.uuid4().hex[:8].upper()}"
