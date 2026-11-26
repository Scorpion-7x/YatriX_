"""
Traveller Updates & Recommendations.

GET /api/explore/feed?scope=joined|all&sort=hot|new|top   posts across communities
GET /api/explore/recommendations                          communities, gems and updates picked for you
GET /api/explore/destination?name=Jaipur                  community insights for one destination (trip page)
"""
from fastapi import APIRouter, Depends, Query

from db import get_cursor
from routes.communities import COMMUNITY_SELECT
from services.community import fetch_posts
from services.security import current_user_id

router = APIRouter(prefix="/api/explore", tags=["Explore"])

JOINED = "p.community_id IN (SELECT community_id FROM community_members WHERE user_id = %s)"


@router.get("/feed")
def feed(scope: str = Query(default="joined", pattern="^(joined|all)$"),
         sort: str = Query(default="hot", pattern="^(hot|new|top)$"),
         me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        if scope == "joined":
            posts = fetch_posts(cur, me, where=JOINED, params=[me], sort=sort, limit=50)
        else:
            posts = fetch_posts(cur, me, sort=sort, limit=50)
    return {"success": True, "posts": posts}


@router.get("/recommendations")
def recommendations(me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        # Upcoming trip destinations
        cur.execute(
            "SELECT DISTINCT destination FROM trips WHERE user_id = %s AND end_date >= CURRENT_DATE",
            (me,),
        )
        destinations = [r["destination"] for r in cur.fetchall()]
        lowered = [d.lower() for d in destinations]

        # Communities for those destinations that you haven't joined
        cur.execute(
            COMMUNITY_SELECT + """
            WHERE LOWER(c.name) = ANY(%s::text[])
              AND NOT EXISTS (SELECT 1 FROM community_members m
                              WHERE m.community_id = c.community_id AND m.user_id = %s)
            ORDER BY c.name""",
            (me, lowered, me),
        )
        for_your_trips = cur.fetchall()

        # Trip destinations that don't have a community yet
        cur.execute("SELECT LOWER(name) AS n FROM communities WHERE LOWER(name) = ANY(%s::text[])", (lowered,))
        existing = {r["n"] for r in cur.fetchall()}
        start_community = [d for d in destinations if d.lower() not in existing]

        # Trending: most posts, comments and votes in the last 7 days
        cur.execute(
            COMMUNITY_SELECT + """
            ORDER BY (
                (SELECT COUNT(*) FROM posts p WHERE p.community_id = c.community_id
                   AND p.created_at > NOW() - INTERVAL '7 days')
              + (SELECT COUNT(*) FROM comments cm JOIN posts p ON p.post_id = cm.post_id
                 WHERE p.community_id = c.community_id AND cm.created_at > NOW() - INTERVAL '7 days')
              + (SELECT COUNT(*) FROM post_votes v JOIN posts p ON p.post_id = v.post_id
                 WHERE p.community_id = c.community_id AND v.voted_at > NOW() - INTERVAL '7 days')
            ) DESC, member_count DESC, c.name
            LIMIT 5""",
            (me,),
        )
        trending = cur.fetchall()

        # Hidden gems and recent updates: from your communities and trip destinations first
        relevant = f"({JOINED} OR LOWER(c.name) = ANY(%s::text[]))"
        gems = fetch_posts(cur, me, where=relevant, params=[me, lowered], sort="top", post_type="gem", limit=5)
        if len(gems) < 5:
            seen = [g["post_id"] for g in gems]
            gems += fetch_posts(cur, me, where="NOT (p.post_id = ANY(%s::text[]))", params=[seen],
                                sort="top", post_type="gem", limit=5 - len(gems))
        updates = fetch_posts(cur, me, where=f"{relevant} AND p.created_at > NOW() - INTERVAL '14 days'",
                              params=[me, lowered], sort="new", post_type="update", limit=5)

    return {
        "success": True,
        "for_your_trips": for_your_trips,
        "start_community": start_community,
        "trending": trending,
        "hidden_gems": gems,
        "latest_updates": updates,
    }


@router.get("/destination")
def destination_insights(name: str = Query(min_length=1, max_length=150), me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        cur.execute(COMMUNITY_SELECT + " WHERE LOWER(c.name) = LOWER(%s)", (me, name.strip()))
        community = cur.fetchone()
        if community is None:
            return {"success": True, "community": None, "gems": [], "updates": [], "tips": [], "questions": []}

        where, params = "p.community_id = %s", [community["community_id"]]
        result = {
            "success": True,
            "community": community,
            "gems": fetch_posts(cur, me, where, params, sort="top", post_type="gem", limit=3),
            "updates": fetch_posts(cur, me, where + " AND p.created_at > NOW() - INTERVAL '30 days'",
                                   params, sort="new", post_type="update", limit=3),
            "tips": fetch_posts(cur, me, where, params, sort="top", post_type="tip", limit=3),
            "questions": fetch_posts(cur, me, where, params, sort="hot", post_type="question", limit=3),
        }
    return result
