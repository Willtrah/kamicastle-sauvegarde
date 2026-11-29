import os, json, subprocess
from PIL import Image, ImageStat, ImageFilter, ImageDraw

with open('memoire_fondatrice/07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json', encoding='utf-8') as f:
    manifest = json.load(f)

video_dir = '/home/antigravity/incoming_wetransfer_105/extracted'
strips_dir = '/tmp/argon_strips'
os.makedirs(strips_dir, exist_ok=True)

def rgb_to_hex(rgb):
    return '#{:02x}{:02x}{:02x}'.format(int(rgb[0]), int(rgb[1]), int(rgb[2]))

telemetry = []

# Process all 105 videos
for idx, item in enumerate(manifest):
    vid_id = item['id']
    fn = item['filename']
    vp = os.path.join(video_dir, fn)
    dur = float(item.get('duration_sec') or 10.0)
    timestamps = [max(0.2, dur * p) for p in (0.15, 0.45, 0.78)]
    frames = []
    for t_i, ts in enumerate(timestamps):
        out_jpg = f'/tmp/frame_{vid_id}_{t_i}.jpg'
        cmd = [
            'ffmpeg', '-y', '-ss', f'{ts:.2f}', '-i', vp,
            '-frames:v', '1', '-vf', 'scale=240:-1', '-q:v', '4', out_jpg
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(out_jpg):
            try:
                im = Image.open(out_jpg).convert('RGB')
                frames.append(im)
            except Exception:
                pass

    palettes = []
    luminances = []
    edge_scores = []
    motion_deltas = []

    for i, im in enumerate(frames):
        stat = ImageStat.Stat(im)
        mean_rgb = stat.mean
        palettes.append(rgb_to_hex(mean_rgb))
        lum = 0.2126 * mean_rgb[0] + 0.7152 * mean_rgb[1] + 0.0722 * mean_rgb[2]
        luminances.append(round(lum, 1))
        edges = im.filter(ImageFilter.FIND_EDGES).convert('L')
        edge_scores.append(round(ImageStat.Stat(edges).mean[0], 2))
        if i > 0:
            # Compute frame-to-frame motion delta
            im_prev = frames[i - 1].resize(im.size)
            px1 = list(im_prev.getdata())
            px2 = list(im.getdata())
            step = max(1, len(px1) // 2000)
            diff = sum(abs(a[0]-b[0]) + abs(a[1]-b[1]) + abs(a[2]-b[2]) for a, b in zip(px1[::step], px2[::step])) / (3 * len(px1[::step]))
            motion_deltas.append(round(diff, 2))

    entry = {
        'id': vid_id,
        'filename': fn,
        'duration_sec': dur,
        'resolution': item.get('resolution'),
        'fps': item.get('fps'),
        'palettes_temporelles_hex': palettes,
        'luminance_moyenne': round(sum(luminances)/len(luminances), 1) if luminances else 0,
        'densite_contours_edges': round(sum(edge_scores)/len(edge_scores), 2) if edge_scores else 0,
        'delta_mouvement_temporel': round(sum(motion_deltas)/len(motion_deltas), 2) if motion_deltas else 0,
    }
    telemetry.append(entry)

    # Save individual 3-frame temporal strip image in memory for batch sheet
    if frames:
        w, h = frames[0].size
        strip = Image.new('RGB', (w * 3, min(h, 320)), (15, 13, 35))
        for i, im in enumerate(frames[:3]):
            im_crop = im.crop((0, 0, w, min(im.size[1], 320)))
            strip.paste(im_crop, (i * w, 0))
        draw = ImageDraw.Draw(strip)
        draw.rectangle([0, 0, 90, 22], fill=(21, 19, 58))
        draw.text((6, 4), f"{vid_id}", fill=(255, 233, 168))
        strip.save(f"{strips_dir}/{vid_id}_strip.jpg", quality=82)

    for t_i in range(3):
        p_tmp = f'/tmp/frame_{vid_id}_{t_i}.jpg'
        if os.path.exists(p_tmp):
            os.remove(p_tmp)

# Build 7 batch contact sheets (15 videos per sheet, 3 columns x 5 rows of temporal strips)
for b in range(7):
    batch_items = telemetry[b*15:(b+1)*15]
    cell_w, cell_h = 360, 160
    sheet = Image.new('RGB', (cell_w * 3, cell_h * 5), (14, 11, 22))
    for i, it in enumerate(batch_items):
        sp = f"{strips_dir}/{it['id']}_strip.jpg"
        if os.path.exists(sp):
            s_im = Image.open(sp).resize((cell_w - 6, cell_h - 6))
            col = i % 3
            row = i // 3
            sheet.paste(s_im, (col * cell_w + 3, row * cell_h + 3))
    sheet.save(f"{strips_dir}/vague_{b+1:02d}_temporelle.jpg", quality=85)

with open('memoire_fondatrice/11_heritage_argon/00_INDEX/TELEMETRIE_MULTIMODALE_105_VIDEOS.json', 'w', encoding='utf-8') as f:
    json.dump(telemetry, f, ensure_ascii=False, indent=2)

print(f'Successfully processed {len(telemetry)} videos and generated 7 temporal contact sheets!')
