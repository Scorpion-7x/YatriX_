from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth import router as auth_router
from routes.users import router as users_router
from routes.trips import router as trips_router
from routes.saved_places import router as saved_places_router
from routes.weather import router as weather_router


app = FastAPI(
    title="YatriX API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(users_router)
app.include_router(trips_router)
app.include_router(saved_places_router)
app.include_router(weather_router)

@app.get("/")
def root():
    return {
        "message": "YatriX Backend is Running!"
    }