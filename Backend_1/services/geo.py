"""
Calls to free external services (none need an API key):
- Open-Meteo Geocoding  : place name -> coordinates
- Open-Meteo Forecast   : weather
- OSRM                  : road distance and driving time
- Overpass (OpenStreetMap): real attractions near a destination
Every function returns None or [] instead of raising if the service is down,
so a slow external API never breaks trip creation.
"""
import logging
import os
import re
import time

import httpx

log = logging.getLogger("uvicorn.error")

GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
OSRM_URL = "https://router.project-osrm.org/route/v1/driving"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"

HEADERS = {"User-Agent": "YatriX-student-project/1.0"}


def geocode(name: str) -> dict | None:
    try:
        r = httpx.get(GEOCODE_URL, params={"name": name, "count": 1, "language": "en", "format": "json"},
                      headers=HEADERS, timeout=8)
        results = r.json().get("results") or []
    except (httpx.HTTPError, ValueError):
        return None
    if not results:
        return None
    top = results[0]
    return {"name": top["name"], "latitude": top["latitude"], "longitude": top["longitude"]}


def daily_forecast(latitude: float, longitude: float, days: int = 16) -> dict | None:
    """Daily forecast for up to 16 days ahead (Open-Meteo's limit)."""
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code",
        "forecast_days": days,
        "timezone": "auto",
    }
    try:
        r = httpx.get(FORECAST_URL, params=params, headers=HEADERS, timeout=10)
        if r.status_code != 200:
            return None
        return r.json().get("daily")
    except (httpx.HTTPError, ValueError):
        return None


def road_route(from_lat, from_lon, to_lat, to_lon) -> dict | None:
    """Driving distance (km) and time (minutes) from OSRM."""
    url = f"{OSRM_URL}/{from_lon},{from_lat};{to_lon},{to_lat}"
    try:
        r = httpx.get(url, params={"overview": "false"}, headers=HEADERS, timeout=10)
        data = r.json()
    except (httpx.HTTPError, ValueError):
        return None
    if data.get("code") != "Ok" or not data.get("routes"):
        return None
    route = data["routes"][0]
    return {"km": round(route["distance"] / 1000, 1), "minutes": round(route["duration"] / 60)}


# OpenStreetMap tag filters for each interest. ["wikidata"] keeps only notable places.
OVERPASS_FILTERS = {
    "culture": ['nwr["tourism"~"^(museum|gallery)$"]["name"]',
                'nwr["historic"~"^(monument|castle|fort|memorial|archaeological_site|ruins|palace)$"]["name"]["wikidata"]'],
    "nature": ['nwr["leisure"~"^(park|garden|nature_reserve)$"]["name"]["wikidata"]',
               'nwr["tourism"="viewpoint"]["name"]',
               'nwr["natural"~"^(peak|waterfall|lake|beach)$"]["name"]'],
    "adventure": ['nwr["tourism"~"^(theme_park|zoo|aquarium)$"]["name"]',
                  'nwr["leisure"~"^(water_park|amusement_arcade)$"]["name"]'],
    "food": ['nwr["amenity"~"^(restaurant|cafe)$"]["name"]["cuisine"]'],
    "shopping": ['nwr["shop"="mall"]["name"]', 'nwr["amenity"="marketplace"]["name"]'],
    "spiritual": ['nwr["amenity"="place_of_worship"]["name"]["wikidata"]'],
    "nightlife": ['nwr["amenity"~"^(bar|pub|nightclub)$"]["name"]'],
    "relaxation": ['nwr["leisure"~"^(park|garden|spa)$"]["name"]', 'nwr["natural"="beach"]["name"]'],
    "general": ['nwr["tourism"="attraction"]["name"]'],
}


def nearby_places(latitude: float, longitude: float, interests: list[str], radius_m: int = 15000) -> list[dict]:
    """Real points of interest from OpenStreetMap, as raw Overpass elements."""
    groups = list(dict.fromkeys([*interests, "general"]))
    blocks = []
    for i, group in enumerate(groups):
        selectors = "".join(f"{f}(around:{radius_m},{latitude},{longitude});" for f in OVERPASS_FILTERS[group])
        limit = 25 if group == "food" else 20
        blocks.append(f"({selectors})->.g{i}; .g{i} out center {limit};")
    query = "[out:json][timeout:25];" + "".join(blocks)

    try:
        r = httpx.post(OVERPASS_URL, data={"data": query}, headers=HEADERS, timeout=30)
        if r.status_code != 200:
            return []
        return r.json().get("elements", [])
    except (httpx.HTTPError, ValueError):
        return []


WIKI_API_URL = "https://en.wikipedia.org/w/api.php"
# Wikimedia rejects requests whose User-Agent doesn't say who is calling (HTTP 403)
WIKI_HEADERS = {
    "User-Agent": "YatriX/1.0 (DBW student project, JIIT Noida; https://github.com/Scorpion-7x/YatriX_)",
    "Api-User-Agent": "YatriX/1.0 (DBW student project, JIIT Noida)",
}
_wiki_down_until = 0.0  # after a failure, wait a bit before trying Wikipedia again
WIKI_RETRY_SECONDS = int(os.environ.get("WIKI_RETRY_SECONDS", "120"))


def _wiki_size(url: str | None, width: int) -> str | None:
    """Wikimedia thumbnail URLs contain '/<width>px-'; swap in another width."""
    return re.sub(r"/\d+px-", f"/{width}px-", url, count=1) if url else None


def wiki_image(title: str) -> dict | None:
    """
    Photo for a Wikipedia page (its lead image, from Wikimedia Commons), as a web-sized JPEG.
    Returns {"image": url|None, "thumb": url|None}, or None if Wikipedia couldn't be reached
    (so we can try again later instead of remembering "no photo").
    """
    global _wiki_down_until
    if time.time() < _wiki_down_until:
        return None
    params = {"action": "query", "prop": "pageimages", "piprop": "thumbnail", "pithumbsize": 1280,
              "titles": title, "redirects": 1, "format": "json", "formatversion": 2}
    try:
        r = httpx.get(WIKI_API_URL, params=params, headers=WIKI_HEADERS, timeout=8, follow_redirects=True)
        if r.status_code != 200:
            raise ValueError(f"HTTP {r.status_code}: {r.text[:120]}")
        pages = r.json().get("query", {}).get("pages", [])
    except (httpx.HTTPError, ValueError) as e:
        _wiki_down_until = time.time() + WIKI_RETRY_SECONDS
        log.warning("Wikipedia photo lookup failed for %r (%s). The browser will try instead; retrying in 2 min.", title, e)
        return None
    page = pages[0] if pages else {}
    image = (page.get("thumbnail") or {}).get("source")
    if not image:  # page missing or has no lead image
        return {"image": None, "thumb": None}
    return {"image": image, "thumb": _wiki_size(image, 640)}
