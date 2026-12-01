#!/usr/bin/env python3
"""Assemble Ouvrage #01 (index.html + ouvrage.json + glass-engine.mjs + liseuse.mjs) en un HTML autonome hors ligne."""
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "Ouvrage_01_Liquid_Glass.html"

html = (HERE / "index.html").read_text(encoding="utf-8")
book_json = json.dumps(json.loads((HERE / "ouvrage.json").read_text(encoding="utf-8")), ensure_ascii=False)
engine_js = (HERE / "glass-engine.mjs").read_text(encoding="utf-8")
liseuse_js = (HERE / "liseuse.mjs").read_text(encoding="utf-8")

# Inline liseuse by stripping its import from './glass-engine.mjs' and placing glass-engine right above it (preserving exports safely)
engine_inline = "\n".join(l for l in engine_js.splitlines() if not l.startswith("export ")) + "\n"
# Better: keep a clean single module bundle by stripping `export ` and local `./glass-engine.mjs` import
import re
def strip_export(src: str) -> str:
    return re.sub(r"^export\s+(?=(const|function|async function|class|let)\b)", "", src, flags=re.M)

liseuse_no_import = re.sub(r"import\s*\{[^}]*\}\s*from\s*'\./glass-engine\.mjs';\s*", "", liseuse_js, flags=re.S)
bundled_js = strip_export(engine_js) + "\n" + strip_export(liseuse_no_import)

data_tag = f'<script id="embedded-book-data" type="application/json">{book_json.replace("</", "<\\/")}</script>'
html = html.replace("<!--__BOOK_DATA__-->", data_tag)
html = re.sub(
    r'<script type="module">.*?</script>',
    f'<script type="module">\n{bundled_js}\nconst data = JSON.parse(document.getElementById("embedded-book-data").textContent);\nmountBookReader(data);\n</script>',
    html,
    flags=re.S,
)

out_path.write_text(html, encoding="utf-8")
print(f"Exported {out_path} ({out_path.stat().st_size} bytes)")
