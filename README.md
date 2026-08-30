# YatriX Backend

YatriX Backend provides the REST API layer for the YatriX travel planning application. It is built using FastAPI and currently uses JSON files for lightweight data storage during the prototype stage.

## Features

- User profile management
- Get user profile
- Update user profile
- Delete user
- Create and manage trips
- Store trip information in JSON
- Retrieve trip information
- Update and delete trips
- Weather API integration
- Location-based weather information
- Current weather and forecast data
- REST API endpoints for Flutter frontend integration

## Frontend Integration

The repository also includes supporting fixes in the Flutter trip screens:

- `trip.dart`
- `new_trip.dart`

These changes connect the trip creation flow with the backend so that trip details entered by the user can be sent to the REST API and stored in `trips.json`.

## Tech Stack

- Python
- FastAPI
- Uvicorn
- Pydantic
- HTTPX
- Flutter / Dart
- JSON
- Open-Meteo Weather API

  
## Project Purpose

YatriX aims to provide users with a convenient platform for planning and managing trips while providing useful location-based information to support their travel decisions.


## Project Purpose

YatriX aims to provide users with a convenient platform for planning and managing trips while providing useful location-based information to support their travel decisions.
