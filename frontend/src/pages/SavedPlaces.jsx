import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import CitySearch from "../components/CitySearch.jsx";
import WeatherPanel from "../components/WeatherPanel.jsx";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/ui.jsx";
import { categoryIcon, osmEmbedUrl, osmLink, PLACE_CATEGORIES } from "../utils.js";

export default function SavedPlaces() {
  const { user } = useAuth();
  const [places, setPlaces] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Add-place form state
  const [picked, setPicked] = useState(null);
  const [category, setCategory] = useState("city");
  const [saving, setSaving] = useState(false);

  // Selected place in the list (shows map + weather)
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api
      .getPlaces(user.user_id)
      .then((res) => setPlaces(res.places))
      .catch((e) => {
        setError(e.message);
        setPlaces([]);
      });
  }, [user.user_id]);

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const res = await api.savePlace({
        user_id: user.user_id,
        name: picked.name,
        latitude: picked.latitude,
        longitude: picked.longitude,
        category,
      });
      setPlaces([...places, res.place]);
      setSelected(res.place);
      setNotice(`${picked.name} saved.`);
      setPicked(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (place) => {
    setError("");
    try {
      await api.deletePlace(place.place_id);
      setPlaces(places.filter((p) => p.place_id !== place.place_id));
      if (selected?.place_id === place.place_id) setSelected(null);
      setNotice(`${place.name} removed.`);
    } catch (e) {
      setError(e.message);
    }
  };

  const usedCategories = [...new Set((places || []).map((p) => p.category))];
  const shown = (places || []).filter((p) => filter === "all" || p.category === filter);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <PageHeader eyebrow="Bucket list" title="Saved places" />

      <div className="mb-6 space-y-3">
        <Alert onClose={() => setError("")}>{error}</Alert>
        <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
      </div>

      {/* Add a place */}
      <div className="card mb-10 !p-6">
        <h2 className="mb-4 text-xl font-bold">Save a new place</h2>
        {!picked ? (
          <CitySearch onSelect={setPicked} placeholder="Search a city, monument or spot… e.g. Taj Mahal, Goa" />
        ) : (
          <div className="fade-in space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sand px-4 py-3">
              <div>
                <p className="font-bold">{picked.name}</p>
                <p className="text-sm text-ink-soft">
                  {picked.region} · {picked.latitude.toFixed(3)}, {picked.longitude.toFixed(3)}
                </p>
              </div>
              <button className="text-sm font-bold text-ink-soft hover:text-ink" onClick={() => setPicked(null)}>
                Change
              </button>
            </div>
            <div>
              <p className="label">Category</p>
              <div className="flex flex-wrap gap-2">
                {PLACE_CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCategory(c.value)}
                    className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                      category === c.value ? "border-ink bg-ink text-sand" : "border-line bg-paper hover:border-ink"
                    }`}
                  >
                    {c.icon} {c.label}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "📌 Save place"}
            </button>
          </div>
        )}
      </div>

      {places === null ? (
        <Spinner />
      ) : places.length === 0 ? (
        <EmptyState icon="📍" title="No saved places yet" text="Search for a place above and save it to your bucket list." />
      ) : (
        <div className="grid gap-8 lg:grid-cols-5">
          {/* List */}
          <div className="lg:col-span-2">
            {usedCategories.length > 1 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {["all", ...usedCategories].map((c) => (
                  <button
                    key={c}
                    onClick={() => setFilter(c)}
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      filter === c ? "bg-ink text-sand" : "bg-line/60 text-ink-soft"
                    }`}
                  >
                    {c === "all" ? "All" : `${categoryIcon(c)} ${c}`}
                  </button>
                ))}
              </div>
            )}
            <ul className="space-y-2">
              {shown.map((p) => (
                <li key={p.place_id}>
                  <div
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition ${
                      selected?.place_id === p.place_id ? "border-clay bg-clay/5" : "border-line bg-paper hover:border-ink"
                    }`}
                  >
                    <button className="flex flex-1 items-center gap-3 text-left" onClick={() => setSelected(p)}>
                      <span className="text-2xl">{categoryIcon(p.category)}</span>
                      <span>
                        <span className="block font-bold">{p.name}</span>
                        <span className="block text-xs capitalize text-ink-soft">{p.category}</span>
                      </span>
                    </button>
                    <button
                      className="rounded-full px-2 py-1 text-ink-soft hover:bg-red-50 hover:text-red-700"
                      onClick={() => remove(p)}
                      title="Remove"
                      aria-label={`Remove ${p.name}`}
                    >
                      🗑
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Detail */}
          <div className="lg:col-span-3">
            {selected ? (
              <div className="fade-in space-y-5" key={selected.place_id}>
                <div className="overflow-hidden rounded-2xl border border-line">
                  <iframe
                    title={`Map of ${selected.name}`}
                    src={osmEmbedUrl(selected.latitude, selected.longitude)}
                    className="h-64 w-full"
                    loading="lazy"
                  />
                  <div className="flex items-center justify-between bg-paper px-4 py-2 text-sm">
                    <span className="font-bold">
                      {categoryIcon(selected.category)} {selected.name}
                    </span>
                    <a
                      href={osmLink(selected.latitude, selected.longitude)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-clay hover:underline"
                    >
                      Open in OpenStreetMap ↗
                    </a>
                  </div>
                </div>
                <WeatherPanel latitude={selected.latitude} longitude={selected.longitude} placeName={selected.name} />
              </div>
            ) : (
              <div className="card flex h-full min-h-64 flex-col items-center justify-center text-center text-ink-soft">
                <p className="text-4xl">🗺️</p>
                <p className="mt-2">Pick a place to see it on the map with its weather.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
