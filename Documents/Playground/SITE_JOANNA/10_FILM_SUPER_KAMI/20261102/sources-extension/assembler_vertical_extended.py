"""Portrait final 1080×1920 : conserve le film et insère les preuves réelles.
Copier dans D:/KAMI_FILM_SUPER_KAMI_20261102/projet/sources avant exécution.
Exige preparer_extension.py, le mix étendu et les cadrages validés du manifeste.
"""
from pathlib import Path
import argparse
import json
import math
import subprocess
import time
from PIL import Image, ImageDraw
import assembler_vertical_stable as base

# Garder la source stable intacte, remplacer seulement sa note devenue historique.
_original_put_center = base.put_center
def _put_center(im, text, *args, **kwargs):
    if text == 'Démonstration — aucun envoi': text = 'Préparation · avant confirmation'
    return _original_put_center(im, text, *args, **kwargs)
base.put_center = _put_center

ROOT = Path(__file__).resolve().parents[1]
M = json.loads((ROOT / 'sources/extension_manifest.json').read_text(encoding='utf-8-sig'))
INSERT = 59.6
EXT = sum(float(shot['duration']) for shot in M['demo'])
DURATION = 80 + EXT


def validate():
    if not M['publication_verified'] or not M['published_commit'] or not M['privacy_reviewed']:
        raise RuntimeError('Attente : publication et captures publiques réelles non vérifiées.')
    if M['demo_count'] not in (2, 3) or not M['result_caption']:
        raise RuntimeError('Attente : résultat observé des 2 ou 3 candidatures réelles.')
    for shot in M['demo']:
        if not shot['file'] or not shot['evidence'] or not shot['portrait_crop']:
            raise RuntimeError('Capture, preuve et cadrage portrait requis pour chaque plan.')
    for name in ['01-cockpit.png', '04-lettre.png', '05-candidatures-serie.png', '06-candidatures-revue.png']:
        if name not in M.get('portrait_crops', {}):
            raise RuntimeError('Cadrage à relever sur la nouvelle capture : ' + name)


def wrapped(text, size, limit=870):
    font = base.font(size, True)
    draw = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    lines = []
    line = ''
    for word in text.split():
        candidate = (line + ' ' + word).strip()
        if line and draw.textlength(candidate, font=font) > limit:
            lines.append(line)
            line = word
        else:
            line = candidate
    if line:
        lines.append(line)
    return '\n'.join(lines)


class Film(base.Film):
    def __init__(self):
        # Les sept premières séquences restent à leur place. La narration 07 est remplacée.
        base.SCENES[6] = (49.6, 59.6, 'glace', 'LES ENVOIS AVANCENT', 'Toutes tes offres.\nÀ ton rythme.')
        base.CAPTIONS[6] = [
            (50.2, 53.8, 'Prépare tes candidatures pour toutes\nles offres avec un email publié.'),
            (53.8, 58.7, 'Les envois avancent progressivement,\naprès ta confirmation.'),
        ]
        super().__init__(False)
        self.capdir = ROOT / 'sources/captures-extension'
        self.voice = {s['id']: s for s in json.loads((ROOT / 'audio/narration_extension.json').read_text(encoding='utf-8'))['segments']}

    def panel(self, im, name, box, rect, zoom=1):
        box = M.get('portrait_crops', {}).get(name, box)
        src = self.capture(name)
        x0, y0, x1, y1 = box
        if not (0 <= x0 < x1 <= src.width and 0 <= y0 < y1 <= src.height):
            raise ValueError('Recadrage hors image : ' + name)
        # La nouvelle relecture possède un seul cadrage validé. Ne jamais
        # l'étirer dans l'ancien bandeau 940×102 (formulaire externe historique).
        if name == '06-candidatures-revue.png':
            ratio = (y1-y0)/(x1-x0)
            w = min(900, int(760/ratio)); h = round(w*ratio)
            rect = ((base.W-w)//2, 570+(760-h)//2, w, h)
        if name in M.get('portrait_crops', {}) or name.startswith('demo-'):
            x,y,w,h = rect
            ratio = min(w/(x1-x0), h/(y1-y0))
            fit_w,fit_h = round((x1-x0)*ratio), round((y1-y0)*ratio)
            rect = (x+(w-fit_w)//2, y+(h-fit_h)//2, fit_w,fit_h)
        return super().panel(im, name, box, rect, zoom)

    def render_revue(self, t):
        # Le nouveau panneau reste entier ; le décor continue de vivre à sa cadence.
        im = self.bgs['glace'].copy()
        d = ImageDraw.Draw(im)
        for j in range(30):
            x = int((j*167.4+t*(5+j%3))%base.W)
            y = int((j*389.2-t*(12+j%5))%base.H)
            d.ellipse((x-2,y-2,x+2,y+2), fill=base.GOLD if j%2 else (208,171,243))
        self.panel(im, '06-candidatures-revue.png', M['portrait_crops']['06-candidatures-revue.png'], (105,550,870,802))
        base.put_center(im, 'Confirmation avant tout envoi.', 1380, 36, base.GOLD, title=True)
        base.put_center(im, 'Sans email publié : formulaire officiel.', 1455, 26, base.LAV)
        im.paste(self.layers[6], (0,0), self.layers[6])
        for start,end,text in base.CAPTIONS[6]:
            if start <= t <= end:
                sub=self.subtitles[text]; im.paste(sub,(0,1510),sub); break
        base.put_center(im, 'kamicastle.art', 1796, 26, base.LAV)
        return im

    def render(self, t):
        if INSERT <= t < INSERT + EXT:
            cursor = INSERT
            index = 0
            for index, shot in enumerate(M['demo']):
                if t < cursor + shot['duration']:
                    break
                cursor += shot['duration']
            shot = M['demo'][index]
            im = self.bgs['nuit'].copy()
            d = ImageDraw.Draw(im)
            for j in range(24):
                x = int((j * 167.4 + t * 5) % base.W)
                y = int((j * 389.2 - t * 12) % base.H)
                d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=base.GOLD)
            d.text((74,111), 'KAMI CASTLE', font=base.font(25,True), fill=base.GOLD)
            base.put_center(im, 'DÉMONSTRATION RÉELLE', 215, 26, base.GOLD, bold=True)
            base.put_center(im, wrapped(shot['title'], 62), 300, 62, base.WHITE, title=True, gap=5)
            crop = shot['portrait_crop']
            ratio = (crop[3] - crop[1]) / (crop[2] - crop[0])
            w = min(940, int(850 / ratio))
            h = int(w * ratio)
            self.panel(im, f'demo-{index + 10}.png', crop, ((base.W - w) // 2, 560 + (850 - h) // 2, w, h))
            caption = self.voice[shot['voice']]['text'] if shot['voice'] else M['result_caption']
            text = wrapped(caption, 37)
            d = ImageDraw.Draw(im)
            d.rounded_rectangle((60, 1480, 1020, 1710), 30, fill=(11, 7, 24), outline=(119, 96, 148), width=1)
            base.put_center(im, text, 1510, 37, base.WHITE, bold=True, gap=10)
            scene = 8 + index
        else:
            old_t = t if t < INSERT else t - EXT
            im = self.render_revue(old_t) if 49.6 <= old_t < 59.6 else super().render(old_t)
            scene = next(i + 1 for i, sc in enumerate(base.SCENES) if sc[0] <= old_t < sc[1])
            if scene >= 8:
                scene += len(M['demo'])
        # Compteurs et progression couvrent désormais les 13 séquences.
        avant_compteurs = im.copy()
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((868, 92, 1024, 154), 12, fill=(22, 13, 38))
        d.text((895, 110), f'{scene:02d} / {9 + len(M["demo"]):02d}', font=base.font(24), fill=base.LAV)
        d.rounded_rectangle((74, 1764, 1006, 1768), 2, fill=(65, 47, 84))
        d.rounded_rectangle((74, 1764, 74 + 932 * t / DURATION, 1768), 2, fill=base.GOLD)
        if INSERT <= t < INSERT + EXT:
            base.put_center(im, 'kamicastle.art', 1796, 26, base.LAV)
        fondu = min(1, t / .5, max(0, (DURATION - t) / 1.7))
        return Image.blend(avant_compteurs, im, fondu)


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--preview', action='store_true')
    args.add_argument('--times', default='10.8,35.8,45,54.5,62,68,75,81,87.4,97')
    opt = args.parse_args()
    validate()
    film = Film()
    proofs = ROOT / 'preuves/extended'
    proofs.mkdir(parents=True, exist_ok=True)
    if opt.preview:
        for t in map(float, opt.times.split(',')):
            dest = proofs / f'vertical-{t:05.1f}.jpg'
            film.render(t).save(dest, quality=94)
            print(dest, flush=True)
        return
    audio = ROOT / 'audio/bande_son_extended.wav'
    if not audio.is_file():
        raise RuntimeError('Lancer mixer_audio_extended.py avant le rendu.')
    out = ROOT / 'renders/extended/super-kami-vertical.mp4'
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pixel_format', 'rgb24', '-video_size', '1080x1920', '-framerate', str(base.FPS), '-i', '-', '-i', str(audio), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libx264', '-preset', 'fast', '-threads', '4', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(DURATION), '-movflags', '+faststart', str(out)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    started = time.time()
    try:
        total = round(DURATION * base.FPS)
        for frame in range(total):
            proc.stdin.write(film.render(frame / base.FPS).tobytes())
            if frame % 240 == 0:
                print(f'{frame}/{total} images ; {time.time() - started:.1f}s', flush=True)
    finally:
        proc.stdin.close()
    if proc.wait():
        raise RuntimeError('Échec FFmpeg.')
    print(out, flush=True)


if __name__ == '__main__':
    main()
