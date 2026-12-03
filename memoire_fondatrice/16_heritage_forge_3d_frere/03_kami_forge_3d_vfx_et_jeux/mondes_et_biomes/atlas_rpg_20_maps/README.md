# Atlas RPG — géométrie premium v2

Vingt maps fantasy pour un RPG, chacune construite autour d’un landmark géométrique renforcé. La version v1 est conservée à côté, intacte.

## Aperçus

Chaque map a une vue d’ensemble et un gros plan, en variante texturée et en clay sans images.

- [Atlas — textures](previews/atlas_textured_contact_sheet.png)
- [Textures générées — sols des 20 biomes](previews/atlas_generated_ground_textures.png)
- [Atlas — clay](previews/atlas_clay_contact_sheet.png)
- [Landmarks — textures](previews/atlas_hero_textured_contact_sheet.png)
- [Landmarks — clay](previews/atlas_hero_clay_contact_sheet.png)

## Fichiers

- `maps/<id>/source.blend` : scène Blender éditable, collections texturée et clay.
- `maps/<id>/exports/*_textured.glb` : export texturé autonome.
- `maps/<id>/exports/*_clay.glb` : export clay sans image, même géométrie que son jumeau texturé.
- `maps/<id>/textures/ground_imagegen.png` : texture bitmap 1254 × 1254 générée pour le biome et branchée au sol; les quatre matières de soutien gardent leurs images palette locales.
- `maps/<id>/world_manifest.json` : limites, route et marqueurs de jeu.
- `evidence/` : résultats des audits structurels, géométriques et Blender.
- `evidence/agent_review_and_changes.md` : constats des trois groupes d’évaluation et retouches appliquées.
- `evidence/audit_texture_embeds.py` : vérifie que l’image de sol générée est embarquée dans chaque GLB texturé et absente du clay.

Chaque export GLB reste sous le budget provisoire de 100 000 triangles par variante. Le `.blend` contient les deux variantes pour les comparer; son audit de scène compte les deux collections ensemble, donc affiche un total supérieur au budget d’un export actif.

## Générer à nouveau

Depuis la racine du workspace :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' --background --factory-startup --python-exit-code 1 --python 'assets\maps\atlas_rpg_aaa_v2\generate_atlas.py' -- --all --output 'assets\maps\atlas_rpg_aaa_v2'
python 'assets\maps\atlas_rpg_aaa_v2\make_contact_sheets.py' 'assets\maps\atlas_rpg_aaa_v2'
```

« AAA » décrit une ambition visuelle, pas une certification. Les contrôles dans un moteur réel — collisions, navigation, contrôleur, draw calls et performances — restent à faire après choix du moteur.
