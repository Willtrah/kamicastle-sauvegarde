# Extrait des messages Instagram exportés uniquement les messages qui contiennent un lien
# vers une ressource (dépôt, document, site, outil). Les liens Instagram et Facebook
# (réels partagés, images) sont ignorés. Rien n'est envoyé ailleurs : sortie locale.
import json, re
from pathlib import Path
from datetime import datetime, timezone

racine = Path(r"C:\Users\SaidiFamily\Desktop\Armes du site ultime\utile\instagram-son.feiii-2026-11-12-v4JoKjNy\your_instagram_activity\messages")
sortie = Path(r"C:\Users\SaidiFamily\Desktop\Armes du site ultime\petit-dejeuner\messages")
sortie.mkdir(parents=True, exist_ok=True)

URL = re.compile(r"https?://[^\s<>\"')\]]+", re.I)
IGNORES = re.compile(r"(instagram\.com|instagr\.am|ig\.me|facebook\.com|fb\.me|fbcdn\.net|cdninstagram\.com|lookaside\.|whatsapp\.com|wa\.me|threads\.net)", re.I)

def repare(s):
    if not isinstance(s, str):
        return ""
    try:
        return s.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return s

fils = []
for f in sorted(racine.rglob("message_*.json")):
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
    except Exception:
        continue
    titre = repare(d.get("title", "")) or f.parent.name
    liens = []
    for m in d.get("messages", []):
        texte = repare(m.get("content", ""))
        partage = m.get("share") or {}
        candidats = URL.findall(texte) + ([partage["link"]] if partage.get("link") else [])
        candidats = [u.rstrip(".,;:!?") for u in candidats if not IGNORES.search(u)]
        if not candidats:
            continue
        quand = datetime.fromtimestamp(m.get("timestamp_ms", 0) / 1000, tz=timezone.utc).strftime("%Y-%m-%d")
        extrait = re.sub(r"\s+", " ", texte or repare(partage.get("share_text", ""))).strip()[:300]
        liens.append((quand, repare(m.get("sender_name", "")), sorted(set(candidats)), extrait))
    if liens:
        fils.append((titre, f.parent.parent.name, liens))

total = sum(len(l) for _, _, l in fils)
lignes = [f"# Liens trouvés dans les messages Instagram ({total} messages, {len(fils)} conversations)\n",
          "Seuls les messages contenant un lien hors Instagram et Facebook sont repris. Extrait limité à 300 caractères.\n"]
for titre, dossier, liens in sorted(fils, key=lambda x: -len(x[2])):
    lignes.append(f"## {titre} ({dossier}, {len(liens)} messages avec lien)")
    for quand, qui, urls, extrait in liens:
        lignes.append(f"- {quand} · {qui} · {' '.join(urls)}")
        if extrait:
            lignes.append(f"  > {extrait}")
    lignes.append("")
(sortie / "liens_messages.md").write_text("\n".join(lignes), encoding="utf-8")

domaines = {}
for _, _, liens in fils:
    for _, _, urls, _ in liens:
        for u in urls:
            dom = re.sub(r"^https?://(www\.)?", "", u).split("/")[0].lower()
            domaines[dom] = domaines.get(dom, 0) + 1
print(f"{total} messages avec lien dans {len(fils)} conversations")
print("domaines les plus fréquents :", ", ".join(f"{d} ({n})" for d, n in sorted(domaines.items(), key=lambda x: -x[1])[:25]))
