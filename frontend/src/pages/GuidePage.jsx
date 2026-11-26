import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import GuideCard, { Photo } from "../components/GuideCard.jsx";
import { Alert, EmptyState, Spinner } from "../components/ui.jsx";
import { activityIcon, ATTRACTION_TO_PLACE, formatINR, osmLink, tagLabel, wikiLink } from "../utils.js";

export default function GuidePage() {
  const { guideId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [saved, setSaved] = useState({});

  useEffect(() => {
    setData(null);
    window.scrollTo(0, 0);
    api
      .getGuide(guideId)
      .then(setData)
      .catch((e) => (e.message.includes("not found") ? setNotFound(true) : setError(e.message)));
  }, [guideId]);

  const savePlace = async (a) => {
    setError("");
    try {
      await api.savePlace({
        name: a.name,
        latitude: a.latitude,
        longitude: a.longitude,
        category: ATTRACTION_TO_PLACE[a.category] || "other",
      });
      setSaved((s) => ({ ...s, [a.attraction_id]: true }));
      setNotice(`${a.name} added to your Saved Places.`);
    } catch (e) {
      if (e.message.includes("already saved")) setSaved((s) => ({ ...s, [a.attraction_id]: true }));
      setError(e.message);
    }
  };

  const joinCommunity = async () => {
    try {
      const r = await api.joinCommunity(data.community.community_id);
      setData((d) => ({ ...d, community: { ...d.community, is_member: true, member_count: r.community.member_count } }));
      setNotice(r.message);
    } catch (e) {
      setError(e.message);
    }
  };

  if (notFound)
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <EmptyState icon="🧭" title="Guide not found" action={<Link to="/discover" className="btn-primary">Back to Discover</Link>} />
      </div>
    );
  if (!data)
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Alert>{error}</Alert>
        {!error && <Spinner label="Opening the guide…" />}
      </div>
    );

  const { guide, attractions, community, stats, similar } = data;
  const credits = [guide, ...attractions].filter((x) => x.image_url && x.wiki_title);

  return (
    <article>
      {/* Hero */}
      <header className="relative">
        <Photo src={guide.image_url} wikiTitle={guide.wiki_title} width={1280} alt={guide.name} className="h-[26rem] w-full md:h-[32rem]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-4xl px-5 pb-10 text-sand">
            <Link to="/discover" className="mb-4 inline-block text-sm font-bold text-sand/80 hover:text-sand">
              ← All destinations
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-saffron">{guide.region}</p>
            <h1 className="mt-2 text-5xl font-bold leading-none md:text-7xl">{guide.name}</h1>
            <p className="mt-3 max-w-xl text-lg text-sand/90">{guide.tagline}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {guide.tags.map((t) => (
                <span key={t} className="rounded-full bg-sand/15 px-3 py-1 text-xs font-bold backdrop-blur">
                  {tagLabel(t)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5">
        {/* Quick facts */}
        <dl className="relative -mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-lg md:grid-cols-4">
          <Fact label="Best time" value={guide.best_time} />
          <Fact label="Ideal stay" value={guide.ideal_days} />
          <Fact label="Budget / person / day" value={`${formatINR(guide.budget_min)} – ${formatINR(guide.budget_max)}`} />
          <Fact
            label="On YatriX"
            value={`${stats.upcoming_trips} upcoming trip${stats.upcoming_trips === 1 ? "" : "s"} · ${stats.viewers_this_week} viewer${stats.viewers_this_week === 1 ? "" : "s"} this week`}
          />
        </dl>

        <div className="mt-6 space-y-3">
          <Alert onClose={() => setError("")}>{error}</Alert>
          <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
        </div>

        {/* CTA */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => navigate("/trips/new", { state: { destination: guide.name } })}>
            ✈ Plan a trip to {guide.name}
          </button>
          <a className="btn-ghost" href={osmLink(guide.latitude, guide.longitude)} target="_blank" rel="noreferrer">
            🗺️ View on map
          </a>
        </div>

        {/* Overview */}
        <section className="mt-12">
          <p className="eyebrow mb-3">Overview</p>
          {guide.overview.split("\n\n").map((para, i) => (
            <p key={i} className={`mb-4 leading-relaxed ${i === 0 ? "text-xl text-ink first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:font-bold first-letter:leading-none first-letter:text-clay" : "text-lg text-ink-soft"}`}>
              {para}
            </p>
          ))}
        </section>

        {/* Places to visit */}
        <section className="mt-12">
          <p className="eyebrow mb-2">Where to go</p>
          <h2 className="mb-6 text-4xl font-bold">Top places to visit</h2>
          <ol className="space-y-6">
            {attractions.map((a) => (
              <li key={a.attraction_id} className="card grid gap-0 overflow-hidden !p-0 md:grid-cols-5" data-testid="attraction">
                <div className="relative md:col-span-2">
                  <Photo src={a.thumb_url || a.image_url} wikiTitle={a.wiki_title} alt={a.name} label={`${activityIcon(a.category)} ${a.name}`} className="h-56 w-full md:h-full" />
                  <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-clay font-mono font-bold text-white shadow">
                    {a.position}
                  </span>
                </div>
                <div className="p-6 md:col-span-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                    {activityIcon(a.category)} {a.category}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold">{a.name}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{a.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {a.latitude != null && (
                      <>
                        <button className="btn-dark !px-4 !py-1.5 !text-xs" disabled={saved[a.attraction_id]} onClick={() => savePlace(a)}>
                          {saved[a.attraction_id] ? "✓ Saved" : "📌 Save place"}
                        </button>
                        <a className="btn-ghost !px-4 !py-1.5 !text-xs" href={osmLink(a.latitude, a.longitude)} target="_blank" rel="noreferrer">
                          Map ↗
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Food + tips */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl bg-saffron/15 p-7">
            <h2 className="text-3xl font-bold">🍽️ Food to try</h2>
            <ul className="mt-4 space-y-2">
              {guide.food.map((f) => (
                <li key={f} className="flex items-start gap-2 text-lg">
                  <span className="text-clay">◆</span> {f}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl bg-sea/10 p-7">
            <h2 className="text-3xl font-bold">💡 Local tips</h2>
            <ul className="mt-4 space-y-3">
              {guide.tips.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="text-sea">✓</span> {t}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* How to reach */}
        <section className="mt-12">
          <h2 className="mb-4 text-3xl font-bold">🚆 How to reach</h2>
          <ul className="space-y-3">
            {guide.how_to_reach.map((h) => {
              const [mode, ...rest] = h.split(":");
              return (
                <li key={h} className="rounded-2xl border border-line bg-paper px-5 py-4">
                  {rest.length ? (
                    <>
                      <b>{mode}:</b>
                      {rest.join(":")}
                    </>
                  ) : (
                    h
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Community */}
        {community && (
          <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink p-7 text-sand">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-saffron">Ask people who've been there</p>
              <p className="mt-1 font-display text-3xl font-bold">{community.name} community</p>
              <p className="text-sand/70">
                {community.member_count} member{community.member_count === 1 ? "" : "s"} · {community.post_count} post
                {community.post_count === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex gap-2">
              {!community.is_member && (
                <button className="btn-primary" onClick={joinCommunity}>
                  + Join
                </button>
              )}
              <Link to={`/explore/${community.community_id}`} className="btn border border-sand/30 text-sand hover:bg-sand/10">
                Open community →
              </Link>
            </div>
          </section>
        )}

        {/* Similar */}
        {similar.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-3xl font-bold">You might also like</h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {similar.map((g) => (
                <GuideCard key={g.guide_id} guide={g} />
              ))}
            </div>
          </section>
        )}

        {credits.length > 0 && (
          <p className="mb-4 mt-12 text-xs text-ink-soft">
            Photos via Wikipedia / Wikimedia Commons:{" "}
            {credits.map((c, i) => (
              <span key={c.wiki_title}>
                <a href={wikiLink(c.wiki_title)} target="_blank" rel="noreferrer" className="underline hover:text-ink">
                  {c.name}
                </a>
                {i < credits.length - 1 ? ", " : ""}
              </span>
            ))}
            . Check each image's Commons page for author and licence.
          </p>
        )}
      </div>
    </article>
  );
}

function Fact({ label, value }) {
  return (
    <div className="bg-paper px-5 py-4">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">{label}</dt>
      <dd className="mt-1 font-bold leading-snug">{value}</dd>
    </div>
  );
}
