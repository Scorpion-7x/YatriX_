"""
Calls to free external services (none need an API key):
- Open-Meteo Geocoding  : place name -> coordinates
- Open-Meteo Forecast   : weather
- OSRM                  : road distance and driving time
- Overpass (OpenStreetMap): real attractions near a destination
Every function returns None or [] instead of raising if the service is down,
so a slow external API never breaks trip creation.
"""
import httpx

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


WIKI_SUMMARY_URL = "https://en.wikipedia.org/api/rest_v1/page/summary/"


def wiki_image(title: str) -> dict | None:
    """
    Photo for a Wikipedia page (from Wikimedia Commons).
    Returns {"image": url|None, "thumb": url|None}, or None if Wikipedia couldn't be reached
    (so we can try again later instead of remembering "no photo").
    """
    from urllib.parse import quote
    try:
        r = httpx.get(WIKI_SUMMARY_URL + quote(title.replace(" ", "_"), safe=""), headers=HEADERS,
                      timeout=8, follow_redirects=True)
    except httpx.HTTPError:
        return None
    if r.status_code == 404:
        return {"image": None, "thumb": None}
    if r.status_code != 200:
        return None
    try:
        data = r.json()
    except ValueError:
        return None
    original = (data.get("originalimage") or {}).get("source")
    thumb = (data.get("thumbnail") or {}).get("source")
    return {"image": original or thumb, "thumb": thumb or original}
