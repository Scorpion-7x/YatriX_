from fastapi import APIRouter, HTTPException, Query
import httpx

router = APIRouter(
    prefix="/api/weather",
    tags=["Weather"]
)


@router.get("")
async def get_weather(
    latitude: float = Query(...),
    longitude: float = Query(...)
):
    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": ",".join([
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation",
            "weather_code",
            "wind_speed_10m"
        ]),
        "daily": ",".join([
            "temperature_2m_max",
            "temperature_2m_min",
            "precipitation_probability_max",
            "weather_code"
        ]),
        "forecast_days": 7,
        "timezone": "auto"
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                url,
                params=params,
                timeout=10
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail="Weather service is unavailable"
            )

        data = response.json()

        return {
            "latitude": data["latitude"],
            "longitude": data["longitude"],
            "timezone": data["timezone"],
            "current": data.get("current"),
            "daily": data.get("daily")
        }

    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to weather service"
        )