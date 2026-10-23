# ❄️ RAPPORT DE PASSATION TECHNIQUE & ARTISTIQUE — POUR CLAUDE SONNET
**Projet** : `Kami · Observatoire Studio Joanna Albert`  
**Répertoire de travail** : `C:\Users\jawad\Documents\joanna-albert-site`  
**Dernier déploiement live de référence** : `https://temporary-fast-granite-5nbw8hv.vercel.app`  
**Dossier d'inspiration visuelle & ADN créatif** : `C:\Users\jawad\Downloads\s` (`WA0081.jpg` à `WA0089.jpg`, `1.png`, `Zamasu2.txt`, `LinkWave_Singularity_DARKFIX.html`)

---

## 1. VISION & OBJECTIF DU RELAIS

Nous construisons **le plus beau site d'observatoire emploi au monde** pour **Joanna Albert (Kami)**, animatrice 2D Cut-out (*Wakfu*, *La Quête d'Ewilan*), Layout Poser (*Bestiale*, *Tyler Cross*) et technicienne Vidéo Mapping (*Tiny Cabaret*, *Krokis*).

Le site possède une double identité :
1. **Mode Étoilé Classique ("Men in Black / Les Indestructibles")** : Un noir profond vivant (obsidienne/saphir), hyper-classe et adulte, avec des reflets plongeants sur le noir, des sillons lumineux bleus qui signent vers la droite (`->`), et des constellations 3D.
2. **Mode Dimension de Glace ("Kaguya Amenominaka — Naruto Ninja Storm 4 × Insiders × 999Hz")** : Activé par le bouton haute visibilité **`❄️ Glacer le site`**. Le site entier se fige dans une dimension de glace spectaculaire.

### 🎯 Ta Mission Prioritaire (Brief Utilisateur pour Claude Sonnet)
L'utilisateur valide la nouvelle base (montagnes 3D, cristaux aux coins, hologramme 999Hz, classe générale), mais veut **pousser l'immersion, le bruitage de frigorification et l'animation de glace à l'EXTRÊME** :
1. **Un vrai Sound Design de Frigorification & Glace Physique (`client/src/utils/sound.ts`)** :
   - Remplacer/enrichir le simple arpège synthétique actuel par un **vrai bruit de glaciation/frigorification** : souffle cryogénique (bruit blanc/rose filtré en passe-bande balayé), **craquements physiques de glace qui se fendille sous la tension thermique** (*ice cracking / snap transients*), cristallisation granulaire haute fréquence et résonance de caverne de glace.
2. **Pousser l'Animation de Glace à l'Extrême (Esprit "2D Sakuga / Anime Ice FX")** :
   - Joanna étant animatrice 2D, la glace ne doit pas chercher un photoréalisme terne mais **l'apogée de l'animation 2D/3D stylisée (Sakuga)** :
   - Croissance fractale visible de dendrites de givre qui envahissent l'écran et grimpent sur les cartes au moment du gel.
   - *Impact Frames* d'animation japonaise lors de la glaciation, éclats de glace en *cel-shading* lumineux, brume cryogénique descendante, fissures qui courent sur les panneaux et stalactites animées.

---

## 2. CONTRAINTES ABSOLUES (À NE JAMAIS ENFREINDRE)

1. **Zéro candidature automatique (`MISSION.md`)** : Le site aide uniquement à qualifier, filtrer et préparer les candidatures. Aucun envoi automatique.
2. **Discrétion absolue (Anti-Stalker)** :
   - Ne **JAMAIS** afficher le handle Instagram `@kamikami_art_cos` dans le code ou l'interface.
   - Ne **JAMAIS** utiliser le nom exact `Dark Végétal` (il a été renommé subtilement en `Flore Nocturne · Scénographie` sous le médaillon `Atmosphères & Décors`).
   - Ne **JAMAIS** afficher les préfixes `[EXEMPLE]` ou `(fictif)` sur les cartes d'offres visibles.
   - Ne **JAMAIS** exposer de données privées, clés API ou noms de memecoins (`DOGE`, `PEPE`, `TRUMP`) présents dans `C:\Users\jawad\Downloads\s`. Ce dossier sert exclusivement de référence esthétique et d'excellence interactive.
3. **Qualité & Tests** :
   - Les **37 tests unitaires Vitest** (`npm test`) et le typage strict (`npm run check`) doivent passer à 100% après chaque modification.

---

## 3. ARCHITECTURE TECHNIQUE & FICHIERS CLÉS

| Fichier | Rôle actuel & Points d'entrée pour Claude Sonnet |
| :--- | :--- |
| `client/src/App.tsx` | Composant principal. Gère l'état `ice` (`localStorage.getItem('kami-ice-v1')`), l'état transitoire `freezing` (1900ms lors du clic sur `❄️ Glacer le site`), le sélecteur de scène 3D (`astrolabe` \| `planete` \| `hologramme`), l'overlay `.kaguya-frost-overlay` (`FrostCrystalClusters`) et les 6 médaillons d'univers créatifs. |
| `client/src/utils/sound.ts` | Synthétiseur Web Audio API pur (zéro fichier MP3 externe). Contient `playFreezeShockwaveSound(enteringIce)` et `playHologramPulseSound(fusionPercent)`. **👉 Cible n°1 pour le bruit de frigorification, souffle cryo et craquements de glace.** |
| `client/src/components/CosmosCanvas.tsx` | Canvas 2D plein écran (`position: fixed; inset: 0; z-index: 0`). En mode `ice=true`, dessine : `drawAuroraPillars` (colonnes boréales), `drawIceMountains` (3 chaînes de montagnes 3D), `drawFrozenLakeFloor` (lac gelé fissuré), `drawForegroundCrystalClusters` (cristaux géants), ainsi que 112 particules (`snowflake`, `molecule`, `shard`, `quantum`) et l'onde de choc `freezeProgress`. **👉 Cible n°2 pour pousser l'animation Sakuga de glaciation à l'extrême.** |
| `client/src/components/Hologramme999.tsx` | Scène 3D interactive inspirée de `1.png` (*Inscriber*). Affiche un vortex vectoriel cyan `#00ffe1` à 110 rayons courbés, 34 cubes quantiques 3D en perspective, la télémétrie `PROJECTION / FRÉQUENCE 999Hz / FUSION` et les boutons `ACTIVER HOLOGRAMME` et `AUGMENTER FUSION`. |
| `client/src/components/Observatoire.tsx` | Scène WebGL GLSL de la Planète Orbitale avec anneaux proportionnels aux spécialités, reflets plongeants et shader adaptatif `uniform float ice`. |
| `client/src/components/Kami.tsx` | Astrolabe 3D interactif SVG avec inclinaison parallaxe au curseur et règle d'exposition 24 images/seconde. |
| `client/src/index.css` | Styles principaux. Les lignes `2530` à `2965` contiennent toute la direction artistique `DIMENSION DE GLACE (KAGUYA AMENOMINAKA) & HOLOGRAMME NEURAL 999Hz` (`html[data-ice="true"]`, `.kaguya-frost-overlay`, `.frost-shockwave-ring`, `.frost-crystal-cluster`). |
| `client/src/constellation/Constellation.tsx` & `constellation.css` | Vue secondaire (`constellation.html`) avec sidebar profil, dopesheet 24 ips et mode Glace synchronisé. |

---

## 4. FEUILLE DE ROUTE DÉTAILLÉE POUR CLAUDE SONNET

### Étape 1 : Synthèse Sonore de Frigorification & Craquement de Glace (`client/src/utils/sound.ts`)
Remplacer le son purement tonal de `playFreezeShockwaveSound` par une **architecture sonore multicouche de glaciation physique** (toujours 100% Web Audio API pour une latence nulle et aucun asset manquant) :
1. **Couche 1 — Souffle Cryogénique (Sub-Zero Blast)** :
   - Générer un `AudioBuffer` de bruit blanc/rose de `1.8s`.
   - Le faire passer dans un `BiquadFilterNode` (`type: 'bandpass'`, `Q: 4.5`) dont la fréquence balaie de `3200Hz` vers `280Hz` puis remonte à `1600Hz`, couplé à un `WaveShaperNode` léger pour simuler une rafale de blizzard givrant.
2. **Couche 2 — Craquements & Fissures de Glace (`Ice Fracture Snaps`)** :
   - Programmer une rafale de `18 à 28 micro-impulsions` réparties de façon organique sur `0.05s -> 1.35s`.
   - Chaque craquement combine une impulsion de bruit ultra-courte (`8ms–22ms`) filtrée autour de `1800Hz–4800Hz` (`highpass` + `peaking`) et un *pitch-drop* rapide (`900Hz -> 140Hz` en `18ms`) qui imite à la perfection le bruit d'un glaçon géant ou d'un lac gelé qui se fissure sous la pression thermique !
3. **Couche 3 — Cristallisation Granulaire (Frost Shimmer)** :
   - Nuage de micro-grains sinusoïdaux haute fréquence (`2400Hz` à `6400Hz`) en panoramique stéréo (`StereoPannerNode`) qui donne l'impression d'entendre la poussière de diamant et le givre se figer sur la vitre.
4. **Couche 4 — Impact Sub-Bass Amenominaka** :
   - Onde grave profonde (`110Hz -> 34Hz`) qui donne le poids cinématique du changement de dimension.
5. **Micro-sons d'interaction en mode Glace** :
   - Ajouter une fonction `playIceCrackClickSound()` déclenchée quand l'utilisateur clique ou survole les cartes/filtres en mode Glace !

### Étape 2 : Pousser l'Animation de Glaciation à l'Extrême ("Sakuga 2D / Anime Ice FX")
Dans `CosmosCanvas.tsx`, `App.tsx` et `index.css` :
1. **Propagation Fractale de Givre sur l'Écran (`Frost Dendrite Growth`)** :
   - Lors du déclenchement de `freezing` (et maintenu subtilement en `ice`), dessiner des **branches de givre fractales (arborescences cristallines à 60°)** qui poussent en temps réel depuis les 4 coins et les bords vers le centre de l'écran, avec un rendu *cel-shaded* lumineux (contour cyan électrique `#00ffe1`, cœur blanc pur `#ffffff`, halo saphir `#0284c7`).
2. **Séquence "Impact Frame" Anime 24 ips à l'activation** :
   - Au moment où l'on clique sur `❄️ Glacer le site`, déclencher une séquence d'animation digne d'un *Ultimate Jutsu* de *Naruto Storm 4* :
     - `t = 0ms..60ms` : Flash d'inversion optique cyan/blanc + lignes de vitesse radiales Sakuga.
     - `t = 60ms..450ms` : Éruption de **piliers de glace 3D géants** qui jaillissent du bas vers le haut avec une courbe d'accélération nerveuse (`cubic-bezier(0.16, 1, 0.3, 1)`), accompagnée d'une vibration d'impact (`screen-shake` subtil sur `.shell`).
     - `t = 200ms..1800ms` : Propagation d'une fissure principale lumineuse qui traverse tout l'écran en zigzag avant de se ramifier.
3. **Encapsulation Glaciaire des Cartes (`.astral-deck-unified`, `.offer-panel`, `.story-medallion`)** :
   - Ajouter sur les cartes en mode Glace :
     - Des **stalactites ciselées et couronnes de neige/givre** en haut et en bas des cartes.
     - Un **reflet de réfraction interne animé** (caustiques de glace) qui glisse lentement sur la surface vitrée des cartes.
     - Une **traînée de cristaux au curseur (`Cursor Ice Wake`)** : quand la souris bouge en mode Glace, elle génère dans `CosmosCanvas.tsx` des éclats de glace polygonaux et des mini-flocons qui tournent et s'évaporent en 24 ips.

---

## 5. COMMANDES DE VÉRIFICATION & DÉPLOIEMENT

Toujours exécuter depuis `C:\Users\jawad\Documents\joanna-albert-site` :

```powershell
# 1. Vérification TypeScript stricte
npm run check

# 2. Exécution des 37 tests unitaires Vitest
npm test

# 3. Build de production Vite (génère ../dist)
npm run build

# 4. Déploiement instantané sur Vercel pour aperçu live
npx --yes vercel deploy --temporary dist
```
