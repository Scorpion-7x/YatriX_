# 🧭 YatriX – Smart Travel Management and Personalized Journey Platform

**Plan smarter, adapt to the weather, travel together, and discover where to go next, all in one place.**

YatriX is a full-stack travel web app. It builds a day-by-day trip plan from real places, warns you when bad weather will spoil an outdoor plan, connects you with other travellers in destination communities, recommends trending places with blog-style guides, and lets a group split a trip budget and pay their shares through a payment gateway.

It is our project for **Database Systems and Web (15B17CI371)** at Jaypee Institute of Information Technology, Noida.

| | |
|---|---|
| **Team** | Utkarsh Trivedi (2501200067) · Bitthal Bhai Vinayak (2501200085) |
| **Batch / Branch** | G-3 · Mathematics and Computing |
| **Session** | August 2026 – December 2026 (3rd Semester) |
| **Submitted to** | Dr. Kirti Jain |

**Stack:** React 19 · Vite · Tailwind CSS · FastAPI (Python) · PostgreSQL · OpenStreetMap · OSRM · Open-Meteo · Wikipedia · Razorpay

---

## 📑 Contents

1. [Why YatriX?](#-why-yatrix)
2. [Features](#-features)
3. [What we built](#-what-we-built)
4. [Run it on your computer](#-run-it-on-your-computer)
5. [Try it out: a 5-minute tour](#-try-it-out-a-5-minute-tour)
6. [Troubleshooting](#-troubleshooting)
7. [Tech stack and external APIs](#-tech-stack-and-external-apis)
8. [Project structure](#-project-structure)
9. [Database design](#-database-design)
10. [API endpoints](#-api-endpoints)
11. [Security](#-security)
12. [Future scope](#-future-scope)

---

## 💡 Why YatriX?

Planning a trip today means juggling many apps: one for the itinerary, one for the weather, one for maps, one for reviews, a chat group to ask locals, and yet another to collect money from friends. YatriX brings all of this into **one platform for planning, managing and sharing journeys**.

---

## ✨ Features

### 🪄 1. Smart Travel Planning
Tell YatriX where you're going, your dates, budget, number of travellers, travel type (self-planned, solo, couple, family, group or agency) and interests (culture, nature, food, adventure, shopping, spiritual, nightlife, relaxation).

- YatriX finds **real attractions, restaurants and markets** near your destination from OpenStreetMap and builds a **day-by-day plan** (morning / afternoon / evening) that matches your interests.
- Day 1 starts with the journey there and the last day ends with the journey back.
- You can **add your own activities**, **move** them to another day or time, or **remove** them. Regenerating the plan keeps your own activities.
- **Budget & route tab:** your budget is split into travel, stay, food and activities with tips, and YatriX suggests how to get there (car, bus, train or flight) using the real road distance and driving time from OSRM.

### 🌧️ 2. Adaptive Travel Management
YatriX checks the **16-day weather forecast** for your trip days.

- If rain, a storm or extreme heat is expected on a day with **outdoor plans**, you get an alert.
- It suggests fixes you can apply in **one click**: swap the outdoor activity with an indoor one from a sunnier day, or replace it with a nearby **indoor alternative** (museum, mall, café) that YatriX kept aside when building the plan.

### 👥 3. Explore & Travel Communities
Every destination has a **community** (Jaipur, Goa, Manali and more, and users can create new ones).

- **Join** communities and share **posts, questions, tips, hidden gems, live updates and polls**, with an optional photo or video link.
- **Vote** posts up or down, **comment**, answer **polls**, and mark the **best answer** to your question.
- Sort by **Hot**, **New** or **Top**, and filter by post type.

### 💎 4. Traveller Updates & Recommendations
- A **personal feed** from the communities you joined, and a trending feed from all of them.
- **Communities picked for your upcoming trips**, trending places, top hidden gems and recent live updates.
- Each trip has a **Community tab** showing gems, tips, updates and questions for that exact destination.

### 🌏 5. Discover: trending places and travel guides
A recommendations section with **10 destination guides** written like travel blogs: Jaipur, Goa, Manali, Agra, Varanasi, Rishikesh, Udaipur, Munnar, Darjeeling and Hampi.

- **🔥 Trending this week** ranks places by what YatriX users are viewing, planning trips to and posting about (calculated in SQL).
- Each guide has a big photo, the **best time to visit**, ideal number of days, **budget per day**, an overview, the **top 5 places to visit** (each with a photo, description and map link), **food to try**, **local tips** and **how to reach**.
- Filter by category (beaches, mountains, heritage, spiritual…) or search.
- **Save** a place, **join** the destination's community, or press **✈ Plan a trip** to open the trip form with the destination already filled in.
- Photos come from Wikipedia / Wikimedia Commons and are cached in the database.

### 💳 6. Group Trips & Payments
Travel with friends and collect money without the awkward "who paid what" chat.

- The trip organiser **adds friends by their YatriX email**. The trip then shows up in their *My trips* too, with a read-only plan.
- The budget is **split equally** automatically (the organiser takes the leftover rupee from rounding), or the organiser sets **custom shares**.
- Each traveller **pays their own share**, all at once or in parts, through the **Razorpay payment gateway** (UPI, card or netbanking).
- A **progress bar** shows how much the group has collected, every member's status (**Paid / Part paid / Pending**), and the full **payment history**, including failed attempts.
- Payments are protected: a member who has paid can't be removed, and a trip with payments can't be deleted, so no payment record is ever lost.
- **Demo mode:** without Razorpay keys, the app shows a pretend checkout so the whole flow can still be demonstrated.

### 🧳 And the everyday basics
- 🔐 **Accounts:** sign up, log in, edit or delete your profile. Passwords are hashed and logins use signed tokens.
- 🎫 **Trips as boarding passes,** with search and filters (upcoming, on the road, completed).
- 🏠 **Dashboard:** next trip countdown, upcoming trips, saved places and trending destinations.
- 🌦️ **Destination weather:** current conditions and a 7-day forecast, with your trip days highlighted.
- 📍 **Saved places:** search real places, save them by category (monument, beach, food…), and see each on an OpenStreetMap map.
- ☀️ **Weather lookup** for any city or your current location.
- 📱 **Responsive design** that works on phones and laptops.

### How this matches our synopsis

| # | Synopsis feature | Status |
|---|---|---|
| 1 | Smart Travel Planning | ✅ Done |
| 2 | Adaptive Travel Management | ✅ Done |
| 3 | Explore & Travel Communities | ✅ Done |
| 4 | Traveller Updates & Recommendations | ✅ Done, plus the Discover section |
| 5 | Group & Collaborative Travel | ✅ Done as shared trips with budget splitting and payments |
| 6 | Memory Quests & Rewards | ➖ Left out of scope |
| 7 | Travel History & Digital Memories | ➖ Left out of scope |
| 8 | Memory Map & Travel Story | 🔜 Future scope |

---

## 🛠️ What we built

YatriX started as a FastAPI backend with a Flutter frontend that stored data in JSON files. We rebuilt and extended it in phases:

1. **New React frontend.** Our teacher asked for a React frontend, so we built a new one with React, Vite, React Router and Tailwind CSS: a travel-themed design with boarding-pass trip cards, a responsive navbar and pages for every feature.
2. **Moved from JSON files to PostgreSQL.** We designed a proper relational schema with primary keys, foreign keys, cascade rules, check constraints, unique indexes, arrays and SQL views. The tables are created automatically when the backend starts, and `migrate_json.py` imports the old JSON data.
3. **Added real security.** Passwords are stored as salted PBKDF2-SHA256 hashes (the old version stored them as plain text), every request carries a signed login token, and users can only see and change their own data.
4. **Phase 1: Smart Planning and Adaptive Travel.** The planner uses OpenStreetMap places, OSRM routes and Open-Meteo forecasts to build plans and react to bad weather.
5. **Phase 2: Communities and Recommendations.** Reddit-style communities with posts, polls, votes, comments, best answers and feeds.
6. **Phase 3: Discover.** Blog-style destination guides with photos and a trending ranking computed in SQL.
7. **Phase 4: Group Trips and Payments.** Trip members, budget splitting and Razorpay integration with server-side signature verification.

Everything uses **free services that need no API key**, except Razorpay, which is optional thanks to demo mode.

---

## 🚀 Run it on your computer

### What you need

| Software | Version | Download | Check it's installed |
|---|---|---|---|
| Python | 3.10 or newer | https://www.python.org/downloads/ (on Windows, tick **"Add Python to PATH"**) | `python --version` |
| Node.js | 18 or newer (LTS) | https://nodejs.org | `node -v` |
| PostgreSQL | 14 or newer | https://www.postgresql.org/download/ (remember the password you set during setup!) | `psql --version` |
| Git | any | https://git-scm.com | `git --version` |

You'll keep **two terminals** open: one for the backend, one for the frontend.

> 🍎 On macOS / Linux, use `python3` and `pip3` wherever this guide says `python` and `pip`.

### Step 1: Get the code

```bash
git clone https://github.com/Scorpion-7x/YatriX_.git
cd YatriX_
```

(Or download the ZIP from GitHub and extract it.)

### Step 2: Create the database (only once)

**Windows:** open **SQL Shell (psql)** from the Start menu. Press **Enter** four times to accept the defaults, then type your PostgreSQL password and press Enter.

> The password doesn't show while you type. That's normal, just type it and press Enter.

Then run:

```sql
CREATE DATABASE yatrix;
\q
```

**macOS (Homebrew):** `createdb yatrix`
**Linux:** `sudo -u postgres psql -c "CREATE DATABASE yatrix;"`

### Step 3: Set up and start the backend

```bash
cd Backend_1
```

Create your settings file from the example:

| Windows | macOS / Linux |
|---|---|
| `copy .env.example .env`<br>`notepad .env` | `cp .env.example .env`<br>`nano .env` |

In `.env`, replace `YOUR_PASSWORD` with your PostgreSQL password and save:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/yatrix
SECRET_KEY=any-long-random-text
```

> 🍎 With Homebrew PostgreSQL there's usually no password; use `postgresql://YOUR_MAC_USERNAME@localhost:5432/yatrix`.

Install the packages and start the server:

```bash
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

✅ You should see `Application startup complete`. The backend runs at **http://localhost:8000**, and interactive API docs are at **http://localhost:8000/docs**. All tables, starter communities and destination guides are created automatically on the first start.

<details>
<summary>Optional: use a virtual environment (keeps packages separate from other projects)</summary>

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

Then run `pip install -r requirements.txt` again. Activate the venv each time before starting the backend.
</details>

### Step 4: Set up and start the frontend

Open a **second terminal** in the project folder:

```bash
cd frontend
npm install
```

| Windows | macOS / Linux |
|---|---|
| `copy .env.example .env` | `cp .env.example .env` |

```bash
npm run dev
```

✅ Open **http://localhost:5173** in your browser and sign up. 🎉

### Every time after that

You only need the two start commands:

```bash
# Terminal 1
cd Backend_1
python -m uvicorn main:app --reload

# Terminal 2
cd frontend
npm run dev
```

Press **Ctrl + C** in each terminal to stop.

### Optional: real Razorpay payments

Group payments work in **demo mode** out of the box. To use the real Razorpay checkout (test mode, no real money):

1. Sign up free at https://dashboard.razorpay.com. No KYC is needed for **Test Mode**.
2. Go to **Account & Settings → API Keys → Generate Test Key**.
3. Add both keys to `Backend_1/.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
   ```
4. Restart the backend. The **Group & pay** tab now shows "Razorpay · test mode".

Test payment details: UPI `success@razorpay` (or `failure@razorpay` to see a failed payment), or card `4111 1111 1111 1111` with any future expiry date and any CVV.

### Optional: import the old JSON data

If you have data from the earlier JSON version, run `python migrate_json.py` once inside `Backend_1`.

---

## 🎬 Try it out: a 5-minute tour

1. **Sign up** and land on the Dashboard.
2. **Plan a trip:** *My Trips → + Plan a trip*. Try Delhi → Jaipur, 3 days, ₹12,000, 3 travellers, *Friends / group*, interests *Culture* and *Food*. The plan is built straight away.
3. **Edit the plan:** move an activity to another day, add your own, then open the **Budget & route** and **Weather** tabs.
4. **Discover:** open the **Discover** tab, read the Jaipur guide, save a place, and press **✈ Plan a trip**.
5. **Communities:** go to **Explore**, join the Jaipur community, post a hidden gem and create a poll.
6. **Group trip:** open a **private / incognito window**, sign up as a second user, then in the first window open your trip → **💳 Group & pay** → add the second user's email. In the second window, open *My Trips* and pay your share.

---

## 🧯 Troubleshooting

| Problem | Fix |
|---|---|
| PowerShell: *"running scripts is disabled on this system"* | Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once, or use `npm.cmd` instead of `npm` |
| `'python' is not recognized` | Reinstall Python and tick **"Add Python to PATH"**, or use `py` instead of `python` |
| `Could not import module "main"` | Run uvicorn from **inside** the `Backend_1` folder (the one that contains `main.py`) |
| `password authentication failed for user "postgres"` | The password in `Backend_1/.env` doesn't match your PostgreSQL password |
| `database "yatrix" does not exist` | Do Step 2 again |
| `connection refused` on port 5432 | PostgreSQL isn't running. On Windows, start the **postgresql** service from *Services* |
| Frontend says *"Can't reach the backend"* | Start the backend first, and check `frontend/.env` has `VITE_API_URL=http://localhost:8000` |
| Port 8000 or 5173 already in use | Close the other terminal running it, or start on another port: `python -m uvicorn main:app --reload --port 8001` (then update `frontend/.env`) |
| Trip plan shows general ideas instead of real places | OpenStreetMap's free server was busy. Press **🔄 Regenerate** after a minute |
| Discover photos don't show | Check your internet connection and hard-refresh with **Ctrl + Shift + R**. If Wikipedia blocks the backend, the uvicorn terminal shows a warning and the browser loads the photos itself |
| Changed `.env` but nothing happened | Restart the backend (or `npm run dev`). `.env` is only read at startup |

---

## 🧰 Tech stack and external APIs

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, React Router 7, Tailwind CSS 4 |
| Backend | Python, FastAPI, Uvicorn, Pydantic, HTTPX |
| Database | PostgreSQL with psycopg 3 (plain SQL, no ORM) |
| Tools | Git & GitHub, VS Code, Postman, Swagger UI (`/docs`) |

| External service | Used for | API key? |
|---|---|---|
| OpenStreetMap + Overpass API | Real attractions, restaurants and markets for the planner; map links | No |
| OSRM | Road distance and driving time | No |
| Open-Meteo Geocoding | Place name → coordinates | No |
| Open-Meteo Weather | Current weather and 16-day forecast | No |
| Wikipedia / Wikimedia Commons | Destination and attraction photos | No |
| Razorpay | Payment gateway for group trips | Optional (demo mode without) |
| Browser Geolocation API | "Use my location" on the Weather page | No |

---

## 📁 Project structure

```
YatriX_/
├── Backend_1/                     # FastAPI backend
│   ├── main.py                    # App entry: CORS, routers, creates tables + seeds guides on startup
│   ├── schema.sql                 # All PostgreSQL tables, keys, constraints and views
│   ├── db.py                      # Database connection helper
│   ├── config.py                  # Reads settings from .env
│   ├── routes/                    # API endpoints
│   │   ├── auth.py  users.py  trips.py  plans.py  saved_places.py  weather.py
│   │   ├── communities.py  posts.py  explore.py  guides.py
│   │   └── group.py  payments.py
│   ├── models/                    # Pydantic request models (input validation)
│   ├── services/                  # Logic
│   │   ├── planner.py             # Itinerary, budget split, weather alerts
│   │   ├── geo.py                 # Calls to OSM, OSRM, Open-Meteo, Wikipedia
│   │   ├── community.py           # Feeds and sorting
│   │   ├── guides.py / guides_data.py  # Discover guides and photo caching
│   │   ├── group.py / payments.py # Budget split and Razorpay
│   │   └── security.py            # Password hashing and login tokens
│   ├── migrate_json.py            # One-time import of the old JSON data
│   ├── requirements.txt
│   └── .env.example               # Copy to .env and fill in
├── frontend/                      # React frontend
│   ├── src/
│   │   ├── api.js                 # Every backend call in one place
│   │   ├── auth.jsx               # Logged-in user
│   │   ├── payments.js            # Opens Razorpay Checkout
│   │   ├── pages/                 # Landing, Auth, Dashboard, Trips, TripDetail, Discover, GuidePage,
│   │   │                          # Explore, Community, PostPage, SavedPlaces, Weather, Profile
│   │   └── components/            # BoardingPass, TripForm, PlanView, AdaptiveBanner, BudgetRoute,
│   │                              # GroupPayments, GuideCard, PostCard, WeatherPanel, Navbar…
│   ├── .env.example
│   └── README.md                  # Frontend details
└── README.md                      # You are here
```

---

## 🗄️ Database design

17 tables and 2 views in PostgreSQL. The full schema is in [`Backend_1/schema.sql`](Backend_1/schema.sql).

| Table | Purpose | Key relationships |
|---|---|---|
| `users` | Accounts (email unique, PBKDF2 password hash) | — |
| `trips` | Trips with dates, budget, travellers, travel type, interests (`TEXT[]`), coordinates, route and split mode | `user_id → users` (cascade delete) |
| `trip_plan_items` | Day-by-day activities (day, slot, category, indoor/outdoor) | `trip_id → trips` (cascade delete) |
| `trip_backup_places` | Spare indoor places used by Adaptive Travel on bad-weather days | `trip_id → trips` (cascade delete) |
| `trip_members` | Who is in each trip, their role (owner/member) and their share of the budget (composite primary key) | `trip_id → trips` (cascade delete), `user_id → users` |
| `payments` | Every payment attempt: amount, status (created / paid / failed), gateway order id, payment id and signature | `trip_id → trips`, `user_id → users`; order and payment ids unique |
| `saved_places` | User's bookmarked places (unique per user, case-insensitive) | `user_id → users` (cascade delete) |
| `communities` | One community per destination (name unique, case-insensitive), 10 starter communities | `created_by → users` (set null) |
| `community_members` | Who joined which community (composite primary key) | `community_id → communities`, `user_id → users` |
| `posts` | Posts, questions, tips, hidden gems, updates and polls | `community_id → communities`, `user_id → users` |
| `comments` | Comments / answers on posts | `post_id → posts`, `user_id → users` |
| `post_votes` | One +1 / −1 vote per user per post (composite primary key) | `post_id → posts`, `user_id → users` |
| `poll_options`, `poll_votes` | Poll choices and one answer per user per poll | `post_id → posts`, `option_id → poll_options` |
| `destination_guides` | Discover guides: overview, best time, budget range, arrays (`TEXT[]`) of tips, food, how-to-reach and tags, cached photo | — |
| `guide_attractions` | Places to visit in each guide, with coordinates and cached photo | `guide_id → destination_guides` (cascade delete) |
| `guide_views` | Who opened which guide and when (feeds "Trending") | `guide_id → destination_guides`, `user_id → users` |
| `post_stats` *(view)* | Score, upvotes and comment count for every post, used by all feeds | built from `posts`, `post_votes`, `comments` |
| `member_contributions` *(view)* | Paid and remaining amount for each trip member | built from `trip_members`, `payments` |

**DBMS concepts used:**
- **Keys:** primary, foreign and composite keys; `ON DELETE CASCADE` and `ON DELETE SET NULL`.
- **Constraints:** `CHECK` constraints (return date ≥ departure, 1–50 travellers, allowed travel types and time slots, valid coordinates, payment status rules), plus a case-insensitive unique index.
- **SQL features:** `TEXT[]` arrays with `UNNEST` and `ANY`, views, aggregates with `FILTER`, correlated subqueries, `ILIKE` search, `UPSERT` (`ON CONFLICT`) and indexes.
- **Transactions:** related changes run together in one transaction that commits or rolls back as a whole.

**Trending score** (calculated in SQL): distinct viewers of the guide in the last 7 days + 2 × upcoming trips to the destination + 3 × community posts in the last 14 days + comments in the last 14 days.

**Payment flow:**
1. The backend creates a Razorpay order. The amount (in paise) comes from the database, never from the browser.
2. The browser opens Razorpay Checkout.
3. Razorpay returns `payment_id` and `signature`.
4. The backend checks `signature = HMAC-SHA256(order_id | payment_id, key_secret)`, and only then marks the payment as paid.

An optional webhook (`/api/payments/webhook`) confirms payments even if the browser closes early.

---

## 🔌 API endpoints

Open **http://localhost:8000/docs** while the backend is running to try every endpoint in the browser.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in (returns a token) |
| GET / PUT / DELETE | `/api/users/{user_id}` | Get, update or delete a user |
| POST | `/api/trips/` | Create a trip |
| GET | `/api/trips/{user_id}` | Your trips and group trips you're in |
| GET | `/api/trips/{user_id}/{trip_id}` | One specific trip |
| PUT / DELETE | `/api/trips/{trip_id}` | Update or delete a trip |
| GET | `/api/trip-plans/{trip_id}` | Plan items, budget split, transport suggestion |
| POST | `/api/trip-plans/{trip_id}/generate` | Build the day-by-day plan from OpenStreetMap places |
| POST | `/api/trip-plans/{trip_id}/items` | Add your own activity |
| PUT / DELETE | `/api/trip-plans/{trip_id}/items/{item_id}` | Move / edit or remove an activity |
| POST | `/api/trip-plans/{trip_id}/swap` | Swap two activities |
| POST | `/api/trip-plans/{trip_id}/replace` | Replace an activity with an indoor backup |
| GET | `/api/trip-plans/{trip_id}/adaptive` | Weather alerts and suggestions for the trip days |
| GET | `/api/trip-groups/{trip_id}` | Group members, shares, amounts paid, totals and payment history |
| POST | `/api/trip-groups/{trip_id}/members` | Organiser adds a member by email |
| PUT / DELETE | `/api/trip-groups/{trip_id}/members/{user_id}` | Set a custom share / remove a member (or leave the trip) |
| POST | `/api/trip-groups/{trip_id}/split-equally` | Split the budget equally again |
| POST | `/api/payments/order` | Create a gateway order for (part of) your share |
| POST | `/api/payments/verify` | Verify the checkout signature and record the payment |
| POST | `/api/payments/fail` | Record a failed or cancelled checkout |
| POST | `/api/payments/webhook` | Razorpay webhook (signature-checked) |
| GET / POST | `/api/communities` | List / search communities, or create one |
| GET | `/api/communities/{id}` | One community with member and post counts |
| POST / DELETE | `/api/communities/{id}/join` | Join / leave |
| GET / POST | `/api/communities/{id}/posts` | Posts (`sort=hot\|new\|top`, `type=`) / create a post |
| GET / DELETE | `/api/posts/{post_id}` | Post with comments / delete your post |
| POST | `/api/posts/{post_id}/vote` | Vote `{value: 1, -1 or 0}` |
| POST | `/api/posts/{post_id}/poll` | Answer a poll |
| POST | `/api/posts/{post_id}/comments` | Comment / answer |
| POST | `/api/posts/{post_id}/accept` | Mark the best answer (question author) |
| DELETE | `/api/comments/{comment_id}` | Delete your comment |
| GET | `/api/explore/feed` | Feed from your communities or all (`scope`, `sort`) |
| GET | `/api/explore/recommendations` | Communities for your trips, trending places, hidden gems, updates |
| GET | `/api/explore/destination?name=` | Community insights for a trip destination |
| GET | `/api/guides` | Destination guides, most trending first (`tag`, `search`) |
| GET | `/api/guides/{guide_id}` | Full guide with places to visit, community, stats and similar guides |
| POST | `/api/saved-places/` | Save a place |
| GET | `/api/saved-places/{user_id}` | All saved places of a user |
| DELETE | `/api/saved-places/{place_id}` | Remove a saved place |
| GET | `/api/weather?latitude=..&longitude=..` | Current weather and 7-day forecast |

All endpoints except register, login, weather and the Razorpay webhook need the header `Authorization: Bearer <token>`.

---

## 🔒 Security

- **Passwords** are hashed with PBKDF2-SHA256 and a random salt. Plain passwords are never stored.
- **Login tokens** are signed with HMAC-SHA256 and expire after 7 days. The frontend logs out automatically when a token expires.
- **Access control:** users can only read and change their own data. Group members can view a shared trip, but only the organiser can edit it.
- **Payments:**
  - The Razorpay secret key stays in the backend `.env`, and only the public key id reaches the browser.
  - Amounts are decided by the server, and every payment's signature is verified before it counts.
- **Input validation:** Pydantic checks every request, and the database's constraints enforce valid data.
- **SQL injection:** all queries use parameters, never string-joined user input.
- `.env` files are in `.gitignore`, so passwords and keys never reach GitHub.

---

## 🔭 Future scope

- 🗺️ **Memory Map & Travel Story** (synopsis feature 8): your completed trips and saved places on an interactive map.
- 🧭 Interactive trip map (Leaflet) with every plan stop and the route drawn on it.
- 😷 Air-quality alerts in Adaptive Travel (Open-Meteo Air Quality API).
- 📧 Email receipts and reminders for group payments.
- 🔑 "Continue with Google" sign-in.

---

## 🎯 Project purpose

Travel planning today is spread across many apps. YatriX brings planning, weather, maps, communities, recommendations and group payments together into one platform for planning, managing and remembering journeys.

Signing off, Scorpion :))