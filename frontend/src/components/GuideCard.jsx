import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatINR, tagLabel } from "../utils.js";

// Photo with a graceful fallback when it's missing or fails to load
// Photos the browser looked up itself, shared by every card (title -> url or null)
const wikiCache = new Map();

// If the backend couldn't get a photo from Wikipedia, ask Wikipedia straight from the browser
function fetchWikiPhoto(title, width) {
  const key = `${title}|${width}`;
  if (!wikiCache.has(key)) {
    const params = new URLSearchParams({
      action: "query", prop: "pageimages", piprop: "thumbnail", pithumbsize: String(width),
      titles: title, redirects: "1", format: "json", formatversion: "2", origin: "*",
    });
    wikiCache.set(
      key,
      fetch(`https://en.wikipedia.org/w/api.php?${params}`)
        .then((r) => r.json())
        .then((d) => d?.query?.pages?.[0]?.thumbnail?.source || null)
        .catch(() => null)
    );
  }
  return wikiCache.get(key);
}

export function Photo({ src, alt, className = "", label, wikiTitle, width = 640 }) {
  const [url, setUrl] = useState(src || null);
  const triedWiki = useRef(false);

  useEffect(() => {
    setUrl(src || null);
    triedWiki.current = false;
  }, [src]);

  // No photo from the backend (or it didn't load): try Wikipedia once, straight from the browser
  useEffect(() => {
    if (url || triedWiki.current || !wikiTitle) return;
    triedWiki.current = true;
    let alive = true;
    fetchWikiPhoto(wikiTitle, width).then((found) => alive && found && setUrl(found));
    return () => {
      alive = false;
    };
  }, [url, wikiTitle, width]);

  if (!url)
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-sea to-ink text-sand ${className}`} aria-label={alt}>
        <span className="px-4 text-center font-display text-2xl font-bold opacity-80">{label || alt}</span>
      </div>
    );
  return (
    <img
      src={url}
      alt={alt}
      className={`object-cover ${className}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setUrl(null)}
    />
  );
}

export default function GuideCard({ guide, size = "normal" }) {
  const big = size === "big";
  return (
    <Link
      to={`/discover/${guide.guide_id}`}
      className="group relative block overflow-hidden rounded-3xl border border-line bg-paper transition hover:-translate-y-1 hover:shadow-xl"
      data-testid="guide-card"
    >
      <div className="relative">
        <Photo src={big ? guide.image_url : guide.thumb_url || guide.image_url} wikiTitle={guide.wiki_title} width={big ? 1280 : 640} alt={guide.name} className={`w-full ${big ? "h-80" : "h-48"}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
        {guide.trending_rank && (
          <span className="absolute left-4 top-4 rounded-full bg-clay px-3 py-1 text-xs font-bold text-white shadow">
            🔥 #{guide.trending_rank} Trending
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-5 text-sand">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-saffron">{guide.region}</p>
          <h3 className={`font-display font-bold leading-tight ${big ? "text-4xl" : "text-2xl"}`}>{guide.name}</h3>
          {big && <p className="mt-1 max-w-md text-sand/90">{guide.tagline}</p>}
        </div>
      </div>
      {!big && (
        <div className="space-y-3 p-5">
          <p className="text-sm text-ink-soft">{guide.tagline}</p>
          <div className="flex flex-wrap gap-1.5">
            {guide.tags.map((t) => (
              <span key={t} className="rounded-full bg-line/60 px-2.5 py-0.5 text-xs font-bold">
                {tagLabel(t)}
              </span>
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs">
            <div>
              <dt className="font-bold uppercase tracking-wider text-ink-soft">Ideal stay</dt>
              <dd className="mt-0.5 font-bold">{guide.ideal_days}</dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wider text-ink-soft">Budget / day</dt>
              <dd className="mt-0.5 font-bold">
                {formatINR(guide.budget_min)}–{formatINR(guide.budget_max)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </Link>
  );
}
