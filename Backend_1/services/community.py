"""Shared queries for community posts (used by communities, posts and explore routes)."""

POST_SELECT = """
SELECT p.post_id, p.community_id, c.name AS community_name, p.user_id, u.name AS author_name,
       p.post_type, p.title, p.body, p.media_url, p.accepted_comment_id, p.created_at,
       s.score, s.upvotes, s.comment_count,
       (SELECT mv.value FROM post_votes mv WHERE mv.post_id = p.post_id AND mv.user_id = %s) AS my_vote
FROM posts p
JOIN post_stats s ON s.post_id = p.post_id
JOIN communities c ON c.community_id = p.community_id
JOIN users u ON u.user_id = p.user_id
"""

# "hot" = score that fades with age (newer posts with votes rise to the top)
SORTS = {
    "new": "p.created_at DESC",
    "top": "s.score DESC, p.created_at DESC",
    "hot": "(s.score + 1) / POWER(EXTRACT(EPOCH FROM (NOW() - p.created_at)) / 3600.0 + 2, 1.5) DESC, p.created_at DESC",
}


def fetch_posts(cur, me: str, where: str = "TRUE", params=None, sort: str = "hot",
                post_type: str | None = None, limit: int = 50) -> list[dict]:
    sql = POST_SELECT + f" WHERE {where}"
    args = [me, *(params or [])]
    if post_type:
        sql += " AND p.post_type = %s"
        args.append(post_type)
    sql += f" ORDER BY {SORTS[sort]} LIMIT {int(limit)}"
    cur.execute(sql, args)
    posts = cur.fetchall()
    attach_polls(cur, me, posts)
    return posts


def attach_polls(cur, me: str, posts: list[dict]):
    """Add options, vote counts and the user's own choice to every poll post."""
    poll_ids = [p["post_id"] for p in posts if p["post_type"] == "poll"]
    for p in posts:
        p["poll"] = None
    if not poll_ids:
        return
    cur.execute(
        """
        SELECT o.post_id, o.option_id, o.text, COUNT(v.user_id) AS votes,
               COALESCE(BOOL_OR(v.user_id = %s), FALSE) AS mine
        FROM poll_options o
        LEFT JOIN poll_votes v ON v.option_id = o.option_id
        WHERE o.post_id = ANY(%s::text[])
        GROUP BY o.post_id, o.option_id, o.text, o.position
        ORDER BY o.position
        """,
        (me, poll_ids),
    )
    rows = cur.fetchall()
    by_post = {pid: [] for pid in poll_ids}
    for r in rows:
        by_post[r["post_id"]].append({"option_id": r["option_id"], "text": r["text"],
                                      "votes": r["votes"], "mine": r["mine"]})
    for p in posts:
        if p["post_type"] == "poll":
            options = by_post[p["post_id"]]
            p["poll"] = {"options": options, "total_votes": sum(o["votes"] for o in options),
                         "my_option": next((o["option_id"] for o in options if o["mine"]), None)}
