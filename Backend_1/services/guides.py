"""Loading guide content into the database and caching Wikipedia photos."""
from concurrent.futures import ThreadPoolExecutor

from services import geo
from services.guides_data import GUIDES


def seed_guides(cur):
    """Insert or update every guide. Cached photos are kept."""
    for g in GUIDES:
        cur.execute(
            """
            INSERT INTO destination_guides (guide_id, name, region, tagline, overview, best_time, ideal_days,
                budget_min, budget_max, how_to_reach, food, tips, tags, latitude, longitude, wiki_title, featured_rank)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (guide_id) DO UPDATE SET
                name = EXCLUDED.name, region = EXCLUDED.region, tagline = EXCLUDED.tagline,
                overview = EXCLUDED.overview, best_time = EXCLUDED.best_time, ideal_days = EXCLUDED.ideal_days,
                budget_min = EXCLUDED.budget_min, budget_max = EXCLUDED.budget_max,
                how_to_reach = EXCLUDED.how_to_reach, food = EXCLUDED.food, tips = EXCLUDED.tips,
                tags = EXCLUDED.tags, latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude,
                featured_rank = EXCLUDED.featured_rank,
                -- a different Wikipedia page means the cached photo must be fetched again
                image_fetched = destination_guides.image_fetched AND destination_guides.wiki_title IS NOT DISTINCT FROM EXCLUDED.wiki_title,
                wiki_title = EXCLUDED.wiki_title
            """,
            (g["guide_id"], g["name"], g["region"], g["tagline"], g["overview"], g["best_time"], g["ideal_days"],
             g["budget"][0], g["budget"][1], g["how_to_reach"], g["food"], g["tips"], g["tags"],
             g["lat"], g["lon"], g["wiki"], g["featured_rank"]),
        )
        for pos, (name, category, description, lat, lon, wiki) in enumerate(g["attractions"], start=1):
            cur.execute(
                """
                INSERT INTO guide_attractions (attraction_id, guide_id, position, name, category, description,
                    latitude, longitude, wiki_title)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (attraction_id) DO UPDATE SET
                    name = EXCLUDED.name, category = EXCLUDED.category, description = EXCLUDED.description,
                    latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude,
                    image_fetched = guide_attractions.image_fetched AND guide_attractions.wiki_title IS NOT DISTINCT FROM EXCLUDED.wiki_title,
                    wiki_title = EXCLUDED.wiki_title
                """,
                (f"{g['guide_id']}-{pos}", g["guide_id"], pos, name, category, description, lat, lon, wiki),
            )


def fill_missing_images(cur, table: str, key: str, rows: list[dict]):
    """
    Fetch Wikipedia photos for rows that don't have one yet (in parallel), save them,
    and update the rows in place. table/key are our own constants, never user input.
    """
    todo = [r for r in rows if not r["image_fetched"] and r.get("wiki_title")]
    if not todo:
        return
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda r: geo.wiki_image(r["wiki_title"]), todo))
    for row, result in zip(todo, results):
        if result is None:  # Wikipedia unreachable: try again next time
            continue
        cur.execute(
            f"UPDATE {table} SET image_url = %s, thumb_url = %s, image_fetched = TRUE WHERE {key} = %s",
            (result["image"], result["thumb"], row[key]),
        )
        row.update(image_url=result["image"], thumb_url=result["thumb"], image_fetched=True)
