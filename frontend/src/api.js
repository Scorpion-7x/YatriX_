// All calls to the YatriX FastAPI backend live here.
// Base URL comes from .env (VITE_API_URL), defaulting to local uvicorn.
const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

// The login token is saved together with the user in localStorage (see auth.jsx)
function getToken() {
  try {
    return JSON.parse(localStorage.getItem("yatrix_user"))?.token || null;
  } catch {
    return null;
  }
}

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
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

  // Expired / invalid token -> log out everywhere (auth.jsx listens for this)
  if (response.status === 401 && token) {
    window.dispatchEvent(new Event("yatrix:logout"));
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
        const msg = (d.msg || "").replace(/^Value error, /, "");
        return field && field !== "body" ? `${field}: ${msg}` : msg;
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

  // Smart planning + adaptive travel
  getPlan: (tripId) => request(`/api/trip-plans/${tripId}`),
  generatePlan: (tripId) => request(`/api/trip-plans/${tripId}/generate`, { method: "POST" }),
  addPlanItem: (tripId, item) => request(`/api/trip-plans/${tripId}/items`, { method: "POST", body: item }),
  updatePlanItem: (tripId, itemId, changes) =>
    request(`/api/trip-plans/${tripId}/items/${itemId}`, { method: "PUT", body: changes }),
  deletePlanItem: (tripId, itemId) => request(`/api/trip-plans/${tripId}/items/${itemId}`, { method: "DELETE" }),
  swapItems: (tripId, itemA, itemB) =>
    request(`/api/trip-plans/${tripId}/swap`, { method: "POST", body: { item_a: itemA, item_b: itemB } }),
  replaceItem: (tripId, itemId, backupId) =>
    request(`/api/trip-plans/${tripId}/replace`, { method: "POST", body: { item_id: itemId, backup_id: backupId } }),
  getAdaptive: (tripId) => request(`/api/trip-plans/${tripId}/adaptive`),

  // Group trips + payments
  getGroup: (tripId) => request(`/api/trip-groups/${tripId}`),
  addMember: (tripId, email) => request(`/api/trip-groups/${tripId}/members`, { method: "POST", body: { email } }),
  setShare: (tripId, userId, shareAmount) =>
    request(`/api/trip-groups/${tripId}/members/${userId}`, { method: "PUT", body: { share_amount: shareAmount } }),
  removeMember: (tripId, userId) => request(`/api/trip-groups/${tripId}/members/${userId}`, { method: "DELETE" }),
  splitEqually: (tripId) => request(`/api/trip-groups/${tripId}/split-equally`, { method: "POST" }),
  createPaymentOrder: (tripId, amount, note) =>
    request("/api/payments/order", { method: "POST", body: { trip_id: tripId, ...(amount ? { amount } : {}), ...(note ? { note } : {}) } }),
  verifyPayment: (details) => request("/api/payments/verify", { method: "POST", body: details }),
  failPayment: (paymentId, reason) => request("/api/payments/fail", { method: "POST", body: { payment_id: paymentId, reason } }),

  // Explore & communities
  getCommunities: (search = "", joined = false) =>
    request(`/api/communities?${new URLSearchParams({ ...(search ? { search } : {}), ...(joined ? { joined: "true" } : {}) })}`),
  createCommunity: (community) => request("/api/communities", { method: "POST", body: community }),
  getCommunity: (id) => request(`/api/communities/${id}`),
  joinCommunity: (id) => request(`/api/communities/${id}/join`, { method: "POST" }),
  leaveCommunity: (id) => request(`/api/communities/${id}/join`, { method: "DELETE" }),
  getCommunityPosts: (id, sort = "hot", type = "") =>
    request(`/api/communities/${id}/posts?${new URLSearchParams({ sort, ...(type ? { type } : {}) })}`),
  createPost: (id, post) => request(`/api/communities/${id}/posts`, { method: "POST", body: post }),

  // Posts
  getPost: (postId) => request(`/api/posts/${postId}`),
  deletePost: (postId) => request(`/api/posts/${postId}`, { method: "DELETE" }),
  votePost: (postId, value) => request(`/api/posts/${postId}/vote`, { method: "POST", body: { value } }),
  votePoll: (postId, optionId) => request(`/api/posts/${postId}/poll`, { method: "POST", body: { option_id: optionId } }),
  addComment: (postId, body) => request(`/api/posts/${postId}/comments`, { method: "POST", body: { body } }),
  acceptAnswer: (postId, commentId) => request(`/api/posts/${postId}/accept`, { method: "POST", body: { comment_id: commentId } }),
  deleteComment: (commentId) => request(`/api/comments/${commentId}`, { method: "DELETE" }),

  // Updates & recommendations
  getFeed: (scope = "joined", sort = "hot") => request(`/api/explore/feed?scope=${scope}&sort=${sort}`),
  getRecommendations: () => request("/api/explore/recommendations"),
  getDestinationInsights: (name) => request(`/api/explore/destination?name=${encodeURIComponent(name)}`),

  // Discover: destination guides
  getGuides: (tag = "", search = "") =>
    request(`/api/guides?${new URLSearchParams({ ...(tag ? { tag } : {}), ...(search ? { search } : {}) })}`),
  getGuide: (guideId) => request(`/api/guides/${guideId}`),

  // Saved places
  savePlace: (place) => request("/api/saved-places/", { method: "POST", body: place }),
  getPlaces: (userId) => request(`/api/saved-places/${userId}`),
  deletePlace: (placeId) => request(`/api/saved-places/${placeId}`, { method: "DELETE" }),

  // Weather
  getWeather: (latitude, longitude) =>
    request(`/api/weather?latitude=${latitude}&longitude=${longitude}`),
};
