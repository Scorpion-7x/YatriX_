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

- 🪄 **Smart Travel Planning:** set budget, travellers, travel type (self-planned, solo, couple, family, group, agency) and interests. YatriX builds a day-by-day plan from real OpenStreetMap places, suggests how to travel there (OSRM road route), and splits your budget with tips.
- 🌧️ **Adaptive Travel Management:** checks the 16-day forecast for your trip days, flags outdoor plans on bad-weather days, and offers one-click swaps or indoor alternatives. Editing the budget re-checks the budget advice.
- 👥 **Explore & Travel Communities:** a community ("Place") for each destination. Join it and share posts, questions, tips, hidden gems, live updates and polls (with optional photo/video links). Comment, vote up or down, and mark the best answer to a question.
- 💎 **Traveller Updates & Recommendations:** Hot / New / Top feeds, a personal feed from your communities, communities picked for your upcoming trips, trending places, top hidden gems and recent updates. Each trip has a **Community** tab with gems, tips, updates and questions for its destination.
- 🔐 **Accounts:** sign up, log in (hashed passwords, signed login tokens), edit or delete your profile
- 🎫 **Trip planner:** create, view, edit and delete trips, shown as boarding-pass cards, with search and filters (upcoming, on the road, completed)
- 🌦️ **Destination weather:** current conditions and a 7-day forecast for every trip, with trip days highlighted
- 📍 **Saved places:** search real places, save them by category (monument, beach, food…), and view each on an OpenStreetMap map
- ☀️ **Weather lookup:** any city, or your current location
- 📱 **Responsive design** for desktop and mobile

**On the roadmap** (from our synopsis)

- Group and collaborative trips
- Memory Quests and coin rewards
- Travel history, Memory Map and Travel Story

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS v4 |
| Backend | Python, FastAPI, Uvicorn, Pydantic, HTTPX |
| Database | PostgreSQL (psycopg 3, plain SQL) |
| Maps & location | OpenStreetMap + Overpass API, OSRM routing, Open-Meteo Geocoding, browser Geolocation API |
| Weather | Open-Meteo Weather API |
| Tools | Git & GitHub, VS Code, Postman |

---

## Project Structure

```
YatriX/
├── Backend_1/                 # FastAPI backend
│   ├── main.py                # App entry, CORS, routers, creates tables on startup
│   ├── schema.sql             # PostgreSQL tables, keys and constraints
│   ├── db.py / config.py      # Database connection, .env settings
│   ├── routes/                # auth, users, trips, plans, saved_places, weather, communities, posts, explore
│   ├── models/                # Pydantic request models (validation)
│   ├── services/              # planner (itinerary, budget, adaptive), community (feeds), geo (external APIs), security
│   ├── migrate_json.py        # One-time import of the old JSON data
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

You need **Python 3.10+**, **Node.js 18+** and **PostgreSQL 14+**.

**1. Create the database** (once). Open **SQL Shell (psql)** from the Start menu, press Enter for the defaults, type your PostgreSQL password, then run:

```sql
CREATE DATABASE yatrix;
```

**2. Configure the backend** (once):

```powershell
cd Backend_1
copy .env.example .env
notepad .env
```

Replace `YOUR_PASSWORD` with your PostgreSQL password and save. The tables are created automatically the first time the backend starts.

**3. Start the backend** (first terminal):

```powershell
cd Backend_1
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

The backend runs at http://localhost:8000. Interactive API docs are at http://localhost:8000/docs.

*Optional:* to import the old JSON data, run `python migrate_json.py` once.

**4. Start the frontend** (second terminal):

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

## Database Design

| Table | Purpose | Key relationships |
|---|---|---|
| `users` | Accounts (email unique, PBKDF2 password hash) | — |
| `trips` | Trips with dates, budget, travellers, travel type, interests (`TEXT[]`), coordinates and route | `user_id → users` (cascade delete) |
| `trip_plan_items` | Day-by-day activities (day, slot, category, indoor/outdoor) | `trip_id → trips` (cascade delete) |
| `trip_backup_places` | Spare indoor places used by Adaptive Travel on bad-weather days | `trip_id → trips` (cascade delete) |
| `saved_places` | User's bookmarked places (unique per user, case-insensitive) | `user_id → users` (cascade delete) |
| `communities` | One community per destination (name unique, case-insensitive); 8 starter communities | `created_by → users` (set null) |
| `community_members` | Who joined which community (composite primary key) | `community_id → communities`, `user_id → users` |
| `posts` | Posts, questions, tips, hidden gems, updates and polls | `community_id → communities`, `user_id → users` |
| `comments` | Comments / answers on posts | `post_id → posts`, `user_id → users` |
| `post_votes` | One +1 / −1 vote per user per post (composite primary key) | `post_id → posts`, `user_id → users` |
| `poll_options`, `poll_votes` | Poll choices and one answer per user per poll | `post_id → posts`, `option_id → poll_options` |
| `post_stats` *(view)* | Score, upvotes and comment count for every post, used by all feeds | built from `posts`, `post_votes`, `comments` |

Constraints enforce valid data at the database level: return date ≥ departure, 1–50 travellers, allowed travel types and time slots, valid latitude/longitude. See `Backend_1/schema.sql`.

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
| GET | `/api/trip-plans/{trip_id}` | Plan items, budget split, transport suggestion |
| POST | `/api/trip-plans/{trip_id}/generate` | Build the day-by-day plan from OpenStreetMap places |
| POST | `/api/trip-plans/{trip_id}/items` | Add your own activity |
| PUT / DELETE | `/api/trip-plans/{trip_id}/items/{item_id}` | Move / edit or remove an activity |
| POST | `/api/trip-plans/{trip_id}/swap` | Swap two activities |
| POST | `/api/trip-plans/{trip_id}/replace` | Replace an activity with an indoor backup |
| GET | `/api/trip-plans/{trip_id}/adaptive` | Weather alerts and suggestions for the trip days |
| GET / POST | `/api/communities` | List / search communities, or create one |
| GET | `/api/communities/{id}` | One community with member and post counts |
| POST / DELETE | `/api/communities/{id}/join` | Join / leave |
| GET / POST | `/api/communities/{id}/posts` | Posts (`sort=hot|new|top`, `type=`) / create a post |
| GET / DELETE | `/api/posts/{post_id}` | Post with comments / delete your post |
| POST | `/api/posts/{post_id}/vote` | Vote `{value: 1, -1 or 0}` |
| POST | `/api/posts/{post_id}/poll` | Answer a poll |
| POST | `/api/posts/{post_id}/comments` | Comment / answer |
| POST | `/api/posts/{post_id}/accept` | Mark the best answer (question author) |
| DELETE | `/api/comments/{comment_id}` | Delete your comment |
| GET | `/api/explore/feed` | Feed from your communities or all (`scope`, `sort`) |
| GET | `/api/explore/recommendations` | Communities for your trips, trending places, hidden gems, updates |
| GET | `/api/explore/destination?name=` | Community insights for a trip destination |
| GET | `/api/weather?latitude=..&longitude=..` | Current weather and 7-day forecast |

All endpoints except register, login and weather need the header `Authorization: Bearer <token>` (the token comes from login). Users can only see and change their own data.

---

## Project Purpose

Travel planning today is spread across many apps: one for itineraries, another for weather, another
for maps and reviews. YatriX brings these together into one platform for planning, managing and
remembering journeys.

Signing off, Scorpion :))
