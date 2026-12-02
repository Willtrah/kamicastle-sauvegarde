# Ouvrage #02 — Atlas 3D Three.js, Pliage Origami & Systèmes d’Intelligences
*Rayonnage : Géométrie, Pliage & 3D · Version `1.0.0` · Statut : `prototype_verifie`*

> **Édition interactive autonome :** ouvrir [`Ouvrage_02_Atlas_3D_Intelligences.html`](./Ouvrage_02_Atlas_3D_Intelligences.html) hors ligne pour lire chaque chapitre, manipuler les 5 moteurs graphiques en direct (`Orbit Planets`, `Shattered Glass`, `Ink Dragon`, `Cosmic Bloom`, `Origami Airplane`) et explorer les 99 vidéos & 44 dépôts GitHub vérifiés.
> **Atlas complet multi-intelligences :** [`GRIMOIRE_INTER_INTELLIGENCES_99.md`](../../corpus_selection_99/GRIMOIRE_INTER_INTELLIGENCES_99.md) · [`manifeste_99_selection.json`](../../corpus_selection_99/manifeste_99_selection.json) · [`repos_verifies_github.json`](../../corpus_selection_99/repos_verifies_github.json).

---

## Distinction Épistémique
- **`[VÉRIFIÉ]`** : code JavaScript exécuté et testé (`atlas-engine.mjs`, Chrome headless) ou dépôt GitHub interrogé directement via API (`gh api`, licence + étoiles confirmées).
- **`[OBSERVÉ]`** : séquences extraites visuellement image par image des 99 vidéos WeTransfer + OCR `Tesseract`.
- **`[DOUBLON]`** : fichier identifié cryptographiquement (SHA-256) comme déjà présent dans `manifeste_105_ressources.json`.
- **`[REVENDICATION NON VÉRIFIÉE]`** : annonce non corroborée indépendamment (ex. `sel99_58` sur Riemann/Lean).
- **`[HYPOTHÈSE]`** : pistes d’hybridation créative proposées pour KAMI BÊTA, Dark Kami et l’Explorateur H24.

---

## Chapitre 1 — Chorégraphie Planétaire & Caméra Three.js (`Orbitwell` & `DEV3`) `[VÉRIFIÉ]`
L’inspection du code source affiché dans les 12 vidéos de la série `dev3.tech` (`sel99_06` à `sel99_13`, `sel99_25`, `sel99_40`, `sel99_44`, `sel99_86`) met en évidence une discipline commune de rendu WebGL + DOM :

$$dt = \min\big(0.05,\ \max(\tfrac{1}{240},\ dt_{\text{brut}})\big), \qquad a = 42\,(p_{\text{cible}} - p) - 9\,v$$

1. **Amortissement indépendant du taux de rafraîchissement** : l’impulsion (`punch`) et le tremblement caméra (`shake`) décroissent en `Math.pow(0.02, dt)` et `Math.pow(0.01, dt)` entre un écran 60 Hz et 120 Hz.
2. **Vecteur lumière réactif au pointeur** : $\vec{L} = \text{normalize}(-0{,}6 + 1{,}6\,p_x,\ 0{,}5 - 1{,}2\,p_y,\ 0{,}9)$.
3. **Dégradation gracieuse & accessibilité** : vérification systématique de `prefers-reduced-motion`, attribut `inert` sur les vues inactives et bus `reactions` compatible sans WebGL (`sel99_25`).

---

## Chapitre 2 — Pliage Origami (`Foldwell`) & Verre Fragmenté (`BrokenByDesign`) `[VÉRIFIÉ]`
Dans [`atlas-engine.mjs`](./atlas-engine.mjs) :
- **Joanna Paper (`computePaperFoldState`, inspiré de `sel99_86`)** modélise le passage continu `u ∈ [0, 1]` entre une feuille d’inscription plate (`0.0`), le rabat des coins supérieurs (`smoothstep(0.05, 0.45, u)`), le pli médian en vallée (`smoothstep(0.35, 0.72, u)`), le déploiement des ailes (`smoothstep(0.62, 0.92, u)`) et l’envol avec rafale de confettis instanciés (`THREE.InstancedMesh`).
- **16 Éclats React (`generateRadialShards`, inspiré de `sel99_73` & `res_102`)** découpe un panneau en deux anneaux de secteurs polygonaux perturbés et calcule l’éclatement et le reflet de bord en fonction de la proximité du pointeur.

---

## Chapitre 3 — Encre Procédurale, Bloom Phyllotactique & Rétro-Ingénierie (`Reanimate`) `[VÉRIFIÉ]`
- **Chaîne cinématique « Ink Dragon V1 » (`sel99_65`, `stepInkSpine`)** : 22 vertèbres maintenues à espacement constant suivent la trajectoire de la tête avec ondulation sinusoïdale amortie et profil d’épaisseur $r(u)$, accompagné d’une palette CSS `oklch()` / `color-mix(in oklab, ...)`.
- **Attracteur double « Cosmic Bloom » (`sel99_96`, `sampleBloomParticle`)** : interpolation fluide entre une galaxie spirale logarithmique à deux bras et un lotus formé par l’angle d’or phyllotactique $\phi = \pi(3 - \sqrt{5}) \approx 137{,}508^\circ$.
- **Extraction vidéo automatisée (`NiazMorshed2007/reanimate`, 3 085★ MIT, `sel99_81`)** : extrait automatiquement timing, rotations et courbes `cubic-bezier` image par image avec contrôle de parité visuelle.

---

## Chapitre 4 — WebGPU pour Agents (`vgpu`) & Briques Moteurs C++/Godot `[VÉRIFIÉ]`
- **`vercel-labs/vgpu` (`sel99_41`, 2 820★ MIT)** permet aux agents IA d’écrire, d’exécuter et de tester en CI Node.js headless des modules `.wgsl` (océans FFT, fluides, 125k instances).
- **Les 10 briques open-source de `sel99_33`** (toutes vérifiées MIT / Zlib / BSD) : `JoltPhysics`, `recastnavigation`, `meshoptimizer`, `bgfx`, `Effekseer`, `FastNoise2`, `material-maker`, `ozz-animation`, `godot_voxel`, `Terrain3D`.
- **Previz Blender Python -> Stylisation (`sel99_29 MAGI-2`, `sel99_35`, `sel99_42 Seedance 2.5`)** : figer la géométrie et le cadrage exacts en amont pour contrôler toute génération visuelle.

---

## Chapitre 5 — Essaims Sobres, CPU Géant & Vérification Critique `[VÉRIFIÉ]`
1. **Hibernation sur disque (`Infinity`, `sel99_03`)** : conserver uniquement les acteurs actifs en RAM et décharger les acteurs en attente en tranches de ~100 Ko sur disque réduit la mémoire consommée par un facteur mesurable (`estimateInfinityRamMB`).
2. **Cascade décisionnelle (`Decision 1.1`, `sel99_59`)** : traiter la majorité des filtres par règles déterministes puis classifieurs légers avant tout appel à un modèle frontière (`estimateCascadeCost`).
3. **Souveraineté CPU (`synchopate/llama-modchip`, `sel99_82`)** : inférence locale de MoE 284B sans carte graphique dédiée.
4. **Rigueur anti-bruit** : 11 doublons SHA-256 écartés (`res_102..105`, anime/clips), 2 clips hors-sujet isolés (`#61`, `#94`), et la vidéo Riemann/Lean (`#58`) explicitement qualifiée `[REVENDICATION NON VÉRIFIÉE]`.
