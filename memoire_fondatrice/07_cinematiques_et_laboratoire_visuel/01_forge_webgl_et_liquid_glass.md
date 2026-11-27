# 🔮 FORGE WEBGL, INTERFACES LIQUIDES & CREATIVE DEV

Ce dossier rassemble l'analyse des composants d'interface, shaders et frameworks créatifs découverts dans le coffre.

## 1. Verre Liquide & Raytracing Génératif par Code
- **`Claude Code made every frame of this liquid glass reel from code, with real ray-traced 3D glass`** (1.08 Mo) :
  - *Principe* : Rendu de réfraction lumineuse dynamique en raytracing WebGL temps réel, piloté entièrement par code sans asset 3D précalculé.
  - *Application KAMI* : À injecter dans le composant `ChateauPapier.tsx` et les bordures du panneau de veille pour donner un effet de verre dépoli liquide au survol.
- **`A dark glass sidebar whose accent bar stretches like liquid between items, and every item flies`** (1.23 Mo) :
  - *Principe* : Barre d'accentuation liquide avec interpolation visqueuse (`cubic-bezier` étiré) et projection d'éléments sur l'axe Z.
  - *Application KAMI* : Menu de navigation des dimensions (Nexus / Glace / Sakura / Bureau).

## 2. Frameworks & Bibliothèques Shaders
- **`pixelfx is a free, MIT-licensed library of 244 pixel art effects, and every one is a small piece of shader code`** (5.08 Mo) :
  - *Ressource* : Bibliothèque MIT de 244 effets de shaders pixel art.
  - *Application KAMI* : Particules de gel (Mode Glace) et pétales d'arbres (Mode Sakura).
- **`Comment ‘Astra’ to receive the exact framework I use to create 3D websites!`** (2.05 Mo) & **`Comment the word “BUILD”`** (2.76 Mo) :
  - *Architecture* : Structure de viewport Three.js + Post-Processing (Bloom pass, Chromatic aberration, Grain noise) optimisée pour mobile sans perte de FPS.

## 3. Rendu ASCII & Algorithmique Python
- **`Tokyo at night, drawn entirely with Python and ASCII characters`** (2.51 Mo)
- **`London at night, drawn in 315 lines of Python. Big Ben`** (3.78 Mo)
  - *Formule* : Moteurs de tramage et de raymarching en caractères ASCII monochromes avec gradients temporels. Résonne directement avec `art.py` du Secteur 06 !
