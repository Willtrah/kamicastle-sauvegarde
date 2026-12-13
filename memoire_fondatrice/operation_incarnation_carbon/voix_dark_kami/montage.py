"""Bande d'écoute du château. Python 3, NumPy et FFmpeg."""
from pathlib import Path
import subprocess
import sys
import numpy as np

DOSSIER = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])
HZ = 24000
rng = np.random.default_rng(42)


def silence(duree):
    return np.zeros(round(HZ * duree))


def prise(cle):
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(DOSSIER / (cle + '.mp3')),
        '-ar', str(HZ), '-ac', '1', '-f', 'f32le', '-',
    ])
    return np.frombuffer(raw, '<f4')


def toc(facteur):
    t = np.arange(round(HZ * .22)) / HZ
    bois = sum(a * np.sin(2*np.pi*f*facteur*t) * np.exp(-t/d) for f, a, d in
               [(166, .65, .042), (294, .36, .038), (465, .32, .025), (902, .11, .018)])
    attaque = rng.normal(0, .30, len(t)) * np.exp(-t/.003)
    return .24 * (bois + attaque) * (1 - np.exp(-t/.0008))


def papier():
    t = np.linspace(0, 1, round(HZ * .36))
    bruit = rng.normal(0, 1, len(t))
    froissement = np.convolve(bruit, [.2, .5, .2, -.15, -.4, -.35], mode='same')
    return .027 * froissement * (np.sin(np.pi*t)**2) * (.8 + .2*np.sin(t*46))


# Le stylet s'arrête pendant la réplique. Les deux coups annoncent le marché.
bande = np.concatenate([
    silence(.09), prise('arrivee-1'), silence(.26), prise('arrivee-2'),
    silence(.29), papier(), silence(.08), prise('clin'),
    silence(.38), toc(1.0), toc(.96)*.86, silence(.27), prise('porte-marche'),
    silence(.56), prise('compliment-1'), silence(.63), prise('au-revoir'), silence(.36),
])
subprocess.run([
    'ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(HZ), '-ac', '1', '-i', 'pipe:0',
    '-metadata', 'artist=Kami Castle', '-metadata', 'title=Dark Kami · La porte reste fermée',
    '-ar', str(HZ), '-b:a', '96k', '-y', str(SORTIE),
], input=bande.astype('<f4').tobytes(), check=True)
print(f"{len(bande) / HZ:.2f} s")
