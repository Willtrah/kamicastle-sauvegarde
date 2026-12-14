import json, re, subprocess, time
from pathlib import Path
from PIL import Image
from concurrent.futures import ProcessPoolExecutor, as_completed

ROOT = Path('/home/antigravity/incoming_wetransfer_99')
META = json.loads((ROOT / 'meta_99.json').read_text())
OUT = ROOT / 'ocr_99.json'
TMP_STACK = Path('/tmp/ocr_stacks_99')
TMP_STACK.mkdir(exist_ok=True)

URL_RE = re.compile(r'(?:https?://[^\s<>()]+|(?:github\.com|huggingface\.co)/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)?|[A-Za-z0-9-]+\.(?:dev|ai|io|app|studio|xyz|tech)(?:/[^\s]*)?)', re.I)
HANDLE_RE = re.compile(r'@[A-Za-z0-9_][A-Za-z0-9_.]{1,30}')

def ocr_one(rec):
    idx = rec['index']
    paths = rec.get('ocr_frame_paths') or []
    if not paths:
        return idx, {'clean_lines': [], 'urls': [], 'handles': [], 'timeout': False}
    sp = TMP_STACK / f"v{idx:02d}.png"
    if not sp.exists():
        sel = [paths[k] for k in [0, 2, 4] if k < len(paths)]
        imgs = [Image.open(p).convert('L') for p in sel]
        w = max(im.width for im in imgs)
        h = sum(im.height for im in imgs)
        canvas = Image.new('L', (w, h), 0)
        y = 0
        for im in imgs:
            canvas.paste(im, (0, y))
            y += im.height
        canvas.save(sp)
    timed_out = False
    try:
        res = subprocess.run(['tesseract', str(sp), 'stdout', '-l', 'eng', '--psm', '6'], capture_output=True, text=True, timeout=8)
        raw = res.stdout or ''
    except subprocess.TimeoutExpired:
        raw = ''
        timed_out = True
    lines = []
    seen = set()
    for l in raw.splitlines():
        c = ' '.join(l.split())
        if len(c) >= 4 and c.lower() not in seen:
            seen.add(c.lower())
            lines.append(c)
    joined = f"{rec['filename']}\n" + '\n'.join(lines)
    return idx, {
        'clean_lines': lines[:35],
        'urls': sorted(set(URL_RE.findall(joined))),
        'handles': sorted(set(HANDLE_RE.findall(joined))),
        'timeout': timed_out,
    }

t0 = time.time()
res_map = {}
with ProcessPoolExecutor(max_workers=2) as pool:
    for fut in as_completed([pool.submit(ocr_one, r) for r in META['videos']]):
        idx, d = fut.result()
        res_map[idx] = d

for r in META['videos']:
    r['ocr'] = res_map.get(r['index'], {})

OUT.write_text(json.dumps(META, ensure_ascii=False, indent=2))
print(f"OCR2 done in {time.time()-t0:.1f}s | urls_videos={sum(1 for v in META['videos'] if (v.get('ocr') or {}).get('urls'))} | timeouts={sum(1 for v in META['videos'] if (v.get('ocr') or {}).get('timeout'))}")
