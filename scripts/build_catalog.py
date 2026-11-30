"""Incrementally collect public, age-rated anime metadata. No video files."""
import json, time, datetime
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.parse import urlencode

OUT=Path("data/anime-index.json")
RATINGS={"G - All Ages","PG - Children","PG-13 - Teens 13 or older"}
EXCLUDED={9,12,49,28}
def clean(a):
    genres=(a.get("genres") or [])+(a.get("explicit_genres") or [])
    if a.get("rating") not in RATINGS or any(g.get("mal_id") in EXCLUDED for g in genres) or not a.get("mal_id") or not a.get("title"):
        return None
    keys=("mal_id","title","title_english","title_japanese","title_synonyms","titles","year","episodes","rating","type","genres","explicit_genres","score","members","images","aired")
    return {**{k:a[k] for k in keys if k in a},"indexed":True}
def fetch_page(rating,page):
    params=urlencode(dict(rating=rating,sfw="true",limit=25,page=page,order_by="members",sort="desc"))
    for attempt in range(3):
        time.sleep(1.3)
        try:
            with urlopen(Request("https://api.jikan.moe/v4/anime?"+params,headers={"User-Agent":"WhiteRoom-Catalog/1.1","Accept":"application/json"}),timeout=15) as response:
                return json.load(response)
        except Exception as e:
            print(f"{rating} {page}: {e}",flush=True)
            time.sleep(3*(attempt+1))
    return None
def main():
    old=json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    rows={a["mal_id"]:a for a in old.get("data",[]) if clean(a)}
    cursors=old.get("cursors",{})
    before=len(rows)
    added=0
    for rating in ("pg13","pg","g"):
        # Refresh the popular first page, then continue from the last successful page.
        start=max(1,int(cursors.get(rating,1)))
        pages=list(dict.fromkeys([1]+list(range(start,start+40))))
        for page in pages:
            result=fetch_page(rating,page)
            if result is None: break
            for raw in result.get("data",[]):
                row=clean(raw)
                if row: rows[row["mal_id"]]=row;added+=1
            if page>=start:
                cursors[rating]=page+1 if result.get("pagination",{}).get("has_next_page") else 1
            if not result.get("pagination",{}).get("has_next_page"): break
    if not added:
        print("No data returned; preserving existing snapshot",flush=True)
        return
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"schema":1,"updated":datetime.datetime.now(datetime.timezone.utc).isoformat(),"complete":False,"cursors":cursors,"data":list(rows.values())},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    print(f"Index: {before} -> {len(rows)} titles",flush=True)
if __name__=="__main__":main()
