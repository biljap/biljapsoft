import os
import json
import requests
from datetime import datetime, timezone

IG_USER_ID = os.environ["IG_USER_ID"]
ACCESS_TOKEN = os.environ["IG_ACCESS_TOKEN"]

MEDIA_DIR = "assets/stories"
JSON_FILE = "assets/stories/stories.json"

os.makedirs(MEDIA_DIR, exist_ok=True)

# 1. Charger l'archive existante pour éviter les doublons
if os.path.exists(JSON_FILE):
    with open(JSON_FILE, "r", encoding="utf-8") as f:
        existing_stories = json.load(f)
else:
    existing_stories = []

existing_ids = {s["id"] for s in existing_stories}

# 2. Appeler l'API Graph de Meta
url = f"https://facebook.com{IG_USER_ID}/stories"
params = {
    "fields": "id,media_type,media_url,timestamp,caption",
    "access_token": ACCESS_TOKEN
}

response = requests.get(url, params=params, timeout=30)
response.raise_for_status()
stories_data = response.json().get("data", [])

new_entries = []

# 3. Télécharger uniquement les nouvelles stories
for story in stories_data:
    story_id = story["id"]
    if story_id in existing_ids:
        continue

    media_url = story.get("media_url")
    if not media_url:
        continue

    media_type = story["media_type"]
    ext = "mp4" if media_type == "VIDEO" else "jpg"
    filename = f"{story_id}.{ext}"
    filepath = os.path.join(MEDIA_DIR, filename)

    media_res = requests.get(media_url, timeout=60)
    if media_res.status_code == 200:
        with open(filepath, "wb") as f:
            f.write(media_res.content)

        new_entries.append({
            "id": story_id,
            "type": media_type,
            "file": f"assets/stories/{filename}",
            "caption": story.get("caption", ""),
            "timestamp": story["timestamp"],
            "archived_at": datetime.now(timezone.utc).isoformat()
        })

# 4. Mettre à jour le JSON en conservant tout l'historique
if new_entries:
    new_entries.sort(key=lambda x: x["timestamp"], reverse=True)
    updated_stories = new_entries + existing_stories

    with open(JSON_FILE, "w", encoding="utf-8") as f:
        json.dump(updated_stories, f, ensure_ascii=False, indent=2)
    print(f"Succès : {len(new_entries)} nouvelle(s) story(ies) archivée(s).")
else:
    print("Aucune nouvelle story à archiver.")

