# Revue qualité — Collection de 100 épées d’anime

- Entrées produites : **100**
- Blender : **4.5.16 LTS**
- Seed : **41** (la géométrie est déterministe)
- Exports d’armes : **100 GLB séparés**
- Exports de fourreaux : **48 GLB séparés**
- Triangles runtime : **2,211,916** dans les maillages fusionnés et biseaux appliqués; source éditable avant modificateurs : **1,327,952**.
- Dimensions source (X/Y/Z) : **0.803 à 1.737 m en hauteur**; toutes les valeurs par arme sont dans `catalog_manifest.json`.
- Taille totale des GLB d’armes : **113,729,964 octets**; fourreaux séparés : **2,305,956 octets**.
- Unités : mètres; pivot au bas du pommeau; axe de lame +Z dans Blender / +Y vertical en GLB.
- Matériaux : Principled BSDF, palettes canoniques stylisées, acier, tranchant et ferrures séparés; images PBR locales intégrées aux matériaux et embarquées dans les GLB.
- Textures image : cartes Base Color par arme pour la lame, la poignée et l’enroulement; cartes normales et rugosité communes acier, textile, cuir, bois et peau organique; PNG fournis dans `textures/` et embarqués dans les GLB.
- Géométrie V2 : section de lame forgée avec biseaux et cannelures réelles, gardes X/Z épaisses, rubans de poignée maillés, écailles bombées et signatures spécifiques.
- Décors de rendu et caméras : scène de revue seulement; les GLB ne les contiennent pas.
- Formes atypiques (paire, fouet-lame, bois, mécanisme) : conservées comme ensembles d’objets dans les exports.
- Fidélité des références : formes et couleurs interprétées depuis des connaissances générales; les 100 designs n’ont pas été comparés à des images de référence locales.
- Statut moteur : GLB génériques exportés; aucune importation en Unity, Unreal, Godot ou Roblox n’a été exécutée.

## Portes qualité

| Porte | État | Évidence / limite |
|---|---|---|
| Textures PBR image | pass | Cartes Base Color, Roughness et Normal générées localement; textures utilisées exportées en PNG et embarquées dans les GLB. |
| Génération des 100 modèles | pass | Une scène éditable et un GLB séparé par entrée. |
| Rendus de revue individuels | pass | 100 vues rapprochées en trois-quarts dans `previews/per_asset/`; la revue humaine par l’agent reste à consigner séparément. |
| Réimport GLB | not_tested | Aucun import test n’est fait par le générateur. |
| Intégration en jeu | not_tested | Aucun projet moteur n’a été trouvé dans le workspace. |

Les triangles runtime comptent les maillages fusionnés après application des modificateurs. Les triangles source éditables avant modificateurs sont indiqués séparément. Le statut AAA désigne ici une cible de qualité visuelle; aucune certification de production studio ou d’intégration moteur n’est revendiquée.
