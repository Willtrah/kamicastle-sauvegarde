# Revue qualité — Le Veilleur des Failles v3

- **ID / version :** Veilleur des Failles, v3 quadrupède
- **Blender :** 4.5.16 LTS, Windows
- **Statut :** draft — sculpture statique; revue visuelle faite, qualité premium non validée
- **Portée :** un monstre original construit par sweeps anatomiques et fusion voxel, avec gueule et orbites creusées par booléen; pas de rig ni d'animation
- **Échelle mesurée :** 2.229 × 3.815 × 2.854 unités Blender
- **Géométrie mesurée :** 65,538 faces / 131,877 triangles, un mesh de créature, une couche UV
- **Matériaux :** 6 slots dans Blender; 5 matériaux utilisés dans le GLB
- **Images :** albedo, normal, roughness et height 1024² dans le `.blend`; albedo, normal et roughness intégrés au GLB. Le bump basé sur height n'est pas exporté par glTF.
- **Reproduction :** depuis ce dossier, `& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' -b --python-exit-code 1 --python creer_le_veilleur.py`

| Contrôle | Observé | État | Preuve |
|---|---|---|---|
| Silhouette | Quadrupède bas, dos voûté, longue queue armée; face encore simple et plaque osseuse assez stylisée (score 2/3). | Draft | `Le_Veilleur_des_Failles.png`, `Veilleur_argile_neutre.png` |
| Lecture du visage | Deux orbites vides et une fente verticale dentée creusées dans le crâne. | Pass pour le draft | `Veilleur_visage_detail.png` |
| Matériaux | Peau image rugueuse, cartilage sombre et dents contrastées; texture de peau un peu forte (score 2/3). | Draft | `Le_Veilleur_des_Failles.png` |
| Audit Blender | Pas d'erreur ni d'image manquante; 6 polygones d'aire quasi nulle à examiner/nettoyer. | Revue requise | `scene_audit.json` |
| Audit GLB | En-tête, références, buffers, matériaux et images cohérents; 1 mesh, 5 primitives, 131,877 triangles. L'audit ne remplace pas le validateur Khronos. | Pass structurel | `glb_audit.json` |
| Réimport GLB | Import dans une scène Blender vierge, dimensions identiques, 3 images; rendu visuellement cohérent avec la source. | Pass dans Blender | `reimport_report.json`, `Veilleur_GLTF_reimport.png` |
| Moteur / performances | Aucun moteur de jeu ni matériel cible fourni; collision, rig, LOD, animation et FPS non vérifiés. | Not tested | — |

## Critique visuelle

- **Silhouette — 2/3 :** la pose quadrupède et la queue donnent une lecture distincte. Le torse et le crâne gardent des volumes assez lisses, les membres ont encore une forme tubulaire.
- **Composition / lisibilité — 2/3 :** le monstre et la gueule sont visibles au rendu héros et dans le gros plan. Les plaques faciales semblent stylisées et la lecture peut encore gagner en menace.
- **Identité des matériaux — 2/3 :** peau, cartilage et dents se distinguent; la microtexture est trop marquée à l'échelle du portrait.

## Révisions

1. **Avant :** silhouette humanoïde, rangée de dents type sourire et yeux lumineux (`preview_before.png`). **Après :** silhouette revue en quadrupède rampant, crâne projeté vers l'avant et yeux vides.
2. **Problème trouvé :** le premier cutter ne formait pas un volume étanche et la découpe n'entaillait pas le crâne. **Correction :** cutter ellipsoïdal étanche, booléens réels, fente plus étroite, crocs irréguliers et plaques faciales anguleuses.
3. **Vérification :** rendu clay et gros plan, audit Blender/GLB, puis import GLB dans une scène vierge et rendu de contrôle.

## Limites restantes

- Draft visuel, pas certifié AAA et pas optimisé pour une cible de jeu.
- Maillage dense; pas de retopologie, LOD, squelette, animation, collision dédiée, ni intégration dans un moteur.
- 6 faces quasi dégénérées signalées par l'audit Blender.
- La carte height reste dans le `.blend`; le GLB utilise les 3 cartes compatibles (albedo, normal, roughness).
