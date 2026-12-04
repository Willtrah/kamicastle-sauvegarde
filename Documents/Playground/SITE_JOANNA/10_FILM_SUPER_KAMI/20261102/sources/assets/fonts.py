"""Convertit les WOFF2 déjà présents en instances TTF pour le montage Pillow.
Les licences SIL OFL des deux familles sont jointes ; aucun téléchargement.
"""
from pathlib import Path
import subprocess
import sys
import types

# Python ne dispose pas du module Brotli ici. On utilise le décodeur intégré
# de Node déjà installé, exclusivement sur les octets des fontes locales.
try:
    import brotli
except ImportError:
    def decode_brotli(data):
        return subprocess.run(['node','-e',"const fs=require('node:fs'),z=require('node:zlib');process.stdout.write(z.brotliDecompressSync(fs.readFileSync(0)));"],input=data,capture_output=True,check=True).stdout
    sys.modules['brotli'] = types.SimpleNamespace(decompress=decode_brotli)
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent
SOURCE = Path('C:/Users/jawad/Documents/Playground/kami-candidatures-20261031/kamicastle-site-main/source/client/src/assets/fonts')
for src, name, weight in [
    ('bricolage-grotesque-latin-wdth-normal.woff2','bricolage-750.ttf',750),
    ('atkinson-hyperlegible-next-latin-wght-normal.woff2','atkinson-400.ttf',400),
    ('atkinson-hyperlegible-next-latin-wght-normal.woff2','atkinson-650.ttf',650),
]:
    font = TTFont(SOURCE / src)
    if 'fvar' in font:
        axes = {a.axisTag: a.defaultValue for a in font['fvar'].axes}
        if 'wght' in axes: axes['wght'] = weight
        font = instantiateVariableFont(font, axes, inplace=False)
    font.flavor = None
    font.save(ROOT/name)
    print(name)
