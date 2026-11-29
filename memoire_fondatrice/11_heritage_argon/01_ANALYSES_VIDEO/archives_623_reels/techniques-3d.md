# Techniques 3D pour la BÊTA « Château de papier » (three.js 0.170)

Recherche du 12 novembre 2026. Dépôt lu (lecture seule) : `source/package.json` confirme `three: 0.170.0` et `react: ^19.3.0`. Direction lue : `source/docs/BETA_DIRECTION.md` (château pop-up, six portes, châteaux par dimension, fusion de deux dimensions, Nexus en glyphes, pelure d'oignon à 12 i/s).

## Légende de fiabilité

- **[LU]** : page ouverte et lue pendant cette recherche.
- **[VU]** : titre/URL/date vus dans un résultat de recherche, page non lisible (Codrops renvoie 403 à l'outil de lecture). Le contenu n'est pas vérifié.
- **[CONNU]** : connaissance générale de three.js, non relue ici. À vérifier dans le code avant de s'y fier.
- Attention : les pages `threejs.org/docs/pages/...` sont la documentation **actuelle** (postérieure à r170). Une API récente peut ne pas exister en r170 ; je le signale quand c'est un risque.

---

## 0. Ce que three.js 0.170 sait déjà faire (zéro dépendance)

| Brique | Usage BÊTA | Source |
|---|---|---|
| `InstancedMesh` + `setMatrixAt` / `setColorAt` / `setMorphAt` | Toutes les pièces identiques (créneaux, tuiles, glyphes) en un seul appel de dessin ; morph par instance | [LU] https://threejs.org/docs/pages/InstancedMesh.html |
| `BatchedMesh` (`addGeometry`, `addInstance`, `setMatrixAt`, `setVisibleAt`, `optimize`, `deleteGeometry`) | Pièces **différentes** d'un château (tours, toits, murs) en un appel de dessin, chacune avec sa matrice | [LU] https://threejs.org/docs/pages/BatchedMesh.html ; notes r170 : ajout de `deleteGeometry()`, `optimize()`, redimensionnement : [LU] https://github.com/mrdoob/three.js/releases/tag/r170 |
| `MeshSurfaceSampler` (addon) | Tirer N points sur la surface de deux châteaux différents pour la fusion en particules | [LU] https://threejs.org/docs/pages/MeshSurfaceSampler.html |
| `KeyframeTrack.setInterpolation(InterpolateDiscrete)` | Pistes en marches d'escalier (animation « sur deux ») | [LU] https://threejs.org/docs/pages/KeyframeTrack.html |
| `AnimationMixer.update / setTime` | Piloter un clip glTF par le temps, le défilement ou le glisser | [LU] https://threejs.org/docs/pages/AnimationMixer.html |
| `AsciiEffect` (addon) | Prototype rapide du Nexus | [LU] https://threejs.org/docs/pages/AsciiEffect.html |
| `VideoTexture` | Vidéo Seedance sur une feuille / une porte | [LU] https://threejs.org/docs/pages/VideoTexture.html |
| `DataArrayTexture` | Suite d'images (flipbook) dans une seule texture, sélection par couche dans le shader | [LU] https://threejs.org/docs/pages/DataArrayTexture.html |
| Exemple « contact shadows » | Ombre douce sous le château, calculée **une fois** | [LU] https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/webgl_shadow_contact.html |
| `GLTFLoader` + `MeshoptDecoder` / `DRACOLoader` / `KTX2Loader` | Charger les .glb compressés de Blender | [LU] https://threejs.org/docs/pages/GLTFLoader.html |

Licence de tout ce qui précède : MIT (three.js). Poids : addons importés à la carte, inclus dans le paquet `three` déjà installé.

Fait important vérifié : **three.js r163 a retiré WebGL 1** (« Remove WebGL 1 support », [LU] https://github.com/mrdoob/three.js/releases/tag/r163). En 0.170, un téléphone sans WebGL 2 n'a **pas** de 3D : le repli HTML est obligatoire, pas optionnel.

---

## 1. Construire, déconstruire, rebâtir sous une autre forme

### Technique recommandée : « une pièce = une instance avec deux poses »
1. Dans Blender, chaque château est un ensemble de **pièces séparées** (objets distincts). Un fil du forum three.js le rappelle : l'effet ne marche que si les parties sont des objets séparés, à faire dans l'outil 3D ([VU] https://discourse.threejs.org/t/how-can-i-split-a-glb-model-into-all-parts-in-react-three-fiber/32084).
2. Chaque pièce porte un **rang de construction** (propriété personnalisée Blender exportée en `extras` glTF [CONNU], ou simplement la hauteur Y + distance au centre calculées au chargement).
3. Au runtime : pour chaque pièce, pose A (château actuel), pose « en vol » (au-dessus du disque, tournoyante), pose B (château cible). Interpolation par pièce avec délai = rang × pas. Déconstruction = ordre inverse (le toit part en premier).
4. Rendu : `BatchedMesh` (géométries différentes, un appel de dessin) ou `InstancedMesh` par famille de pièces. On met à jour seulement les matrices : coût CPU = N multiplications de matrices par image, raisonnable jusqu'à quelques centaines de pièces.

### Quand les deux châteaux n'ont pas les mêmes pièces
- Pièces en surnombre : elles s'envolent et rétrécissent (échelle 0) ; pièces manquantes : naissent d'échelle 0. Avec `BatchedMesh.setVisibleAt` on les masque à la fin.
- Variante « tout est la même pièce » : si tous les châteaux sont construits avec un **kit commun** de 6 à 10 formes de papier (rectangle plié, cône, créneau, arche…), chaque pièce du château A a forcément un partenaire dans B. C'est l'astuce la plus robuste : la transformation est un simple réarrangement d'instances.

### Option tout-GPU : three.bas
- three.bas (THREE Buffer Animation System) met l'animation dans le shader de sommets : délai/durée par pièce stockés en attributs, un seul uniforme `uTime` par image. Licence **MIT**. Le README dit qu'il utilise des internes de three.js et « peut casser à chaque version » ; testé avec r141. [LU] https://github.com/zadvorsky/three.bas
- Verdict : **ne pas l'ajouter**. On reprend l'idée (attributs `aDelay`, `aStart`, `aEnd` + `onBeforeCompile`) en ~60 lignes, sans dépendance cassable.

### Piège principal
Recalculer les bornes : `BatchedMesh` et `InstancedMesh` ne recalculent pas `boundingBox` tout seuls ; après mouvement des pièces, appeler `computeBoundingSphere()` sinon le château disparaît par élagage de frustum (doc BatchedMesh et InstancedMesh, [LU]). Plus simple : `frustumCulled = false` sur la scène centrale (elle est toujours à l'écran).

---

## 2. Livre animé qui se déplie (pop-up)

Aucun tutoriel three.js dédié au pop-up trouvé. Sources proches :
- Codrops, « How to Code an On-Scroll Folding 3D Cardboard Box Animation with Three.js and GSAP », 13 déc. 2022, Ksenia Kondrashova : boîte qui se plie/déplie au défilement, en manipulant la BufferGeometry. [VU] https://tympanus.net/codrops/2022/12/13/how-to-code-an-on-scroll-folding-3d-cardboard-box-animation-with-three-js-and-gsap (page en 403 pour l'outil, licence de la démo non vérifiée).
- Forum three.js : conseil récurrent de modéliser et animer dans Blender puis d'exporter en glTF. [VU] https://discourse.threejs.org/t/animating-pages-of-a-book/28883

### Technique recommandée : « charnières = Object3D pivots »
- Chaque plaque est enfant d'un `Group` placé **sur l'arête de pli** (pivot). Ouvrir = tourner le pivot de 0 à 90° autour de l'axe de l'arête. Hiérarchie : couverture → pli central → plaques en V → sous-plaques.
- **Pli en V** (mécanisme classique du pop-up) : deux plaques collées de part et d'autre du pli central. Leur angle n'est pas indépendant : il est dicté par l'angle d'ouverture du livre. Ne pas le résoudre physiquement : soit (a) le cuire dans Blender (contraintes « Track To » / « Damped Track » puis export de l'animation échantillonnée), soit (b) approximer avec une courbe : `angleV = f(angleLivre)` réglée à l'œil. (a) est plus juste et coûte zéro calcul web.
- **Plaques qui se lèvent** (tours) : pivot à la base, rotation de -90° à 0°, avec un léger dépassement (overshoot) puis retour : c'est ce qui fait « papier ».
- Recommandation forte : **animer le dépliage dans Blender** (squelette simple ou objets hiérarchisés, une action « Deplier »), exporter en .glb, et le jouer avec `AnimationMixer` piloté par `setTime(progress × durée)`. La même action sert pour l'entrée (lecture), le geste « passer » (saut à la fin) et le défilement (piloté).

### Piège principal
Faces de papier fines : z-fighting et faces invisibles de dos. Mettre `side: DoubleSide` sur le matériau papier et décaler légèrement les plaques collées ; ne jamais superposer deux plans coplanaires.

---

## 3. Rendu « papier » sans éclairage temps réel

### Recette (zéro lumière en temps réel)
1. **Matériau** : `MeshBasicMaterial({ vertexColors: true })` ou matériau glTF `KHR_materials_unlit` (supporté par GLTFLoader, [LU]). Aucun calcul de lumière par pixel : le moins cher qui existe.
2. **Couleurs de sommet cuites dans Blender** : bake Cycles avec « Output Target : Active Color Attribute » (écrit dans la couche de couleur active du maillage). Types disponibles dont « Ambient Occlusion » (ignore les lumières) et « Combined ». [LU] https://docs.blender.org/manual/en/latest/render/cycles/baking.html
   - Exporter avec « Use Vertex Color » = Active (ou Material si branché comme multiplicateur de Base Color). [LU] https://docs.blender.org/manual/en/4.2/addons/import_export/scene_gltf2.html
   - Unlit à l'export : pas d'option nommée « unlit » ; le manuel décrit un montage de nœuds (mélange avec Light Path / camera ray, sans Principled BSDF) qui exporte `KHR_materials_unlit`. [LU] même page.
   - Pour que l'AO aux sommets soit joli, il faut assez de sommets aux endroits des plis (subdiviser les bords) ; sinon passer à une petite texture d'AO.
3. **Grain du papier** : bruit de valeur dans le fragment shader via `onBeforeCompile` (quelques lignes, pas de texture), ou une seule texture de grain 256×256 en répétition, en mode multiplicatif. [CONNU]
4. **Bord découpé** : un liseré plus foncé/clair sur l'arête (couleur de sommet sur la tranche du carton), comme le papier découpé réel.
5. **Ombre de contact** : reprendre l'exemple officiel `webgl_shadow_contact` : caméra orthographique sous le sol, rendu de profondeur dans une cible 512×512, deux flous séparables (`HorizontalBlurShader` / `VerticalBlurShader`), plan transparent qui l'affiche. Paramètres par défaut : flou 3.5, darkness 1. [LU] https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/webgl_shadow_contact.html
   - **Astuce BÊTA** : l'exemple la recalcule à chaque image. Pour un château posé, la calculer **une fois** (ou seulement pendant la transformation, et à 12 i/s), puis figer la texture. Encore mieux : la cuire dans Blender en PNG (« Shadow » ou AO sur le plan) pour l'état statique.
6. **Halo de la table lumineuse** : un simple plan avec dégradé radial additif (`AdditiveBlending`) sous le château ; aucune lumière three.js.

### Piège principal
Gestion des couleurs : couleurs de sommet glTF en linéaire, sortie en sRGB. Si les couleurs paraissent délavées ou trop sombres, vérifier `renderer.outputColorSpace` et ne pas « corriger » à la main dans Blender. [CONNU]

---

## 4. Animation saccadée « sur deux » (12 i/s)

- Pour les clips glTF : ne pas appeler `mixer.update(delta)` à chaque image, mais accumuler le temps et avancer par pas fixes de 1/12 s :
  `acc += dt; while (acc >= 1/12) { mixer.update(1/12); acc -= 1/12; }`. Le rendu peut tourner à 60 i/s (caméra fluide), les poses sautent à 12 i/s. [CONNU, construit sur `update` documenté : LU]
- Pour des pistes créées en code : `track.setInterpolation(THREE.InterpolateDiscrete)` donne des marches d'escalier exactes. [LU] https://threejs.org/docs/pages/KeyframeTrack.html
- Depuis Blender : l'option d'export « Sampling Rate » (« How often to evaluate animated values (in frames) ») réglée à 2 avec une scène à 24 i/s produit exactement 12 clés par seconde. [LU] manuel glTF 4.2. Combiné à l'interpolation discrète côté web, on obtient le vrai « sur deux » de l'animation cut-out.
- **Le plus économe** : quand rien ne bouge, ne pas rendre du tout ; pendant une anim à 12 i/s, rendre seulement quand la pose change (si la caméra est fixe). Sur PC modeste et téléphone, c'est 5 fois moins de rendus.
- Pelure d'oignon (direction : « trois poses fantômes ») : garder les 3 dernières matrices de chaque pièce et dessiner 3 copies d'`InstancedMesh` en transparence décroissante, ou (plus simple en 2D) trois captures de la feuille en DOM avec opacités 0.15/0.3/0.5.

### Piège principal
Mélanger temps continu (caméra, défilement) et temps quantifié (poses) : quantifier **seulement** les poses, jamais la caméra ni l'interface, sinon la navigation paraît saccadée et cassée.

---

## 5. Rendu en caractères (dimension Nexus) et principe du « sablier en lettres »

### Trois niveaux, du plus simple au plus fort
1. **`AsciiEffect`** (addon officiel) : construit un DOM texte à partir du rendu ; options `resolution` (0.15), `scale`, `color` (lent), `invert`, `block`, `alpha`. Il faut utiliser `effect.domElement` et `effect.render()`. [LU] https://threejs.org/docs/pages/AsciiEffect.html. Une bibliothèque tierce le juge trop lent pour la production [VU]. **Verdict : prototype seulement.**
2. **Post-traitement ASCII en shader** : rendre la scène dans une cible basse résolution, puis un passe plein écran : grille de cellules (`floor`), indice de glyphe = luminance × nombre de glyphes, lecture dans un **atlas de glyphes dessiné au runtime dans un canvas 2D** (ordre du plus clair au plus dense). [LU] https://offscreencanvas.com/issues/webgl-ascii/ (licence du code de la page non indiquée : réécrire, ne pas copier). Correspond exactement à la direction (« police à chasse fixe du système, dessinée dans un atlas au moment de l'exécution »).
   - Variante avancée : Codrops, « Beyond the Luminance Ramp: A Shape-Aware ASCII Renderer in Three.js », 4 sept. 2026 : atlas rasterisé au runtime avec la police monospace de la page, recherche du glyphe dont la **forme** correspond à la cellule parmi 95, données dans une petite texture flottante lue par `texelFetch` (WebGL 2). [VU] https://tympanus.net/codrops/2026/09/04/beyond-the-luminance-ramp-a-shape-aware-ascii-renderer-in-three-js/ (contenu résumé par le moteur de recherche, page non lue).
3. **Encodage par objet** (le plus « divin » pour le Nexus) : technique de l'« ASCII Tower » : la première passe n'écrit pas des couleurs mais des **données** (R = jeu de glyphes/choix du glyphe empaqueté, G = inversion, B = décalage de palette), la seconde passe dessine les caractères. Chaque pièce du château peut ainsi avoir **son propre alphabet** (ex. la vigie en chiffres de salaires, l'atelier en numéros d'images de feuille d'exposition, la chambre en points). Là où rien n'est dessiné, le fond est lui-même en caractères. [LU] https://offscreencanvas.com/issues/ascii-tower-breakdown/
4. **Nuage de glyphes instancié** (alternative au post-traitement) : un `InstancedMesh` de petits quads, chacun échantillonnant une case de l'atlas via un attribut d'instance `aGlyph`. Positions tirées avec `MeshSurfaceSampler` sur le château. Avantage : chaque lettre est un objet qui peut tomber, tourner, « pleuvoir » quand une porte s'ouvre — exactement la « pluie de lettres » de la direction. [construit à partir de docs LU : InstancedMesh, MeshSurfaceSampler]

### Équivalent web du « sablier en lettres »
Le principe (sans copier l'objet) : un volume rendu en caractères dont la **densité de glyphes encode la matière** qui s'écoule. Web : (a) `MeshSurfaceSampler` pondéré (`setWeightAttribute`) pour placer plus de glyphes là où la « matière » est dense ; (b) chaque instance a une position cible ; on fait migrer les glyphes d'une forme à l'autre (haut → bas, ou château A → château B) ; (c) chaque glyphe change de caractère selon sa vitesse (lent = `.`, rapide = `#`), ce qui rend le mouvement lisible même figé. Pour la transformation de dimension en Nexus, c'est le même code que la fusion (section 6) appliqué aux glyphes.

### Texte net (titres en 3D) : troika-three-text
- Texte SDF dans la scène, MIT, v0.53.1, dépendances `bidi-js`, `troika-three-utils`, `troika-worker-utils`, `webgl-sdf-generator`, pair `three >= 0.125`. Utilise un Web Worker (une CSP stricte peut le bloquer ; `configureTextBuilder({useWorker:false})`). [LU] https://raw.githubusercontent.com/protectwise/troika/main/packages/troika-three-text/package.json et README.
- **Verdict : n'en vaut pas le poids** pour la BÊTA : l'atlas en canvas 2D suffit pour des glyphes monospace ; les vrais textes restent en HTML (accessibles).

### Piège principal
Lisibilité et coût : un post-traitement plein écran à pleine résolution sur téléphone coûte cher. Rendre la scène source **en très basse résolution** (une cellule = un pixel), ce qui rend le passe ASCII presque gratuit. Et le Nexus doit garder son équivalent texte HTML (les glyphes sont décoratifs, `aria-hidden`).

---

## 6. Fusion de deux châteaux en un troisième

### Version « pièces » (recommandée, cohérente avec le papier)
- Les pièces des châteaux A et B (kit commun, section 1) s'envolent, **orbitent** autour d'un axe vertical commun (deux anneaux de laiton = deux orbites entrelacées, une par dimension), puis se posent dans le château hybride C.
- Château hybride : pas besoin de modéliser 10 châteaux à la main. Règle de composition : les six portes gardent leur place (direction) ; pour chaque emplacement, prendre la pièce de A ou de B selon une table (ex. tours de A, toits de B, couleur moyenne des deux palettes). Les 10 fusions sont alors **générées**, pas modélisées.
- Trajectoire : interpolation pose A → orbite (angle croissant, rayon décroissant, petite hauteur) → pose C, avec délai par pièce. Rotation des pièces par `Quaternion.slerp` [CONNU].
- « Un geste sépare la fusion » : jouer la même fonction à rebours.

### Version « particules » (pour Nexus, ou effet de liaison)
- Tirer le **même nombre** N de points sur A et sur B avec `MeshSurfaceSampler`, les stocker dans deux attributs `aPosA`, `aPosB`, interpoler dans le shader de sommets avec `uProgress` + bruit pour la phase « tourbillon ». C'est la solution n°2 du fil sur les nombres de sommets différents ; la n°1 est de dupliquer des sommets pour égaliser. [LU] https://discourse.threejs.org/t/how-can-i-morph-objects-with-different-number-of-vertices/61371
- Référence pédagogique (payante) : leçon « Particles morphing shader » de Three.js Journey (Bruno Simon). [VU] https://www.threejs-journey.com/lessons/particles-morphing-shader
- Référence GPGPU (simulation sur GPU, `GPUComputationRenderer`) : Codrops, « Crafting a Dreamy Particle Effect with Three.js and GPGPU », 19 déc. 2024. [VU, 403] https://tympanus.net/codrops/2024/12/19/crafting-a-dreamy-particle-effect-with-three-js-and-gpgpu/ — **déconseillé** ici : textures flottantes et deux passes par image, trop lourd pour le PC modeste et les petits téléphones. L'interpolation dans le shader de sommets suffit.

### Piège principal
L'ordre et les collisions visuelles : si toutes les pièces partent en même temps, on voit une bouillie. Délai par rang + orbites à deux rayons distincts (un par dimension) garde la lisibilité « deux mondes qui se tournent autour ».

---

## 7. Vidéo → suite d'images pilotée (défilement, glisser) ou texture vidéo

### Option A : suite d'images sur canvas (le plus fiable pour le scrubbing)
- Extraire avec ffmpeg à cadence fixe (ex. 12 i/s, ce qui colle à la DA), convertir en WebP, précharger en `Image`, dessiner avec `drawImage` selon la progression. Un retour d'expérience cite 61 images à 12 i/s en 1280×720 par clip. [VU] https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6
- Le seek vidéo est asynchrone et peut retarder de 50 à 150 ms selon le codec [VU, page de « skill » tierce, à prendre avec prudence].
- Pour three.js : charger les images dans une `DataArrayTexture` (une couche par image, `addLayerUpdate` pour les envois partiels) et choisir la couche dans le shader → une feuille 3D qui « joue » la vidéo sans `<video>`. Nécessite WebGL 2 (déjà imposé par r170). [LU] https://threejs.org/docs/pages/DataArrayTexture.html
- Alternative 2D : une seule planche de sprites (atlas) et décalage d'UV. Moins de mémoire de gestion, mais limite de taille de texture sur téléphone (rester ≤ 4096 px de côté [CONNU]).

### Option B : `<video>` avec images clés rapprochées
- Mesures : intervalle d'images clés 5 contre 100 = défilement bien plus fluide, fichier ~5× plus lourd (146 Ko → 845 Ko en MP4). Commandes données par l'article : `-vcodec libvpx-vp9 -g 10` (WebM) et `-vcodec libx264 -x264-params keyint=10:scenecut=0` (MP4). Safari scrubbe le mieux ; Firefox saccade en MP4 → fournir MP4 **et** WebM ; iOS Safari gère mal WebM. [LU] https://muffinman.io/blog/scrubbing-videos-using-javascript/
- Tout-intra (`-g 1`) : logique pour un scrubbing parfait, mais **aucune source lue** ne le mesure ; à tester.

### Option C : texture vidéo en lecture normale
- `VideoTexture` : mipmaps désactivées par défaut ; utilise `requestVideoFrameCallback` quand le navigateur l'a ; une fois utilisée, taille/format immuables (sinon `dispose()` + nouvelle texture). [LU] https://threejs.org/docs/pages/VideoTexture.html
- `requestVideoFrameCallback` : Baseline 2024 (depuis octobre 2024), callback avec `mediaTime`, `presentedFrames`. [LU] https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback
- Vidéo muette + `playsinline` pour iOS [CONNU, la doc three.js ne le dit pas].

### Recommandation pour les vidéos Seedance
Clips courts (≤ 3 s) → **Option A à 12 i/s** (36 images WebP, petite taille). Le rendu « sur deux » est un choix artistique, et il divise le poids par 2 à 2,5 par rapport à 24-30 i/s. Garder l'option B pour les plans longs.

### Piège principal
Mémoire sur téléphone : 60 images 1280×720 décodées = environ 60 × 3,7 Mo ≈ 220 Mo de RAM GPU/CPU (calcul : 1280×720×4 octets). Descendre en 640×360 ou moins sur téléphone, et libérer (`dispose`) en quittant la rubrique.

---

## 8. Performance téléphones modestes, repli sans WebGL, mouvement réduit

- **WebGL 2 obligatoire en 0.170** (r163 a retiré WebGL 1, [LU]). Détection : tenter `canvas.getContext('webgl2')` avant de charger three.js ; sinon, rester sur la version HTML (château en image fixe/SVG, six portes en boutons). Le module `three/addons/capabilities/WebGL.js` existe avec `isWebGL2Available()` [CONNU, non relu].
- `WebGLRenderer` : `antialias` (MSAA, coûteux), `powerPreference` ('low-power' sur téléphone), `failIfMajorPerformanceCaveat: true` pour **échouer plutôt que tourner en rendu logiciel** (déclenche le repli HTML), `precision: 'mediump'`. [LU] https://threejs.org/docs/pages/WebGLRenderer.html
- Plafonner `setPixelRatio(Math.min(devicePixelRatio, 1.5))` sur téléphone (2 sur bureau).
- **Rendu à la demande** : ne rendre que quand quelque chose change ; `setAnimationLoop(null)` quand une feuille de travail est ouverte (la direction l'exige déjà). Le comportement exact de `null` n'est pas décrit sur la page lue ; il est d'usage courant [CONNU].
- Un seul matériau non éclairé + couleurs de sommet + `BatchedMesh` = château en 1 à 3 appels de dessin.
- Chargement différé : `import()` dynamique de three.js et du .glb **après** l'affichage des actions du jour (règle d'or de la direction).
- **Mouvement réduit** : `matchMedia('(prefers-reduced-motion: reduce)')`, Baseline largement disponible depuis janvier 2020. [LU] https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion. Comportement proposé : pas de dépliage (château déjà ouvert), transformations remplacées par un fondu, pantin qui « apparaît » devant la porte, pas de pluie de lettres. Écouter l'événement `change`.
- Budget indicatif (mon estimation, non sourcée) : château ≤ 15 000 triangles, ≤ 300 pièces, .glb ≤ 300 Ko compressé, une seule texture ≤ 1024².

### Piège principal
`failIfMajorPerformanceCaveat` peut refuser des machines pourtant correctes (pilotes en liste noire) : toujours prévoir le repli HTML **complet**, pas une page d'erreur.

---

## 9. Blender → .glb léger, animé

### Export (Blender, add-on glTF intégré) — options vérifiées dans le manuel 4.2
- « Use Vertex Color » : Material (défaut), Active, None. [LU]
- « Draco compression » avec niveau et quantification. [LU]
- Animation : « Sampling Rate » (en images), « Optimize Animation Size » (retire les clés dupliquées), modes Actions / Active Actions merged / NLA Tracks / Scene. [LU]
- « Shape Keys » → morph targets. [LU]
- Option d'instances GPU → `EXT_mesh_gpu_instancing` (supporté par GLTFLoader). [LU]
- Le manuel 4.2 ne mentionne **pas** meshopt à l'export. Source : https://docs.blender.org/manual/en/4.2/addons/import_export/scene_gltf2.html. (Blender 5.3 installé : options à revérifier, le manuel « latest » n'a pas été relu pour cette page.)

### Post-traitement : glTF Transform (CLI)
- `@gltf-transform/cli`, licence **MIT**, Node LTS. Commandes : `optimize` (tout en un ; depuis v4.2 la compression par défaut est meshopt [VU dans le résumé de recherche]), `meshopt` (géométrie, morph targets **et** animations), `draco`, `resize`, `webp`. [LU] https://gltf-transform.dev/
- **C'est un outil de construction, pas une dépendance du site** : il vaut largement son poids (aucun octet envoyé au visiteur). Les licences des codecs (Draco, meshoptimizer, Basis, Sharp) n'ont pas été vérifiées.

### Côté three.js
- Meshopt : `loader.setMeshoptDecoder(MeshoptDecoder)` depuis `three/addons/libs/meshopt_decoder.module.js` (déjà dans `three`). Draco : `DRACOLoader` + fichiers décodeur à servir soi-même. [LU] https://threejs.org/docs/pages/GLTFLoader.html
- Recommandation : **meshopt plutôt que Draco** pour la BÊTA — il compresse aussi les animations, et son décodeur est inclus dans le paquet three sans fichiers WASM à héberger à part (Draco demande de servir son décodeur). [construit sur LU]

### Piège principal
L'échantillonnage : un forum Godot rapporte un clip de 425 images devenu 34 000 images à cause du réglage d'échantillonnage [VU, non officiel]. Toujours vérifier le nombre de clés dans le .glb exporté (glTF Transform `inspect` [CONNU]) et régler « Sampling Rate » = 2 pour le « sur deux ».

---

## Bibliothèques : valent-elles leur poids ?

| Bibliothèque | Licence (lue) | Verdict |
|---|---|---|
| glTF Transform (CLI) | MIT | **Oui**, outil de build, 0 octet côté site |
| GSAP + ScrollTrigger | page tarifs : « 100% free for all users » ; conditions d'utilisation non lues [LU partiel] https://gsap.com/pricing/ | Non nécessaire : les interpolations par pièce s'écrivent en quelques lignes ; le défilement se pilote avec IntersectionObserver/scroll. À reconsidérer seulement pour des chorégraphies DOM complexes. |
| three.bas | MIT, testé r141, peut casser | **Non** : reprendre l'idée |
| troika-three-text | MIT | **Non** pour la BÊTA (texte en HTML, glyphes en atlas canvas) |
| @three.ez/batched-mesh-extensions / InstancedMesh2 | non vérifiée | Non : BatchedMesh r170 suffit |
| AsciiEffect | MIT (three) | Prototype uniquement |

---

## Idées « godesques » (propositions, à valider)

1. **Un seul kit de pièces pour tous les châteaux** : 6 à 10 formes de papier, toutes les dimensions et les 10 fusions générées par règles. Une pièce = une instance avec un rang ; transformations et fusions deviennent le même code.
2. **Le château se construit au rythme de la feuille d'exposition** : chaque pièce se pose sur un « temps » à 12 i/s, et une petite charte de timing (motif de la direction) défile en marge pendant la construction. Le métier de Joanna devient l'horloge.
3. **Nexus à alphabets par porte** : chaque porte a son jeu de glyphes (encodé par objet comme l'ASCII Tower), donc on reconnaît la porte même en lettres ; la pluie de lettres d'une porte est faite de son propre alphabet.
4. **Pelure d'oignon réelle sur la transformation** : pendant le changement de dimension, les trois poses précédentes de chaque pièce restent visibles en fantôme : la transformation ressemble à un test de ligne.
5. **Ombre cuite + halo** : toute la lumière est peinte (couleurs de sommet + PNG d'ombre + dégradé additif) : le château tourne sur un téléphone d'entrée de gamme comme un dessin, sans aucune lumière temps réel.
6. **Vidéos Seedance « sur deux »** : extraites à 12 i/s dans une DataArrayTexture, posées sur la feuille de la table lumineuse, scrubbées au glisser comme on feuillette une liasse (flipping).

---

## Limites de cette recherche

- Codrops (3 articles clés) renvoie 403 à l'outil de lecture : leur contenu n'est connu que par les résumés de recherche ; licences des démos non vérifiées.
- Pages de docs three.js lues = version actuelle, pas figée sur r170 ; `BatchedMesh` a beaucoup évolué entre versions (vérifier `addInstance` dans `node_modules/three/src/objects/BatchedMesh.js` avant usage — je ne l'ai pas fait pour rester dans le périmètre).
- Manuel glTF lu en version 4.2 ; Blender installé = 5.3.
- Pas de mesure de performance faite sur appareil ; budgets chiffrés = estimations personnelles.
- Aucun tutoriel pop-up three.js spécifique trouvé ; la technique proposée est une construction à partir de briques vérifiées.
