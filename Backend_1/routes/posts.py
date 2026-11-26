"""
Posts, comments, votes and polls.

GET    /api/posts/{post_id}            post with its comments
DELETE /api/posts/{post_id}            delete your own post
POST   /api/posts/{post_id}/vote       {value: 1 | -1 | 0}
POST   /api/posts/{post_id}/poll       {option_id}
POST   /api/posts/{post_id}/comments   {body}
POST   /api/posts/{post_id}/accept     {comment_id}  (question author marks the best answer)
DELETE /api/comments/{comment_id}      delete your own comment
"""
from fastapi import APIRouter, Depends, HTTPException

from db import get_cursor, new_id
from models.community import AcceptAnswerRequest, CommentRequest, PollVoteRequest, VoteRequest
from services.community import fetch_posts
from services.security import current_user_id

router = APIRouter(tags=["Posts"])


def get_post(cur, post_id: str, me: str) -> dict:
    posts = fetch_posts(cur, me, where="p.post_id = %s", params=[post_id], sort="new", limit=1)
    if not posts:
        raise HTTPException(status_code=404, detail="Post not found.")
    return posts[0]


def load_comments(cur, post: dict) -> list[dict]:
    # Accepted answer first, then oldest first
    cur.execute(
        """
        SELECT cm.comment_id, cm.user_id, u.name AS author_name, cm.body, cm.created_at,
               (cm.comment_id = %s) AS is_accepted
        FROM comments cm JOIN users u ON u.user_id = cm.user_id
        WHERE cm.post_id = %s
        ORDER BY (cm.comment_id = %s) DESC, cm.created_at
        """,
        (post["accepted_comment_id"] or "", post["post_id"], post["accepted_comment_id"] or ""),
    )
    return cur.fetchall()


@router.get("/api/posts/{post_id}")
def post_detail(post_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        post = get_post(cur, post_id, me)
        comments = load_comments(cur, post)
    return {"success": True, "post": post, "comments": comments}


@router.delete("/api/posts/{post_id}")
def delete_post(post_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        post = get_post(cur, post_id, me)
        if post["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only delete your own posts.")
        cur.execute("DELETE FROM posts WHERE post_id = %s", (post_id,))
    return {"success": True, "message": "Post deleted.", "community_id": post["community_id"]}


@router.post("/api/posts/{post_id}/vote")
def vote(post_id: str, request: VoteRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        post = get_post(cur, post_id, me)
        if post["user_id"] == me:
            raise HTTPException(status_code=400, detail="You can't vote on your own post.")
        if request.value == 0:
            cur.execute("DELETE FROM post_votes WHERE post_id = %s AND user_id = %s", (post_id, me))
        else:
            cur.execute(
                """INSERT INTO post_votes (post_id, user_id, value) VALUES (%s, %s, %s)
                   ON CONFLICT (post_id, user_id) DO UPDATE SET value = EXCLUDED.value, voted_at = NOW()""",
                (post_id, me, request.value),
            )
        post = get_post(cur, post_id, me)
    return {"success": True, "post": post}


@router.post("/api/posts/{post_id}/poll")
def poll_vote(post_id: str, request: PollVoteRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        post = get_post(cur, post_id, me)
        if post["post_type"] != "poll":
            raise HTTPException(status_code=400, detail="This post is not a poll.")
        cur.execute("SELECT 1 FROM poll_options WHERE option_id = %s AND post_id = %s", (request.option_id, post_id))
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="Poll option not found.")
        cur.execute(
            """INSERT INTO poll_votes (post_id, option_id, user_id) VALUES (%s, %s, %s)
               ON CONFLICT (post_id, user_id) DO UPDATE SET option_id = EXCLUDED.option_id""",
            (post_id, request.option_id, me),
        )
        post = get_post(cur, post_id, me)
    return {"success": True, "post": post}


@router.post("/api/posts/{post_id}/comments")
def add_comment(post_id: str, request: CommentRequest, me: str = Depends(current_user_id)):
    body = request.body.strip()
    if not body:
        raise HTTPException(status_code=422, detail="Comment can't be empty.")
    with get_cursor() as cur:
        post = get_post(cur, post_id, me)
        cur.execute(
            "INSERT INTO comments (comment_id, post_id, user_id, body) VALUES (%s, %s, %s, %s)",
            (new_id("CMT"), post_id, me, body),
        )
        post = get_post(cur, post_id, me)
        comments = load_comments(cur, post)
    return {"success": True, "message": "Comment added.", "post": post, "comments": comments}


@router.post("/api/posts/{post_id}/accept")
def accept_answer(post_id: str, request: AcceptAnswerRequest, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        post = get_post(cur, post_id, me)
        if post["user_id"] != me:
            raise HTTPException(status_code=403, detail="Only the person who asked can pick the best answer.")
        if post["post_type"] != "question":
            raise HTTPException(status_code=400, detail="Only questions have accepted answers.")
        if request.comment_id is not None:
            cur.execute("SELECT 1 FROM comments WHERE comment_id = %s AND post_id = %s", (request.comment_id, post_id))
            if cur.fetchone() is None:
                raise HTTPException(status_code=404, detail="Comment not found on this post.")
        cur.execute("UPDATE posts SET accepted_comment_id = %s WHERE post_id = %s", (request.comment_id, post_id))
        post = get_post(cur, post_id, me)
        comments = load_comments(cur, post)
    return {"success": True, "post": post, "comments": comments}


@router.delete("/api/comments/{comment_id}")
def delete_comment(comment_id: str, me: str = Depends(current_user_id)):
    with get_cursor() as cur:
        cur.execute("SELECT post_id, user_id FROM comments WHERE comment_id = %s", (comment_id,))
        comment = cur.fetchone()
        if comment is None:
            raise HTTPException(status_code=404, detail="Comment not found.")
        if comment["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only delete your own comments.")
        cur.execute("UPDATE posts SET accepted_comment_id = NULL WHERE accepted_comment_id = %s", (comment_id,))
        cur.execute("DELETE FROM comments WHERE comment_id = %s", (comment_id,))
    return {"success": True, "message": "Comment deleted."}
