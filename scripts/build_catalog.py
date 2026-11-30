"""Build the age-rated search index using Jikan's public API.
No video content is downloaded. Keep the last snapshot on failures.
"""
import json
import time
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.parse import urlencode
from urllib.error import HTTPError, URLError

OUT = Path("data/anime-index.json")
RATINGS = {"G - All Ages", "PG - Children", "PG-13 - Teens 13 or older"}
EXCLUDED = {9, 12, 49, 28}
def get_page(rating, page):
    params = urlencode(dict(rating=rating, sfw="true", limit=25, page=page, order_by="mal_id", sort="asc"))
    url = "https://api.jikan.moe/v4/anime?" + params
    for attempt in range(5):
        time.sleep(1.25)
        try:
            with urlopen(Request(url, headers={"User-Agent":"WhiteRoom-Catalog/1.0"}), timeout=30) as resp:
                return json.load(resp)
        except (HTTPError, URLError, TimeoutError, ValueError) as err:
            print(f"Retry {rating} {page}: {err}", flush=True)
            time.sleep(min(60, 5*2**attempt))
    raise RuntimeError(f"Unable to read {rating}, page {page}")

def clean(a):
    genres = (a.get("genres") or []) + (a.get("explicit_genres") or [])
    if a.get("rating") not in RATINGS or any(x.get("mal_id") in EXCLUDED for x in genres):
        return None
    if not a.get("mal_id") or not a.get("title"):
        return None
    keys = ("mal_id", "title", "title_english", "title_japanese", "title_synonyms", "titles", "year", "episodes", "rating", "type", "genres", "explicit_genres", "score", "members", "images", "aired")
    return {**{k:a[k] for k in keys if k in a}, "indexed":True}

def main():
    existing = {}
    if OUT.exists():
        existing = {a["mal_id"]:a for a in json.loads(OUT.read_text()).get("data", []) if clean(a)}
    rows = {}
    complete = True
    for rating in ("g","pg","pg13"):
        page = 1
        while page <= 1500:
            try:
                result = get_page(rating, page)
            except RuntimeError as err:
                print(err, flush=True)
                complete = False
                break
            for raw in result.get("data", []):
                a = clean(raw)
                if a: rows[a["mal_id"]] = a
            if page % 25 == 0:
                print(f"{rating}: page {page}, {len(rows)} titles", flush=True)
            if not result.get("pagination", {}).get("has_next_page"):
                break
            page += 1
        else:
            complete = False
    if not rows:
        raise RuntimeError("No index data obtained; preserving previous snapshot")
    if not complete:
        rows = {**existing, **rows}
    OUT.parent.mkdir(exist_ok=True)
    data = {"schema":1,"complete":complete,"data":list(rows.values())}
    tmp = OUT.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",",":")), encoding="utf-8")
    tmp.replace(OUT)
    print(f"Indexed {len(rows)} titles; complete={complete}", flush=True)

if __name__ == "__main__":
    main()
