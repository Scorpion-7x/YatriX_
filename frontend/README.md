# YatriX Frontend

React frontend for **YatriX – Smart Travel Management and Personalized Journey Platform**.
It talks to the FastAPI backend in `Backend_1/`.

**Stack:** React 19 · Vite · React Router · Tailwind CSS v4 · OpenStreetMap · Open-Meteo geocoding

## Features

| Page | Route | What it does | Backend endpoints used |
|---|---|---|---|
| Landing | `/` | Intro, features and roadmap | — |
| Register / Login | `/register`, `/login` | Create an account / sign in | `POST /api/auth/register`, `POST /api/auth/login` |
| Dashboard | `/dashboard` | Stats, next trip, upcoming trips, saved places | `GET /api/trips/{user_id}`, `GET /api/saved-places/{user_id}` |
| My Trips | `/trips` | Your trips and group trips you were added to, as boarding passes, with filter and search | `GET /api/trips/{user_id}` |
| New Trip | `/trips/new` | Create a trip with travellers, budget, travel type and interests. The plan is generated straight away. | `POST /api/trips/`, `POST /api/trip-plans/{id}/generate` |
| Trip Detail | `/trips/:tripId` | Trip view, edit, delete. Tabs: **Plan** (day-by-day itinerary, add/move/remove activities, adaptive weather alerts with one-click fixes), **Budget & route** (budget split, tips, suggested transport, OSRM road route), **Weather** (7-day forecast), **Group & pay** (add members, split the budget, pay your share through Razorpay, payment history), **Community** (gems, tips, updates and questions for the destination). Group members get a read-only view plus Group & pay. | `/api/trips/...`, `/api/trip-plans/...`, `/api/trip-groups/...`, `/api/payments/...`, `GET /api/weather` |
| Saved Places | `/places` | Search and save places by category, show each on an OpenStreetMap map with its weather, delete | `POST /api/saved-places/`, `GET /api/saved-places/{user_id}`, `DELETE /api/saved-places/{place_id}`, `GET /api/weather` |
| Weather | `/weather` | Weather for any city or your current location | `GET /api/weather` |
| Discover | `/discover` | Trending / featured destinations with photos, category filters, search, all destination guides | `GET /api/guides` |
| Guide | `/discover/:guideId` | Blog-style guide: hero photo, quick facts, overview, top places (save / map), food, tips, how to reach, community, similar guides, "Plan a trip" (pre-fills the destination) | `GET /api/guides/{id}`, `POST /api/saved-places/` |
| Explore | `/explore` | For-you feed, trending feed (Hot/New/Top), community list with search and "new community"; sidebar with recommendations, hidden gems and updates | `/api/explore/...`, `/api/communities` |
| Community | `/explore/:communityId` | Join/leave, post composer (post, question, tip, gem, update, poll), filter by type, sort, vote, answer polls | `/api/communities/{id}/...`, `/api/posts/{id}/vote`, `/poll` |
| Post | `/posts/:postId` | Full post, comments/answers, mark best answer, delete own post/comment | `/api/posts/{id}`, `/comments`, `/accept` |
| Profile | `/profile` | Edit name and email, delete account | `GET/PUT/DELETE /api/users/{user_id}` |

Saved Places and the Weather page turn a city name into coordinates with the free Open-Meteo
geocoding API (no API key). Trips get their coordinates from the backend.

## Running it (Windows PowerShell)

You need **Node.js 18 or newer** (`node -v` to check).

**1. Start the backend** (in one terminal):

```powershell
cd Backend_1
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

The backend runs at http://localhost:8000. Its docs are at http://localhost:8000/docs.

**2. Start the frontend** (in a second terminal):

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open http://localhost:5173.

If the backend runs somewhere else, change `VITE_API_URL` in `frontend/.env`.

## Folder structure

```
frontend/
├── index.html
├── vite.config.js          # React + Tailwind plugins
├── .env.example            # VITE_API_URL
└── src/
    ├── main.jsx            # App entry: router + auth provider
    ├── App.jsx             # Routes and the protected-route wrapper
    ├── api.js              # Every backend call, with error handling
    ├── auth.jsx            # Logged-in user (kept in localStorage)
    ├── payments.js         # Loads Razorpay Checkout and opens it for an order
    ├── utils.js            # Dates, trip status, geocoding, weather codes, map links
    ├── index.css           # Tailwind import, theme colours/fonts, shared styles
    ├── components/
    │   ├── Navbar.jsx
    │   ├── BoardingPass.jsx  # Trip card styled like a ticket
    │   ├── TripForm.jsx      # Shared create/edit form
    │   ├── CitySearch.jsx    # Place search with suggestions
    │   ├── WeatherPanel.jsx  # Current weather + 7-day forecast
    │   ├── PlanView.jsx      # Day-by-day plan with add / move / remove
    │   ├── AdaptiveBanner.jsx# Weather alerts + Apply buttons
    │   ├── BudgetRoute.jsx   # Budget split + getting there
    │   ├── GroupPayments.jsx # Members, shares, Pay my share, history, demo checkout
    │   ├── GuideCard.jsx     # Destination card + Photo with fallback
    │   ├── PostCard.jsx / PostComposer.jsx / CommunityCard.jsx / CommunityInsights.jsx
    │   └── ui.jsx            # Alert, Spinner, PageHeader, EmptyState
    └── pages/
        ├── Landing.jsx  AuthPages.jsx  Dashboard.jsx  Trips.jsx
        ├── TripDetail.jsx  SavedPlaces.jsx  Weather.jsx  Profile.jsx
```

## Notes

- Login returns a signed token. The frontend stores it with the user in `localStorage` and sends it as
  `Authorization: Bearer <token>`. If the backend rejects it (expired/invalid), the app logs out automatically.
- Payments: the browser only ever gets the Razorpay **key id**. The order amount comes from the backend, and the
  backend verifies the checkout signature before a payment counts. Without keys the backend reports demo mode and
  `GroupPayments.jsx` shows a pretend checkout instead.
- Destination photos load straight from Wikimedia Commons; credits are listed at the bottom of each guide.
