#!/usr/bin/env python3
"""
Extraction multimodale rapide (PyAV + Pillow) des 99 vidéos WeTransfer.
Génère :
  - /home/antigravity/incoming_wetransfer_99/meta_99.json
  - /home/antigravity/incoming_wetransfer_99/strips_99/v01.jpg .. v99.jpg
  - /home/antigravity/incoming_wetransfer_99/boards_99/board_01.jpg .. board_17.jpg
  - /tmp/ocr_frames_99/vXX_fK.png (pour OCR Tesseract des vidéos inédites)
"""

import hashlib
import json
import math
import os
import re
import time
from pathlib import Path

import av
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageStat

ROOT = Path('/home/antigravity/incoming_wetransfer_99')
SRC = ROOT / 'extracted'
STRIPS = ROOT / 'strips_99'
BOARDS = ROOT / 'boards_99'
OCR_DIR = Path('/tmp/ocr_frames_99')

for d in (STRIPS, BOARDS, OCR_DIR):
    d.mkdir(parents=True, exist_ok=True)

M105_PATH = Path('/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json')
B623_PATH = Path('/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/11_heritage_argon/00_INDEX/BASE_623_REELS_PEPITES_ET_OUTILS.json')

existing_sha = {}
if M105_PATH.exists():
    for entry in json.loads(M105_PATH.read_text()):
        if isinstance(entry, dict) and entry.get('sha256'):
            existing_sha[entry['sha256'].lower()] = f"manifeste_105:{entry.get('id')}"

def load_font(size=16):
    for p in (
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

FONT_BAR = load_font(15)
FONT_SUB = load_font(12)

RATIOS = [0.06, 0.22, 0.40, 0.58, 0.76, 0.90]

def extract_video_frames(path: Path):
    frames = []
    meta = {
        'duration_sec': 0.0,
        'width': 0,
        'height': 0,
        'fps': 0.0,
        'vcodec': None,
        'acodec': None,
        'has_audio': False,
        'audio_rms_sample': 0.0,
    }
    with av.open(str(path)) as container:
        vs = container.streams.video[0] if container.streams.video else None
        as_ = container.streams.audio[0] if container.streams.audio else None
        if vs:
            meta['width'] = vs.width
            meta['height'] = vs.height
            meta['fps'] = round(float(vs.average_rate), 2) if vs.average_rate else 0.0
            meta['vcodec'] = vs.codec_context.name
            if vs.duration and vs.time_base:
                dur = float(vs.duration * vs.time_base)
            elif container.duration:
                dur = float(container.duration / av.time_base)
            else:
                dur = 0.0
            meta['duration_sec'] = round(dur, 2)
        if as_:
            meta['has_audio'] = True
            meta['acodec'] = as_.codec_context.name

        if vs and meta['duration_sec'] > 0:
            dur = meta['duration_sec']
            tb = float(vs.time_base)
            for r in RATIOS:
                t_sec = max(0.05, min(dur - 0.12, dur * r))
                pts = int(t_sec / tb)
                grabbed = None
                try:
                    container.seek(pts, stream=vs, backward=True, any_frame=False)
                    for step, fr in enumerate(container.decode(vs)):
                        grabbed = fr.to_image()
                        ft = fr.time if fr.time is not None else t_sec
                        if ft >= t_sec - 0.25 or step >= 35:
                            break
                except Exception:
                    pass
                if grabbed is not None:
                    frames.append((round(t_sec, 2), grabbed.convert('RGB')))

        # fallback if seek failed on some stream
        if vs and not frames:
            with av.open(str(path)) as c2:
                vs2 = c2.streams.video[0]
                all_f = []
                for idx, fr in enumerate(c2.decode(vs2)):
                    if idx % 30 == 0:
                        all_f.append((round(fr.time or 0.0, 2), fr.to_image().convert('RGB')))
                    if len(all_f) >= 6:
                        break
                frames = all_f

        # lightweight audio energy estimate
        if as_:
            try:
                container.seek(0)
                sq_sum = 0.0
                n_samp = 0
                for p_idx, afr in enumerate(container.decode(as_)):
                    arr = afr.to_ndarray()
                    # flatten & compute mean square using pure python/av array
                    flat = arr.reshape(-1)
                    if len(flat) > 0:
                        step = max(1, len(flat) // 64)
                        sub = flat[::step]
                        s_val = sum(float(x) * float(x) for x in sub)
                        # scale int16 vs float
                        scale = 32768.0 if str(arr.dtype).startswith('int') else 1.0
                        sq_sum += s_val / (scale * scale)
                        n_samp += len(sub)
                    if p_idx >= 120:
                        break
                if n_samp > 0:
                    meta['audio_rms_sample'] = round(math.sqrt(sq_sum / n_samp), 4)
            except Exception:
                pass
    return meta, frames


def compute_visual_stats(frames):
    if not frames:
        return {}
    lums = []
    edges = []
    sats = []
    motions = []
    prev_small = None
    palette_counts = {}
    for _, im in frames:
        small = im.resize((160, int(160 * im.height / max(1, im.width))), Image.Resampling.BILINEAR)
        lums.append(ImageStat.Stat(small.convert('L')).mean[0])
        edges.append(ImageStat.Stat(small.convert('L').filter(ImageFilter.FIND_EDGES)).mean[0])
        sats.append(ImageStat.Stat(small.convert('HSV')).mean[1])
        if prev_small is not None and prev_small.size == small.size:
            diff = ImageChops.difference(prev_small.convert('L'), small.convert('L'))
            motions.append(ImageStat.Stat(diff).mean[0])
        prev_small = small
        q = small.convert('RGB').quantize(colors=6)
        pal = q.getpalette() or []
        hist = q.histogram()
        for ci, cnt in enumerate(hist[:6]):
            if cnt > 0 and len(pal) >= (ci + 1) * 3:
                rgb = (pal[ci*3], pal[ci*3+1], pal[ci*3+2])
                hx = f"#{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}"
                palette_counts[hx] = palette_counts.get(hx, 0) + cnt
    top_colors = [k for k, _ in sorted(palette_counts.items(), key=lambda x: -x[1])[:4]]
    return {
        'luminance_moy': round(sum(lums) / len(lums), 1),
        'densite_bords': round(sum(edges) / len(edges), 1),
        'saturation_moy': round(sum(sats) / len(sats), 1),
        'mouvement_interframe': round(sum(motions) / max(1, len(motions)), 1),
        'palette_dominante': top_colors,
    }


def build_strip(idx, meta_rec, frames):
    tile_h = 260
    pad = 4
    tiles = []
    for t_sec, im in frames[:6]:
        tw = max(80, int(tile_h * im.width / max(1, im.height)))
        if tw > 420:
            tw = 420
            th = max(60, int(tw * im.height / max(1, im.width)))
            resized = im.resize((tw, th), Image.Resampling.LANCZOS)
            canvas = Image.new('RGB', (tw, tile_h), (16, 18, 24))
            canvas.paste(resized, (0, (tile_h - th) // 2))
            tiles.append((t_sec, canvas))
        else:
            tiles.append((t_sec, im.resize((tw, tile_h), Image.Resampling.LANCZOS)))
    if not tiles:
        return Image.new('RGB', (1300, 300), (20, 20, 28))

    total_w = max(1200, sum(t.width + pad for _, t in tiles) + pad)
    header_h = 44
    strip = Image.new('RGB', (total_w, header_h + tile_h + pad), (15, 18, 25))
    draw = ImageDraw.Draw(strip)
    dup_tag = f" [DOUBLON {meta_rec['duplicate_of']}]" if meta_rec.get('duplicate_of') else ""
    line1 = f"#{idx:02d} | {meta_rec['duration_sec']:.1f}s | {meta_rec['width']}x{meta_rec['height']} @ {meta_rec['fps']}fps | lum={meta_rec['visual'].get('luminance_moy','-')} mot={meta_rec['visual'].get('mouvement_interframe','-')}{dup_tag}"
    line2 = meta_rec['filename'][:115]
    bar_bg = (68, 28, 34) if meta_rec.get('duplicate_of') else (24, 34, 54)
    draw.rectangle([0, 0, total_w, header_h], fill=bar_bg)
    draw.text((8, 4), line1, fill=(130, 220, 255), font=FONT_BAR)
    draw.text((8, 23), line2, fill=(235, 240, 248), font=FONT_SUB)
    x = pad
    for t_sec, im in tiles:
        strip.paste(im, (x, header_h))
        draw.rectangle([x + 2, header_h + 2, x + 52, header_h + 18], fill=(0, 0, 0))
        draw.text((x + 5, header_h + 3), f"{t_sec:.1f}s", fill=(255, 230, 120), font=FONT_SUB)
        x += im.width + pad
    return strip


def main():
    t0 = time.time()
    files = sorted([f for f in SRC.rglob('*') if f.is_file()])
    records = []
    strip_imgs = []

    for idx, f in enumerate(files, 1):
        sha = hashlib.sha256(f.read_bytes()).hexdigest().lower()
        dup_of = existing_sha.get(sha)
        meta, frames = extract_video_frames(f)
        visual = compute_visual_stats(frames)

        # Save OCR source PNGs for all non-duplicate videos (and also res_102/104 check? skip exact sha dups)
        ocr_paths = []
        if not dup_of:
            for k, (_, im) in enumerate(frames):
                p = OCR_DIR / f"v{idx:02d}_f{k}.png"
                im.save(p, format='PNG')
                ocr_paths.append(str(p))

        rec = {
            'index': idx,
            'id': f"sel99_{idx:02d}",
            'filename': f.name,
            'size_bytes': f.stat().st_size,
            'size_mb': round(f.stat().st_size / (1024 * 1024), 2),
            'sha256': sha,
            'duplicate_of': dup_of,
            **meta,
            'visual': visual,
            'strip_path': str(STRIPS / f"v{idx:02d}.jpg"),
            'ocr_frame_paths': ocr_paths,
        }
        strip = build_strip(idx, rec, frames)
        strip.save(rec['strip_path'], quality=88)
        strip_imgs.append(strip)
        records.append(rec)

    # Assemble stacked boards (6 videos per board)
    board_paths = []
    for b_start in range(0, len(strip_imgs), 6):
        chunk = strip_imgs[b_start:b_start + 6]
        bw = max(im.width for im in chunk)
        bh = sum(im.height + 6 for im in chunk)
        board = Image.new('RGB', (bw, bh), (8, 10, 14))
        y = 0
        for im in chunk:
            board.paste(im, (0, y))
            y += im.height + 6
        b_idx = b_start // 6 + 1
        bp = BOARDS / f"board_{b_idx:02d}.jpg"
        board.save(bp, quality=88)
        board_paths.append(str(bp))

    out = {
        'total': len(records),
        'duplicates_sha': sum(1 for r in records if r['duplicate_of']),
        'new_unique': sum(1 for r in records if not r['duplicate_of']),
        'board_paths': board_paths,
        'videos': records,
    }
    (ROOT / 'meta_99.json').write_text(json.dumps(out, ensure_ascii=False, indent=2))
    print(f"Done in {time.time() - t0:.1f}s | total={out['total']} | dups={out['duplicates_sha']} | new={out['new_unique']} | boards={len(board_paths)}")


if __name__ == '__main__':
    main()
