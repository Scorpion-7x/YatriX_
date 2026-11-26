import { useEffect, useState } from "react";
import { api } from "../api.js";
import { formatDate, weatherInfo } from "../utils.js";
import { Alert, Spinner } from "./ui.jsx";

// Shows current weather + 7-day forecast for a point, using the backend's /api/weather.
// Optionally highlights days that fall inside a trip (highlightFrom/highlightTo).
export default function WeatherPanel({ latitude, longitude, placeName, highlightFrom, highlightTo }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setData(null);
    setError("");
    api
      .getWeather(latitude, longitude)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [latitude, longitude]);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner label="Checking the skies…" />;

  const cur = data.current || {};
  const now = weatherInfo(cur.weather_code);
  const daily = data.daily || {};
  const days = (daily.time || []).map((date, i) => ({
    date,
    max: daily.temperature_2m_max?.[i],
    min: daily.temperature_2m_min?.[i],
    rain: daily.precipitation_probability_max?.[i],
    info: weatherInfo(daily.weather_code?.[i]),
    inTrip: highlightFrom && date >= highlightFrom && date <= highlightTo,
  }));

  return (
    <div className="fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-ink p-6 text-sand">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-saffron">Now in {placeName}</p>
          <div className="mt-2 flex items-center gap-4">
            <span className="text-6xl">{now.icon}</span>
            <div>
              <p className="font-display text-5xl font-bold">{Math.round(cur.temperature_2m)}°C</p>
              <p className="text-sand/80">
                {now.label} · feels like {Math.round(cur.apparent_temperature)}°
              </p>
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-6 text-center">
          <Stat label="Humidity" value={`${cur.relative_humidity_2m}%`} />
          <Stat label="Wind" value={`${Math.round(cur.wind_speed_10m)} km/h`} />
          <Stat label="Rain" value={`${cur.precipitation} mm`} />
        </dl>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {days.map((d) => (
          <div
            key={d.date}
            className={`rounded-xl border p-3 text-center ${
              d.inTrip ? "border-clay bg-clay/5" : "border-line bg-paper"
            }`}
          >
            <p className="text-xs font-bold uppercase text-ink-soft">
              {formatDate(d.date, { weekday: "short", day: "numeric" })}
            </p>
            <p className="my-1 text-3xl" title={d.info.label}>
              {d.info.icon}
            </p>
            <p className="font-bold">
              {Math.round(d.max)}° <span className="font-normal text-ink-soft">{Math.round(d.min)}°</span>
            </p>
            <p className="text-xs text-sea">💧 {d.rain ?? 0}%</p>
            {d.inTrip && <p className="mt-1 text-[10px] font-bold uppercase text-clay">Trip day</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-sand/60">{label}</dt>
      <dd className="mt-1 font-mono text-lg font-bold">{value}</dd>
    </div>
  );
}
