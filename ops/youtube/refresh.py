"""Refresh stored YouTube metadata in batches of at most 50 videos."""
import json
import os
import sys
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import psycopg


def lookup(ids, api_key):
    query = urlencode({"part": "snippet,status", "id": ",".join(ids)})
    request = Request("https://www.googleapis.com/youtube/v3/videos?" + query,
                      headers={"X-Goog-Api-Key": api_key})
    with urlopen(request, timeout=30) as response:
        videos = json.load(response)["items"]
    if not isinstance(videos, list):
        raise ValueError("Malformed YouTube response")
    return {v["id"]: v for v in videos}


def metadata(video):
    if video is None:
        return None
    status = video["status"]
    if status["privacyStatus"] == "private" or not status["embeddable"]:
        return None
    snippet = video["snippet"]
    title = snippet["title"].strip()
    creator = snippet["channelTitle"].strip()
    if not title or not creator:
        raise ValueError("Missing metadata")
    images = snippet.get("thumbnails", {})
    artwork = next((images[k]["url"] for k in ("high", "medium", "default")
                    if images.get(k, {}).get("url", "").startswith("https://")), None)
    return title[:160], creator[:160], artwork


def refresh(db, api_key):
    while True:
        with db.transaction():
            rows = db.execute("""
                select item_id, external_id from private.media
                where provider = 'youtube' and checked_at < now() - interval '21 days'
                order by checked_at, item_id limit 50 for update skip locked
            """).fetchall()
            if not rows:
                return
            videos = lookup([external for _, external in rows], api_key)
            for item, external in rows:
                details = metadata(videos.get(external))
                if details is None:
                    # Remove cached provider metadata but preserve the saved item's identity.
                    title, creator, artwork = "Video không khả dụng", "YouTube", None
                    db.execute("""
                        update private.items set status='withdrawn', withdrawn_at=coalesce(withdrawn_at, now()),
                        title=%s, updated_at=now() where id=%s
                    """, (title, item))
                else:
                    title, creator, artwork = details
                    db.execute("update private.items set title=%s, updated_at=now() where id=%s",
                               (title, item))
                db.execute("""
                    update private.media set creator=%s, artwork_url=%s, checked_at=now()
                    where item_id=%s
                """, (creator, artwork, item))


if __name__ == "__main__":
    try:
        with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as connection:
            refresh(connection, os.environ["YOUTUBE_API_KEY"])
    except Exception as error:
        print("YouTube metadata refresh failed:", type(error).__name__, file=sys.stderr)
        sys.exit(1)
