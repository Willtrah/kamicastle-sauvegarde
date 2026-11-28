---
name: kami-threejs-paper-chateau
description: Directives d'ingénierie Three.js pour la scène pop-up du château de papier découpé, les 6 portes articulées, le pantin cut-out et les 5 gélatines de dimensions.
---

# 🏰 Skill : Château de Papier Three.js & Animation Cut-out

## 1. Principes Fondamentaux
- **Livre animé en papier** : Aucun modèle 3D importé lourd ; géométries construites procéduralement (`THREE.Shape`, `ExtrudeGeometry`, épaisseur 0.03, sans biseau).
- **Matériaux sobres** : `MeshBasicMaterial` avec `vertexColors` (assombrissement au sommet pour simuler la lumière de la table d'animation).
- **Ombres portées en découpe** : Silhouettes planes transparentes légèrement décalées en Z (`opacity: 0.18`).
- **Économie de calcul** : Rendu à la demande (aucun render loop actif si la scène est statique). Arrêt complet via `IntersectionObserver` si le canevas n'est pas visible.

## 2. Structure Spatiale des 3 Plans
- **Plan Arrière ($z = -1.1$)** : Donjon large ($x \in [-1.3, 1.3]$, hauteur 1.9), deux tours latérales ($x = \pm 1.55$, hauteur 2.5) à toits coniques rouge et bleu nuit.
- **Plan Médian ($z = -0.25$)** : Muraille à créneaux ($x \in [-2.1, 2.1]$), grande porte en arche (Porte `pont`), tour de guet gauche (Porte `vigie`), aile de l'atelier droite (Porte `atelier`).
- **Plan Avant ($z = 0.75$)** : Muret bas, collines papier découpé, tourelle chambre (Porte `chambre`), coupole observatoire (Porte `observatoire`).

## 3. Les 5 Gélatines de Dimensions
- `nuit` : Ambiance ambrée, table lumineuse chaude, étoiles filantes rares.
- `glace` : Palette bleue froide/cyan, particules cristallines.
- `sakura` : Palette rose poudré/ivoire, pétales tombants.
- `bureau` : Neutre, aucun mouvement parasite, concentration maximale.
- `nexus` : **Château en Glyphes** (matrice typographique ASCII de ~7 000 points générée par `MeshSurfaceSampler`, rampes `. :-=+*#%@`).
