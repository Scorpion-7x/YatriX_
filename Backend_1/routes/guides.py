"""
Discover: destination guides and trending places.

GET /api/guides                 all guides, most trending first (?tag=beach&search=goa)
GET /api/guides/{guide_id}      full guide (blog) with places to visit, community and stats
"""
from fastapi import APIRouter, Depends, HTTPException, Query

from db import get_cursor
from services.guides import fill_missing_images
from services.security import current_user_id

router = APIRouter(prefix="/api/guides", tags=["Discover"])

# Trending score: recent guide views + upcoming trips there + recent community activity
TRENDING_SCORE = """(
    (SELECT COUNT(DISTINCT v.user_id) FROM guide_views v
       WHERE v.guide_id = g.guide_id AND v.viewed_at > NOW() - INTERVAL '7 days')
  + 2 * (SELECT COUNT(*) FROM trips t
           WHERE LOWER(t.destination) = LOWER(g.name) AND t.end_date >= CURRENT_DATE)
  + 3 * (SELECT COUNT(*) FROM posts p JOIN communities c ON c.community_id = p.community_id
           WHERE LOWER(c.name) = LOWER(g.name) AND p.created_at > NOW() - INTERVAL '14 days')
  + (SELECT COUNT(*) FROM comments cm JOIN posts p ON p.post_id = cm.post_id
       JOIN communities c ON c.community_id = p.community_id
       WHERE LOWER(c.name) = LOWER(g.name) AND cm.created_at > NOW() - INTERVAL '14 days')
)"""

LIST_COLUMNS = """g.guide_id, g.name, g.region, g.tagline, g.best_time, g.ideal_days, g.budget_min, g.budget_max,
    g.tags, g.latitude, g.longitude, g.wiki_title, g.image_url, g.thumb_url, g.image_fetched, g.featured_rank"""


def strip_internal(row: dict) -> dict:
    row.pop("image_fetched", None)
    return row


@router.get("")
def list_guides(tag: str | None = Query(default=None, max_length=30),
                search: str | None = Query(default=None, max_length=100),
                me: str = Depends(current_user_id)):
    sql = f"SELECT {LIST_COLUMNS}, {TRENDING_SCORE} AS trending_score FROM destination_guides g"
    conditions, params = [], []
    if tag:
        conditions.append("%s = ANY(g.tags)")
        params.append(tag.lower())
    if search and search.strip():
        conditions.append("(g.name ILIKE %s OR g.region ILIKE %s OR g.tagline ILIKE %s)")
        params += [f"%{search.strip()}%"] * 3
    if conditions:
        sql += " WHERE " + " AND ".join(conditions)
    sql += " ORDER BY trending_score DESC, g.featured_rank"

    with get_cursor() as cur:
        cur.execute(sql, params)
        guides = cur.fetchall()
        fill_missing_images(cur, "destination_guides", "guide_id", guides)
        cur.execute("SELECT DISTINCT UNNEST(tags) AS tag FROM destination_guides ORDER BY tag")
        all_tags = [r["tag"] for r in cur.fetchall()]

    # Top 3 with real activity get the "trending" badge
    for i, g in enumerate(guides):
        g["trending_rank"] = i + 1 if i < 3 and g["trending_score"] > 0 and not tag and not search else None
    return {"success": True, "guides": [strip_internal(g) for g in guides], "tags": all_tags}


@router.get("/{guide_id}")
def guide_detail(guide_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        cur.execute(f"SELECT g.*, {TRENDING_SCORE} AS trending_score FROM destination_guides g WHERE g.guide_id = %s",
                    (guide_id,))
        guide = cur.fetchone()
        if guide is None:
            raise HTTPException(status_code=404, detail="Guide not found.")

        cur.execute("INSERT INTO guide_views (guide_id, user_id) VALUES (%s, %s)", (guide_id, me))

        cur.execute(
            """SELECT attraction_id, position, name, category, description, latitude, longitude,
                      wiki_title, image_url, thumb_url, image_fetched
               FROM guide_attractions WHERE guide_id = %s ORDER BY position""",
            (guide_id,),
        )
        attractions = cur.fetchall()
        fill_missing_images(cur, "destination_guides", "guide_id", [guide])
        fill_missing_images(cur, "guide_attractions", "attraction_id", attractions)

        cur.execute(
            """SELECT c.community_id, c.name,
                      (SELECT COUNT(*) FROM community_members m WHERE m.community_id = c.community_id) AS member_count,
                      (SELECT COUNT(*) FROM posts p WHERE p.community_id = c.community_id) AS post_count,
                      EXISTS (SELECT 1 FROM community_members m
                              WHERE m.community_id = c.community_id AND m.user_id = %s) AS is_member
               FROM communities c WHERE LOWER(c.name) = LOWER(%s)""",
            (me, guide["name"]),
        )
        community = cur.fetchone()

        cur.execute(
            """SELECT
                 (SELECT COUNT(*) FROM trips WHERE LOWER(destination) = LOWER(%s) AND end_date >= CURRENT_DATE) AS upcoming_trips,
                 (SELECT COUNT(DISTINCT user_id) FROM guide_views WHERE guide_id = %s
                    AND viewed_at > NOW() - INTERVAL '7 days') AS viewers_this_week""",
            (guide["name"], guide_id),
        )
        stats = cur.fetchone()

        # Other guides sharing a tag, for "you might also like"
        cur.execute(
            f"""SELECT {LIST_COLUMNS} FROM destination_guides g
                WHERE g.guide_id <> %s AND g.tags && %s::text[]
                ORDER BY (SELECT COUNT(*) FROM UNNEST(g.tags) t WHERE t = ANY(%s::text[])) DESC, g.featured_rank
                LIMIT 3""",
            (guide_id, guide["tags"], guide["tags"]),
        )
        similar = cur.fetchall()
        fill_missing_images(cur, "destination_guides", "guide_id", similar)

    strip_internal(guide)
    for a in attractions:
        strip_internal(a)
    return {
        "success": True,
        "guide": guide,
        "attractions": attractions,
        "community": community,
        "stats": stats,
        "similar": [strip_internal(s) for s in similar],
    }
