"""
Smart planning logic. Pure Python, no database or network, so it's easy to test.

- classify_place      : OpenStreetMap tags -> category + indoor/outdoor
- build_itinerary     : places + preferences -> day-by-day plan items
- budget_breakdown    : how to split the trip budget, with warnings and tips
- transport_suggestion: best way to travel between start and destination
- adaptive_alerts     : bad-weather days, affected outdoor plans and swap suggestions
"""
import math
from datetime import date, timedelta

SLOTS = ["morning", "afternoon", "evening"]

# Which kinds of places suit which time of day
SLOT_PREFERENCE = {
    "morning": ["nature", "culture", "adventure", "spiritual", "sightseeing", "relaxation"],
    "afternoon": ["culture", "shopping", "adventure", "sightseeing", "relaxation", "nature"],
    "evening": ["food", "nightlife", "shopping", "spiritual", "relaxation", "sightseeing"],
}

GENERIC_IDEAS = {
    "culture": ("Explore the old town and local heritage", False),
    "nature": ("Walk in a local park or garden", False),
    "adventure": ("Try a local outdoor activity", False),
    "food": ("Try the local street food", False),
    "shopping": ("Browse the local markets", False),
    "spiritual": ("Visit a local temple or shrine", True),
    "nightlife": ("Evening out at a popular local spot", True),
    "relaxation": ("Free time to relax", True),
    "sightseeing": ("Sightseeing around the city centre", False),
}

TRAVEL_TYPE_SLOTS = {"family": 2, "agency": 3, "self": 3, "solo": 3, "couple": 3, "group": 3}


# ---------------------------------------------------------------- geometry

def haversine_km(lat1, lon1, lat2, lon2) -> float:
    r = 6371
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


# ---------------------------------------------------------------- places

def classify_place(tags: dict) -> tuple[str, bool]:
    """Return (category, is_indoor) for an OpenStreetMap element's tags."""
    tourism, amenity, leisure = tags.get("tourism"), tags.get("amenity"), tags.get("leisure")
    if tourism in ("museum", "gallery"):
        return "culture", True
    if "historic" in tags:
        return "culture", False
    if amenity == "place_of_worship":
        return "spiritual", True
    if amenity in ("restaurant", "cafe"):
        return "food", True
    if amenity in ("bar", "pub", "nightclub"):
        return "nightlife", True
    if tags.get("shop") == "mall":
        return "shopping", True
    if amenity == "marketplace":
        return "shopping", False
    if tourism in ("theme_park", "zoo") or leisure in ("water_park",):
        return "adventure", False
    if tourism == "aquarium" or leisure == "amusement_arcade":
        return "adventure", True
    if leisure == "spa":
        return "relaxation", True
    if tags.get("natural") == "beach":
        return "relaxation", False
    if leisure in ("park", "garden", "nature_reserve") or tourism == "viewpoint" or "natural" in tags:
        return "nature", False
    return "sightseeing", False


def places_from_osm(elements: list[dict]) -> list[dict]:
    """Turn raw Overpass elements into clean, de-duplicated places."""
    places, seen = [], set()
    for el in elements:
        tags = el.get("tags") or {}
        name = tags.get("name:en") or tags.get("name")
        lat = el.get("lat") or (el.get("center") or {}).get("lat")
        lon = el.get("lon") or (el.get("center") or {}).get("lon")
        if not name or lat is None or lon is None or name.lower() in seen:
            continue
        seen.add(name.lower())
        category, indoor = classify_place(tags)
        places.append({"title": name, "category": category, "is_indoor": indoor,
                       "latitude": lat, "longitude": lon})
    return places


# ---------------------------------------------------------------- itinerary

def trip_days(start: date, end: date) -> int:
    return (end - start).days + 1


def transport_suggestion(km: float | None, road_minutes: float | None = None) -> dict | None:
    if km is None:
        return None
    if km < 250:
        mode, hours = "Road (car / bus)", (road_minutes / 60 if road_minutes else km / 50)
    elif km < 900:
        mode, hours = "Train", km / 55
    else:
        mode, hours = "Flight", 2 + km / 700
    return {"mode": mode, "km": round(km), "hours": round(hours, 1)}


def build_itinerary(trip: dict, places: list[dict]) -> list[dict]:
    """
    Spread places over the trip days.
    1. Pick enough places, mixing the user's interests.
    2. Sort them by direction from the city centre and cut into days,
       so each day's places are near each other.
    3. Inside a day, put each place in the time slot that suits it.
    Day 1 starts with the journey there; the last day ends with the journey back.
    """
    days = trip_days(trip["start_date"], trip["end_date"])
    per_day = TRAVEL_TYPE_SLOTS.get(trip.get("travel_type") or "self", 3)
    interests = trip.get("interests") or []

    # Time slots per day. The journey takes day 1's morning and the last day's evening.
    base = SLOTS if per_day == 3 else ["morning", "evening"]
    day_slots = []
    for d in range(1, days + 1):
        slots = list(base)
        if d == 1 and "morning" in slots:
            slots.remove("morning")
        if d == days and "evening" in slots and len(slots) > 1:
            slots.remove("evening")
        day_slots.append(slots or ["afternoon"])
    needed = sum(len(s) for s in day_slots)

    # 1. round-robin over interest buckets so one category doesn't take over
    buckets: dict[str, list[dict]] = {}
    for p in places:
        buckets.setdefault(p["category"], []).append(p)
    order = [c for c in interests if c in buckets] + [c for c in buckets if c not in interests]
    chosen = []
    while len(chosen) < needed and any(buckets.get(c) for c in order):
        for c in order:
            if buckets.get(c) and len(chosen) < needed:
                chosen.append(buckets[c].pop(0))

    # Fill gaps with generic ideas based on the interests
    ideas = interests or ["sightseeing", "food", "culture", "shopping"]
    i = 0
    while len(chosen) < needed:
        cat = ideas[i % len(ideas)]
        title, indoor = GENERIC_IDEAS.get(cat, GENERIC_IDEAS["sightseeing"])
        chosen.append({"title": title, "category": cat, "is_indoor": indoor, "latitude": None, "longitude": None})
        i += 1

    # 2. sweep by angle around the destination centre
    clat, clon = trip.get("dest_latitude"), trip.get("dest_longitude")
    if clat is not None:
        def angle(p):
            if p["latitude"] is None:
                return 10  # generic ideas go last
            return math.atan2(p["latitude"] - clat, p["longitude"] - clon)
        chosen.sort(key=angle)

    items, pos = [], 0
    for d, slots in enumerate(day_slots, start=1):
        items.extend(_assign_slots(chosen[pos:pos + len(slots)], slots, d))
        pos += len(slots)

    # Journey items
    transport = transport_suggestion(trip.get("route_km"), trip.get("route_minutes"))
    how = f" · ~{transport['km']} km by {transport['mode'].split(' ')[0].lower()}, about {transport['hours']} h" if transport else ""
    items.insert(0, _journey(1, "morning", f"Travel from {trip['start_location']} to {trip['destination']}", how))
    items.append(_journey(days, "evening", f"Return journey to {trip['start_location']}", how))
    return items


def backup_places(places: list[dict], items: list[dict], limit: int = 6) -> list[dict]:
    """Indoor places that didn't make it into the plan, kept as rainy-day backups."""
    used = {it["title"].lower() for it in items}
    spare = [p for p in places if p["is_indoor"] and p["title"].lower() not in used]
    spare.sort(key=lambda p: p["category"] == "food")  # prefer sights over restaurants
    return spare[:limit]


def _assign_slots(places: list[dict], slots: list[str], day: int) -> list[dict]:
    """Try every order (at most 3! = 6) and keep the one where places best suit their time slots."""
    from itertools import permutations

    def rank(place, slot):
        prefs = SLOT_PREFERENCE[slot]
        return prefs.index(place["category"]) if place["category"] in prefs else 10

    best = min(permutations(places), key=lambda order: sum(rank(p, s) for p, s in zip(order, slots)))
    return [{**p, "day_number": day, "slot": s, "notes": None} for p, s in zip(best, slots)]


def _journey(day, slot, title, how):
    return {"title": title, "category": "transport", "is_indoor": True, "latitude": None,
            "longitude": None, "day_number": day, "slot": slot, "notes": how.strip(" ·") or None}


# ---------------------------------------------------------------- budget

def budget_breakdown(trip: dict) -> dict | None:
    budget = trip.get("budget")
    if not budget:
        return None
    days = trip_days(trip["start_date"], trip["end_date"])
    people = trip.get("travellers") or 1
    km = trip.get("route_km")

    # Rough return-journey cost per person, based on distance (INR)
    if km is None:
        travel_pp = 1500
    elif km < 250:
        travel_pp = 600
    elif km < 900:
        travel_pp = 1800
    else:
        travel_pp = 7000
    travel = travel_pp * people
    remaining = budget - travel
    per_person_day = remaining / (people * days) if remaining > 0 else 0

    if per_person_day < 1500:
        tier, label = "budget", "Budget"
        stay_tip = "Hostels, dharamshalas or budget guesthouses"
    elif per_person_day < 4000:
        tier, label = "mid", "Mid-range"
        stay_tip = "3-star hotels or well-rated homestays"
    else:
        tier, label = "premium", "Premium"
        stay_tip = "4–5 star hotels or boutique resorts"

    split = [("Stay", 0.45), ("Food", 0.30), ("Local transport", 0.10), ("Activities & entry", 0.15)]
    breakdown = [{"category": "Journey (to & from)", "amount": min(travel, budget)}]
    breakdown += [{"category": c, "amount": round(max(remaining, 0) * share)} for c, share in split]

    tips = [stay_tip]
    warning = None
    if remaining <= 0:
        warning = "Your budget may not even cover the journey. Consider a closer destination or a bigger budget."
    elif per_person_day < 800:
        warning = f"Tight budget: about ₹{round(per_person_day)} per person per day after travel."
        tips += ["Travel by sleeper train or overnight bus to save a night's stay",
                 "Pick free sights like parks, ghats and markets",
                 "Shorten the trip by a day to free up money"]
    if trip.get("travel_type") == "group" and people >= 4:
        tips.append("Groups of 4+ can often get a shared cab or group discount")
    if trip.get("travel_type") == "agency":
        tips.append("Compare 2–3 agency packages; ask what's included (meals, entry fees, transfers)")

    return {
        "total": budget,
        "per_person_per_day": round(per_person_day),
        "tier": tier,
        "tier_label": label,
        "breakdown": breakdown,
        "tips": tips,
        "warning": warning,
        "note": "Journey cost is a rough estimate based on distance.",
    }


# ---------------------------------------------------------------- adaptive

def weather_problem(code, rain_prob, tmax, tmin) -> tuple[str, str] | None:
    """Return (reason, severity) if the day's weather is bad for outdoor plans."""
    code = code or 0
    if code >= 95:
        return "Thunderstorm expected", "high"
    if 71 <= code <= 77 or code in (85, 86):
        return "Snowfall expected", "high"
    if (61 <= code <= 67) or (80 <= code <= 82) or (rain_prob or 0) >= 60:
        return f"Rain likely ({rain_prob or 0}% chance)", "high" if (rain_prob or 0) >= 80 else "medium"
    if tmax is not None and tmax >= 40:
        return f"Extreme heat (up to {round(tmax)}°C)", "high" if tmax >= 43 else "medium"
    if tmin is not None and tmin <= 2:
        return f"Very cold (down to {round(tmin)}°C)", "medium"
    return None


def adaptive_alerts(trip: dict, items: list[dict], daily: dict, backups: list[dict] | None = None) -> dict:
    """
    Compare trip days with the forecast. For every bad-weather day, list the
    outdoor plans that are affected and suggest either swapping them with an
    indoor plan from a good-weather day, or replacing them with a spare indoor place.
    """
    start = trip["start_date"]
    days = trip_days(start, trip["end_date"])
    forecast = {}
    for i, d in enumerate(daily.get("time", [])):
        forecast[d] = {
            "code": daily["weather_code"][i],
            "rain": daily["precipitation_probability_max"][i],
            "tmax": daily["temperature_2m_max"][i],
            "tmin": daily["temperature_2m_min"][i],
        }

    covered, bad_days, alerts = 0, set(), []
    for n in range(1, days + 1):
        day_date = (start + timedelta(days=n - 1)).isoformat()
        f = forecast.get(day_date)
        if not f:
            continue
        covered += 1
        problem = weather_problem(f["code"], f["rain"], f["tmax"], f["tmin"])
        if problem:
            bad_days.add(n)
            alerts.append({"day_number": n, "date": day_date, "reason": problem[0], "severity": problem[1]})

    used, spare = set(), list(backups or [])  # each swap partner / spare is suggested only once
    for alert in alerts:
        n = alert["day_number"]
        affected = [it for it in items if it["day_number"] == n and not it["is_indoor"]]
        suggestions = []
        for out in affected:
            swap = next((it for it in items
                         if it["is_indoor"] and it["category"] != "transport" and not it.get("is_custom")
                         and it["day_number"] not in bad_days and it["item_id"] not in used), None)
            if swap:
                used.add(swap["item_id"])
                suggestions.append({
                    "type": "swap",
                    "text": f"Swap “{out['title']}” with “{swap['title']}” from Day {swap['day_number']}",
                    "item_a": out["item_id"], "item_b": swap["item_id"],
                })
            elif spare:
                b = spare.pop(0)
                suggestions.append({
                    "type": "replace",
                    "text": f"Replace “{out['title']}” with “{b['title']}” (indoor)",
                    "item_id": out["item_id"], "backup_id": b["backup_id"],
                })
            else:
                suggestions.append({"type": "tip", "text": f"Keep a backup indoor plan for “{out['title']}”."})
        if "heat" in alert["reason"].lower():
            suggestions.append({"type": "tip", "text": "Do outdoor visits before 11 am and after 5 pm; carry water."})
        if "cold" in alert["reason"].lower():
            suggestions.append({"type": "tip", "text": "Pack warm layers; start sightseeing a little later in the morning."})
        alert["affected_items"] = [{"item_id": it["item_id"], "title": it["title"], "slot": it["slot"]} for it in affected]
        alert["suggestions"] = suggestions

    if covered == 0:
        status = "too_far"
        message = "Your trip is more than 16 days away. Weather alerts will appear closer to the date."
    elif alerts:
        status = "alerts"
        message = f"Weather may affect {len(alerts)} day(s) of your trip."
    else:
        status = "clear"
        message = "Good news! No weather problems expected on your trip days."

    return {"status": status, "message": message, "days_covered": covered, "alerts": alerts}
