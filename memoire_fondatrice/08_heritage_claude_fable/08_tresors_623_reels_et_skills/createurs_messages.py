# Croise les auteurs des réels enregistrés avec les conversations Instagram du propriétaire :
# pour chaque créateur dont il a gardé un réel, retrouve la conversation avec lui et les liens reçus.
# Les conversations de groupe et la conversation avec Kami sont exclues. Sortie locale seulement.
import csv, json, re
from pathlib import Path
from datetime import datetime, timezone

base = Path(r"C:\Users\SaidiFamily\Desktop\Armes du site ultime")
msgs = base / r"utile\instagram-son.feiii-2026-11-12-v4JoKjNy\your_instagram_activity\messages"
journal = Path(r"C:\Users\SaidiFamily\.claude\projects\C--Users-SaidiFamily-Desktop-Armes-du-site-ultime-Reels"
               r"\a2d8cd6a-d634-4f39-8394-e6eb07cd9184\subagents\workflows\wf_6be35709-847\journal.jsonl")
sortie = base / "petit-dejeuner" / "messages"
sortie.mkdir(parents=True, exist_ok=True)

URL = re.compile(r"https?://[^\s<>\"')\]]+", re.I)
IGNORES = re.compile(r"(instagram\.com|instagr\.am|ig\.me|facebook\.com|fb\.me|fbcdn\.net|cdninstagram\.com|lookaside\.|giphy\.com|threads\.net)", re.I)
INDICES = re.compile(r"(lien|link|voici|here|github|notion|pdf|drive|guide|prompt|skill|repo|t[ée]l[ée]charg|acc[eè]s|ressource|template|mod[eè]le)", re.I)
PRIVES = {"kami"}

def repare(s):
    if not isinstance(s, str):
        return ""
    for enc in ("latin-1", "cp1252"):
        try:
            return s.encode(enc).decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            continue
    return s

def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())

# 1. Les créateurs : auteurs des réels enregistrés, avec le mot-clé demandé quand la légende en donne un.
with open(base / "index_enregistrements.csv", encoding="utf-8-sig", newline="") as f:
    index = list(csv.DictReader(f, delimiter=";"))
MOTCLE = re.compile(r"(?:comment(?:e|ez|er)?|écri(?:s|vez)|ecri(?:s|vez)|tape[sz]?|r[ée]pond(?:s|ez)?|dm)\s*(?:le mot|the word|avec)?\s*[«\"“']?\s*([A-Z0-9][A-Z0-9_\-]{1,24})", re.I)
createurs = {}
for r in index:
    h = r["auteur"].strip()
    if not h:
        continue
    leg = repare(r["legende"])
    c = createurs.setdefault(h, {"reels": [], "mots": set(), "pepites": set()})
    c["reels"].append(r["code"])
    for m in MOTCLE.finditer(leg):
        mot = m.group(1)
        if mot.isupper() or any(ch.isdigit() for ch in mot):
            c["mots"].add(mot)

# 2. Ce que les lecteurs de réels ont repéré (ressources réservées et pépites, avec auteur).
if journal.exists():
    for ligne in journal.read_text(encoding="utf-8").splitlines():
        try:
            o = json.loads(ligne)
        except Exception:
            continue
        res = o.get("result") if o.get("type") == "result" else None
        if not isinstance(res, dict):
            continue
        for rr in res.get("ressources_reservees", []) or []:
            h = (rr.get("auteur") or "").lstrip("@").strip()
            if h:
                c = createurs.setdefault(h, {"reels": [], "mots": set(), "pepites": set()})
                if rr.get("mot_cle"):
                    c["mots"].add(rr["mot_cle"])
                c["pepites"].add("ressource réservée : " + (rr.get("ce_que_c_est") or "")[:140])
        for p in res.get("pepites", []) or []:
            h = (p.get("auteur") or "").lstrip("@").strip()
            if h and h in createurs:
                createurs[h]["pepites"].add(p.get("titre", "")[:120])

# 3. Les conversations : une à une, appariées à un créateur par son nom de compte.
fils = []
for dossier in ("inbox", "message_requests"):
    for f in (msgs / dossier).glob("*/message_*.json"):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        noms = [repare(p.get("name", "")) for p in d.get("participants", [])]
        titre = repare(d.get("title", ""))
        if len(noms) > 2 or norm(titre) in PRIVES:
            continue
        fils.append({"dossier": f.parent.name, "titre": titre, "cle": norm(f.parent.name.rsplit("_", 1)[0]) + " " + " ".join(norm(n) for n in noms), "messages": d.get("messages", []), "source": dossier})

proprietaire = None
compte = {}
for fil in fils:
    for m in fil["messages"]:
        n = repare(m.get("sender_name", ""))
        compte[n] = compte.get(n, 0) + 1
if compte:
    proprietaire = max(compte, key=compte.get)  # le nom qui apparaît dans le plus de conversations est celui du propriétaire

trouves, sans_fil = [], []
for h, c in sorted(createurs.items(), key=lambda x: -len(x[1]["reels"])):
    nh = norm(h)
    if len(nh) < 5:
        continue
    fil = next((x for x in fils if nh in x["cle"]), None)
    if not fil:
        if c["mots"] or c["pepites"]:
            sans_fil.append((h, c))
        continue
    lignes = []
    for m in sorted(fil["messages"], key=lambda m: m.get("timestamp_ms", 0)):
        qui = repare(m.get("sender_name", ""))
        texte = repare(m.get("content", ""))
        partage = (m.get("share") or {}).get("link", "")
        urls = [u.rstrip(".,;:!?") for u in URL.findall(texte) + ([partage] if partage else []) if not IGNORES.search(u)]
        quand = datetime.fromtimestamp(m.get("timestamp_ms", 0) / 1000, tz=timezone.utc).strftime("%Y-%m-%d")
        if qui == proprietaire:
            if texte and len(texte) <= 40:
                lignes.append(f"  - {quand} · mot envoyé : {texte}")
            continue
        if urls or INDICES.search(texte or ""):
            extrait = re.sub(r"\s+", " ", texte).strip()[:400]
            lignes.append(f"  - {quand} · créateur : {extrait}" + (f" · LIENS : {' '.join(sorted(set(urls)))}" if urls else ""))
    trouves.append((h, c, fil, lignes))

# 4. Conversations de pages professionnelles non appariées (nom de page « Prénom | IA », « Studio », « Web design »…).
PRO = re.compile(r"(\||·| - |\bIA\b|\bAI\b|studio|design|builder|automat|\bdev|web|\b3d\b|immersi|academy|agence|agency|cr[ée]at|digital|growth|saas|prompt)", re.I)
deja = {id(f) for _, _, f, _ in trouves}
for fil in fils:
    if id(fil) in deja or not PRO.search(fil["titre"] or ""):
        continue
    lignes = []
    for m in sorted(fil["messages"], key=lambda m: m.get("timestamp_ms", 0)):
        qui = repare(m.get("sender_name", ""))
        texte = repare(m.get("content", ""))
        partage = (m.get("share") or {}).get("link", "")
        urls = [u.rstrip(".,;:!?") for u in URL.findall(texte) + ([partage] if partage else []) if not IGNORES.search(u)]
        quand = datetime.fromtimestamp(m.get("timestamp_ms", 0) / 1000, tz=timezone.utc).strftime("%Y-%m-%d")
        if qui == proprietaire:
            if texte and len(texte) <= 40:
                lignes.append(f"  - {quand} · mot envoyé : {texte}")
            continue
        if urls or INDICES.search(texte or ""):
            extrait = re.sub(r"\s+", " ", texte).strip()[:400]
            lignes.append(f"  - {quand} · créateur : {extrait}" + (f" · LIENS : {' '.join(sorted(set(urls)))}" if urls else ""))
    trouves.append(("(compte non apparié)", {"reels": [], "mots": set(), "pepites": set()}, fil, lignes))

out = [f"# Créateurs des réels enregistrés et conversations avec eux\n",
       f"{len(trouves)} créateurs retrouvés dans les messages ; {len(sans_fil)} créateurs à ressource sans conversation. Conversations de groupe et conversation avec Kami exclues.\n",
       "## Créateurs retrouvés dans les messages\n"]
for h, c, fil, lignes in trouves:
    out.append(f"### @{h} · conversation « {fil['titre']} » ({fil['source']})")
    out.append(f"- Réels enregistrés : {', '.join(c['reels'][:12])}")
    if c["mots"]:
        out.append(f"- Mots-clés demandés dans les légendes : {', '.join(sorted(c['mots']))}")
    for p in sorted(c["pepites"])[:6]:
        out.append(f"- Repéré par les lecteurs : {p}")
    out.extend(lignes or ["  - (aucun message utile du créateur)"])
    out.append("")
out.append("## Créateurs à ressource sans conversation (rien demandé ou rien reçu)\n")
for h, c in sans_fil[:150]:
    info = []
    if c["mots"]:
        info.append("mot-clé : " + ", ".join(sorted(c["mots"])))
    if c["pepites"]:
        info.append("repéré : " + " ; ".join(sorted(c["pepites"])[:3]))
    out.append(f"- @{h} · réels {', '.join(c['reels'][:4])} · {' · '.join(info)}")
(sortie / "createurs_et_messages.md").write_text("\n".join(out), encoding="utf-8")
avec_liens = sum(1 for _, _, _, l in trouves if any("LIENS" in x for x in l))
print(f"créateurs retrouvés : {len(trouves)} (dont {avec_liens} avec des liens) ; à ressource sans conversation : {len(sans_fil)}")
