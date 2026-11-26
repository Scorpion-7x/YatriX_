import { formatINR, osmDirectionsLink } from "../utils.js";

const BAR_COLORS = ["bg-ink", "bg-clay", "bg-saffron", "bg-sea", "bg-ink-soft"];

export default function BudgetRoute({ trip, budget, transport, onEdit }) {
  const directions = osmDirectionsLink(trip);

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Budget */}
      <section className="card lg:col-span-3">
        <h3 className="text-2xl font-bold">Budget plan</h3>
        {!budget ? (
          <div className="mt-4 text-ink-soft">
            <p>Add a total budget to see how to split it across travel, stay, food and activities.</p>
            {onEdit && (
              <button className="btn-ghost mt-4" onClick={onEdit}>
                Add a budget
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            <div className="flex flex-wrap items-end gap-6">
              <div>
                <p className="label">Total</p>
                <p className="font-display text-4xl font-bold">{formatINR(budget.total)}</p>
              </div>
              <div>
                <p className="label">Per person / day</p>
                <p className="font-display text-2xl font-bold">{formatINR(budget.per_person_per_day)}</p>
              </div>
              <span className="mb-1 rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wider text-sand">
                {budget.tier_label} trip
              </span>
            </div>

            {budget.warning && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">⚠️ {budget.warning}</p>
            )}

            {/* Stacked bar */}
            <div className="flex h-4 overflow-hidden rounded-full bg-line">
              {budget.breakdown.map((b, i) =>
                b.amount > 0 ? (
                  <div key={b.category} className={BAR_COLORS[i % BAR_COLORS.length]} style={{ width: `${(b.amount / budget.total) * 100}%` }} title={b.category} />
                ) : null
              )}
            </div>
            <ul className="space-y-2">
              {budget.breakdown.map((b, i) => (
                <li key={b.category} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className={`h-3 w-3 rounded-full ${BAR_COLORS[i % BAR_COLORS.length]}`} />
                    {b.category}
                  </span>
                  <span className="font-mono font-bold">{formatINR(b.amount)}</span>
                </li>
              ))}
            </ul>

            <div>
              <p className="label">Tips</p>
              <ul className="list-inside list-disc space-y-1 text-sm text-ink-soft">
                {budget.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-ink-soft">{budget.note}</p>
          </div>
        )}
      </section>

      {/* Route */}
      <section className="card lg:col-span-2">
        <h3 className="text-2xl font-bold">Getting there</h3>
        {!transport ? (
          <p className="mt-4 text-ink-soft">
            Route not available. Check that both place names are spelled correctly, then edit and save the trip.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-ink p-5 text-sand">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-saffron">Suggested</p>
              <p className="mt-1 font-display text-3xl font-bold">{transport.mode}</p>
              <p className="mt-1 text-sand/80">
                ~{transport.km} km · about {transport.hours} h
              </p>
            </div>
            {trip.route_km != null && (
              <p className="text-sm text-ink-soft">
                Road route (OSRM): {Math.round(trip.route_km)} km, about {Math.floor(trip.route_minutes / 60)} h{" "}
                {Math.round(trip.route_minutes % 60)} min of driving.
              </p>
            )}
            {directions && (
              <a href={directions} target="_blank" rel="noreferrer" className="btn-ghost">
                🗺️ Open route in OpenStreetMap
              </a>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
