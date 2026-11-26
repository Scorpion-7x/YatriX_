import { useState } from "react";
import { INTERESTS, TRAVEL_TYPES, today } from "../utils.js";
import { Alert } from "./ui.jsx";

const EMPTY = {
  start_location: "",
  destination: "",
  start_date: "",
  end_date: "",
  budget: "",
  travellers: 1,
  travel_type: "self",
  interests: [],
};

// Used for both creating and editing a trip.
// onSubmit receives the trip fields and should return a promise.
export default function TripForm({ initial = {}, submitLabel = "Save trip", onSubmit, onCancel }) {
  const isEdit = Boolean(initial.trip_id);
  const [form, setForm] = useState({
    ...EMPTY,
    ...initial,
    budget: initial.budget ?? "",
    interests: initial.interests || [],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const toggleInterest = (value) =>
    setForm({
      ...form,
      interests: form.interests.includes(value) ? form.interests.filter((i) => i !== value) : [...form.interests, value],
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trip = {
      start_location: form.start_location.trim(),
      destination: form.destination.trim(),
      start_date: form.start_date,
      end_date: form.end_date,
      travellers: Number(form.travellers) || 1,
      travel_type: form.travel_type,
      interests: form.interests,
    };
    if (form.budget !== "" && form.budget !== null) trip.budget = Number(form.budget);

    if (!trip.start_location || !trip.destination) return setError("Please fill in where you start and where you're going.");
    if (trip.start_location.toLowerCase() === trip.destination.toLowerCase())
      return setError("Start location and destination can't be the same.");
    if (!trip.start_date || !trip.end_date) return setError("Please pick both dates.");
    if (trip.end_date < trip.start_date) return setError("Return date can't be before the departure date.");
    if (trip.travellers < 1 || trip.travellers > 50) return setError("Travellers must be between 1 and 50.");
    if (trip.budget !== undefined && (Number.isNaN(trip.budget) || trip.budget < 0)) return setError("Budget must be a positive number.");

    setSaving(true);
    try {
      await onSubmit(trip);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Alert onClose={() => setError("")}>{error}</Alert>

      <section className="space-y-5">
        <h3 className="text-lg font-bold">Where & when</h3>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="start_location">From</label>
            <input id="start_location" className="input" placeholder="e.g. Delhi" value={form.start_location} onChange={set("start_location")} />
          </div>
          <div>
            <label className="label" htmlFor="destination">To</label>
            <input id="destination" className="input" placeholder="e.g. Jaipur" value={form.destination} onChange={set("destination")} />
          </div>
          <div>
            <label className="label" htmlFor="start_date">Departure</label>
            <input id="start_date" type="date" className="input" min={isEdit ? undefined : today()} value={form.start_date} onChange={set("start_date")} />
          </div>
          <div>
            <label className="label" htmlFor="end_date">Return</label>
            <input id="end_date" type="date" className="input" min={form.start_date || undefined} value={form.end_date} onChange={set("end_date")} />
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <h3 className="text-lg font-bold">Personalise your plan</h3>
          <p className="text-sm text-ink-soft">Optional. These shape your day-by-day plan and budget advice.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="travellers">Travellers</label>
            <input id="travellers" type="number" min="1" max="50" className="input" value={form.travellers} onChange={set("travellers")} />
          </div>
          <div>
            <label className="label" htmlFor="budget">Total budget (₹)</label>
            <input id="budget" type="number" min="0" step="500" className="input" placeholder="e.g. 25000" value={form.budget} onChange={set("budget")} />
          </div>
        </div>

        <div>
          <p className="label">Travel type</p>
          <div className="flex flex-wrap gap-2">
            {TRAVEL_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setForm({ ...form, travel_type: t.value })}
                className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                  form.travel_type === t.value ? "border-ink bg-ink text-sand" : "border-line bg-paper hover:border-ink"
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="label">Interests</p>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => {
              const on = form.interests.includes(i.value);
              return (
                <button
                  key={i.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleInterest(i.value)}
                  className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                    on ? "border-clay bg-clay text-white" : "border-line bg-paper hover:border-clay"
                  }`}
                >
                  {i.icon} {i.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
