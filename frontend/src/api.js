// All calls to the YatriX FastAPI backend live here.
// Base URL comes from .env (VITE_API_URL), defaulting to local uvicorn.
const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Can't reach the backend at ${BASE_URL}. Is uvicorn running?`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!response.ok) {
    throw new Error(readError(data, response.status));
  }
  return data;
}

// FastAPI sends errors as {detail: "text"} or, for validation (422),
// {detail: [{loc: [...], msg: "..."}]}. Turn both into one readable line.
function readError(data, status) {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    return detail
      .map((d) => {
        const field = d.loc?.[d.loc.length - 1];
        return field ? `${field}: ${d.msg}` : d.msg;
      })
      .join(" · ");
  }
  return `Request failed (${status})`;
}

export const api = {
  // Auth
  register: (name, email, password) =>
    request("/api/auth/register", { method: "POST", body: { name, email, password } }),
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", body: { email, password } }),

  // Users
  getUser: (userId) => request(`/api/users/${userId}`),
  updateUser: (userId, changes) => request(`/api/users/${userId}`, { method: "PUT", body: changes }),
  deleteUser: (userId) => request(`/api/users/${userId}`, { method: "DELETE" }),

  // Trips
  createTrip: (trip) => request("/api/trips/", { method: "POST", body: trip }),
  getTrips: (userId) => request(`/api/trips/${userId}`),
  getTrip: (userId, tripId) => request(`/api/trips/${userId}/${tripId}`),
  updateTrip: (tripId, changes) => request(`/api/trips/${tripId}`, { method: "PUT", body: changes }),
  deleteTrip: (tripId) => request(`/api/trips/${tripId}`, { method: "DELETE" }),

  // Saved places
  savePlace: (place) => request("/api/saved-places/", { method: "POST", body: place }),
  getPlaces: (userId) => request(`/api/saved-places/${userId}`),
  deletePlace: (placeId) => request(`/api/saved-places/${placeId}`, { method: "DELETE" }),

  // Weather
  getWeather: (latitude, longitude) =>
    request(`/api/weather?latitude=${latitude}&longitude=${longitude}`),
};
