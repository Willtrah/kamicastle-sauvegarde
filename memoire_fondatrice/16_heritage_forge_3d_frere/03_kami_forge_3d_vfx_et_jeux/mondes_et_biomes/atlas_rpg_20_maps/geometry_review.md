# Revue géométrique — Atlas RPG v2

## Direction artistique

Conserver les vingt biomes fantasy et leur route RPG ouest–est, puis construire chaque landmark avec des formes ancrées, des épaisseurs lisibles, des masses secondaires propres au thème et une silhouette forte à plusieurs distances. Les exports sont des dioramas stylisés destinés à être intégrés à un niveau de jeu; le niveau « AAA » reste une cible artistique et n’est pas certifié.

## Grille de revue

1. **Silhouette** — chaque landmark doit se lire en vue d’ensemble et se distinguer des autres.
2. **Hiérarchie** — grande forme dominante, masses secondaires cohérentes, détails de proximité.
3. **Construction** — bases, contreforts, arches, corniches, épaisseurs et raccords au terrain selon le thème.
4. **Biome** — géologie et végétation soutiennent le landmark au lieu d’être du bruit uniforme.
5. **Échelle RPG** — route et marqueurs restent lisibles; accès joueur, collisions et franchissabilité restent à confirmer dans le moteur.
6. **Variantes** — le GLB texturé garde les palettes de biome; le GLB clay expose la même forme sans image.
7. **Budget** — viser moins de 100 000 triangles dans chacun des GLB exportés. Le `.blend` contient les collections texturée et clay simultanément, si bien que son audit additionne les deux ensembles. Le budget ne prédit pas les performances; vérifier visibilité, draw calls et collisions dans le moteur cible.

## Vérifications faites

- Planches d’ensemble et gros plans générées pour les vingt cartes, chacune en texture et en clay.
- Inspection visuelle de l’atlas et des gros plans; revue agent par groupes de landmarks pour relever puis améliorer les silhouettes et volumes trop simples.
- Audit structurel : 20/20 manifests et 40/40 exports GLB passent sans erreur.
- Comparaison des triangles : 20/20 paires texturée/clay sont identiques; 42 674 à 77 366 triangles par GLB texturé, moyenne 52 545.
- Audit Blender des 20 scènes : aucune erreur structurelle et aucun UV manquant. `REVIEW_REQUIRED` garde visible la revue artistique et moteur; chaque scène source contient les deux variantes.
- Défaut de surface cyan sur la map 09 supprimé en retirant le plan carré d’eau qui traversait le terrain; gros plan texturé final inspecté.
- Vingt images de texture de sol de 1254 × 1254 générées par biome, placées dans le dossier `textures/` de chaque map et branchées au matériau ground; les images de soutien restent palette-locales.
- Audit d’intégration : les 20 images de sol sont embarquées dans leurs GLB texturés; les 20 GLB clay restent sans image.

## Limites restantes

Le générateur emploie de la géométrie procédurale et des matériaux/images créés localement. Les planches servent à juger les silhouettes, mais une inspection détaillée de chaque map en vue joueur reste à faire. Le moteur, le contrôleur, les collisions, la navigation et le budget runtime n’ont pas été spécifiés ni testés.
