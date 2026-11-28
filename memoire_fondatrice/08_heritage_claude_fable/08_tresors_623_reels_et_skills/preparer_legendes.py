# Joint les légendes Instagram (index_enregistrements.csv) aux lots de lecture,
# et range les enregistrements jamais téléchargés en deux fichiers texte.
import csv, re, sys
from pathlib import Path

base = Path(r"C:\Users\SaidiFamily\Desktop\Armes du site ultime")
lots = base / "lecture" / "lots"
mosa = base / "lecture" / "mosaiques"
out = base / "petit-dejeuner" / "legendes"
out.mkdir(parents=True, exist_ok=True)

def code_de(id_):
    m = re.match(r"^\d+_(.+)$", id_)
    if m:
        return m.group(1)
    return None if id_.isdigit() else id_

with open(base / "index_enregistrements.csv", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f, delimiter=";"))
index = {r["code"]: r for r in rows}

def repare(s):
    # Les légendes ont été enregistrées en UTF-8 relu comme du Windows-1252 : on défait cette double lecture.
    for enc in ("cp1252", "latin-1"):
        try:
            return s.encode(enc).decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            continue
    return s

def coupe(s, n=900):
    s = re.sub(r"\s+", " ", repare(s or "")).strip()
    return s if len(s) <= n else s[:n] + "…"

vus = set()
total = 0
for lot in sorted(lots.glob("lot_*.md")):
    ids = [m.group(1) for m in re.finditer(r"^## (\S+) ·", lot.read_text(encoding="utf-8"), re.M)]
    lignes = [f"# Légendes et mosaïques du {lot.stem.replace('_', ' ')} ({len(ids)} vidéos)\n"]
    for id_ in ids:
        code = code_de(id_)
        if code:
            vus.add(code)
        r = index.get(code or "", {})
        m = mosa / f"{id_}.jpg"
        lignes.append(f"### {id_}")
        lignes.append(f"- Auteur : @{r.get('auteur', '?')} · lien : {r.get('url') or 'inconnu'}")
        lignes.append(f"- Mosaïque (9 images de la vidéo) : {m if m.exists() else 'absente'}")
        lignes.append(f"- Légende : {coupe(r.get('legende')) or '(aucune)'}\n")
        total += 1
    (out / f"{lot.stem}_legendes.md").write_text("\n".join(lignes), encoding="utf-8")

restants = [r for r in rows if r["code"] not in vus]
moitie = (len(restants) + 1) // 2
for i, part in enumerate((restants[:moitie], restants[moitie:]), 1):
    lignes = [f"# Enregistrements non téléchargés, partie {i} ({len(part)}) : légende seulement\n"]
    for r in part:
        lignes.append(f"### {r['code']} · {r['type']} · @{r['auteur']} · {r['url']}")
        lignes.append(f"{coupe(r['legende'], 1200) or '(aucune légende)'}\n")
    (out / f"non_telecharges_{i}.md").write_text("\n".join(lignes), encoding="utf-8")

print(f"lots: {total} vidéos jointes ; non téléchargés : {len(restants)} ; dossier : {out}")
