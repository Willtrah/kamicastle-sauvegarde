"""Installe faster-whisper et rapidocr malgré une connexion qui coupe.

pip recommence chaque fichier depuis zéro à la moindre coupure ; ce script, lui, REPREND chaque
téléchargement là où il s'est arrêté (en-tête Range), réessaie sans fin, puis installe hors ligne.
Il prépare aussi le modèle de transcription (également repris après coupure).

Lancer :  python .\\installer_outils.py
On peut l'arrêter (Ctrl + C) et le relancer : rien n'est perdu.
"""
import json, os, subprocess, sys, time, urllib.request
from pathlib import Path

PAQUETS = ['faster-whisper', 'rapidocr-onnxruntime']
DOSSIER = Path(__file__).resolve().parent / 'roues'
PIP = [sys.executable, '-m', 'pip']


def liste_des_fichiers() -> list[tuple[str, str]]:
    """Demande à pip la liste exacte des fichiers à télécharger, sans les télécharger."""
    rapport = DOSSIER / 'rapport.json'
    for essai in range(1, 31):
        r = subprocess.run(PIP + ['install', '--dry-run', '--ignore-installed', '--quiet', '--report', str(rapport), *PAQUETS])
        if r.returncode == 0 and rapport.exists():
            break
        print(f'  liste incomplète (coupure), nouvel essai {essai}…'); time.sleep(3)
    else:
        sys.exit('Impossible d’obtenir la liste des fichiers. Relance le script.')
    data = json.loads(rapport.read_text(encoding='utf-8'))
    out = []
    for item in data.get('install', []):
        url = item.get('download_info', {}).get('url', '')
        if url.startswith('http'):
            out.append((url, url.rsplit('/', 1)[-1].split('#')[0]))
    return out


def telecharger(url: str, nom: str) -> None:
    final = DOSSIER / nom
    if final.exists():
        return
    partiel = DOSSIER / (nom + '.part')
    essai = 0
    while True:
        deja = partiel.stat().st_size if partiel.exists() else 0
        req = urllib.request.Request(url, headers={'Range': f'bytes={deja}-', 'User-Agent': 'pip'})
        try:
            with urllib.request.urlopen(req, timeout=60) as rep:
                if deja and rep.status != 206:      # le serveur ignore la reprise : on repart de zéro
                    deja = 0; partiel.unlink(missing_ok=True)
                total = deja + int(rep.headers.get('Content-Length', 0))
                with open(partiel, 'ab') as f:
                    while True:
                        bloc = rep.read(256 * 1024)
                        if not bloc:
                            break
                        f.write(bloc); deja += len(bloc)
                        print(f'\r  {nom} : {deja / 1e6:.1f} / {total / 1e6:.1f} Mo', end='', flush=True)
            if not total or partiel.stat().st_size >= total:   # sans taille annoncée : fin de flux = fichier complet
                partiel.rename(final); print('  ✓'); return
        except Exception as e:
            essai += 1
            print(f'\n  coupure ({type(e).__name__}), reprise à {deja / 1e6:.1f} Mo… (essai {essai})')
            time.sleep(min(10, 2 + essai))


def modele_transcription(nom: str = 'base') -> None:
    """Le modèle (≈ 148 Mo) passe lui aussi par le téléchargement avec reprise, dans le dossier modele-<nom>."""
    print(f'\nModèle de transcription « {nom} » (repris après coupure) :')
    global DOSSIER
    garde, DOSSIER = DOSSIER, Path(__file__).resolve().parent / f'modele-{nom}'
    DOSSIER.mkdir(exist_ok=True)
    base = f'https://huggingface.co/Systran/faster-whisper-{nom}/resolve/main/'
    for fichier in ('config.json', 'tokenizer.json', 'vocabulary.txt', 'model.bin'):
        telecharger(base + fichier, fichier)
    DOSSIER = garde
    print('  ✓ modèle prêt')


def main() -> None:
    DOSSIER.mkdir(exist_ok=True)
    if '--modele-seulement' in sys.argv:
        modele_transcription('base'); print('\nLance maintenant :  python .\\preparer_videos.py'); return
    print('1/3 Liste des fichiers nécessaires…')
    fichiers = liste_des_fichiers()
    print(f'   {len(fichiers)} fichiers à récupérer.\n2/3 Téléchargement avec reprise :')
    for url, nom in fichiers:
        telecharger(url, nom)
    if '--modele-seulement' in sys.argv:
        modele_transcription('base'); return
    print('\n3/3 Installation hors ligne…')
    r = subprocess.run(PIP + ['install', '--no-index', '--find-links', str(DOSSIER), *PAQUETS])
    if r.returncode != 0:
        sys.exit('Installation interrompue : relance le script.')
    modele_transcription('base')
    print('\nTout est installé. Lance maintenant :  python .\\preparer_videos.py')


if __name__ == '__main__':
    main()
