import sqlite3
import json
import os
import sys
from datetime import datetime

# Assurer l'encodage UTF-8 pour la console Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

DB_PATH = os.path.expanduser(r"~\.codex\thread_history_1.sqlite")
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

def export_all_codex_threads():
    if not os.path.exists(DB_PATH):
        print(f"[ERREUR] Impossible de trouver la base Codex : {DB_PATH}")
        return

    con = sqlite3.connect(DB_PATH)
    cur = con.cursor()

    threads = cur.execute("SELECT DISTINCT thread_id FROM thread_items").fetchall()
    print(f"Trouvé {len(threads)} discussion(s) Codex locale(s).")

    for idx, (tid,) in enumerate(threads, 1):
        items = cur.execute("""
            SELECT item_type, item_json, created_at_ms, rollout_ordinal
            FROM thread_items
            WHERE thread_id = ?
            ORDER BY created_at_ms ASC, rollout_ordinal ASC
        """, (tid,)).fetchall()

        first_date = ""
        user_snippets = []
        md_lines = [
            f"# Discussion Codex Local",
            f"- **Thread ID** : `{tid}`",
        ]

        messages_count = 0
        transcript_content = []

        for itype, ijson, created_ms, ordinal in items:
            date_str = datetime.fromtimestamp(created_ms / 1000).strftime('%Y-%m-%d %H:%M:%S') if created_ms else ""
            if not first_date and date_str:
                first_date = date_str

            try:
                data = json.loads(ijson)
            except Exception:
                continue

            if itype == "userMessage":
                content = data.get("content", [])
                text_parts = []
                if isinstance(content, list):
                    for part in content:
                        if isinstance(part, dict) and "text" in part:
                            text_parts.append(part["text"])
                        elif isinstance(part, str):
                            text_parts.append(part)
                elif isinstance(content, str):
                    text_parts.append(content)
                
                text = "\n".join(text_parts).strip()
                if text:
                    if len(user_snippets) < 3:
                        user_snippets.append(text[:60].replace("\n", " "))
                    transcript_content.append(f"### 👤 Utilisateur ({date_str})\n\n{text}\n\n---\n")
                    messages_count += 1

            elif itype == "agentMessage":
                text = data.get("text", "").strip()
                phase = data.get("phase", "")
                if text:
                    phase_str = f" *[{phase}]*" if phase else ""
                    transcript_content.append(f"### 🤖 Codex{phase_str} ({date_str})\n\n{text}\n\n---\n")
                    messages_count += 1

        if messages_count == 0:
            continue

        slug = f"thread_{idx}_{tid[:8]}"
        if user_snippets:
            safe_title = "".join(c for c in user_snippets[0] if c.isalnum() or c in (" ", "_", "-")).strip()[:40]
            if safe_title:
                slug = f"{idx}_{safe_title.replace(' ', '_')}"

        md_lines.append(f"- **Date de début** : {first_date}")
        md_lines.append(f"- **Total messages échangés** : {messages_count}\n")
        md_lines.append("---\n")
        md_lines.extend(transcript_content)

        output_file = os.path.join(OUTPUT_DIR, f"discussion_codex_{slug}.md")
        with open(output_file, "w", encoding="utf-8") as f:
            f.write("\n".join(md_lines))
        print(f"[OK] Exporté ({messages_count} messages) -> {os.path.basename(output_file)}")

if __name__ == "__main__":
    export_all_codex_threads()
