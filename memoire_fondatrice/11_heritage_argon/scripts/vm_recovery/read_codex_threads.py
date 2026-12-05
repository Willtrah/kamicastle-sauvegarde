import sqlite3, json

db = '/home/antigravity/recovery_vault/codex/extracted/CODEX-LOCAL/.codex/thread_history_1.sqlite'
conn = sqlite3.connect(db)
c = conn.cursor()

c.execute("SELECT thread_id, item_type, item_json FROM thread_items WHERE item_type = 'userMessage' ORDER BY created_at_ms")
rows = c.fetchall()
print(f"Total user messages: {len(rows)}")
for i, (tid, itype, ijson) in enumerate(rows):
    try:
        data = json.loads(ijson)
        text = data.get('content', '')
        if isinstance(text, list):
            text = " ".join([x.get('text', '') for x in text if isinstance(x, dict)])
        print(f"\n--- [User Prompt {i+1} | Thread {tid[:8]}] ---")
        print(text[:250].strip() + ("..." if len(text) > 250 else ""))
    except Exception as e:
        print("err:", e)
