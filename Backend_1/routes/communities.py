"""
Explore & Travel Communities.

GET    /api/communities                       list / search communities
POST   /api/communities                       create a community (or get the existing one)
GET    /api/communities/{community_id}        one community with stats
POST   /api/communities/{community_id}/join   join
DELETE /api/communities/{community_id}/join   leave
GET    /api/communities/{community_id}/posts  posts (sort=hot|new|top, type=...)
POST   /api/communities/{community_id}/posts  create a post / question / tip / gem / update / poll
"""
from fastapi import APIRouter, Depends, HTTPException, Query

from db import get_cursor, new_id
from models.community import CreateCommunityRequest, CreatePostRequest
from services.community import attach_polls, fetch_posts
from services.security import current_user_id

router = APIRouter(prefix="/api/communities", tags=["Communities"])

COMMUNITY_SELECT = """
SELECT c.community_id, c.name, c.region, c.description, c.latitude, c.longitude, c.created_at,
       (SELECT COUNT(*) FROM community_members m WHERE m.community_id = c.community_id) AS member_count,
       (SELECT COUNT(*) FROM posts p WHERE p.community_id = c.community_id) AS post_count,
       (SELECT MAX(p.created_at) FROM posts p WHERE p.community_id = c.community_id) AS last_activity,
       EXISTS (SELECT 1 FROM community_members m
               WHERE m.community_id = c.community_id AND m.user_id = %s) AS is_member
FROM communities c
"""


def get_community(cur, community_id: str, me: str) -> dict:
    cur.execute(COMMUNITY_SELECT + " WHERE c.community_id = %s", (me, community_id))
    community = cur.fetchone()
    if community is None:
        raise HTTPException(status_code=404, detail="Community not found.")
    return community


@router.get("")
def list_communities(search: str | None = Query(default=None, max_length=100),
                     joined: bool = False, me: str = Depends(current_user_id)):
    sql, params = COMMUNITY_SELECT, [me]
    conditions = []
    if search and search.strip():
        conditions.append("(c.name ILIKE %s OR c.region ILIKE %s)")
        params += [f"%{search.strip()}%", f"%{search.strip()}%"]
    if joined:
        conditions.append("EXISTS (SELECT 1 FROM community_members m WHERE m.community_id = c.community_id AND m.user_id = %s)")
        params.append(me)
    if conditions:
        sql += " WHERE " + " AND ".join(conditions)
    sql += " ORDER BY member_count DESC, post_count DESC, c.name"

    with get_cursor() as cur:
        cur.execute(sql, params)
        communities = cur.fetchall()
    return {"success": True, "communities": communities}


@router.post("")
def create_community(request: CreateCommunityRequest, me: str = Depends(current_user_id)):
    name = request.name.strip()
    with get_cursor() as cur:
        cur.execute("SELECT community_id FROM communities WHERE LOWER(name) = LOWER(%s)", (name,))
        existing = cur.fetchone()
        created = existing is None
        if created:
            community_id = new_id("CPL")
            cur.execute(
                """INSERT INTO communities (community_id, name, region, description, latitude, longitude, created_by)
                   VALUES (%s, %s, %s, %s, %s, %s, %s)""",
                (community_id, name, request.region, request.description, request.latitude, request.longitude, me),
            )
        else:
            community_id = existing["community_id"]
        # The creator (or the person who asked for it) joins automatically
        cur.execute(
            "INSERT INTO community_members (community_id, user_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (community_id, me),
        )
        community = get_community(cur, community_id, me)

    message = "Community created." if created else "This community already exists. You've joined it."
    return {"success": True, "created": created, "message": message, "community": community}


@router.get("/{community_id}")
def community_detail(community_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        community = get_community(cur, community_id, me)
    return {"success": True, "community": community}


@router.post("/{community_id}/join")
def join(community_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_community(cur, community_id, me)
        cur.execute(
            "INSERT INTO community_members (community_id, user_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (community_id, me),
        )
        community = get_community(cur, community_id, me)
    return {"success": True, "message": f"Joined {community['name']}.", "community": community}


@router.delete("/{community_id}/join")
def leave(community_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_community(cur, community_id, me)
        cur.execute("DELETE FROM community_members WHERE community_id = %s AND user_id = %s", (community_id, me))
        community = get_community(cur, community_id, me)
    return {"success": True, "message": f"Left {community['name']}.", "community": community}


@router.get("/{community_id}/posts")
def community_posts(community_id: str,
                    sort: str = Query(default="hot", pattern="^(hot|new|top)$"),
                    type: str | None = Query(default=None, pattern="^(post|question|tip|gem|update|poll)$"),
                    me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_community(cur, community_id, me)
        posts = fetch_posts(cur, me, where="p.community_id = %s", params=[community_id],
                            sort=sort, post_type=type, limit=50)
    return {"success": True, "posts": posts}


@router.post("/{community_id}/posts")
def create_post(community_id: str, request: CreatePostRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        get_community(cur, community_id, me)
        post_id = new_id("POST")
        cur.execute(
            """INSERT INTO posts (post_id, community_id, user_id, post_type, title, body, media_url)
               VALUES (%s, %s, %s, %s, %s, %s, %s)""",
            (post_id, community_id, me, request.post_type, request.title.strip(), request.body.strip(), request.media_url),
        )
        for position, text in enumerate(request.poll_options):
            cur.execute(
                "INSERT INTO poll_options (option_id, post_id, text, position) VALUES (%s, %s, %s, %s)",
                (new_id("OPT"), post_id, text, position),
            )
        # Posting in a community means you're part of it
        cur.execute(
            "INSERT INTO community_members (community_id, user_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (community_id, me),
        )
        post = fetch_posts(cur, me, where="p.post_id = %s", params=[post_id], sort="new", limit=1)[0]
    return {"success": True, "message": "Posted!", "post": post}
