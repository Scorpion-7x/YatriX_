import { useState } from "react";
import CitySearch from "../components/CitySearch.jsx";
import WeatherPanel from "../components/WeatherPanel.jsx";
import { Alert, PageHeader } from "../components/ui.jsx";

const QUICK = [
  { name: "Delhi", latitude: 28.6519, longitude: 77.2315, region: "Delhi, India" },
  { name: "Mumbai", latitude: 19.0728, longitude: 72.8826, region: "Maharashtra, India" },
  { name: "Manali", latitude: 32.2396, longitude: 77.1887, region: "Himachal Pradesh, India" },
  { name: "Goa", latitude: 15.4909, longitude: 73.8278, region: "Goa, India" },
];

export default function Weather() {
  const [place, setPlace] = useState(null);
  const [locError, setLocError] = useState("");

  const useMyLocation = () => {
    setLocError("");
    if (!navigator.geolocation) return setLocError("Your browser doesn't support location.");
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setPlace({
          name: "your location",
          region: "",
          latitude: +pos.coords.latitude.toFixed(4),
          longitude: +pos.coords.longitude.toFixed(4),
        }),
      () => setLocError("Couldn't get your location. Check the browser permission.")
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <PageHeader eyebrow="Forecast" title="Check the weather" />

      <div className="card mb-8 space-y-4 !p-6">
        <CitySearch onSelect={setPlace} autoFocus />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-ghost !py-1.5" onClick={useMyLocation}>
            📍 Use my location
          </button>
          <span className="mx-1 text-sm text-ink-soft">or try</span>
          {QUICK.map((q) => (
            <button key={q.name} className="rounded-full bg-line/60 px-3 py-1.5 text-sm font-bold hover:bg-line" onClick={() => setPlace(q)}>
              {q.name}
            </button>
          ))}
        </div>
        <Alert onClose={() => setLocError("")}>{locError}</Alert>
      </div>

      {place ? (
        <WeatherPanel key={`${place.latitude},${place.longitude}`} latitude={place.latitude} longitude={place.longitude} placeName={place.name} />
      ) : (
        <p className="text-center text-ink-soft">Search a place to see current weather and a 7-day forecast.</p>
      )}
    </div>
  );
}
