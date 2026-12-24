"""Synchronisation Instagram -> dépôt GitHub.

Trois dossiers séparés pour repérer facilement un problème :
  assets/stories/  + stories.json   (stories, 24 h côté Instagram)
  assets/reels/    + reels.json     (publications vidéo)
  assets/posts/    + posts.json     (publications image / carrousel)
"""
import os
import sys
import json
import shutil
import requests
from pathlib import Path
from datetime import datetime, timezone

IG_USER_ID = os.environ["IG_USER_ID"]
ACCESS_TOKEN = os.environ["IG_ACCESS_TOKEN"]
API_VERSION = "v27.0"
LIMITE_LECTURE_POSTS = 50   # publications lues à chaque passage

BASE_DIR = Path(__file__).resolve().parent.parent
CATEGORIES = {
    "story": {"dossier": "stories", "json": "stories.json", "max": 200, "nom": "Stories"},
    "reel":  {"dossier": "reels",   "json": "reels.json",   "max": 60,  "nom": "Reels"},
    "post":  {"dossier": "posts",   "json": "posts.json",   "max": 60,  "nom": "Posts"},
}
for c in CATEGORIES.values():
    c["chemin"] = BASE_DIR / "assets" / c["dossier"]
    c["chemin"].mkdir(parents=True, exist_ok=True)
    c["fichier_json"] = c["chemin"] / c["json"]

BASE = f"https://graph.facebook.com/{API_VERSION}/{IG_USER_ID}"


def charger(c):
    f = c["fichier_json"]
    if not f.exists():
        return []
    try:
        with open(f, "r", encoding="utf-8") as fh:
            data = json.load(fh)
    except (json.JSONDecodeError, OSError) as e:
        raise RuntimeError(f"{f.name} illisible : {e}")
    if not isinstance(data, list):
        raise RuntimeError(f"{f.name} doit contenir une liste.")
    return data


archives = {k: charger(c) for k, c in CATEGORIES.items()}
modifie = {k: False for k in CATEGORIES}

# --- Migration unique : anciennes publications rangées dans assets/stories/ ---
reste, deplaces = [], 0
for x in archives["story"]:
    if x.get("source") != "post":
        reste.append(x)
        continue
    cat = "reel" if x.get("type") == "VIDEO" else "post"
    cible = CATEGORIES[cat]
    if any(y["id"] == x["id"] for y in archives[cat]):
        continue
    if x.get("file"):
        ancien = BASE_DIR / x["file"]
        if ancien.exists():
            shutil.move(str(ancien), str(cible["chemin"] / ancien.name))
        x["file"] = f"assets/{cible['dossier']}/{Path(x['file']).name}"
    archives[cat].append(x)
    deplaces += 1
if deplaces:
    archives["story"] = reste
    for k in CATEGORIES:
        modifie[k] = True
    print(f"MIGRATION : {deplaces} publication(s) déplacée(s) hors de assets/stories/")

existing_ids = {x["id"] for k in archives for x in archives[k]}
nouvelles = {k: [] for k in CATEGORIES}
actifs = set()
erreurs = []
session = requests.Session()


def lire(endpoint, fields, limite=None):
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
        if limite:
            break


def archiver(item, source):
    item_id = item["id"]
    media_type = item.get("media_type", "").upper()
    cat = "story" if source == "story" else ("reel" if media_type == "VIDEO" else "post")
    c = CATEGORIES[cat]
    print(f"[{c['nom']}] id={item_id} type={media_type} "
          f"media_url={'oui' if item.get('media_url') else 'NON'} "
          f"miniature={'oui' if item.get('thumbnail_url') else 'NON'} "
          f"date={item.get('timestamp')}")
    if item_id in existing_ids:
        print("   -> déjà archivé")
        return
    if media_type == "VIDEO":
        ext = "mp4"
    elif media_type in ("IMAGE", "CAROUSEL_ALBUM"):
        ext = "jpg"
    else:
        print(f"   -> ignoré (type {media_type})")
        return
    media_url, apercu = item.get("media_url"), False
    if not media_url and media_type == "VIDEO" and item.get("thumbnail_url"):
        media_url, ext, apercu = item["thumbnail_url"], "jpg", True
        print("   -> fichier vidéo absent : miniature utilisée à la place")
    if not media_url:
        print("   -> ignoré (Instagram ne fournit ni le fichier ni la miniature)")
        return
    filename = f"{item_id}.{ext}"
    res = session.get(media_url, timeout=60)
    res.raise_for_status()
    (c["chemin"] / filename).write_bytes(res.content)
    entree = {
        "id": item_id,
        "type": media_type,
        "source": "story" if cat == "story" else "post",
        "file": f"assets/{c['dossier']}/{filename}",
        "caption": item.get("caption", ""),
        "timestamp": item.get("timestamp", ""),
        "archived_at": datetime.now(timezone.utc).isoformat(),
    }
    if apercu:
        entree["is_video_preview"] = True
    if cat == "story":
        entree["active"] = True
    elif item.get("permalink"):
        entree["permalink"] = item["permalink"]
    nouvelles[cat].append(entree)
    existing_ids.add(item_id)
    print(f"   -> archivé dans assets/{c['dossier']}/")


# --- Stories ---
stories_ok = False
try:
    print("=== STORIES ===")
    try:
        stories = list(lire("stories", "id,media_type,media_url,thumbnail_url,timestamp,caption"))
    except requests.HTTPError:
        print("Miniatures indisponibles : lecture sans thumbnail_url")
        stories = list(lire("stories", "id,media_type,media_url,timestamp,caption"))
    for s in stories:
        actifs.add(s["id"])
        archiver(s, "story")
    stories_ok = True
    print(f"Stories actives renvoyées par Instagram : {len(actifs)}")
except Exception as e:
    erreurs.append(f"Stories : {e}")
    print(f"ERREUR STORIES : {e}")

# --- Publications et reels ---
try:
    print("=== REELS ET POSTS ===")
    for p in lire("media", "id,media_type,media_url,thumbnail_url,timestamp,caption,permalink",
                  limite=LIMITE_LECTURE_POSTS):
        archiver(p, "post")
except Exception as e:
    erreurs.append(f"Reels/Posts : {e}")
    print(f"ERREUR REELS/POSTS : {e}")

# --- Etat actif des stories (seulement si la lecture a réussi) ---
if stories_ok:
    for x in archives["story"]:
        actif = x["id"] in actifs
        if x.get("active") != actif:
            x["active"] = actif
            modifie["story"] = True

# --- Enregistrement ---
for k, c in CATEGORIES.items():
    if not (nouvelles[k] or modifie[k]):
        continue
    toutes = nouvelles[k] + archives[k]
    toutes.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    garder, supprimer = toutes[:c["max"]], toutes[c["max"]:]
    for ancien in supprimer:
        f = BASE_DIR / ancien.get("file", "")
        if ancien.get("file") and f.exists():
            f.unlink()
    tmp = c["fichier_json"].with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(garder, fh, ensure_ascii=False, indent=2)
    tmp.replace(c["fichier_json"])
    archives[k] = garder
    print(f"{c['nom']} : {len(nouvelles[k])} nouveau(x), {len(supprimer)} supprimé(s), {len(garder)} conservé(s).")

print("=== RÉSUMÉ ===")
for k, c in CATEGORIES.items():
    print(f"{c['nom']} : {len(archives[k])} dans assets/{c['dossier']}/")

session.close()
if erreurs:
    print("TERMINÉ AVEC ERREUR(S) : " + " | ".join(erreurs))
    sys.exit(1)
print("SUCCESS")
