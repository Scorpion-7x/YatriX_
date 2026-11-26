import { useState } from "react";
import { activityIcon, dayDate, osmLink } from "../utils.js";

const SLOT_LABEL = { morning: "🌅 Morning", afternoon: "☀️ Afternoon", evening: "🌙 Evening" };
const SLOTS = ["morning", "afternoon", "evening"];

// Day-by-day itinerary with move / delete / add actions.
export default function PlanView({ trip, days, items, onMove, onDelete, onAdd }) {
  const byDay = Array.from({ length: days }, (_, i) => items.filter((it) => it.day_number === i + 1));

  return (
    <div className="space-y-6">
      {byDay.map((dayItems, i) => (
        <DayCard
          key={i}
          trip={trip}
          day={i + 1}
          days={days}
          items={dayItems}
          onMove={onMove}
          onDelete={onDelete}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}

function DayCard({ trip, day, days, items, onMove, onDelete, onAdd }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: "", slot: "afternoon", outdoor: false });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Give the activity a name.");
    setError("");
    try {
      await onAdd({ day_number: day, slot: form.slot, title: form.title.trim(), is_indoor: !form.outdoor });
      setForm({ title: "", slot: "afternoon", outdoor: false });
      setAdding(false);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card !p-0 overflow-hidden" data-testid={`day-${day}`}>
      <header className="flex items-center justify-between border-b border-line bg-sand/60 px-5 py-3">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-2xl font-bold">Day {day}</span>
          <span className="font-mono text-xs uppercase text-ink-soft">{dayDate(trip, day)}</span>
        </div>
        {onAdd && (
          <button className="text-sm font-bold text-clay hover:underline" onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "+ Add activity"}
          </button>
        )}
      </header>

      {items.length === 0 && !adding && <p className="px-5 py-4 text-sm text-ink-soft">Free day. Nothing planned yet.</p>}

      <ul className="divide-y divide-line">
        {items.map((it) => (
          <ItemRow key={it.item_id} item={it} days={days} onMove={onMove} onDelete={onDelete} />
        ))}
      </ul>

      {adding && (
        <form onSubmit={submit} className="fade-in space-y-3 border-t border-line bg-sand/40 px-5 py-4">
          {error && <p className="text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <input
              className="input min-w-48 flex-1"
              placeholder="e.g. Dinner with cousins"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              aria-label="Activity name"
            />
            <select className="input !w-auto" value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} aria-label="Time of day">
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {SLOT_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={form.outdoor} onChange={(e) => setForm({ ...form, outdoor: e.target.checked })} />
            This is an outdoor activity (so weather alerts can warn you)
          </label>
          <button className="btn-primary !py-2">Add to Day {day}</button>
        </form>
      )}
    </section>
  );
}

function ItemRow({ item, days, onMove, onDelete }) {
  const [moving, setMoving] = useState(false);
  const isJourney = item.category === "transport";

  return (
    <li className={`flex flex-wrap items-start gap-3 px-5 py-3 ${isJourney ? "bg-ink/[0.03]" : ""}`}>
      <span className="mt-0.5 text-2xl">{activityIcon(item.category)}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">{SLOT_LABEL[item.slot]}</p>
        <p className="font-bold">{item.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
          {!isJourney && (
            <span className={`rounded-full px-2 py-0.5 font-bold ${item.is_indoor ? "bg-sea/10 text-sea" : "bg-saffron/20 text-amber-800"}`}>
              {item.is_indoor ? "Indoor" : "Outdoor"}
            </span>
          )}
          {item.is_custom && <span className="rounded-full bg-clay/10 px-2 py-0.5 font-bold text-clay">Your plan</span>}
          {item.notes && <span>{item.notes}</span>}
          {item.latitude != null && (
            <a href={osmLink(item.latitude, item.longitude)} target="_blank" rel="noreferrer" className="font-bold text-clay hover:underline">
              map ↗
            </a>
          )}
        </div>

        {moving && (
          <div className="fade-in mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-ink-soft">Move to:</span>
            <select
              className="input !w-auto !py-1.5 text-sm"
              defaultValue={item.day_number}
              aria-label="Move to day"
              onChange={(e) => onMove(item, { day_number: Number(e.target.value) }).then(() => setMoving(false))}
            >
              {Array.from({ length: days }, (_, i) => (
                <option key={i} value={i + 1}>
                  Day {i + 1}
                </option>
              ))}
            </select>
            <select
              className="input !w-auto !py-1.5 text-sm"
              defaultValue={item.slot}
              aria-label="Move to time"
              onChange={(e) => onMove(item, { slot: e.target.value }).then(() => setMoving(false))}
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {SLOT_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {onMove && <div className="flex gap-1">
        <button className="rounded-full px-2 py-1 text-sm text-ink-soft hover:bg-line/60" title="Move" aria-label={`Move ${item.title}`} onClick={() => setMoving(!moving)}>
          ↕
        </button>
        <button
          className="rounded-full px-2 py-1 text-sm text-ink-soft hover:bg-red-50 hover:text-red-700"
          title="Remove"
          aria-label={`Remove ${item.title}`}
          onClick={() => onDelete(item)}
        >
          🗑
        </button>
      </div>}
    </li>
  );
}
