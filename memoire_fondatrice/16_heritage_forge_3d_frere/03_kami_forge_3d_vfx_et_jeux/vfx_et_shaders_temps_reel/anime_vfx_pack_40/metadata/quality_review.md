# Revue qualité — AnimeVFXPack flipbook v2

- **Version / outil :** flipbook v2, ImageGen + Blender 4.5.16; les mouvements procéduraux gardent leur graine fixe.
- **Portée visée / livrée :** 40 VFX anime, chacun avec un atlas transparent 4×4 et 16 poses, export Blender à 120 i/s.
- **Source / commande :** `scripts/animate_vfx_pack.py`; commandes dans `README.md`.
- **Statut :** candidate; la revue visuelle couvre la planche générale et le storyboard, mais l’intégration moteur n’est pas incluse.

| Contrôle | Cible | Observé | Statut | Preuve |
|---|---|---|---|---|
| Silhouettes | 40 motifs reconnaissables et 16 poses par effet | 40 atlas présents; planche récapitulative lisible et séquences distinctes | pass | `output/flipbook_v2/flipbook_atlases_contact_sheet.png` |
| Lisibilité | Cellules séparées et ordre de lecture cohérent | Grille 4×4 lue de gauche à droite; contrôles visuels sur effets feu, eau et portail | pass | `metadata/flipbook_review.jpg`; `output/flipbook_v2/flipbook_atlases_contact_sheet.png` |
| Transparence / emballage | PNG RGBA, sans image manquante | 40 atlas chargés et empaquetés dans le `.blend`; poses extraites en 640 PNG | pass | `output/flipbook_v2/vfx_manifest.json`; `assets/flipbook_frames/` |
| Animation Blender | Les 40 effets jouent leurs atlas et leurs mouvements à 120 i/s | 40 effets animés; 16 poses par atlas; 9 familles de mouvement; 181 motes | pass | `output/flipbook_v2/anime_vfx_library.blend`; `output/flipbook_v2/vfx_manifest.json` |
| Vidéo | H.264, 120 i/s, séquence complète | 640×360, 120/1 i/s, 316 images, 2,633 s décodées | pass | `output/flipbook_v2/anime_vfx_library0001-0316.mp4` |
| Reimport dans Blender | Réouverture du `.blend` livré | Pas vérifié séparément après sauvegarde | not_tested | — |
| Intégration moteur | Import et rendu dans un moteur cible | Moteur cible non précisé | not_tested | — |
| Performance en jeu | Mesure sur la plateforme cible | Non mesurée | not_tested | — |

## Critique visuelle (0–3)

- Silhouettes : **3** — formes identifiables dans la planche des 40 atlas.
- Composition / lisibilité : **2** — les cases et les trajectoires sont lisibles; quelques poses ont encore un halo doux autour du sujet.
- Identité visuelle : **2** — les palettes différencient bien les familles; les détails générés varient légèrement entre les poses.
- Variation : **3** — chaque atlas montre une progression; trajectoires, rotations et motes ajoutent du mouvement entre les poses.

## Révisions

1. Les 40 sprites unitaires ont été remplacés comme source principale par 40 planches ImageGen de 16 poses.
2. Blender sélectionne les cases en séquence et n’échantillonne que la zone centrale de chaque cellule pour limiter les fuites de halo.
3. La scène v2 et le MP4 complet ont été rendus à 120 i/s; les poses ont aussi été extraites en 640 PNG séparés.

## Limites restantes

Le MP4 est encodé à 120 i/s; les 16 dessins de chaque atlas sont exposés sur la timeline de 316 images, les positions intermédiaires venant des mouvements Blender et des motes. Quelques atlas conservent une frange diffuse. Les effets principaux restent des sprites 2D accompagnés de mailles secondaires, sans simulation de particules physique. Le moteur cible et les performances en jeu ne sont pas vérifiés.

## Revue utilisateur

Ouvrir `output/flipbook_v2/anime_vfx_library.blend` et lire la timeline; les 40 effets se trouvent sous `AnimeVFX_40_Library`. Utiliser `--effect fx_01` à `fx_40` pour rendre un effet seul.
