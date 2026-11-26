from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from db import init_db
from routes.auth import router as auth_router
from routes.communities import router as communities_router
from routes.explore import router as explore_router
from routes.plans import router as plans_router
from routes.posts import router as posts_router
from routes.saved_places import router as saved_places_router
from routes.trips import router as trips_router
from routes.users import router as users_router
from routes.weather import router as weather_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()  # creates the PostgreSQL tables if they don't exist yet
    yield


app = FastAPI(title="YatriX API", version="3.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(trips_router)
app.include_router(plans_router)
app.include_router(saved_places_router)
app.include_router(weather_router)
app.include_router(communities_router)
app.include_router(posts_router)
app.include_router(explore_router)


@app.get("/")
def root():
    return {"message": "YatriX Backend is Running!"}
