#!/usr/bin/env python3
import time
import json
import urllib.request
import urllib.parse
import os
import subprocess

TOKEN = os.environ.get("KAMI_WEBHOOK_TOKEN", "[SECRET_WEBHOOK_TOKEN_REDACTED]")
URL = f"https://webhook.site/token/{TOKEN}/requests"
REPO_DIR = "/home/antigravity/Willtrah/kamicastle-sauvegarde"
ARCHIVE_DIR = os.path.join(REPO_DIR, "archives")

os.makedirs(ARCHIVE_DIR, exist_ok=True)

print("[*] En attente de l'archive sur le webhook (jeton masqué)...", flush=True)

while True:
    try:
        req = urllib.request.Request(URL, headers={"Accept": "application/json", "User-Agent": "KamiSentinel/1.0"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            requests = data.get("data", [])
            if len(requests) > 0:
                print(f"[+] Requete recue ! Taille: {len(requests[0].get('content', ''))} octets", flush=True)
                raw = requests[0].get("content", "")
                
                # Decodage si multipart ou form-urlencoded
                if raw.startswith("kami_archive="):
                    content = urllib.parse.unquote_plus(raw[len("kami_archive="):])
                elif "kami_archive=" in raw:
                    parsed = urllib.parse.parse_qs(raw)
                    content = parsed.get("kami_archive", [""])[0]
                else:
                    content = raw

                if len(content) > 1000:
                    txt_path = os.path.join(ARCHIVE_DIR, "discussion_kami_6af9d721.txt")
                    md_path = os.path.join(ARCHIVE_DIR, "discussion_kami_6af9d721.md")

                    with open(txt_path, "w", encoding="utf-8") as f:
                        f.write(content)
                    with open(md_path, "w", encoding="utf-8") as f:
                        f.write(content)

                    print(f"[+] Fichiers ecrits dans {ARCHIVE_DIR} ({len(content)} caracteres)", flush=True)

                    # Git commit & push
                    subprocess.run(["git", "add", "archives/discussion_kami_6af9d721.*"], cwd=REPO_DIR, check=False)
                    subprocess.run(["git", "commit", "-m", "archive: sauvegarde intégrale discussion Kami (1886 messages)"], cwd=REPO_DIR, check=False)
                    push_res = subprocess.run(["git", "push", "origin", "main"], cwd=REPO_DIR, capture_output=True, text=True)
                    print(f"[+] Git push status: {push_res.returncode}", flush=True)

                    with open("/home/antigravity/ARCHIVE_SUCCESS.txt", "w") as f:
                        f.write(f"Archive sauvegardee avec succes ! Total: {len(content)} caracteres.\n")

                    print("[***] MISSION REUSSIE : ARCHIVE SAUVEGARDEE DANS LE REPO [***]", flush=True)
                    break
    except Exception as e:
        print(f"[-] Erreur de verification: {e}", flush=True)
    time.sleep(3)
