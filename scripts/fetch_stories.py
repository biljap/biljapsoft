import os
import json
import requests
from pathlib import Path
from datetime import datetime, timezone

# Configuration
IG_USER_ID = os.environ["IG_USER_ID"]
ACCESS_TOKEN = os.environ["IG_ACCESS_TOKEN"]

API_VERSION = "v27.0"
MAX_STORIES = 200  # stories conservées
MAX_POSTS = 30     # publications et reels conservés
BASE_DIR = Path(__file__).resolve().parent.parent
MEDIA_DIR = BASE_DIR / "assets" / "stories"
JSON_FILE = MEDIA_DIR / "stories.json"

MEDIA_DIR.mkdir(parents=True, exist_ok=True)

BASE = f"https://graph.facebook.com/{API_VERSION}/{IG_USER_ID}"

# Archive existante
if JSON_FILE.exists():
    try:
        with open(JSON_FILE, "r", encoding="utf-8") as f:
            archive = json.load(f)
    except (json.JSONDecodeError, OSError) as e:
        raise RuntimeError(f"Archive JSON illisible : {e}")
else:
    archive = []

if not isinstance(archive, list):
    raise RuntimeError("Le fichier stories.json doit contenir une liste.")

existing_ids = {s["id"] for s in archive}
session = requests.Session()
new_entries = []
actifs = set()


def lire(endpoint, fields, limite=None):
    """Lit un endpoint avec pagination."""
    params = {"fields": fields, "access_token": ACCESS_TOKEN}
    if limite:
        params["limit"] = limite
    url, premiere = f"{BASE}/{endpoint}", True
    while url:
        r = session.get(url, params=params if premiere else None, timeout=30)
        premiere = False
        if not r.ok:
            print("Détail erreur Meta :", r.text)
        r.raise_for_status()
        res = r.json()
        if "error" in res:
            raise RuntimeError(res["error"])
        yield from res.get("data", [])
        url = res.get("paging", {}).get("next")
        if limite:  # une seule page pour les publications
            break


def archiver(item, source):
    item_id = item["id"]
    print(f"[{source}] id={item_id} type={item.get('media_type')} "
          f"media_url={'oui' if item.get('media_url') else 'NON'} "
          f"date={item.get('timestamp')}")
    if item_id in existing_ids:
        print('   -> déjà archivée')
        return
    media_url = item.get("media_url")
    media_type = item.get("media_type", "").upper()
    if media_type == "VIDEO":
        ext = "mp4"
    elif media_type in ("IMAGE", "CAROUSEL_ALBUM"):
        ext = "jpg"
    else:
        print(f"   -> ignorée (type {media_type})")
        return
    if not media_url:
        print('   -> ignorée (Instagram ne fournit pas le fichier)')
        return
    filename = f"{item_id}.{ext}"
    res = session.get(media_url, timeout=60)
    res.raise_for_status()
    (MEDIA_DIR / filename).write_bytes(res.content)
    entree = {
        "id": item_id,
        "type": media_type,
        "source": source,
        "file": f"assets/stories/{filename}",
        "caption": item.get("caption", ""),
        "timestamp": item.get("timestamp", ""),
        "archived_at": datetime.now(timezone.utc).isoformat(),
    }
    if source == "story":
        entree["active"] = True
    if source == "post" and item.get("permalink"):
        entree["permalink"] = item["permalink"]
    new_entries.append(entree)
    existing_ids.add(item_id)


try:
    print('--- Lecture des stories ---')
    for s in lire("stories", "id,media_type,media_url,timestamp,caption"):
        actifs.add(s["id"])
        archiver(s, "story")

    print(f'Stories actives renvoyées par Instagram : {len(actifs)}')
    print('--- Lecture des publications ---')
    # Publications et reels : ne bloquent pas les stories en cas d'erreur
    try:
        for p in lire(
            "media",
            "id,media_type,media_url,timestamp,caption,permalink",
            limite=MAX_POSTS,
        ):
            archiver(p, "post")
    except Exception as e:
        print(f"Publications ignorées : {e}")

    # Mettre à jour l'état actif / terminé des stories archivées
    modifie = False
    for x in archive:
        if x.get("source", "story") == "story":
            actif = x["id"] in actifs
            if x.get("active") != actif:
                x["active"] = actif
                modifie = True

    if new_entries or modifie:
        toutes = new_entries + archive
        toutes.sort(key=lambda x: x.get("timestamp", ""), reverse=True)

        garder, supprimer = [], []
        compte = {"story": 0, "post": 0}
        limites = {"story": MAX_STORIES, "post": MAX_POSTS}
        for x in toutes:
            src = x.get("source", "story")
            if compte[src] < limites[src]:
                garder.append(x)
                compte[src] += 1
            else:
                supprimer.append(x)

        for ancien in supprimer:
            f = BASE_DIR / ancien["file"]
            if f.exists():
                f.unlink()

        tmp = JSON_FILE.with_suffix(".tmp")
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(garder, f, ensure_ascii=False, indent=2)
        tmp.replace(JSON_FILE)
        print(
            f"SUCCESS: {len(new_entries)} nouveauté(s) archivée(s) "
            f"({len(supprimer)} ancienne(s) supprimée(s))."
        )
    else:
        print("SUCCESS: Aucune nouveauté à archiver.")

except requests.RequestException as e:
    print(f"ERREUR HTTP : {e}")
    raise
except Exception as e:
    print(f"ERREUR : {e}")
    raise
finally:
    session.close()