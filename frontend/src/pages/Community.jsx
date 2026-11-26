import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api.js";
import PostCard from "../components/PostCard.jsx";
import PostComposer from "../components/PostComposer.jsx";
import { Alert, EmptyState, Spinner } from "../components/ui.jsx";
import { osmLink, POST_TYPES } from "../utils.js";
import { SortPicker } from "./Explore.jsx";

export default function Community() {
  const { communityId } = useParams();
  const location = useLocation();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState(null);
  const [sort, setSort] = useState("hot");
  const [type, setType] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .getCommunity(communityId)
      .then((r) => setCommunity(r.community))
      .catch((e) => (e.message.includes("not found") ? setNotFound(true) : setError(e.message)));
  }, [communityId]);

  useEffect(() => {
    setPosts(null);
    api
      .getCommunityPosts(communityId, sort, type)
      .then((r) => setPosts(r.posts))
      .catch((e) => setError(e.message));
  }, [communityId, sort, type]);

  const toggleJoin = async () => {
    setError("");
    try {
      const r = community.is_member ? await api.leaveCommunity(communityId) : await api.joinCommunity(communityId);
      setCommunity(r.community);
      setNotice(r.message);
    } catch (e) {
      setError(e.message);
    }
  };

  const createPost = async (post) => {
    const r = await api.createPost(communityId, post);
    setPosts((ps) => [r.post, ...(ps || [])]);
    setCommunity((c) => ({ ...c, is_member: true, post_count: c.post_count + 1, member_count: c.is_member ? c.member_count : c.member_count + 1 }));
    setNotice("Posted!");
  };

  const update = (p) => setPosts((ps) => ps.map((x) => (x.post_id === p.post_id ? p : x)));

  if (notFound)
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <EmptyState icon="🧭" title="Community not found" text="It may have been removed." action={<Link to="/explore" className="btn-primary">Back to Explore</Link>} />
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link to="/explore" className="mb-6 inline-block text-sm font-bold text-ink-soft hover:text-ink">
        ← Explore
      </Link>
      <div className="mb-4 space-y-3">
        <Alert onClose={() => setError("")}>{error}</Alert>
        <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
      </div>

      {!community ? (
        !error && <Spinner />
      ) : (
        <>
          <header className="mb-8 overflow-hidden rounded-3xl bg-ink text-sand">
            <div className="flex flex-wrap items-end justify-between gap-6 p-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-saffron">Community</p>
                <h1 className="mt-2 text-5xl font-bold">{community.name}</h1>
                {community.region && <p className="mt-1 text-sand/70">{community.region}</p>}
                {community.description && <p className="mt-3 max-w-lg text-sand/90">{community.description}</p>}
                <p className="mt-4 text-sm text-sand/70">
                  <b className="text-sand">{community.member_count}</b> member{community.member_count === 1 ? "" : "s"} ·{" "}
                  <b className="text-sand">{community.post_count}</b> post{community.post_count === 1 ? "" : "s"}
                  {community.latitude != null && (
                    <>
                      {" · "}
                      <a href={osmLink(community.latitude, community.longitude)} target="_blank" rel="noreferrer" className="font-bold text-saffron hover:underline">
                        map ↗
                      </a>
                    </>
                  )}
                </p>
              </div>
              <button onClick={toggleJoin} className={community.is_member ? "btn border border-sand/30 text-sand hover:bg-sand/10" : "btn-primary"}>
                {community.is_member ? "✓ Joined · Leave" : "+ Join community"}
              </button>
            </div>
          </header>

          <div className="space-y-5">
            <PostComposer communityName={community.name} onSubmit={createPost} />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1">
                <TypeChip active={type === ""} onClick={() => setType("")}>
                  All
                </TypeChip>
                {POST_TYPES.map((t) => (
                  <TypeChip key={t.value} active={type === t.value} onClick={() => setType(t.value)}>
                    {t.icon} {t.label}
                  </TypeChip>
                ))}
              </div>
              <SortPicker sort={sort} setSort={setSort} />
            </div>

            {posts === null ? (
              <Spinner />
            ) : posts.length === 0 ? (
              <EmptyState icon="✍️" title="Nothing here yet" text={`Be the first to share a ${type ? POST_TYPES.find((t) => t.value === type).label.toLowerCase() : "post"} about ${community.name}.`} />
            ) : (
              posts.map((p) => <PostCard key={p.post_id} post={p} onChange={update} />)
            )}
          </div>
        </>
      )}
    </div>
  );
}

function TypeChip({ active, onClick, children }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3 py-1 text-xs font-bold ${active ? "bg-ink text-sand" : "bg-line/60 text-ink-soft hover:text-ink"}`}>
      {children}
    </button>
  );
}
