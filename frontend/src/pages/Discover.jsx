import { useEffect, useState } from "react";
import { api } from "../api.js";
import GuideCard from "../components/GuideCard.jsx";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/ui.jsx";
import { tagLabel } from "../utils.js";

export default function Discover() {
  const [guides, setGuides] = useState(null);
  const [tags, setTags] = useState([]);
  const [tag, setTag] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      api
        .getGuides(tag, search.trim())
        .then((r) => {
          setGuides(r.guides);
          setTags(r.tags);
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [tag, search]);

  const filtering = tag || search.trim();
  const trending = !filtering && guides ? guides.filter((g) => g.trending_rank) : [];
  // Always show 3 featured cards: trending first, then the next most popular guides
  const featured = !filtering && guides ? [...trending, ...guides.filter((g) => !g.trending_rank)].slice(0, 3) : [];
  const rest = guides ? (filtering ? guides : guides.filter((g) => !featured.includes(g))) : [];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <PageHeader eyebrow="Discover" title="Where to next?" />
      <p className="-mt-4 mb-8 max-w-2xl text-ink-soft">
        Hand-picked guides to India's favourite destinations: what to see, when to go, what to eat, and how to get there.
        "Trending" is based on what YatriX travellers are viewing, planning and talking about this week.
      </p>
      <Alert onClose={() => setError("")}>{error}</Alert>

      {guides === null ? (
        !error && <Spinner label="Loading destinations…" />
      ) : (
        <div className="space-y-12">
          {featured.length > 0 && (
            <section>
              <h2 className="mb-4 text-3xl font-bold">{trending.length ? "🔥 Trending this week" : "✨ Featured destinations"}</h2>
              <div className="grid gap-5 md:grid-cols-3">
                {featured.map((g, i) => (
                  <div key={g.guide_id} className={i === 0 ? "md:col-span-2" : ""}>
                    <GuideCard guide={g} size="big" />
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-3xl font-bold">{filtering ? "Results" : "All destinations"}</h2>
              <input
                className="input !w-64 !rounded-full"
                placeholder="Search a destination…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search destinations"
              />
            </div>
            <div className="mb-6 flex flex-wrap gap-2">
              <TagChip active={!tag} onClick={() => setTag("")}>
                All
              </TagChip>
              {tags.map((t) => (
                <TagChip key={t} active={tag === t} onClick={() => setTag(tag === t ? "" : t)}>
                  {tagLabel(t)}
                </TagChip>
              ))}
            </div>
            {rest.length === 0 ? (
              filtering ? (
                <EmptyState icon="🗺️" title="No destinations match" text="Try another search or category." />
              ) : null
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((g) => (
                  <GuideCard key={g.guide_id} guide={g} />
                ))}
              </div>
            )}
          </section>

          <p className="text-center text-xs text-ink-soft">Photos from Wikipedia / Wikimedia Commons; credits on each guide.</p>
        </div>
      )}
    </div>
  );
}

function TagChip({ active, onClick, children }) {
  return (
    <button onClick={onClick} className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${active ? "bg-ink text-sand" : "bg-line/60 text-ink-soft hover:text-ink"}`}>
      {children}
    </button>
  );
}
