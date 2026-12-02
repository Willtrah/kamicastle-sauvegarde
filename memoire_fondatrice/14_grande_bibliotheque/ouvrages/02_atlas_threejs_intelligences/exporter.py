#!/usr/bin/env python3
"""Assemble Ouvrage #02 en un HTML autonome sans dépendance externe CDN."""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
BIBLIO = HERE.parent.parent
out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "Ouvrage_02_Atlas_3D_Intelligences.html"

html = (HERE / "index.html").read_text(encoding="utf-8")
book = json.loads((HERE / "ouvrage.json").read_text(encoding="utf-8"))
manifest = json.loads((BIBLIO / "corpus_selection_99/manifeste_99_selection.json").read_text(encoding="utf-8"))
repos = json.loads((BIBLIO / "corpus_selection_99/repos_verifies_github.json").read_text(encoding="utf-8"))

# Projection compacte des 99 vidéos pour garder un fichier HTML léger et rapide
compact_videos = [
    {
        "id": v["id"],
        "index": v["index"],
        "filename": v["filename"],
        "duration_sec": v["duration_sec"],
        "resolution": v["resolution"],
        "fps": v["fps"],
        "rayonnage": v["rayonnage"],
        "categorie": v["categorie"],
        "qualification": v["qualification"],
        "duplicate_of": v["duplicate_of"],
        "resume_visuel": v["resume_visuel"],
        "piste_inter_intelligences": v["piste_inter_intelligences"],
    }
    for v in manifest["videos"]
]

payload = {
    "ouvrage": book,
    "statistiques": manifest["statistiques"],
    "videos": compact_videos,
    "depots": repos["depots"],
}

engine_js = (HERE / "atlas-engine.mjs").read_text(encoding="utf-8")
liseuse_js = (HERE / "liseuse.mjs").read_text(encoding="utf-8")


def strip_export(src: str) -> str:
    return re.sub(r"^export\s+(?=(const|function|async function|class|let)\b)", "", src, flags=re.M)


liseuse_no_import = re.sub(r"import\s*\{[^}]*\}\s*from\s*'\./atlas-engine\.mjs';\s*", "", liseuse_js, flags=re.S)
bundled_js = strip_export(engine_js) + "\n" + strip_export(liseuse_no_import)

data_tag = f'<script id="embedded-book-data" type="application/json">{json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")}</script>'
html = html.replace("<!--__BOOK_DATA__-->", data_tag)
html = re.sub(
    r'<script type="module">.*?</script>',
    f'<script type="module">\n{bundled_js}\nconst data = JSON.parse(document.getElementById("embedded-book-data").textContent);\nmountOuvrage02(data);\n</script>',
    html,
    flags=re.S,
)

out_path.write_text(html, encoding="utf-8")
print(f"Exported {out_path} ({out_path.stat().st_size} bytes)")
