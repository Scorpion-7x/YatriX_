import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import CitySearch from "../components/CitySearch.jsx";
import CommunityCard from "../components/CommunityCard.jsx";
import PostCard from "../components/PostCard.jsx";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/ui.jsx";

const TABS = [
  { id: "foryou", label: "For you" },
  { id: "trending", label: "Trending" },
  { id: "communities", label: "Communities" },
];

export default function Explore() {
  const [tab, setTab] = useState("foryou");
  const [recs, setRecs] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getRecommendations().then(setRecs).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <PageHeader eyebrow="Explore" title="Traveller communities" />
      <Alert onClose={() => setError("")}>{error}</Alert>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <div className="flex flex-wrap gap-1 rounded-full border border-line bg-paper p-1" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-bold transition ${tab === t.id ? "bg-ink text-sand" : "text-ink-soft hover:text-ink"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {tab === "foryou" && <Feed scope="joined" onBrowse={() => setTab("communities")} />}
          {tab === "trending" && <Feed scope="all" />}
          {tab === "communities" && <Communities />}
        </div>

        <aside className="space-y-6">
          <Recommendations recs={recs} />
        </aside>
      </div>
    </div>
  );
}

function Feed({ scope, onBrowse }) {
  const [sort, setSort] = useState("hot");
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setPosts(null);
    api
      .getFeed(scope, sort)
      .then((r) => setPosts(r.posts))
      .catch((e) => setError(e.message));
  }, [scope, sort]);

  const update = (p) => setPosts((ps) => ps.map((x) => (x.post_id === p.post_id ? p : x)));

  return (
    <div className="space-y-4">
      <SortPicker sort={sort} setSort={setSort} />
      <Alert>{error}</Alert>
      {posts === null ? (
        !error && <Spinner />
      ) : posts.length === 0 ? (
        scope === "joined" ? (
          <EmptyState
            icon="🧭"
            title="Your feed is empty"
            text="Join communities for places you love or plan to visit, and their posts will show up here."
            action={
              <button className="btn-primary" onClick={onBrowse}>
                Browse communities
              </button>
            }
          />
        ) : (
          <EmptyState icon="🌏" title="No posts yet" text="Be the first to share something in a community." />
        )
      ) : (
        posts.map((p) => <PostCard key={p.post_id} post={p} onChange={update} showCommunity />)
      )}
    </div>
  );
}

export function SortPicker({ sort, setSort }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-bold text-ink-soft">Sort:</span>
      {[
        ["hot", "🔥 Hot"],
        ["new", "🆕 New"],
        ["top", "⭐ Top"],
      ].map(([v, l]) => (
        <button
          key={v}
          onClick={() => setSort(v)}
          className={`rounded-full px-3 py-1 font-bold ${sort === v ? "bg-clay text-white" : "bg-line/60 text-ink-soft hover:text-ink"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function Communities() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      api
        .getCommunities(search.trim())
        .then((r) => setList(r.communities))
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  const create = async (place) => {
    setError("");
    try {
      const res = await api.createCommunity({
        name: place.name,
        region: place.region,
        latitude: place.latitude,
        longitude: place.longitude,
      });
      navigate(`/explore/${res.community.community_id}`, { state: { notice: res.message } });
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className="input flex-1 !rounded-full" placeholder="Search communities…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn-dark" onClick={() => setCreating(!creating)}>
          {creating ? "Close" : "+ New community"}
        </button>
      </div>
      {creating && (
        <div className="card fade-in space-y-3 !p-5">
          <p className="font-bold">Start a community for a destination</p>
          <CitySearch onSelect={create} placeholder="Search a city or place…" autoFocus />
          <p className="text-xs text-ink-soft">If a community for that place already exists, you'll just join it.</p>
        </div>
      )}
      <Alert>{error}</Alert>
      {list === null ? (
        <Spinner />
      ) : list.length === 0 ? (
        <p className="card text-center text-ink-soft">No communities match “{search}”. Start one above!</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2" data-testid="community-grid">
          {list.map((c) => (
            <CommunityCard key={c.community_id} community={c} />
          ))}
        </div>
      )}
    </div>
  );
}

function Recommendations({ recs }) {
  if (!recs) return <Spinner label="Finding recommendations…" />;
  return (
    <>
      {(recs.for_your_trips.length > 0 || recs.start_community.length > 0) && (
        <section className="rounded-2xl border border-clay/40 bg-clay/5 p-5">
          <h3 className="text-lg font-bold">For your upcoming trips</h3>
          <div className="mt-3 space-y-2">
            {recs.for_your_trips.map((c) => (
              <CommunityCard key={c.community_id} community={c} compact />
            ))}
            {recs.start_community.map((name) => (
              <p key={name} className="text-sm text-ink-soft">
                No community for <b className="text-ink">{name}</b> yet. Start it from the Communities tab.
              </p>
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 className="mb-3 text-lg font-bold">🔥 Trending places</h3>
        <div className="space-y-2">
          {recs.trending.map((c) => (
            <CommunityCard key={c.community_id} community={c} compact />
          ))}
        </div>
      </section>

      <MiniList title="💎 Hidden gems" posts={recs.hidden_gems} empty="No hidden gems shared yet." />
      <MiniList title="📢 Latest updates" posts={recs.latest_updates} empty="No recent updates from your places." />
    </>
  );
}

export function MiniList({ title, posts, empty }) {
  return (
    <section>
      <h3 className="mb-3 text-lg font-bold">{title}</h3>
      {posts.length === 0 ? (
        <p className="text-sm text-ink-soft">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {posts.map((p) => (
            <li key={p.post_id}>
              <Link to={`/posts/${p.post_id}`} className="block rounded-xl border border-line bg-paper px-4 py-3 hover:border-ink">
                <p className="font-bold leading-snug">{p.title}</p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {p.community_name} · ▲ {p.score} · 💬 {p.comment_count}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
