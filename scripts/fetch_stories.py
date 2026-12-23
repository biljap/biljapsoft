import os
import json
import requests
from pathlib import Path
from datetime import datetime, timezone

# Configuration
IG_USER_ID = os.environ["IG_USER_ID"]
ACCESS_TOKEN = os.environ["IG_ACCESS_TOKEN"]

API_VERSION = "v27.0"
MAX_STORIES = 40  # Nombre maximum de stories à conserver
BASE_DIR = Path(__file__).resolve().parent.parent
MEDIA_DIR = BASE_DIR / "assets" / "stories"
JSON_FILE = MEDIA_DIR / "stories.json"

MEDIA_DIR.mkdir(parents=True, exist_ok=True)

URL = (
    f"https://graph.facebook.com/"
    f"{API_VERSION}/{IG_USER_ID}/stories"
)

FIELDS = "id,media_type,media_url,timestamp,caption"

# Load archive
if JSON_FILE.exists():
    try:
        with open(JSON_FILE, "r", encoding="utf-8") as f:
            existing_stories = json.load(f)
    except (json.JSONDecodeError, OSError) as e:
        raise RuntimeError(f"Archive JSON illisible : {e}")
else:
    existing_stories = []

if not isinstance(existing_stories, list):
    raise RuntimeError("Le fichier stories.json doit contenir une liste.")

existing_ids = {s["id"] for s in existing_stories}

session = requests.Session()
params = {
    "fields": FIELDS,
    "access_token": ACCESS_TOKEN,
}

new_entries = []

try:
    # Read stories and pagination
    next_url = URL
    first_request = True

    while next_url:
        if first_request:
            response = session.get(
                next_url, params=params, timeout=30
            )
            first_request = False
        else:
            response = session.get(next_url, timeout=30)

        if not response.ok:
            print("Détail erreur Meta :", response.text)
        response.raise_for_status()
        result = response.json()

        if "error" in result:
            raise RuntimeError(result["error"])

        for story in result.get("data", []):
            story_id = story["id"]

            if story_id in existing_ids:
                continue

            media_url = story.get("media_url")
            if not media_url:
                continue

            media_type = story.get("media_type", "").upper()

            if media_type == "VIDEO":
                ext = "mp4"
            elif media_type == "IMAGE":
                ext = "jpg"
            else:
                print(f"Type ignoré : {media_type}")
                continue

            filename = f"{story_id}.{ext}"
            filepath = MEDIA_DIR / filename

            media_res = session.get(media_url, timeout=60)
            media_res.raise_for_status()

            filepath.write_bytes(media_res.content)

            new_entries.append({
                "id": story_id,
                "type": media_type,
                "file": f"assets/stories/{filename}",
                "caption": story.get("caption", ""),
                "timestamp": story.get("timestamp", ""),
                "archived_at": datetime.now(
                    timezone.utc
                ).isoformat()
            })

            existing_ids.add(story_id)

        next_url = result.get("paging", {}).get("next")

    # Save archive
    if new_entries:
        updated_stories = new_entries + existing_stories
        updated_stories.sort(
            key=lambda x: x.get("timestamp", ""),
            reverse=True
        )

        # Séparer les stories à garder et les plus anciennes à supprimer
        stories_to_keep = updated_stories[:MAX_STORIES]
        stories_to_delete = updated_stories[MAX_STORIES:]

        for old_story in stories_to_delete:
            old_file = BASE_DIR / old_story["file"]
            if old_file.exists():
                old_file.unlink()

        temp_file = JSON_FILE.with_suffix(".tmp")

        with open(temp_file, "w", encoding="utf-8") as f:
            json.dump(
                stories_to_keep,
                f,
                ensure_ascii=False,
                indent=2
            )

        temp_file.replace(JSON_FILE)

        print(
            f"SUCCESS: {len(new_entries)} nouvelle(s) "
            f"story(ies) archivée(s) ({len(stories_to_delete)} ancienne(s) supprimée(s))."
        )
    else:
        print("SUCCESS: Aucune nouvelle story à archiver.")

except requests.RequestException as e:
    print(f"ERREUR HTTP : {e}")
    raise

except Exception as e:
    print(f"ERREUR : {e}")
    raise

finally:
    session.close()
