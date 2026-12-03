# AnimeVFXPack

Bibliothèque de 40 effets anime. La version flipbook utilise une planche 4×4 par effet : Blender lit les 16 poses dans l’ordre et les combine avec les trajectoires, rotations et particules 3D.

## Aperçus

- Vidéo H.264 des 40 VFX à 120 i/s : `output/flipbook_v2/anime_vfx_library0001-0316.mp4`
- Aperçu Blender de la bibliothèque : `output/flipbook_v2/anime_vfx_preview.png`
- Planche des 40 atlas : `output/flipbook_v2/flipbook_atlases_contact_sheet.png`
- Storyboard de la vidéo : `output/flipbook_v2/animation_storyboard.png`

## Assets

- `assets/flipbooks/fx_01.png` à `fx_40.png` : 40 planches transparentes 4×4, 16 poses successives chacune.
- `assets/flipbook_frames/fx_NN/frame_00.png` à `frame_15.png` : poses extraites pour les moteurs qui attendent une séquence de PNG.
- `assets/fx_01.png` à `fx_40.png` : anciens sprites unitaires conservés comme solutions de repli.
- `scripts/extract_flipbooks.py` : extrait les 640 poses et crée la planche de contrôle. Pillow requis.
- `scripts/animate_vfx_pack.py` : construit la scène Blender en utilisant automatiquement les atlas disponibles.
- `metadata/vfx_catalog.json` : noms, types, palettes et notes d’animation des 40 effets.
- `output/flipbook_v2/anime_vfx_library.blend` : scène Blender avec les 40 atlas empaquetés.

## Générer la bibliothèque

Depuis `C:\Users\jawad\Documents\3D` dans PowerShell :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' --background --factory-startup --python '.\AnimeVFXPack\scripts\animate_vfx_pack.py' -- --effect composite --output-dir '.\AnimeVFXPack\output\flipbook_v2' --frame 86 --resolution 1280
```

Chaque planche est une grille 4×4, lue ligne par ligne. Ses 16 images avancent sur 316 images de timeline, réglée à **120 i/s** (2,625 s entre la première et la dernière image). Les mouvements Blender et particules secondaires restent éditables dans la scène. Si un atlas manque, le script prend l’ancien sprite ou un motif procédural.

## Rendre la vidéo à 120 i/s

```powershell
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' --background --factory-startup --python '.\AnimeVFXPack\scripts\animate_vfx_pack.py' -- --effect composite --output-dir '.\AnimeVFXPack\output\flipbook_v2' --frame 86 --resolution 1280 --render-animation --animation-resolution 640
```

Le MP4 contient les 40 VFX animés ensemble. Pour rendre un seul effet, remplace `composite` par `fx_01` à `fx_40`, un numéro ou un nom du catalogue, par exemple `Blazing Ring`.

Pour exporter les images en fichiers PNG séparés :

```powershell
python .\AnimeVFXPack\scripts\extract_flipbooks.py
```
