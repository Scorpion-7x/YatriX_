import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import BoardingPass from "../components/BoardingPass.jsx";
import GuideCard from "../components/GuideCard.jsx";
import { Alert, EmptyState, Spinner } from "../components/ui.jsx";
import { categoryIcon, tripStatus } from "../utils.js";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState(null);
  const [places, setPlaces] = useState([]);
  const [guides, setGuides] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getTrips(user.user_id), api.getPlaces(user.user_id)])
      .then(([t, p]) => {
        setTrips(t.trips);
        setPlaces(p.places);
      })
      .catch((e) => {
        setError(e.message);
        setTrips([]);
      });
    api
      .getGuides()
      .then((r) => setGuides(r.guides.slice(0, 3)))
      .catch(() => {}); // the dashboard still works without guides
  }, [user.user_id]);

  const active = (trips || [])
    .filter((t) => tripStatus(t) !== "completed")
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
  const next = active[0];
  const counts = {
    total: trips?.length || 0,
    upcoming: (trips || []).filter((t) => tripStatus(t) === "upcoming").length,
    completed: (trips || []).filter((t) => tripStatus(t) === "completed").length,
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">{greeting()}</p>
          <h1 className="text-4xl font-bold md:text-5xl">Hey {user.name.split(" ")[0]}, where to next?</h1>
        </div>
        <Link to="/trips/new" className="btn-primary">
          + Plan a trip
        </Link>
      </div>

      <Alert>{error}</Alert>

      {trips === null ? (
        <Spinner />
      ) : (
        <div className="space-y-10">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Total trips" value={counts.total} />
            <StatCard label="Upcoming" value={counts.upcoming} accent />
            <StatCard label="Completed" value={counts.completed} />
            <StatCard label="Saved places" value={places.length} />
          </div>

          {/* Next trip */}
          <section>
            <h2 className="mb-4 text-2xl font-bold">Your next journey</h2>
            {next ? (
              <BoardingPass trip={next} large />
            ) : (
              <EmptyState
                icon="🧳"
                title="No trips planned yet"
                text="Plan your first trip and it'll show up here as a boarding pass."
                action={
                  <Link to="/trips/new" className="btn-primary">
                    Plan a trip
                  </Link>
                }
              />
            )}
          </section>

          <div className="grid gap-8 lg:grid-cols-3">
            <section className="min-w-0 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Coming up</h2>
                <Link to="/trips" className="text-sm font-bold text-clay hover:underline">
                  All trips →
                </Link>
              </div>
              {active.length > 1 ? (
                <div className="space-y-3">
                  {active.slice(1, 4).map((t) => (
                    <BoardingPass key={t.trip_id} trip={t} />
                  ))}
                </div>
              ) : (
                <p className="card text-ink-soft">Nothing else on the calendar.</p>
              )}
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Saved places</h2>
                <Link to="/places" className="text-sm font-bold text-clay hover:underline">
                  Manage →
                </Link>
              </div>
              <div className="card !p-0">
                {places.length ? (
                  <ul className="divide-y divide-line">
                    {places.slice(0, 5).map((p) => (
                      <li key={p.place_id} className="flex items-center gap-3 px-5 py-3">
                        <span className="text-2xl">{categoryIcon(p.category)}</span>
                        <div>
                          <p className="font-bold">{p.name}</p>
                          <p className="text-xs capitalize text-ink-soft">{p.category}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="p-5 text-ink-soft">No saved places yet.</p>
                )}
              </div>
            </section>
          </div>

          {guides.length > 0 && (
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">{guides.some((g) => g.trending_rank) ? "🔥 Trending destinations" : "✨ Get inspired"}</h2>
                <Link to="/discover" className="text-sm font-bold text-clay hover:underline">
                  Discover more →
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                {guides.map((g) => (
                  <GuideCard key={g.guide_id} guide={g} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className={`rounded-2xl border p-5 ${accent ? "border-clay bg-clay text-white" : "border-line bg-paper"}`}>
      <p className={`text-xs font-bold uppercase tracking-wider ${accent ? "text-white/80" : "text-ink-soft"}`}>{label}</p>
      <p className="mt-1 font-display text-4xl font-bold">{value}</p>
    </div>
  );
}
