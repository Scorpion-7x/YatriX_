import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import PostCard from "../components/PostCard.jsx";
import { Alert, EmptyState, Spinner } from "../components/ui.jsx";
import { timeAgo } from "../utils.js";

export default function PostPage() {
  const { postId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api
      .getPost(postId)
      .then((r) => {
        setPost(r.post);
        setComments(r.comments);
      })
      .catch((e) => (e.message.includes("not found") ? setNotFound(true) : setError(e.message)));
  }, [postId]);

  const isQuestion = post?.post_type === "question";
  const mine = post?.user_id === user.user_id;

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError("");
    try {
      const r = await api.addComment(postId, text.trim());
      setPost(r.post);
      setComments(r.comments);
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const accept = async (commentId) => {
    try {
      const r = await api.acceptAnswer(postId, commentId);
      setPost(r.post);
      setComments(r.comments);
    } catch (err) {
      setError(err.message);
    }
  };

  const removeComment = async (commentId) => {
    try {
      await api.deleteComment(commentId);
      const r = await api.getPost(postId);
      setPost(r.post);
      setComments(r.comments);
    } catch (err) {
      setError(err.message);
    }
  };

  const removePost = async () => {
    try {
      const r = await api.deletePost(postId);
      navigate(`/explore/${r.community_id}`, { replace: true, state: { notice: "Post deleted." } });
    } catch (err) {
      setError(err.message);
    }
  };

  if (notFound)
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <EmptyState icon="🗑️" title="Post not found" text="It may have been deleted." action={<Link to="/explore" className="btn-primary">Back to Explore</Link>} />
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      {post && (
        <Link to={`/explore/${post.community_id}`} className="mb-6 inline-block text-sm font-bold text-ink-soft hover:text-ink">
          ← {post.community_name} community
        </Link>
      )}
      <div className="mb-4">
        <Alert onClose={() => setError("")}>{error}</Alert>
      </div>

      {!post ? (
        !error && <Spinner />
      ) : (
        <div className="space-y-6">
          <PostCard post={post} onChange={setPost} full />

          {mine && (
            <div className="flex justify-end">
              {!confirmDelete ? (
                <button className="btn-danger !py-1.5" onClick={() => setConfirmDelete(true)}>
                  Delete post
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-full border border-red-200 bg-red-50 py-1 pl-4 pr-1">
                  <span className="text-sm text-red-800">Delete this post?</span>
                  <button className="btn !bg-red-600 !py-1.5 text-white" onClick={removePost}>
                    Yes, delete
                  </button>
                  <button className="btn !py-1.5" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}

          <section>
            <h2 className="mb-4 text-2xl font-bold">
              {comments.length} {isQuestion ? (comments.length === 1 ? "Answer" : "Answers") : comments.length === 1 ? "Comment" : "Comments"}
            </h2>

            <form onSubmit={send} className="card mb-4 space-y-3 !p-4">
              <textarea
                className="input min-h-20"
                placeholder={isQuestion ? "Write an answer…" : "Add a comment…"}
                value={text}
                maxLength={2000}
                onChange={(e) => setText(e.target.value)}
                aria-label="Comment"
              />
              <button className="btn-primary !py-2" disabled={sending || !text.trim()}>
                {sending ? "Sending…" : isQuestion ? "Post answer" : "Comment"}
              </button>
            </form>

            <ul className="space-y-3">
              {comments.map((c) => (
                <li
                  key={c.comment_id}
                  className={`rounded-2xl border p-4 ${c.is_accepted ? "border-sea bg-sea/5" : "border-line bg-paper"}`}
                  data-testid="comment"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                    <span>
                      <b className="text-ink">{c.user_id === user.user_id ? "you" : c.author_name}</b> · {timeAgo(c.created_at)}
                      {c.is_accepted && <span className="ml-2 rounded-full bg-sea px-2 py-0.5 font-bold text-white">✓ Best answer</span>}
                    </span>
                    <span className="flex gap-3">
                      {isQuestion && mine && (
                        <button className="font-bold text-sea hover:underline" onClick={() => accept(c.is_accepted ? null : c.comment_id)}>
                          {c.is_accepted ? "Unmark" : "✓ Mark best answer"}
                        </button>
                      )}
                      {c.user_id === user.user_id && (
                        <button className="font-bold text-red-700 hover:underline" onClick={() => removeComment(c.comment_id)}>
                          Delete
                        </button>
                      )}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-line">{c.body}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
