import { useState } from "react";
import { Spinner } from "./ui.jsx";

// Shows the result of GET /api/trip-plans/{id}/adaptive.
// Swap / replace suggestions get an "Apply" button; onApply(suggestion) returns a promise.
export default function AdaptiveBanner({ data, loading, error, onApply }) {
  const [busy, setBusy] = useState(null);

  if (loading) return <Spinner label="Checking the forecast for your trip days…" />;
  if (error) return <p className="rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink-soft">⚠️ {error}</p>;
  if (!data) return null;

  if (data.status !== "alerts") {
    const style =
      data.status === "clear" ? "border-sea/30 bg-sea/10 text-sea" : "border-saffron/40 bg-saffron/10 text-amber-900";
    const icon = data.status === "clear" ? "✅" : "🗓️";
    return (
      <div className={`fade-in rounded-xl border px-4 py-3 text-sm font-medium ${style}`}>
        {icon} {data.message}
      </div>
    );
  }

  const apply = async (s, key) => {
    setBusy(key);
    try {
      await onApply(s);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="fade-in space-y-3">
      <p className="font-bold text-clay-dark">⚠️ {data.message}</p>
      {data.alerts.map((a) => (
        <div
          key={a.day_number}
          className={`rounded-2xl border p-4 ${a.severity === "high" ? "border-red-200 bg-red-50/70" : "border-saffron/50 bg-saffron/10"}`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-bold">
              Day {a.day_number} · {a.reason}
            </p>
            <span className="font-mono text-xs uppercase text-ink-soft">{a.date}</span>
          </div>
          {a.affected_items.length > 0 ? (
            <p className="mt-1 text-sm text-ink-soft">
              Outdoor plans affected: {a.affected_items.map((i) => i.title).join(", ")}
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-soft">No outdoor plans on this day. You're all set.</p>
          )}
          {a.suggestions.length > 0 && (
            <ul className="mt-3 space-y-2">
              {a.suggestions.map((s, i) => {
                const key = `${a.day_number}-${i}`;
                const actionable = Boolean(onApply) && (s.type === "swap" || s.type === "replace");
                return (
                  <li key={key} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2 text-sm">
                    <span>
                      {actionable ? "🔁" : "💡"} {s.text}
                    </span>
                    {actionable && (
                      <button className="btn-dark !px-4 !py-1.5 !text-xs" disabled={busy !== null} onClick={() => apply(s, key)}>
                        {busy === key ? "Applying…" : "Apply"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
