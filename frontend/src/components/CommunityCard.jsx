import { Link } from "react-router-dom";
import { timeAgo } from "../utils.js";

export default function CommunityCard({ community, compact = false }) {
  const initials = community.name.slice(0, 2).toUpperCase();
  return (
    <Link
      to={`/explore/${community.community_id}`}
      className={`card flex items-center gap-4 transition hover:-translate-y-0.5 hover:border-ink ${compact ? "!p-3" : "!p-5"}`}
    >
      <span className={`grid shrink-0 place-items-center rounded-2xl bg-ink font-mono font-bold text-saffron ${compact ? "h-10 w-10 text-sm" : "h-14 w-14 text-lg"}`}>
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-bold">
          <span className="truncate">{community.name}</span>
          {community.is_member && <span className="rounded-full bg-sea/15 px-2 py-0.5 text-[10px] font-bold uppercase text-sea">Joined</span>}
        </p>
        {!compact && community.region && <p className="truncate text-sm text-ink-soft">{community.region}</p>}
        <p className="mt-0.5 text-xs text-ink-soft">
          {community.member_count} member{community.member_count === 1 ? "" : "s"} · {community.post_count} post{community.post_count === 1 ? "" : "s"}
          {community.last_activity && !compact && ` · active ${timeAgo(community.last_activity)}`}
        </p>
      </div>
    </Link>
  );
}
