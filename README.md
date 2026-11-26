# YatriX – Smart Travel Management and Personalized Journey Platform

YatriX is a travel planning web app. Users can plan trips, check the weather at their destination,
save the places they want to visit, and manage their account, all in one place.

It is our project for **Database Systems and Web (15B17CI371)** at Jaypee Institute of Information
Technology, Noida.

| | |
|---|---|
| **Team** | Utkarsh Trivedi (2501200067) · Bitthal Bhai Vinayak (2501200085) |
| **Batch / Branch** | G-3 · Mathematics and Computing |
| **Session** | August 2026 – December 2026 (3rd Semester) |
| **Submitted to** | Dr. Kirti Jain |

---

## Features

**Available now**

- 🔐 **Accounts:** sign up, log in, and edit or delete your profile
- 🎫 **Trip planner:** create, view, edit and delete trips, shown as boarding-pass cards, with search and filters (upcoming, on the road, completed)
- 🌦️ **Destination weather:** current conditions and a 7-day forecast for every trip, with trip days highlighted
- 📍 **Saved places:** search real places, save them by category (monument, beach, food…), and view each on an OpenStreetMap map
- ☀️ **Weather lookup:** any city, or your current location
- 📱 **Responsive design** for desktop and mobile

**On the roadmap** (from our synopsis)

- Smart personalised plans based on budget, interests, travel type and group size
- Adaptive plans when weather or routes change
- Explore: destination communities ("Places") with posts, comments and voting
- Group and collaborative trips
- Memory Quests and coin rewards
- Travel history, Memory Map and Travel Story

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS v4 |
| Backend | Python, FastAPI, Uvicorn, Pydantic, HTTPX |
| Storage | JSON files (prototype stage; PostgreSQL planned) |
| Maps & location | OpenStreetMap, Open-Meteo Geocoding, browser Geolocation API |
| Weather | Open-Meteo Weather API |
| Tools | Git & GitHub, VS Code, Postman |

---

## Project Structure

```
YatriX/
├── Backend_1/                 # FastAPI backend
│   ├── main.py                # App entry, CORS, routers
│   ├── routes/                # auth, users, trips, saved_places, weather
│   ├── models/                # Pydantic request models
│   ├── services/storage.py    # JSON read/write helpers
│   ├── data/                  # users.json, trips.json, saved_places.json
│   └── requirements.txt
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── api.js             # All backend calls
│   │   ├── pages/             # Landing, Auth, Dashboard, Trips, TripDetail, SavedPlaces, Weather, Profile
│   │   └── components/        # Navbar, BoardingPass, TripForm, CitySearch, WeatherPanel…
│   └── README.md              # Frontend details
└── YatriX_Frontend_fixes/     # Earlier Flutter trip-screen fixes
```

---

## Running the Project

You need **Python 3.10+** and **Node.js 18+**.

**1. Backend** (first terminal):

```powershell
cd Backend_1
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

The backend runs at http://localhost:8000. Interactive API docs are at http://localhost:8000/docs.

**2. Frontend** (second terminal):

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open **http://localhost:5173**.

> **Windows tip:** if PowerShell says *"running scripts is disabled"*, run
> `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once, or use `npm.cmd` instead of `npm`.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET / PUT / DELETE | `/api/users/{user_id}` | Get, update or delete a user |
| POST | `/api/trips/` | Create a trip |
| GET | `/api/trips/{user_id}` | All trips of a user |
| GET | `/api/trips/{user_id}/{trip_id}` | One specific trip |
| PUT / DELETE | `/api/trips/{trip_id}` | Update or delete a trip |
| POST | `/api/saved-places/` | Save a place |
| GET | `/api/saved-places/{user_id}` | All saved places of a user |
| DELETE | `/api/saved-places/{place_id}` | Remove a saved place |
| GET | `/api/weather?latitude=..&longitude=..` | Current weather and 7-day forecast |

---

## Project Purpose

Travel planning today is spread across many apps: one for itineraries, another for weather, another
for maps and reviews. YatriX brings these together into one platform for planning, managing and
remembering journeys.

Signing off, Scorpion :))
