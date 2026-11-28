"""Prépare les vidéos Instagram téléchargées pour une lecture économe en tokens.

Tout tourne sur ce PC, gratuitement :
  1. une mosaïque par vidéo (9 images en une seule, petite) ;
  2. la transcription de la voix (faster-whisper, local) ;
  2 bis. le texte écrit à l'écran (code, commandes, noms d'outils) lu par OCR (RapidOCR, local), utile pour les vidéos sans voix ;
  3. la légende et le lien quand yt-dlp les a gardés (.info.json / .description) ;
  4. un score de pertinence par mots-clés (site web, IA, skills, outils…).

Sorties dans le dossier "lecture" :
  - lots/lot_001.md, lot_002.md… : 60 vidéos par lot, texte seul, triées par score (à envoyer à Claude) ;
  - mosaiques/NOM.jpg : à envoyer seulement pour les vidéos que Claude demande ;
  - catalogue.csv : tout le tableau.

Installation (une fois) :
  winget install ffmpeg
  python -m pip install -U faster-whisper rapidocr-onnxruntime

Lancer :
  python .\\preparer_videos.py                 (dossier courant)
  python .\\preparer_videos.py --modele small  (meilleure transcription, plus lent)
  python .\\preparer_videos.py --supprimer-videos   (efface chaque .mp4 une fois traité)
On peut l'arrêter et le relancer : les vidéos déjà traitées sont sautées.
"""
import argparse, csv, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

MOTS = {
    # mot-clé : poids
    'claude': 4, 'anthropic': 3, 'skill': 4, 'skills': 4, 'chatgpt': 2, 'gpt': 2, 'codex': 3, 'cursor': 3,
    'lovable': 3, 'bolt': 2, 'v0': 2, 'vibe': 2, 'vibecod': 4, 'prompt': 3, 'mcp': 4, 'agent': 2, 'github': 3,
    'repo': 3, 'open source': 2, 'site': 2, 'website': 3, 'landing': 2, 'web design': 3, 'ui': 2, 'ux': 2,
    'framer': 3, 'webflow': 2, 'three.js': 4, 'threejs': 4, 'webgl': 4, 'shader': 3, 'gsap': 4, 'animation': 2,
    'scroll': 2, 'awwwards': 4, 'tailwind': 2, 'react': 2, 'nextjs': 2, 'next.js': 2, 'figma': 2, 'spline': 3,
    'higgsfield': 4, 'midjourney': 2, 'kling': 2, 'veo': 2, 'runway': 2, 'comfyui': 3, 'toon boom': 4,
    'harmony': 2, 'rig': 2, 'cut-out': 3, 'cutout': 3, 'blender': 2, 'motion': 2, 'portfolio': 3,
}


def score(texte: str) -> tuple[int, str]:
    t = texte.lower()
    vus = [(m, p) for m, p in MOTS.items() if re.search(r'(?<![a-z])' + re.escape(m), t)]
    return sum(p for _, p in vus), ', '.join(m for m, _ in sorted(vus, key=lambda x: -x[1])[:8])


def mosaique(video: Path, sortie: Path) -> None:
    if sortie.exists():
        return
    # Durée → 9 images réparties sur toute la vidéo, 3×3, 320 px de large chacune.
    duree = 30.0
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)],
                             capture_output=True, text=True, timeout=60).stdout.strip()
        duree = max(1.0, float(out))
    except Exception:
        pass
    fps = 9 / duree
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(video),
                    '-vf', f'fps={fps:.4f},scale=320:-2,tile=3x3', '-frames:v', '1', '-q:v', '5', str(sortie)],
                   timeout=300)


def texte_ecran(video: Path, ocr, dossier_tmp: Path, nb: int = 8, largeur: int = 1080) -> str:
    """Lit le texte affiché sur nb images réparties dans la vidéo ; garde chaque ligne une seule fois."""
    if ocr is None:
        return ''
    dossier_tmp.mkdir(exist_ok=True)
    for f in dossier_tmp.glob('*.png'):
        f.unlink()
    duree = 30.0
    try:
        duree = max(1.0, float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)],
                                              capture_output=True, text=True, timeout=60).stdout.strip()))
    except Exception:
        pass
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(video), '-vf', f'fps={nb / duree:.4f},scale={largeur}:-2',
                    '-frames:v', str(nb), str(dossier_tmp / 'img_%02d.png')], timeout=300)
    vues, lignes = set(), []
    for img in sorted(dossier_tmp.glob('*.png')):
        try:
            res, _ = ocr(str(img))
        except Exception:
            continue
        for _, txt, conf in res or []:
            t = re.sub(r'\s+', ' ', str(txt)).strip()
            cle = t.lower()
            if len(t) >= 3 and float(conf) >= 0.6 and cle not in vues:
                vues.add(cle); lignes.append(t)
    return ' | '.join(lignes)[:2000]


def audio_16k(video: Path):
    """Son de la vidéo en mono 16 kHz, extrait par ffmpeg (évite PyAV, incompatible avec certaines versions)."""
    import numpy as np
    brut = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(video), '-vn', '-ac', '1', '-ar', '16000',
                           '-f', 's16le', '-'], capture_output=True, timeout=600).stdout
    if not brut:
        return None
    return np.frombuffer(brut, dtype=np.int16).astype(np.float32) / 32768.0


_OCR = None


def _travail_eclair(args):
    """Un processus par cœur : mosaïque + texte à l'écran (3 images, 640 px), sans voix."""
    global _OCR
    chemin, dossier, nb, largeur = args
    v = Path(chemin)
    if _OCR is None:
        from rapidocr_onnxruntime import RapidOCR
        _OCR = RapidOCR()
    lecture = Path(dossier)
    try:
        mosaique(v, lecture / 'mosaiques' / f'{v.stem}.jpg')
    except Exception:
        pass
    try:
        ecran = texte_ecran(v, _OCR, lecture / f'_tmp_{os.getpid()}', nb, largeur)
    except Exception as e:
        ecran = f'(erreur écran : {e})'
    return v.stem, v.name, ecran


def legende(video: Path) -> tuple[str, str]:
    info = video.with_suffix('.info.json')
    desc = video.with_suffix('.description')
    texte, lien = '', ''
    if info.exists():
        try:
            d = json.loads(info.read_text(encoding='utf-8'))
            texte = d.get('description') or d.get('title') or ''
            lien = d.get('webpage_url') or ''
        except Exception:
            pass
    if not texte and desc.exists():
        texte = desc.read_text(encoding='utf-8', errors='ignore')
    return re.sub(r'\s+', ' ', texte).strip()[:600], lien


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument('--dossier', default='.')
    p.add_argument('--modele', default='base', help='tiny, base, small, medium (plus gros = plus précis, plus lent)')
    p.add_argument('--supprimer-videos', action='store_true')
    p.add_argument('--par-lot', type=int, default=60)
    p.add_argument('--rapide', action='store_true', help='passe rapide : texte à l’écran sur 4 images en 720 px, sans la voix')
    p.add_argument('--sans-voix', action='store_true')
    p.add_argument('--eclair', action='store_true', help='le plus rapide : sans voix, 3 petites images, tous les cœurs en parallèle')
    p.add_argument('--images', type=int, default=8, help='images lues par OCR par vidéo')
    p.add_argument('--largeur', type=int, default=1080, help='largeur des images lues par OCR')
    a = p.parse_args()
    if a.rapide:
        a.sans_voix, a.images, a.largeur = True, 4, 720
    if a.eclair:
        a.sans_voix = True

    if not shutil.which('ffmpeg'):
        sys.exit('ffmpeg introuvable : lance "winget install ffmpeg", puis rouvre PowerShell.')
    try:
        from faster_whisper import WhisperModel
    except Exception as e:   # module absent, ou DLL Windows manquante (Visual C++)
        WhisperModel = None
        print(f'Transcription de la voix désactivée ({type(e).__name__}) : on garde le texte à l’écran et les mosaïques.')
        print('Pour l’activer : winget install Microsoft.VCRedist.2015+.x64  puis relance ce script.')

    racine = Path(a.dossier).resolve()
    lecture = racine / 'lecture'
    (lecture / 'mosaiques').mkdir(parents=True, exist_ok=True)
    (lecture / 'lots').mkdir(exist_ok=True)
    memo_f = lecture / 'transcriptions.json'
    memo = json.loads(memo_f.read_text(encoding='utf-8')) if memo_f.exists() else {}

    videos = sorted(v for v in racine.rglob('*') if v.suffix.lower() in ('.mp4', '.mov', '.webm', '.mkv') and 'lecture' not in v.parts)
    images = sorted(v for v in racine.rglob('*') if v.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')
                    and 'lecture' not in v.parts and not v.name.startswith('img_'))
    print(f'{len(videos)} vidéos et {len(images)} images trouvées, {len(memo)} déjà traitées.')
    if a.eclair:
        from concurrent.futures import ProcessPoolExecutor, as_completed
        a.sans_voix = True
        restantes = [v for v in videos if not (memo.get(v.stem) or {}).get('v2')]
        coeurs = max(1, (os.cpu_count() or 2) - 1)
        print(f'Mode éclair : {len(restantes)} vidéos sur {coeurs} cœurs en parallèle.')
        debut, faites = time.time(), 0
        with ProcessPoolExecutor(max_workers=coeurs) as pool:
            futurs = [pool.submit(_travail_eclair, (str(v), str(lecture), 3, 640)) for v in restantes]
            for f in as_completed(futurs):
                try:
                    cle, nom, ecran = f.result()
                except Exception:
                    continue
                memo[cle] = {'fichier': nom, 'lien': '', 'langue': '', 'legende': legende(racine / 'Reels' / nom)[0] if (racine / 'Reels' / nom).exists() else '',
                             'parole': '', 'ecran': ecran, 'voix': False, 'v2': True}
                faites += 1
                if faites % 10 == 0 or faites == len(restantes):
                    memo_f.write_text(json.dumps(memo, ensure_ascii=False, indent=0), encoding='utf-8')
                    reste = (time.time() - debut) / faites * (len(restantes) - faites)
                    print(f'  {faites}/{len(restantes)} faites, environ {reste / 60:.0f} min restantes', flush=True)
        memo_f.write_text(json.dumps(memo, ensure_ascii=False, indent=0), encoding='utf-8')
        videos = []   # tout est fait : on passe aux images puis aux lots
    local = Path(__file__).resolve().parent / f'modele-{a.modele}'
    modele = None
    if WhisperModel is not None and not a.sans_voix:
        try:
            modele = WhisperModel(str(local) if (local / 'model.bin').exists() else a.modele, device='cpu', compute_type='int8')
        except Exception as e:
            print(f'Transcription désactivée ({type(e).__name__}: {e}).')
    try:
        from rapidocr_onnxruntime import RapidOCR
        ocr = RapidOCR()
    except ImportError:
        ocr = None
        print('Lecture du texte à l’écran désactivée : lance "python -m pip install -U rapidocr-onnxruntime".')

    for i, v in enumerate(videos, 1):
        cle = v.stem
        deja = memo.get(cle)
        rate = deja is not None and not deja.get('v2')   # traitée par l'ancienne version (erreur PyAV) : à refaire
        if deja is not None and not rate and (modele is None or deja.get('voix', True)):
            continue
        print(f'[{i}/{len(videos)}] {v.name}', end=' ', flush=True)
        debut = time.time()
        try:
            mosaique(v, lecture / 'mosaiques' / f'{cle}.jpg')
        except Exception:
            pass
        parole, langue = '', ''
        if modele is not None:
            try:
                son = audio_16k(v)
                if son is not None and len(son) > 8000:
                    segments, infos = modele.transcribe(son, vad_filter=True, beam_size=1)
                    parole = ' '.join(s.text.strip() for s in segments)
                    langue = infos.language
            except Exception as e:
                parole = f'(erreur voix : {e})'
        try:
            ecran = texte_ecran(v, ocr, lecture / '_tmp', a.images, a.largeur)
        except Exception as e:
            ecran = f'(erreur écran : {e})'
        texte_legende, lien = legende(v)
        memo[cle] = {'fichier': v.name, 'lien': lien, 'langue': langue,
                     'legende': texte_legende, 'parole': re.sub(r'\s+', ' ', parole).strip()[:1500], 'ecran': ecran,
                     'voix': modele is not None, 'v2': True}
        memo_f.write_text(json.dumps(memo, ensure_ascii=False, indent=0), encoding='utf-8')
        print(f'{time.time() - debut:.0f} s', flush=True)
        if a.supprimer_videos:
            v.unlink(missing_ok=True)

    # Images des carrousels (gallery-dl) : texte lu par OCR ; une image = une entrée.
    for i, im in enumerate(images, 1):
        cle = 'img-' + im.stem
        if cle in memo or ocr is None:
            continue
        print(f'[image {i}/{len(images)}] {im.name}')
        ecran = ''
        try:
            res, _ = ocr(str(im))
            vues, morceaux = set(), []
            for _, txt, conf in res or []:
                t = re.sub(r'\s+', ' ', str(txt)).strip()
                if len(t) >= 3 and float(conf) >= 0.6 and t.lower() not in vues:
                    vues.add(t.lower()); morceaux.append(t)
            ecran = ' | '.join(morceaux)[:2000]
            vignette = lecture / 'mosaiques' / f'{cle}.jpg'
            if not vignette.exists():
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(im), '-vf', 'scale=720:-2', '-q:v', '5', str(vignette)], timeout=120)
        except Exception as e:
            ecran = f'(erreur : {e})'
        texte_legende, lien = legende(im)
        memo[cle] = {'fichier': str(im.relative_to(racine)), 'lien': lien, 'langue': '', 'legende': texte_legende, 'parole': '', 'ecran': ecran}
        memo_f.write_text(json.dumps(memo, ensure_ascii=False, indent=0), encoding='utf-8')

    lignes = []
    for cle, m in memo.items():
        m.setdefault('ecran', '')
        s, mots = score(m['legende'] + ' ' + m['parole'] + ' ' + m['ecran'])
        lignes.append({'id': cle, 'score': s, 'mots': mots, **m})
    lignes.sort(key=lambda x: -x['score'])

    with open(lecture / 'catalogue.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=['id', 'score', 'mots', 'fichier', 'lien', 'langue', 'legende', 'parole', 'ecran'], delimiter=';', extrasaction='ignore')
        w.writeheader(); w.writerows(lignes)

    for old in (lecture / 'lots').glob('lot_*.md'):
        old.unlink()
    for n in range(0, len(lignes), a.par_lot):
        bloc = lignes[n:n + a.par_lot]
        corps = [f'# Lot {n // a.par_lot + 1} : vidéos {n + 1} à {n + len(bloc)} (triées par pertinence)\n']
        for x in bloc:
            corps.append(f"## {x['id']} · score {x['score']} · {x['mots'] or '—'}\n{x['lien']}\n"
                         f"Légende : {x['legende'][:300] or '—'}\nParole : {x['parole'][:700] or '—'}\nÉcran : {x['ecran'][:900] or '—'}\n")
        (lecture / 'lots' / f'lot_{n // a.par_lot + 1:03d}.md').write_text('\n'.join(corps), encoding='utf-8')

    print(f'\nFini. Envoie à Claude les fichiers de {lecture / "lots"} en commençant par lot_001.md (les plus pertinents).')
    print(f'Mosaïques dans {lecture / "mosaiques"} : seulement celles qu’il te demande.')


if __name__ == '__main__':
    main()
