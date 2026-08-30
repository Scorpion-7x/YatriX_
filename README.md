YatriX

Plan your journey. Explore your destination. Travel smarter.

YatriX is a smart travel planning application designed to make trip planning simpler by bringing trip management, location-based services, routes, and weather information together in one platform.

The Problem

-> Planning a trip often requires switching between multiple applications for routes, weather, destinations, and trip details. This makes the process fragmented and inconvenient.

YatriX aims to simplify this experience by providing users with a single application where they can plan and manage their journeys while accessing useful information about their destinations.

Working

YatriX combines a Flutter frontend with a FastAPI REST backend to manage travel-related data and services:

Trip Planning: Users can enter their starting point and destination and proceed through the trip planning flow.

Trip Management: Trip details such as the starting location, destination, user ID, and travel dates can be sent to the FastAPI backend and stored in JSON files for the current prototype.

User Management: The backend provides REST APIs for retrieving, updating, and deleting user profile information.

Weather Integration: YatriX uses the Open-Meteo Weather API to retrieve weather information for different locations using latitude and longitude coordinates.

REST API Communication: The Flutter frontend communicates with the FastAPI backend through REST API endpoints, allowing dynamic data to be sent and retrieved.

Location-Based Services: Location coordinates can be used by the application to provide services such as weather information and destination-related functionality.

Tech Stack Used

Frontend: Flutter, Dart

Backend: Python, FastAPI

API Server: Uvicorn

Data Storage: JSON

API Communication: REST API, HTTPX

Weather: Open-Meteo Weather API

Location & Maps: Google Maps / Google APIs

Data Validation: Pydantic

Version Control: Git, GitHub

Backend Features

User profile management

Get user profile

Update user profile

Delete user

Create trips

Retrieve trips

Update trips

Delete trips

JSON-based trip storage

Location-based weather information

Current weather information

Weather forecast information

REST API integration with the Flutter frontend

Project Structure

Backend_1/
│
├── main.py
├── requirements.txt
│
├── routes/
│   ├── auth.py
│   ├── users.py
│   ├── trips.py
│   └── weather.py
│
├── models/
│   └── ...
│
└── data/
    ├── users.json
    └── trips.json

Wanna Run it Locally?

Want to run the YatriX backend on your own machine?

# 1. Clone this repository
git clone <YOUR-GITHUB-REPOSITORY-URL>

# 2. Navigate to the backend directory
cd Backend_1

# 3. Install the required dependencies
pip install -r requirements.txt

# 4. Start the FastAPI server
uvicorn main:app --reload

The API will run locally at:

http://127.0.0.1:8000

FastAPI's interactive API documentation is available at:

http://127.0.0.1:8000/docs

Current Prototype

YatriX currently uses JSON files as a lightweight data storage solution for the prototype. The backend is built around REST APIs so that the Flutter frontend can communicate with the application backend and retrieve or update travel-related data.

The repository also contains supporting Flutter trip-flow fixes in trip.dart and new_trip.dart to connect the trip creation flow with the backend and allow trip information to be stored in trips.json.
