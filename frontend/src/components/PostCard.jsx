import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { postType, timeAgo } from "../utils.js";

// One community post: votes, type badge, content, poll. Used in feeds and on the post page.
// onChange(updatedPost) is called after a vote or poll answer.
export default function PostCard({ post, onChange, full = false, showCommunity = false }) {
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const type = postType(post.post_type);
  const mine = post.user_id === user.user_id;

  const vote = async (value) => {
    if (mine || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await api.votePost(post.post_id, post.my_vote === value ? 0 : value);
      onChange?.(res.post);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const answerPoll = async (optionId) => {
    setError("");
    try {
      const res = await api.votePoll(post.post_id, optionId);
      onChange?.(res.post);
    } catch (e) {
      setError(e.message);
    }
  };

  const body = full || post.body.length <= 220 ? post.body : post.body.slice(0, 220).trimEnd() + "…";

  return (
    <article className="card fade-in flex gap-4 !p-5" data-testid="post-card">
      {/* Votes */}
      <div className="flex w-10 shrink-0 flex-col items-center">
        <button
          aria-label="Upvote"
          disabled={mine}
          title={mine ? "You can't vote on your own post" : "Upvote"}
          onClick={() => vote(1)}
          className={`rounded-lg px-2 py-1 text-lg leading-none transition disabled:cursor-not-allowed disabled:opacity-30 ${
            post.my_vote === 1 ? "bg-clay text-white" : "hover:bg-line/60"
          }`}
        >
          ▲
        </button>
        <span className="my-1 font-mono text-sm font-bold" data-testid="score">
          {post.score}
        </span>
        <button
          aria-label="Downvote"
          disabled={mine}
          title={mine ? "You can't vote on your own post" : "Downvote"}
          onClick={() => vote(-1)}
          className={`rounded-lg px-2 py-1 text-lg leading-none transition disabled:cursor-not-allowed disabled:opacity-30 ${
            post.my_vote === -1 ? "bg-ink text-sand" : "hover:bg-line/60"
          }`}
        >
          ▼
        </button>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
          <span className={`rounded-full px-2.5 py-0.5 font-bold ${type.cls}`}>
            {type.icon} {type.label}
          </span>
          {showCommunity && (
            <Link to={`/explore/${post.community_id}`} className="font-bold text-ink hover:underline">
              {post.community_name}
            </Link>
          )}
          <span>
            by <b className="text-ink">{mine ? "you" : post.author_name}</b> · {timeAgo(post.created_at)}
          </span>
          {post.post_type === "question" && post.accepted_comment_id && (
            <span className="rounded-full bg-sea/15 px-2 py-0.5 font-bold text-sea">✓ Answered</span>
          )}
        </div>

        {full ? (
          <h1 className="mt-2 text-3xl font-bold leading-tight">{post.title}</h1>
        ) : (
          <Link to={`/posts/${post.post_id}`} className="mt-1 block text-xl font-bold leading-snug hover:text-clay">
            {post.title}
          </Link>
        )}

        {body && <p className="mt-2 whitespace-pre-line text-ink-soft">{body}</p>}

        {post.media_url && (
          <a href={post.media_url} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-line">
            <img
              src={post.media_url}
              alt=""
              className="max-h-80 w-full object-cover"
              loading="lazy"
              onError={(e) => {
                // Not an image (e.g. a video link): show the link instead
                e.currentTarget.replaceWith(Object.assign(document.createElement("span"), {
                  className: "block px-4 py-3 text-sm font-bold text-clay",
                  textContent: "🔗 Open attached link",
                }));
              }}
            />
          </a>
        )}

        {post.poll && <Poll poll={post.poll} onAnswer={answerPoll} />}

        {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

        {!full && (
          <Link to={`/posts/${post.post_id}`} className="mt-3 inline-block text-sm font-bold text-ink-soft hover:text-ink">
            💬 {post.comment_count} {post.post_type === "question" ? (post.comment_count === 1 ? "answer" : "answers") : post.comment_count === 1 ? "comment" : "comments"}
          </Link>
        )}
      </div>
    </article>
  );
}

function Poll({ poll, onAnswer }) {
  const answered = Boolean(poll.my_option);
  return (
    <div className="mt-4 space-y-2">
      {poll.options.map((o) => {
        const pct = poll.total_votes ? Math.round((o.votes / poll.total_votes) * 100) : 0;
        return (
          <button
            key={o.option_id}
            onClick={() => onAnswer(o.option_id)}
            className={`relative block w-full overflow-hidden rounded-xl border px-4 py-2.5 text-left text-sm transition ${
              o.mine ? "border-clay" : "border-line hover:border-ink"
            }`}
          >
            {answered && <span className="absolute inset-y-0 left-0 bg-clay/15" style={{ width: `${pct}%` }} />}
            <span className="relative flex justify-between gap-3 font-bold">
              <span>
                {o.mine && "✓ "}
                {o.text}
              </span>
              {answered && <span className="font-mono">{pct}%</span>}
            </span>
          </button>
        );
      })}
      <p className="text-xs text-ink-soft">
        {poll.total_votes} vote{poll.total_votes === 1 ? "" : "s"}
        {answered ? " · tap another option to change your vote" : " · vote to see results"}
      </p>
    </div>
  );
}
