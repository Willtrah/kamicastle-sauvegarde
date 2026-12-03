# 100 épées d’anime — collection 3D texturée

Collection procédurale de 100 armes inspirées d’animes, avec géométrie modélisée dans Blender, cartes de texture PNG créées localement, exports glTF et vues de revue. Les formes prioritaires ont reçu une passe de détails dédiée; le rapport qualité précise la portée et les limites de fidélité.

## Livrables

- `Anime_Swords_100.blend` — scène Blender éditable, organisée par entrée du catalogue.
- `exports/001_*.glb` — 100 exports autonomes d’armes.
- `exports/scabbards/` — 48 fourreaux assortis séparés.
- `textures/` — 355 images PNG: couleurs de base propres aux armes et cartes partagées de rugosité et de normales pour les familles de matériaux.
- `previews/per_asset/` — 100 rendus individuels; `preview_100_catalog.png` — planche de toute la collection.
- `catalog.json`, `catalog_manifest.json`, `texture_manifest.json` — catalogue, mesures, chemins et rôles des cartes.
- `quality_report.md`, `glb_audit_report.json`, `blender_audit_report.json` — métriques et résultats d’audit.

Les PNG sont des textures procédurales générées sur la machine avec Blender/Python/NumPy, puis reliées aux matériaux et embarquées dans les GLB. Les motifs de texture sont illustratifs; ils n’ont pas été peints à partir de références officielles.

## Reproduction

Depuis ce dossier, avec Blender 4.5+ :

~~~powershell
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' -b --factory-startup --python-exit-code 1 --python .\generate_sword_collection.py -- --output . --render --render-individual
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' -b --factory-startup --python-exit-code 1 --python .\apply_sword_textures.py -- --output .
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' -b --python-exit-code 1 --python .\refresh_priority_assets.py -- --output .
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' -b --python-exit-code 1 --python .\repair_export_transforms.py -- --output .
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' -b --python-exit-code 1 --python .\generate_sword_collection.py -- --output . --render-only --render-individual
~~~

La première commande reconstruit les 100 modèles; les suivantes créent les images, appliquent les textures, mettent à jour les 21 silhouettes ciblées, corrigent leurs pivots d’export et produisent la galerie finale.

## Repères techniques

- Unités en mètres; origine au bas du pommeau; axe de lame +Z dans Blender, conversion Y-up pour glTF.
- Les modèles visent des props de jeu détaillés. « AAA » est ici un objectif visuel, pas une certification studio.
- Les designs ont été interprétés depuis des connaissances générales; aucune référence visuelle n’a été fournie pour vérifier les détails un par un.
- Les GLB ont passé un contrôle local du conteneur et des références. Une épée a aussi été réimportée dans Blender avec ses images embarquées.
- Aucune intégration n’a été testée dans Unity, Unreal, Godot ou Roblox.

