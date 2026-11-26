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
| My Trips | `/trips` | All trips as boarding passes, with filter and search | `GET /api/trips/{user_id}` |
| New Trip | `/trips/new` | Create a trip (with date validation) | `POST /api/trips/` |
| Trip Detail | `/trips/:tripId` | Trip view, edit, delete, plus a 7-day destination forecast with trip days highlighted | `GET /api/trips/{user_id}/{trip_id}`, `PUT /api/trips/{trip_id}`, `DELETE /api/trips/{trip_id}`, `GET /api/weather` |
| Saved Places | `/places` | Search and save places by category, show each on an OpenStreetMap map with its weather, delete | `POST /api/saved-places/`, `GET /api/saved-places/{user_id}`, `DELETE /api/saved-places/{place_id}`, `GET /api/weather` |
| Weather | `/weather` | Weather for any city or your current location | `GET /api/weather` |
| Profile | `/profile` | Edit name and email, delete account | `GET/PUT/DELETE /api/users/{user_id}` |

The backend's weather and saved-places routes need latitude and longitude. The frontend gets them
from a city name with the free Open-Meteo geocoding API, which needs no API key.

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
    ├── utils.js            # Dates, trip status, geocoding, weather codes, map links
    ├── index.css           # Tailwind import, theme colours/fonts, shared styles
    ├── components/
    │   ├── Navbar.jsx
    │   ├── BoardingPass.jsx  # Trip card styled like a ticket
    │   ├── TripForm.jsx      # Shared create/edit form
    │   ├── CitySearch.jsx    # Place search with suggestions
    │   ├── WeatherPanel.jsx  # Current weather + 7-day forecast
    │   └── ui.jsx            # Alert, Spinner, PageHeader, EmptyState
    └── pages/
        ├── Landing.jsx  AuthPages.jsx  Dashboard.jsx  Trips.jsx
        ├── TripDetail.jsx  SavedPlaces.jsx  Weather.jsx  Profile.jsx
```

## Notes

- The backend has no tokens: login returns the user, and the frontend stores it in `localStorage`
  to stay logged in. Logging out clears it.
- The remaining synopsis features (smart plans, Explore communities, group trips, Memory Quests,
  Memory Map) are listed on the landing page as roadmap items. They need backend endpoints first.
