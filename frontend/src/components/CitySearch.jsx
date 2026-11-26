import { useEffect, useRef, useState } from "react";
import { geocode } from "../utils.js";

// Text box that suggests real places as you type and returns the picked one
// as { name, region, latitude, longitude } via onSelect.
export default function CitySearch({ onSelect, placeholder = "Search a city or place…", autoFocus }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Debounced search
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setError("");
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const found = await geocode(q);
        setResults(found);
        setError(found.length ? "" : "No places found.");
      } catch (e) {
        setError(e.message);
        setResults([]);
      } finally {
        setLoading(false);
        setOpen(true);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  // Close the dropdown when clicking outside
  useEffect(() => {
    const close = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const pick = (place) => {
    onSelect(place);
    setQuery("");
    setResults([]);
    setOpen(false);
  };

  return (
    <div className="relative" ref={boxRef}>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft">🔍</span>
        <input
          className="input !pl-11"
          value={query}
          autoFocus={autoFocus}
          placeholder={placeholder}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
        />
        {loading && (
          <span className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-line border-t-clay" />
        )}
      </div>

      {open && (results.length > 0 || error) && (
        <ul className="fade-in absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-line bg-paper shadow-lg">
          {error && <li className="px-4 py-3 text-sm text-ink-soft">{error}</li>}
          {results.map((r) => (
            <li key={`${r.latitude},${r.longitude}`}>
              <button
                type="button"
                className="flex w-full items-baseline justify-between gap-3 px-4 py-3 text-left hover:bg-sand"
                onClick={() => pick(r)}
              >
                <span className="font-bold">{r.name}</span>
                <span className="truncate text-xs text-ink-soft">{r.region}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
