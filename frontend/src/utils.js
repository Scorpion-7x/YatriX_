// Helpers for trips, places and weather.

// Today as "YYYY-MM-DD" in local time (matches <input type="date"> values).
export function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function tripStatus(trip) {
  const t = today();
  if (trip.end_date < t) return "completed";
  if (trip.start_date > t) return "upcoming";
  return "ongoing";
}

export const STATUS_STYLE = {
  upcoming: { label: "Upcoming", cls: "bg-saffron/20 text-amber-800" },
  ongoing: { label: "On the road", cls: "bg-sea/15 text-sea" },
  completed: { label: "Completed", cls: "bg-ink/10 text-ink-soft" },
};

export function tripDays(trip) {
  const ms = new Date(trip.end_date) - new Date(trip.start_date);
  const days = Math.round(ms / 86400000) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
}

export function daysUntil(dateStr) {
  return Math.round((new Date(dateStr) - new Date(today())) / 86400000);
}

// "Delhi" -> "DEL", used like an airport code on the boarding pass.
export function cityCode(name = "") {
  const letters = name.replace(/[^a-zA-Z]/g, "").toUpperCase();
  return (letters + "XXX").slice(0, 3);
}

export function formatDate(dateStr, opts = { day: "numeric", month: "short", year: "numeric" }) {
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? dateStr : d.toLocaleDateString("en-IN", opts);
}

// ---------- Geocoding (city name -> coordinates) ----------
// The backend's weather and saved-places routes need latitude/longitude,
// so we look up coordinates from Open-Meteo's free geocoding API (no key needed).
export async function geocode(query, count = 5) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?" +
    new URLSearchParams({ name: query, count, language: "en", format: "json" });
  const res = await fetch(url);
  if (!res.ok) throw new Error("Location search is unavailable right now.");
  const data = await res.json();
  return (data.results || []).map((r) => ({
    name: r.name,
    region: [r.admin1, r.country].filter(Boolean).join(", "),
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

// ---------- WMO weather codes (returned by Open-Meteo) ----------
export function weatherInfo(code) {
  if (code === 0) return { label: "Clear sky", icon: "☀️" };
  if ([1, 2].includes(code)) return { label: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { label: "Overcast", icon: "☁️" };
  if ([45, 48].includes(code)) return { label: "Fog", icon: "🌫️" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: "🌦️" };
  if (code >= 61 && code <= 67) return { label: "Rain", icon: "🌧️" };
  if (code >= 71 && code <= 77) return { label: "Snow", icon: "❄️" };
  if (code >= 80 && code <= 82) return { label: "Rain showers", icon: "🌦️" };
  if (code >= 85 && code <= 86) return { label: "Snow showers", icon: "🌨️" };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️" };
  return { label: "Unknown", icon: "🌡️" };
}

export const PLACE_CATEGORIES = [
  { value: "city", label: "City", icon: "🏙️" },
  { value: "monument", label: "Monument", icon: "🏛️" },
  { value: "nature", label: "Nature", icon: "🏞️" },
  { value: "beach", label: "Beach", icon: "🏖️" },
  { value: "religious", label: "Religious", icon: "🛕" },
  { value: "food", label: "Food", icon: "🍛" },
  { value: "stay", label: "Stay", icon: "🏨" },
  { value: "other", label: "Other", icon: "📍" },
];

export function categoryIcon(value) {
  return PLACE_CATEGORIES.find((c) => c.value === value)?.icon || "📍";
}

// OpenStreetMap embed URL with a marker at the given point.
export function osmEmbedUrl(lat, lon, zoom = 0.05) {
  const bbox = [lon - zoom, lat - zoom, lon + zoom, lat + zoom].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
}

export function osmLink(lat, lon) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=13/${lat}/${lon}`;
}

// ---------- Smart planning ----------
export const TRAVEL_TYPES = [
  { value: "self", label: "Self-planned", icon: "🧭" },
  { value: "solo", label: "Solo", icon: "🎒" },
  { value: "couple", label: "Couple", icon: "💑" },
  { value: "family", label: "Family", icon: "👨‍👩‍👧" },
  { value: "group", label: "Friends / group", icon: "👯" },
  { value: "agency", label: "Travel agency", icon: "🏢" },
];

export const INTERESTS = [
  { value: "culture", label: "Culture & history", icon: "🏛️" },
  { value: "nature", label: "Nature", icon: "🌳" },
  { value: "adventure", label: "Adventure", icon: "🎢" },
  { value: "food", label: "Food", icon: "🍛" },
  { value: "shopping", label: "Shopping", icon: "🛍️" },
  { value: "spiritual", label: "Spiritual", icon: "🛕" },
  { value: "nightlife", label: "Nightlife", icon: "🌃" },
  { value: "relaxation", label: "Relaxation", icon: "🧘" },
];

const ACTIVITY_ICONS = {
  culture: "🏛️", nature: "🌳", adventure: "🎢", food: "🍛", shopping: "🛍️", spiritual: "🛕",
  nightlife: "🌃", relaxation: "🧘", sightseeing: "📸", transport: "🚆", custom: "⭐",
};
export const activityIcon = (category) => ACTIVITY_ICONS[category] || "📍";

export const travelTypeLabel = (value) => TRAVEL_TYPES.find((t) => t.value === value) || TRAVEL_TYPES[0];

export function formatINR(n) {
  return "₹" + Math.round(n || 0).toLocaleString("en-IN");
}

export function dayDate(trip, dayNumber) {
  const d = new Date(trip.start_date);
  d.setDate(d.getDate() + dayNumber - 1);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function osmDirectionsLink(trip) {
  if (trip.start_latitude == null || trip.dest_latitude == null) return null;
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${trip.start_latitude},${trip.start_longitude};${trip.dest_latitude},${trip.dest_longitude}`;
}

// ---------- Communities ----------
export const POST_TYPES = [
  { value: "post", label: "Post", icon: "💬", cls: "bg-line/70 text-ink" },
  { value: "question", label: "Question", icon: "❓", cls: "bg-sea/15 text-sea" },
  { value: "tip", label: "Tip", icon: "💡", cls: "bg-saffron/25 text-amber-800" },
  { value: "gem", label: "Hidden gem", icon: "💎", cls: "bg-clay/15 text-clay-dark" },
  { value: "update", label: "Update", icon: "📢", cls: "bg-ink text-sand" },
  { value: "poll", label: "Poll", icon: "📊", cls: "bg-purple-100 text-purple-800" },
];
export const postType = (value) => POST_TYPES.find((t) => t.value === value) || POST_TYPES[0];

export function timeAgo(iso) {
  const secs = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = secs / 60;
  if (mins < 60) return `${Math.floor(mins)}m ago`;
  const hours = mins / 60;
  if (hours < 24) return `${Math.floor(hours)}h ago`;
  const days = hours / 24;
  if (days < 30) return `${Math.floor(days)}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ---------- Discover ----------
export const GUIDE_TAGS = {
  heritage: "🏰 Heritage", beach: "🏖️ Beaches", mountains: "🏔️ Mountains", nature: "🌿 Nature",
  spiritual: "🛕 Spiritual", food: "🍛 Food", adventure: "🧗 Adventure", culture: "🎭 Culture",
  nightlife: "🌃 Nightlife", shopping: "🛍️ Shopping", lakes: "🛶 Lakes", romantic: "💞 Romantic",
};
export const tagLabel = (t) => GUIDE_TAGS[t] || t;

// Map a guide attraction category to a Saved Places category
export const ATTRACTION_TO_PLACE = {
  heritage: "monument", culture: "monument", nature: "nature", beach: "beach",
  spiritual: "religious", adventure: "nature", relaxation: "other",
};

export const wikiLink = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
