# Revue des agents et retouches — Atlas RPG v2

## Méthode

Trois groupes ont évalué les gros plans texturés et clay, répartis sur les maps 01–07, 08–14 et 15–20. Ils ont proposé des corrections dans leurs branches propres du générateur; le parent a ensuite régénéré les scènes, exports et vues. Les quatre planches finales ont été inspectées visuellement. Les retouches ciblées et points restant à surveiller sont listés ci-dessous.

| Map | Revue et amélioration |
|---|---|
| 01 — Colosse enraciné | Bras écartés du tronc et contreforts racinaires avancés pour mieux lire la silhouette. |
| 02 — Cathédrale des cendres | Silhouette déjà lisible; aucune retouche supplémentaire nécessaire après revue. |
| 03 — Salines inversées | Landmark déjà lisible; aucune retouche supplémentaire nécessaire après revue. |
| 04 — Nécropole des marées | Cage de lanterne, arceaux et couronne ajoutés autour du sommet de la balise. |
| 05 — Archipel des clochers | Landmark déjà distinct; aucune retouche supplémentaire nécessaire après revue. |
| 06 — Miroir de givre | Silhouette déjà distincte; aucune retouche supplémentaire nécessaire après revue. |
| 07 — Jardin des statues endormies | Torse et épaules avancés; bras, épaulières et robe mieux séparés pour que la statue lise comme un corps entier. |
| 08 — Forge des abysses | Enclume ancrée et renforts ajoutés à la forge et à son portique. |
| 09 — Forêt des géants-lanternes | Cages verticales autour des lanternes et soutien des troncs. Un plan d’eau carré traversait le relief et créait des éclats cyan; il a été retiré, puis la map a été régénérée et revue. |
| 10 — Ossuaire des titans | Côtes mieux différenciées et crâne remonté; le rythme des arches reste volontairement répétitif et pourra être varié davantage lors d’une prochaine passe. |
| 11 — Jardins suspendus de Veyra | Tabliers de canal, piliers, contreforts et parapets ajoutés pour épaissir la structure porteuse. |
| 12 — Labyrinthe des champignons-rois | Chapeau agrandi et lamelles épaissies pour donner plus de masse au champignon central. |
| 13 — Cité des ascenseurs | Plateformes et cabines agrandies, rails et passerelles renforcés pour clarifier le fonctionnement des lifts. |
| 14 — Dunes de verre chantant | Haubans et appuis ajoutés entre les anneaux du landmark. |
| 15 — Récif du roi noyé | Lames coralliennes ramifiées ajoutées autour du sanctuaire. |
| 16 — Couronne des séquoias | Canopée rendue moins régulière; branches, plateformes et maisons mieux soutenues. |
| 17 — Bastion de la comète | Couronne orbitale et attaches ajoutées autour du noyau flottant. |
| 18 — Glacier des chaînes | Maillons agrandis et séparés; cloche déplacée vers l’avant et suspendue par des câbles. |
| 19 — Vallon des mille arches | Piles, bases et clés de voûte renforcées pour que les arches semblent ancrées. |
| 20 — Observatoire des marées stellaires | Marches posées selon la hauteur du terrain au lieu de flotter au-dessus du sol. |

## Contrôle après retouches

- Vingt images bitmap de sol ont été générées pour les biomes, reliées aux matériaux Blender et exportées dans les GLB texturés.
- Audit d’intégration des images : 20/20 textures de sol embarquées dans les GLB texturés; les variantes clay n’ont aucune image.
- Les 20 maps ont été régénérées; le plan d’eau de la map 09 a été retiré puis cette map a été reconstruite seule.
- Les planches texturées et clay finales ont été revues, ainsi que les gros plans texturés et clay.
- Les 20 manifests passent l’audit structurel. Les 40 GLB passent les contrôles structurels et chaque paire garde le même nombre de triangles.
- Les 20 scènes Blender ont `REVIEW_REQUIRED`, sans erreur structurelle et sans UV manquant. Le statut conserve l’étape de revue artistique et moteur; le `.blend` contient les deux variantes à la fois.
- Une vérification native-résolution, map par map, après la toute dernière génération reste à faire; les contact sheets ne remplacent pas cette inspection.
- Le contrôleur joueur, les collisions, la navigation et les performances n’ont pas été testés dans un moteur cible.
