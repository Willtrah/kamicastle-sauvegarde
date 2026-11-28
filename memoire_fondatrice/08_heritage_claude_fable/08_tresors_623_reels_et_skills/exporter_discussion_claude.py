import json
import os
import sys
from datetime import datetime

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

CLAUDE_PROJECTS_DIR = os.path.expanduser(r"~\.claude\projects")
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

def export_claude_code():
    if not os.path.exists(CLAUDE_PROJECTS_DIR):
        print(f"[ERREUR] Dossier Claude introuvable : {CLAUDE_PROJECTS_DIR}")
        return

    jsonl_files = []
    for root, dirs, files in os.walk(CLAUDE_PROJECTS_DIR):
        for f in files:
            if f.endswith(".jsonl"):
                jsonl_files.append(os.path.join(root, f))

    print(f"Trouvé {len(jsonl_files)} session(s) Claude Code.")

    for filepath in jsonl_files:
        session_id = os.path.splitext(os.path.basename(filepath))[0]
        md_lines = [
            f"# Discussion Claude Code",
            f"- **Session ID** : `{session_id}`",
            f"- **Fichier source** : `{filepath}`",
        ]

        messages = []
        user_snippet = ""
        first_date = ""

        with open(filepath, "r", encoding="utf-8", errors="replace") as f:
            for line in f:
                if not line.strip():
                    continue
                try:
                    entry = json.loads(line)
                except Exception:
                    continue

                etype = entry.get("type")
                ts = entry.get("timestamp")
                date_str = ""
                if ts:
                    try:
                        # ts can be ISO string or ms int
                        if isinstance(ts, (int, float)):
                            date_str = datetime.fromtimestamp(ts / 1000).strftime('%Y-%m-%d %H:%M:%S')
                        elif isinstance(ts, str):
                            date_str = ts.replace("T", " ")[:19]
                    except Exception:
                        date_str = str(ts)[:19]

                if not first_date and date_str:
                    first_date = date_str

                if etype == "user":
                    msg = entry.get("message", {})
                    content = msg.get("content", "")
                    text = ""
                    if isinstance(content, str):
                        text = content
                    elif isinstance(content, list):
                        parts = []
                        for p in content:
                            if isinstance(p, dict) and p.get("type") == "text":
                                parts.append(p.get("text", ""))
                            elif isinstance(p, str):
                                parts.append(p)
                        text = "\n".join(parts)
                    
                    text = text.strip()
                    if text:
                        if not user_snippet:
                            user_snippet = text[:50].replace("\n", " ")
                        messages.append(f"### 👤 Utilisateur ({date_str})\n\n{text}\n\n---\n")

                elif etype == "assistant":
                    msg = entry.get("message", {})
                    content = msg.get("content", [])
                    model = msg.get("model", "claude")
                    text_parts = []
                    if isinstance(content, list):
                        for p in content:
                            if isinstance(p, dict) and p.get("type") == "text":
                                text_parts.append(p.get("text", ""))
                    elif isinstance(content, str):
                        text_parts.append(content)

                    text = "\n\n".join(text_parts).strip()
                    if text:
                        messages.append(f"### 🤖 Claude [{model}] ({date_str})\n\n{text}\n\n---\n")

        if not messages:
            continue

        md_lines.append(f"- **Date de début** : {first_date}")
        md_lines.append(f"- **Nombre de messages** : {len(messages)}\n")
        md_lines.append("---\n")
        md_lines.extend(messages)

        safe_slug = "".join(c for c in user_snippet if c.isalnum() or c in (" ", "_", "-")).strip()[:30].replace(" ", "_")
        filename = f"discussion_claude_code_{session_id[:8]}"
        if safe_slug:
            filename += f"_{safe_slug}"
        filename += ".md"

        out_path = os.path.join(OUTPUT_DIR, filename)
        with open(out_path, "w", encoding="utf-8") as out:
            out.write("\n".join(md_lines))
        print(f"[OK] Exporté ({len(messages)} messages) -> {filename}")

if __name__ == "__main__":
    export_claude_code()
