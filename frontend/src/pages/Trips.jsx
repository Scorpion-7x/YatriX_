import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import BoardingPass from "../components/BoardingPass.jsx";
import TripForm from "../components/TripForm.jsx";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/ui.jsx";
import { tripStatus } from "../utils.js";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "On the road" },
  { value: "completed", label: "Completed" },
];

export function TripsList() {
  const { user } = useAuth();
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .getTrips(user.user_id)
      .then((res) => setTrips(res.trips))
      .catch((e) => {
        setError(e.message);
        setTrips([]);
      });
  }, [user.user_id]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (trips || [])
      .filter((t) => filter === "all" || tripStatus(t) === filter)
      .filter((t) => !q || t.destination.toLowerCase().includes(q) || t.start_location.toLowerCase().includes(q))
      .sort((a, b) => b.start_date.localeCompare(a.start_date));
  }, [trips, filter, search]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <PageHeader eyebrow="Trips" title="My trips">
        <Link to="/trips/new" className="btn-primary">
          + Plan a trip
        </Link>
      </PageHeader>

      <Alert>{error}</Alert>

      {trips === null ? (
        <Spinner />
      ) : trips.length === 0 ? (
        <EmptyState
          icon="🗺️"
          title="Your passport is empty"
          text="Plan your first trip to get started."
          action={<Link to="/trips/new" className="btn-primary">Plan a trip</Link>}
        />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1 rounded-full border border-line bg-paper p-1">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                    filter === f.value ? "bg-ink text-sand" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <input
              className="input !w-auto flex-1 !rounded-full"
              placeholder="Search by city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {shown.length ? (
            <div className="space-y-3">
              {shown.map((t) => (
                <BoardingPass key={t.trip_id} trip={t} />
              ))}
            </div>
          ) : (
            <p className="card text-center text-ink-soft">No trips match this filter.</p>
          )}
        </>
      )}
    </div>
  );
}

export function NewTrip() {
  const { user } = useAuth();
  const navigate = useNavigate();
  // "Plan a trip to X" from a Discover guide pre-fills the destination
  const prefill = useLocation().state?.destination;

  const create = async (trip) => {
    const res = await api.createTrip({ user_id: user.user_id, ...trip });
    navigate(`/trips/${res.trip.trip_id}`, { state: { created: true } });
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <PageHeader eyebrow="New trip" title="Where are you headed?" />
      <div className="card !p-8">
        <TripForm initial={prefill ? { destination: prefill } : {}} submitLabel="Create trip ✈" onSubmit={create} onCancel={() => navigate(-1)} />
      </div>
    </div>
  );
}
