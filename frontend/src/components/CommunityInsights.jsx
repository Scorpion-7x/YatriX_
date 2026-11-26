import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { MiniList } from "../pages/Explore.jsx";
import { Alert, Spinner } from "./ui.jsx";

// Trip page tab: what the community says about this trip's destination.
export default function CommunityInsights({ trip }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .getDestinationInsights(trip.destination)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [trip.destination]);

  const start = async () => {
    setBusy(true);
    try {
      const r = await api.createCommunity({
        name: trip.destination,
        latitude: trip.dest_latitude ?? undefined,
        longitude: trip.dest_longitude ?? undefined,
      });
      navigate(`/explore/${r.community.community_id}`, { state: { notice: r.message } });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner label="Asking fellow travellers…" />;

  if (!data.community)
    return (
      <div className="card flex flex-col items-center py-12 text-center">
        <p className="text-5xl">👥</p>
        <h3 className="mt-3 text-2xl font-bold">No {trip.destination} community yet</h3>
        <p className="mt-2 max-w-sm text-ink-soft">Start one so travellers can share tips, hidden gems and live updates about {trip.destination}.</p>
        <button className="btn-primary mt-6" onClick={start} disabled={busy}>
          {busy ? "Creating…" : `Start the ${trip.destination} community`}
        </button>
      </div>
    );

  const c = data.community;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-6 py-5 text-sand">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-saffron">From the community</p>
          <p className="font-display text-2xl font-bold">{c.name}</p>
          <p className="text-sm text-sand/70">
            {c.member_count} member{c.member_count === 1 ? "" : "s"} · {c.post_count} post{c.post_count === 1 ? "" : "s"}
          </p>
        </div>
        <Link to={`/explore/${c.community_id}`} className="btn-primary">
          {c.is_member ? "Open community →" : "Join & ask a question →"}
        </Link>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <MiniList title="💎 Hidden gems" posts={data.gems} empty="No hidden gems yet. Share one after your trip!" />
        <MiniList title="📢 Recent updates" posts={data.updates} empty="No updates in the last 30 days." />
        <MiniList title="💡 Top tips" posts={data.tips} empty="No tips yet." />
        <MiniList title="❓ Questions" posts={data.questions} empty="No questions yet. Ask the first one." />
      </div>
    </div>
  );
}
