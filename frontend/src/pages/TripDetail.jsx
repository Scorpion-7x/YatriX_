import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import BoardingPass from "../components/BoardingPass.jsx";
import TripForm from "../components/TripForm.jsx";
import WeatherPanel from "../components/WeatherPanel.jsx";
import { Alert, EmptyState, Spinner } from "../components/ui.jsx";
import { geocode, osmLink } from "../utils.js";

export default function TripDetail() {
  const { tripId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [trip, setTrip] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.created ? "Trip created! Have a great journey." : "");
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [geo, setGeo] = useState(undefined); // undefined = loading, null = not found

  useEffect(() => {
    api
      .getTrip(user.user_id, tripId)
      .then((res) => setTrip(res.trip))
      .catch((e) => (e.message.includes("not found") ? setNotFound(true) : setError(e.message)));
  }, [user.user_id, tripId]);

  // Look up the destination's coordinates for weather + map
  useEffect(() => {
    if (!trip) return;
    setGeo(undefined);
    geocode(trip.destination, 1)
      .then((r) => setGeo(r[0] || null))
      .catch(() => setGeo(null));
  }, [trip?.destination]);

  const save = async (changes) => {
    const res = await api.updateTrip(trip.trip_id, changes);
    setTrip(res.trip);
    setEditing(false);
    setNotice("Trip updated.");
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.deleteTrip(trip.trip_id);
      navigate("/trips", { replace: true });
    } catch (e) {
      setError(e.message);
      setDeleting(false);
    }
  };

  if (notFound)
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <EmptyState icon="🧭" title="Trip not found" text="It may have been deleted." action={<Link to="/trips" className="btn-primary">Back to trips</Link>} />
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Link to="/trips" className="mb-6 inline-block text-sm font-bold text-ink-soft hover:text-ink">
        ← All trips
      </Link>

      <div className="space-y-4">
        <Alert>{error}</Alert>
        <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
      </div>

      {!trip ? (
        !error && <Spinner />
      ) : (
        <div className="mt-4 space-y-10">
          {editing ? (
            <div className="card fade-in !p-8">
              <h2 className="mb-6 text-3xl font-bold">Edit trip</h2>
              <TripForm initial={trip} submitLabel="Save changes" onSubmit={save} onCancel={() => setEditing(false)} />
            </div>
          ) : (
            <>
              <BoardingPass trip={trip} asLink={false} large />
              <div className="flex flex-wrap gap-3">
                <button className="btn-dark" onClick={() => setEditing(true)}>
                  ✏️ Edit trip
                </button>
                {!confirmDelete ? (
                  <button className="btn-danger" onClick={() => setConfirmDelete(true)}>
                    Delete trip
                  </button>
                ) : (
                  <div className="fade-in flex flex-wrap items-center gap-2 rounded-full border border-red-200 bg-red-50 py-1 pl-4 pr-1">
                    <span className="text-sm text-red-800">Delete this trip for good?</span>
                    <button className="btn !bg-red-600 !py-1.5 text-white" onClick={remove} disabled={deleting}>
                      {deleting ? "Deleting…" : "Yes, delete"}
                    </button>
                    <button className="btn !py-1.5" onClick={() => setConfirmDelete(false)}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          <section>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-3xl font-bold">Weather at {trip.destination}</h2>
              {geo && (
                <a href={osmLink(geo.latitude, geo.longitude)} target="_blank" rel="noreferrer" className="text-sm font-bold text-clay hover:underline">
                  {geo.name}, {geo.region} · open map ↗
                </a>
              )}
            </div>
            {geo === undefined && <Spinner label="Finding destination…" />}
            {geo === null && (
              <Alert type="info">Couldn't find "{trip.destination}" on the map, so weather isn't available for it.</Alert>
            )}
            {geo && (
              <>
                <WeatherPanel
                  latitude={geo.latitude}
                  longitude={geo.longitude}
                  placeName={geo.name}
                  highlightFrom={trip.start_date}
                  highlightTo={trip.end_date}
                />
                <p className="mt-3 text-xs text-ink-soft">Forecast covers the next 7 days. Days inside your trip are outlined.</p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
