import { useState } from "react";
import { today } from "../utils.js";
import { Alert } from "./ui.jsx";

const EMPTY = { start_location: "", destination: "", start_date: "", end_date: "" };

// Used for both creating and editing a trip.
// onSubmit receives the 4 trip fields and should return a promise.
export default function TripForm({ initial = EMPTY, submitLabel = "Save trip", onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trip = {
      start_location: form.start_location.trim(),
      destination: form.destination.trim(),
      start_date: form.start_date,
      end_date: form.end_date,
    };

    if (!trip.start_location || !trip.destination) return setError("Please fill in where you start and where you're going.");
    if (trip.start_location.toLowerCase() === trip.destination.toLowerCase())
      return setError("Start location and destination can't be the same.");
    if (!trip.start_date || !trip.end_date) return setError("Please pick both dates.");
    if (trip.end_date < trip.start_date) return setError("Return date can't be before the departure date.");

    setSaving(true);
    try {
      await onSubmit(trip);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Alert onClose={() => setError("")}>{error}</Alert>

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
          <input
            id="start_date"
            type="date"
            className="input"
            min={initial.start_date ? undefined : today()}
            value={form.start_date}
            onChange={set("start_date")}
          />
        </div>
        <div>
          <label className="label" htmlFor="end_date">Return</label>
          <input id="end_date" type="date" className="input" min={form.start_date || undefined} value={form.end_date} onChange={set("end_date")} />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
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
