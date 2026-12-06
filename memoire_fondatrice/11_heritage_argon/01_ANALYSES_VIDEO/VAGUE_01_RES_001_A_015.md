# Vague 01 — Analyse multimodale (`res_001` à `res_015`)

- **Socle repris :** `REPRISE_ARGON_COMPTE_2.md` (`aea3711db5cd0d0b3c201c4d469deeb15373d7ac`) et état réel `origin/main` (`dd38535`).
- **État constaté avant rédaction :** depuis `aea3711`, `main` a reçu uniquement les sauvegardes documentaires `be6a459` (`PLAN_SUITE_TRAITEMENT_VIDEOS_EAL.md`, `PROMPT_NEON_REFONTE_CARTE_BLANCHE_EGO.md`) et `dd38535` (`ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md`). Aucune vague d’analyse écrite (`VAGUE_01..07`) ni `MATRICE_EXTRACTION_105_VIDEOS.md` n’existait sur aucune branche. **La Vague 01 (`res_001` à `res_015`) est donc la première vague à rédiger.**
- **Sources exploitées :**
  - Planche temporelle et bandes individuelles existantes : `planches_temporelles/vague_01_temporelle.jpg` et `strips_individuels/res_001_strip.jpg` → `res_015_strip.jpg` (échantillons à `15 %`, `45 %`, `78 %`).
  - Télémétrie et manifeste existants : `00_INDEX/TELEMETRIE_MULTIMODALE_105_VIDEOS.json` et `07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json`.
  - Vidéos originales inspectées image par image (`ffprobe` + `ffmpeg`) : **uniquement `res_010` et `res_012`** (seuls `.mp4` présents localement sur la VM, authentifiés par SHA-256).

---

## 1. Disponibilité réelle des vidéos originales (Vague 01)

Aucune extraction des 105 n’a été relancée ; les `.mp4` locaux présents dans `/home/antigravity/incoming_wetransfer_99/extracted/` ont été croisés par empreinte SHA-256 exacte contre `manifeste_105_ressources.json` :

| ID | État local sur VM | Preuve d’inspection | Source Drive d’origine (si absente localement) |
| :--- | :--- | :--- | :--- |
| `res_001` | **Manquante** (`4a52edc49207...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1R6WYv_7qblxKvaVr6_dKn5514EbxHNVZ/view?usp=drivesdk) |
| `res_002` | **Manquante** (`d3649aef34fa...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1NfOWgf_-XxBEEp0kDHdNARRnTVxs6OZ9/view?usp=drivesdk) |
| `res_003` | **Manquante** (`d3649aef34fa...` — **doublon SHA-256 de `res_002`**) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1fKrpagBHt-acvDmZHNwUVlrPqGkH5yLR/view?usp=drivesdk) |
| `res_004` | **Manquante** (`fce1bdceae77...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1gHrBQ9Yh7cmz_6EVWUyqCvC0gXljmhHl/view?usp=drivesdk) |
| `res_005` | **Manquante** (`5c55688639e3...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1_pEqmpppLA4TORq5WX-0fnZ5H-uwDjqU/view?usp=drivesdk) |
| `res_006` | **Manquante** (`441e81ae69e6...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/12a2Py6g3GlFS-pwtmStv7A9pY2xuJnjx/view?usp=drivesdk) |
| `res_007` | **Manquante** (`65cc75306668...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1tKIkzQbcMTMaIZDFWQn0Disvz55zkE3a/view?usp=drivesdk) |
| `res_008` | **Manquante** (`d9626ab26a8b...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1Qlngi-eEHDMvisb7aUa946qWpKeQxjW7/view?usp=drivesdk) |
| `res_009` | **Manquante** (`4d89bafa66fb...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1PtDTtGwt1l7HXlEw56gpMiNAC66pKxIT/view?usp=drivesdk) |
| **`res_010`** | **Présente** (`BLUELOCK ANIMATION CAP293 (ANIMATION).mp4`, `44cc17c3bf80...`) | **MP4 original (`854×480 @ 30 fps`)** + [`res_010_impact_burst.jpg`](./planches_temporelles/verifications_vague_01/res_010_impact_burst.jpg) | [Drive](https://drive.google.com/file/d/1mtDvjWLp6FOajRw3_TnV8W8XgKlb_Z1Z/view?usp=drivesdk) |
| `res_011` | **Manquante** (`698f92d6bda2...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/15eF0ylT5IUZyLNFalJV2-WbO6wdpvI49/view?usp=drivesdk) |
| **`res_012`** | **Présente** (`Bluelock 293 yoichi isagi Last goal versus PXG.mp4`, `d9641fde8637...`) | **MP4 original (`640×358 @ 30 fps`)** + [`res_012_fine_burst.jpg`](./planches_temporelles/verifications_vague_01/res_012_fine_burst.jpg) | [Drive](https://drive.google.com/file/d/14VYCkqUm2qjuz8IFBXK3cxeG37VXkXwf/view?usp=drivesdk) |
| `res_013` | **Manquante** (`2a63ebcffd29...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1-VcPrkxpNwj3dY5ULCOWp2s6ppvYdBAI/view?usp=drivesdk) |
| `res_014` | **Manquante** (`0871c06e0b04...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1DfzNhICcFcOmBSen4e-NdIVGGF-bPkkz/view?usp=drivesdk) |
| `res_015` | **Manquante** (`2ec8b9a514a9...`) | Strip + télémétrie | [Drive](https://drive.google.com/file/d/1XVWYwdWjbaYiBX3medas_KRDimHQxcyE/view?usp=drivesdk) |

---

## 2. Analyses détaillées (`res_001` à `res_015`)

### `res_001` — Simulation multi-agents urbaine (« 4 IA, 4 villes, 15 jours sans aucun humain »)
- **Passage :** Bande `res_001_strip.jpg` (`15 %`, `45 %`, `78 %` sur `116,35 s`, `720×1280 @ 30 fps`, luminance `47,8`, contours `15,4`, mouvement `44,8`).
- **Technique observée :** Cartes sombres semi-transparentes (`Gemini · Jour 15 · 683 Crimes · 10/10 En vie`, `Kade · Claude`), maquette architecturale isométrique en fil de fer et pastilles cylindriques lumineuses sur l’espace de vie des agents, reliées par traits vectoriels fins.
- **Ce qui est prouvé :**
  - `[OBSERVÉ]` Interface HUD compacte superposée sans cacher le terrain isométrique ; codes couleur par rôle/agent.
  - `[NON VÉRIFIÉ — MP4 ABSENT]` La logique interne de simulation, les dialogues et la continuité des événements sur 116 s ne sont pas visibles depuis les 3 vignettes ; l’association manifeste (`OpenBMB/AgentVerse`, `camel-ai/camel`) reste une `[HYPOTHÈSE]` non prouvée par le clip.
- **Réutilisation dans KAMI :** Modèle de tableau de bord synthétique lisible (2 compteurs chiffrés + étiquette agent raccordée par un trait fin au nœud concerné) pour superviser plusieurs sous-agents ou afficher l’état de veille sans surcharger l’écran téléphone.

### `res_002` — Barre latérale sombre & sélection vers 6 mondes 3D (`DEV3`)
- **Passage :** Bande `res_002_strip.jpg` (`15 %` radar rouge *« Sweep the horizon »* ; `45 %` scène horizontale cyan *« Twelve »* ; `78 %` amas de particules violettes), durée `16,11 s`, `720×1280 @ 30 fps`, très faible luminance (`15,7`), mouvement doux (`7,08`).
- **Technique observée :** Menu vertical sombre accolé à une vue 3D plein cadre ; extrait de code JS affiché en bas de bande : `async function select(i, { focus = false } = {})`, blocage pendant animation (`if (i === current || moving) return`), direction de transition (`const prev = current; dir = i > prev ? 1 : -1`), mise à jour d’accessibilité `tabs.forEach(..., aria-selected)` et focus conditionnel.
- **Ce qui est prouvé :**
  - `[OBSERVÉ]` Patron d’état explicite `moving` + calcul de sens `dir = i > prev ? 1 : -1` + gestion `aria-selected` + transition vers plusieurs scènes WebGL/Three.js distinctes depuis une seule barre latérale.
  - `[NON VÉRIFIÉ — MP4 ABSENT]` La courbe exacte d’étirement liquide de la barre d’accent et le filtre SVG/CSS exact ne peuvent pas être mesurés image par image sans le `.mp4`.
- **Réutilisation dans KAMI :** Patron architectural sain pour les sélecteurs de dimensions de KAMI BÊTA (verrouiller la double transition concurrente, calculer le sens de bascule `dir`, conserver `aria-selected` et `focus()` au clavier). À éviter sur les listes d’offres de KAMI Original (`DIRECTION_ARTISTIQUE.md` interdit les transparences floues sur la veille).

### `res_003` — **DOUBLON EXACT DE `res_002`**
- **Passage :** Identique à `res_002` (`res_003_strip.jpg`, `16,11 s`).
- **Technique & preuve :** `[VÉRIFIÉ — DOUBLON]` Empreinte SHA-256 strictement identique à `res_002` (`d3649aef34faed8bcb380725c5817c046f5a6299fa29c25e6cf8498240e8c510`, `1,23 Mo`, mêmes métriques télémétriques `15,7 / 16,42 / 7,08`). MP4 absent localement.
- **Réutilisation dans KAMI :** Fusionner définitivement avec `res_002` dans le futur `MATRICE_EXTRACTION_105_VIDEOS.md` pour ne pas compter l’entrée deux fois.

### `res_004` — Boucle isométrique à colonnes déphasées
- **Passage :** Bande `res_004_strip.jpg` (`15 %`, `45 %`, `78 %` sur `6,12 s`, `720×1280 @ 30 fps`, luminance `40,3`, mouvement `20,04`, palette uniforme `#382041 / #392142`).
- **Technique observée :** Grille carrée de prismes en projection isométrique sans fuite ; 3 valeurs de shading fixes par face (dessus doré lumineux, faces gauche/droite violettes contrastées) créant une onde radiale ou zonale bouclée par hauteur.
- **Correction de classement :** `[OBSERVÉ]` Contrairement au tag automatique du manifeste (`Sakuga 2D`), il s’agit d’une **boucle géométrique isométrique / shader ou instanciation 3D**, sans animation de personnage 2D.
- **Ce qui est prouvé :** Lisibilité immédiate du volume par simple contraste de 3 faces à plat, sur fond sombre quasi uniforme. `[NON VÉRIFIÉ — MP4 ABSENT]` La fonction exacte de déphasage spatial/temporel sur les `6,12 s` reste à vérifier sur le `.mp4`.
- **Réutilisation dans KAMI :** Idéal pour des miniatures légères en CSS/Canvas 2D ou `InstancedMesh` Three.js à faible coût CPU (3 faces planes, pas de lumières dynamiques lourdes) en état d’attente ou arrière-plan BÊTA.

### `res_005` — Tunnel cellulaire hexagonal / Voronoï spéculaire
- **Passage :** Bande `res_005_strip.jpg` (`15 %`, `45 %`, `78 %` sur `15,14 s`, `720×1280 @ 30 fps`, **plus forte densité de contours de la vague : `51,87`**, luminance `65,3`, mouvement `31,79`).
- **Technique observée :** Pavage hexagonal déformé en perspective polaire/tunnel avec torsion logarithmique vers un foyer central, liserés spéculaires très fins soulignant chaque paroi alvéolaire (reflets magenta/cyan sur cavités sombres `#443e5c`).
- **Ce qui est prouvé :** `[OBSERVÉ]` Contraste élevé dû aux arêtes nettes entourant des creux sombres (`edges = 51,87`). `[NON VÉRIFIÉ — MP4 ABSENT]` La vitesse de traversée et la présence éventuelle d’une réactivité audio ou souris ne sont pas vérifiables sur 3 images.
- **Réutilisation dans KAMI :** Piste visuelle pour un tunnel de transition courte ou un fond de portail Nexus (à plafonner en résolution et à désactiver sous `prefers-reduced-motion`).

### `res_006` — Chaîne Blender épée ornementale → créature ailée → clairière nocturne
- **Passage :** Bande `res_006_strip.jpg` (`15 %` viewport orthographique Blender grille verte/rouge ; `45 %` personnage sculpté filiforme à 4 ailes fines en studio gris ; `78 %` plan d’environnement nocturne avec fleurs blanches émissives encadrant un sentier et une silhouette au loin), `35,55 s`, `720×1280 @ 30 fps`, mouvement `39,66`.
- **Technique observée :** Passage d’une conception précise en vue orthogonale (symétrie d’arme `along global X` + matériau nodal) vers une figurine/créature high-detail puis un rendu d’ambiance atmosphérique nocturne guidant le regard par deux masses lumineuses latérales vers une silhouette sombre centrée.
- **Ce qui est prouvé :** `[OBSERVÉ]` Progression structurée 1) prop symétrique en vue ortho, 2) silhouette personnage lisible en valeur neutre avant texture, 3) composition environnementale à fort contraste premier plan éclairé / sujet à contre-jour. `[NON VÉRIFIÉ — MP4 ABSENT]` La fluidité du montage et les nœuds exacts du shader Blender de l’épée ne sont pas lisibles à cette résolution sans le `.mp4`.
- **Réutilisation dans KAMI :** Grille de workflow réutilisable pour le **Secteur 16 (Forge 3D)** et la **Chambre d’Émeraude** : valider la silhouette sur fond gris neutre (`45 %`) avant de l’insérer dans une scène nocturne à guidage lumineux latéral (`78 %`).

### `res_007` — Vortex de particules spirales autour d’une sphère centrale
- **Passage :** Bande `res_007_strip.jpg` (`15 %`, `45 %`, `78 %` sur `15,0 s`, `720×1280 @ 30 fps`, luminance très basse `19,3`, contours élevés `30,83`, mouvement `25,41`).
- **Technique observée :** Points discrets disposés le long de bras spiraux (motif phyllotaxique/angulaire régulier) passant du cyan en périphérie au magenta vers le centre, avec une sphère centrale sombre refringente/réfléchissant les motifs.
- **Ce qui est prouvé :** `[OBSERVÉ]` Lecture en profondeur obtenue sur fond noir `#111017` uniquement par variation de rayon des points et gradient angulaire bicolore. `[NON VÉRIFIÉ — MP4 ABSENT]` Pas de preuve directe sur le mouvement du fluide / rotation de la sphère sans le `.mp4`.
- **Réutilisation dans KAMI :** Rapprochement direct avec l’architecture `2lazzzy/jujutsukaisen` (`<key>.ts` + `.field.glsl` + `.look.glsl`) : remplacer des lumières coûteuses par des particules discrètes calibrées en rayon et couleur sur fond `#15133A` pour l’**Astrolabe** ou la **Planète Kami**.

### `res_008` — Pipeline IA concept multi-vues → maillage argile → scène château & chevalier
- **Passage :** Bande `res_008_strip.jpg` (`15 %` grille de 9 vues du même chevalier assis sous navigateur ; `45 %` maillage polygonal non lissé / viewport argile en gros plan sur l’armure ; `78 %` composition finale château gothique nocturne, chevalier agenouillé devant l’épée et papillons lumineux), `86,7 s`, `720×1280 @ 30 fps`, mouvement élevé `56,08`.
- **Technique observée :** Workflow complet en 3 étapes : génération d’une planche de cohérence multi-angles en amont (`15 %`), reconstruction 3D géométrique en blocs d’armure articulés (`45 %`), intégration dans une scène à échelle monumentale et particules diégétiques (`78 %`).
- **Ce qui est prouvé :** `[OBSERVÉ]` Enchaînement concret planche 2D multi-vues → blocage 3D dur → rendu final sombre à forte hiérarchie d’échelle (petit chevalier au premier plan, silhouette verticale du château derrière). `[NON VÉRIFIÉ — MP4 ABSENT]` L’outil exact visible dans la barre d’adresse floutée et les réglages image-to-3D ne peuvent être lus sans le `.mp4`.
- **Réutilisation dans KAMI :** Référence visuelle forte pour **KAMI BÊTA** (l’échelle entre un personnage au premier plan et le Château en contre-plongée, animée par de légères particules Washi/papillons) et discipline de production 3D (partir d’une feuille multi-angles cohérente avant tout maillage).

### `res_009` — Validation explicite avant action d’un agent mobile (`poki.bot`)
- **Passage :** Bande `res_009_strip.jpg` (`15 %` présentation mascotte `poki.bot` ; `45 %` titre *« C’est fini il gère tout »* ; `78 %` téléphone montrant une fenêtre de permission `Allow sending a message? / Continuing` superposée à la rédaction d’un SMS sur clavier AZERTY), `64,43 s`, `720×1280 @ 30 fps`, mouvement `48,2`.
- **Technique observée :** Patron UX de **porte de confirmation explicite avant effet de bord externe** : l’agent rédige le message dans le champ cible mais bloque l’envoi derrière un bandeau modal clair (`Allow sending a message?`).
- **Ce qui est prouvé :** `[OBSERVÉ]` Illustration concrète d’une étape d’approbation humaine dans une boucle d’agent autonome. `[NON VÉRIFIÉ — MP4 ABSENT]` Le reste de l’enchaînement audio et des limites techniques réelles sur iOS ne sont pas audibles/vérifiables sans le `.mp4`.
- **Réutilisation dans KAMI :** Confirme le garde-fou **KAMI Original** : aucune candidature ou message envoyé sans validation explicite de Joanna devant le texte préparé.

### `res_010` — **BLUELOCK ANIMATION CAP293** `[VÉRIFIÉ SUR MP4 ORIGINAL]`
- **Passage vérifié (`BLUELOCK ANIMATION CAP293 (ANIMATION).mp4`, `854×480 @ 30,00 fps`, `4 490` images, `149,67 s` vidéo / `149,75 s` audio, luminance `215,6`, contours `23,39`, mouvement `72,28`) :**
  - `00:00 → 00:36` (`res_010_grid.jpg`) : alternance entre dessin très épuré type genga/tie-down à fond blanc (`00:12`) et plans colorés à hachures d’ombrage sous stress (`00:36`, `00:48`).
  - `00:58 → 01:02` : course de profil (`#8 NE...`) portée par des lignes de vitesse horizontales continues sur fond blanc pur.
  - **`01:34.50 → 01:36.40`** ([`res_010_impact_burst.jpg`](./planches_temporelles/verifications_vague_01/res_010_impact_burst.jpg)) :
    1. `01:34.50` (`00:00.000` du burst) : extension arrière de tir avec large arc de vitesse diagonal en haut à gauche.
    2. **`01:34.60 – 01:34.70`** (`00:00.100 – 00:00.200`) : **cut d’impact noir 2 temps** (`#000000` plein écran + étoile verticale blanche/dorée → rayon et anneau magenta) créant une rupture maximale de luminance avant le retour sur pelouse verte.
    3. **`01:34.80 – 01:36.40`** (`00:00.300 – 00:01.900`) : **pose clé tenue (~1,6 s)** du personnage en accroupi bas, pendant que des **éclats d’encre noire et de couronne magenta** se fragmentent puis disparaissent en **3 paliers nets** (`01:34.90`, `01:35.00`, `01:35.10`).
  - `01:36` (sur grille) et `00:34.90–00:36.80` (détection `scene > 0.4` toutes les `0,167 s`) : coupures stroboscopiques espacées de ~5 images (`1/6 s`) et silhouette en contre-jour blanc intégral.
- **Ce qui est prouvé :**
  - `[VÉRIFIÉ]` Usage combiné : 1) écran noir bref + forme d’impact saturée entre deux poses, 2) dissociation entre une **pose clé immobile tenue** et un **calque d’FX dégressif sur 3 temps**.
- **Réutilisation dans KAMI :**
  - **KAMI Original (`TableLumineuse` & `PoseCle`) :** excellent cas concret pour illustrer la tenue d’une pose après impact sans sur-animer tout le personnage ; directement complémentaire du geste **« Prêter une image »** ([PR #128](https://github.com/Willtrah/kamicastle-site/pull/128)).
  - **Secteur 16 / Forge VFX :** reproduire l’écran d’impact bref (1–2 temps) + dissipation de fragments sur 3 pas plutôt qu’un fondu flou.

### `res_011` — Couronne florale procédurale à dégradé radiant (`Bloom`)
- **Passage :** Bande `res_011_strip.jpg` (`15 %`, `45 %`, `78 %` sur `42,12 s`, `720×1280 @ 30 fps`, luminance très élevée `201,2`, contours très bas `6,95`, mouvement calme `15,39`).
- **Technique observée :** Tore/anneau de lobes mous posés sur une tige souple unique sur fond pastel uniforme `#c9c6d9` ; motif de couleur concentrique rayonnant du cœur vers les pétales (cyan/bleu → vert → rose/magenta) avec variation d’éclairage doux sans contour dessiné.
- **Correction de classement :** `[OBSERVÉ]` Étiqueté à tort `Sakuga 2D` dans le manifeste auto : c’est une **étude 3D Cinema4D / shader à dégradés lisses et subsurface**.
- **Ce qui est prouvé :** `[OBSERVÉ]` Forte lisibilité en thème clair grâce à l’absence d’ombre portée lourde et au contraste chromatique concentré au cœur de l’anneau. `[NON VÉRIFIÉ — MP4 ABSENT]` Le cycle de déformation exact de la tige et des pétales sur `42,12 s` reste non vérifié sans le `.mp4`.
- **Réutilisation dans KAMI :** Référence chromatique et d’éclairage doux pour la dimension **Sanctuaire Sakura** (éviter les traits noirs épais sur des floraisons 3D douces, animer plutôt un glissement concentrique lent).

### `res_012` — **Bluelock 293 (Eoreh animation) : raccourci extrême & cuts blancs** `[VÉRIFIÉ SUR MP4 ORIGINAL]`
- **Passage vérifié (`Bluelock 293 yoichi isagi Last goal versus PXG.mp4`, `640×358 @ 30,00 fps`, `1 452` images, `48,40 s` vidéo / `48,46 s` audio, luminance `71,0`, contours `15,4`, mouvement `56,52`) :**
  - `00:00 → 00:28` (`res_012_grid.jpg`) : animatic noir/blanc/gris à trait franc (*« Eoreh animation »*) intercalé de plans terrain verts simples, misant sur la lisibilité immédiate des dossards et des plongées.
  - **`00:34.60 → 00:36.13`** ([`res_012_fine_burst.jpg`](./planches_temporelles/verifications_vague_01/res_012_fine_burst.jpg)) :
    1. `00:34.60 – 00:34.80` (`00:00.000 – 00:00.200`) : plongée vertigineuse du joueur #10 vers l’arrière, joueur plongeant en haut à droite avec traînée magenta.
    2. **`00:34.87`** (`00:00.267`) : **cut flash blanc total** séparant le plan large d’un gros plan de profil.
    3. **`00:34.93 – 00:35.33`** (`00:00.333 – 00:00.733`) : **tête fixe tenue (~400 ms)** avec **boucle nerveuse de traînée magenta aux yeux** seul élément animé (économie de dessin maximale, tension maximale).
    4. **`00:35.40`** (`00:00.800`) : second **flash blanc**, ouverture d’une **plongée en raccourci extrême** rythmée **en deux (`on 2s`, paires de tenues visibles à `00:35.60 / 00:35.67` = `66,7 ms`)**.
    5. **`00:35.80 – 00:35.87`** (`00:01.200 – 00:01.267`) : **explosion d’échelle du ballon vers la caméra** accompagnée de lignes de smear grises, suivie d’un **flash blanc de 2 temps (`00:35.93 – 00:36.00`)** avant de retomber sur le gros plan face caméra (`00:36.07`).
- **Ce qui est prouvé :**
  - `[VÉRIFIÉ]` Mécanique sakuga haute tension à faible coût graphique : **animatic en 3 valeurs (blanc / gris moyen / noir) + un seul accent magenta + flashs blancs d’1 à 2 temps + cadence « en deux » avec dilatation brutale d’échelle vers l’objectif**.
- **Réutilisation dans KAMI :**
  - Référence directe pour **Joanna Original (`PoseCle` / `TableLumineuse`)** et **Joanna Paper** : montrer qu’un rythme « en deux » (`12 ips`), une ligne d’yeux vibrante sur une pose tenue et un flash blanc d’1 image créent plus d’impact qu’un tracé hyper-rendu à 30 images uniques.

### `res_013` — Grappe sphérique irisée (`Bubble bath`)
- **Passage :** Bande `res_013_strip.jpg` (`15 %`, `45 %`, `78 %` sur `20,13 s`, `720×1280 @ 30 fps`, luminance `53,8`, contours `11,58`, mouvement `38,7`).
- **Technique observée :** Arrangement radial symétrique de sphères de diamètres étagés sur fond noir pur `#000000`, ombrage rasant type Fresnel mêlant vert acide, or chaud et magenta selon la normale de surface, avec contraction visible entre `15 %` et `45 %/78 %`.
- **Correction de classement :** `[OBSERVÉ]` Classé par erreur en `Sakuga 2D` dans le manifeste : c’est une **animation 3D procédurale de sphères / dégradés Fresnel**.
- **Ce qui est prouvé :** `[OBSERVÉ]` Séparation immédiate des plans de profondeur par taille relative et bascule chaud/froid sur bord rasant. `[NON VÉRIFIÉ — MP4 ABSENT]` Pas d’observation directe de la courbe de rebond ni des collisions entre sphères sans le `.mp4`.
- **Réutilisation dans KAMI :** Inspiration directe pour le shader d’**Orbe / Planète Kami** (accentuer le contraste chaud/froid sur le bord rasant Fresnel plutôt que sur l’aplat central).

### `res_014` — HUD tactique 3 voies & code synchronisé (`Python Auto Defense`)
- **Passage :** Bande `res_014_strip.jpg` (`15 %`, `45 %`, `78 %` sur `10,01 s`, `720×1280 @ 24,0 fps`, luminance `33,6`, contours `20,09`, mouvement `10,09`).
- **Technique observée :** Écran scindé verticalement :
  - Haut : jeu arcade à **3 couloirs numérotés `01 | 02 | 03`**, 3 tourelles en bas, cibles encadrées par un réticule carré `[ ]`, tirs/éclats rouges en `78 %`, télémétrie compacte en coin supérieur droit (`SCORE`, `COMBO`, `WAVE SPEED ↑`).
  - Bas : extrait VS Code live `auto_defense.py` montrant `for enemy in enemies: enemy.y += speed` puis `for turret in turrets: target = nearest_enemy(turret, enemies)`.
- **Correction majeure de fiche :** `[OBSERVÉ]` Le manifeste automatique avait rattaché `res_014` à `ASCII Rasterizer / art.py`. L’inspection visuelle de la bande prouve qu’il ne s’agit **ni d’ASCII art, ni de `art.py`**, mais d’un **mini-shooter 3 voies à ciblage automatique couplé à son code Python visible à l’écran**.
- **Ce qui est prouvé :** `[OBSERVÉ]` Mise en scène très pédagogique (« code exécuté en bas, effet tactique en haut ») à `24 ips` sur palette cyan/indigo sombre `#19232c`. `[NON VÉRIFIÉ — MP4 ABSENT]` La fluidité des projectiles et le lien visuel exact entre surlignage de ligne et tir ne sont pas vérifiables sans le `.mp4`.
- **Réutilisation dans KAMI :** Excellente grammaire d’écran partagé pour l’**Arsenal / Bibliothèque interactive de KAMI BÊTA** (ex. pour présenter les exercices *Bon Horror Engine* ou *Kiwi Lang* du Secteur 16 : boucle de code lisible en bas, résultat temps réel en haut).

### `res_015` — Sablier particulaire Pygame/NumPy (`Chrono Veil`)
- **Passage :** Bande `res_015_strip.jpg` (`15 %` code plein écran `chrono_veil.py` ; `45 %` et `78 %` écran scindé éditeur en haut + fenêtre `Architecture of Time` en bas montrant un sablier de particules bleu glacier entouré d’un anneau orbital et d’arcs latéraux), `31,7 s`, `720×1280 @ 30 fps`, luminance `32,8`, contours `17,75`, mouvement `17,27`.
- **Technique observée directement dans le code à l’écran (`chrono_veil.py`) :**
  - Moteur Python **Pygame + NumPy + math** calibré à `FPS = 60`, table de temps séquencée (`T_LOOP = 35.0`, `T_SA = 41.0`, `T_BLAST = 46.5`, `T_REBUILD = 49.5`), poids d’exposition séparés (`CO_SAND`, `GL_SAND`, `GL_STREAM`, `GL_STRUCT`, `GL_BURST`, `LINE_GLOW = 0.22`, `BLOOM_N1 / BLOOM_N2` en 1/4 de résolution).
  - Pile de compositing multi-modes : `BLEND_ADD = pygame.BLEND_RGB_ADD`, `BLEND_MULT`, `BLEND_MIN`, `BLEND_SUB`.
  - Palettes nommées directement lisibles : `Antique Gold & Champagne`, `Electric Blue & Cyan`, `Violet & Deep Purple`, `Emerald & Turquoise`, `Rose Gold & Crimson`, `Silver & Ice Blue`.
- **Ce qui est prouvé :**
  - `[OBSERVÉ]` Architecture exacte d’un rendu particulaire logiciel lumineux sans WebGL : précalcul `np.linspace` + halo bloom en passe basse résolution + compositing additif `BLEND_RGB_ADD` + tables de palettes typées.
  - `[NON VÉRIFIÉ — MP4 ABSENT]` La phase `T_BLAST` / `T_REBUILD` et la chute réelle des grains dans le col du sablier ne sont pas visibles sans les images correspondantes du `.mp4`.
- **Réutilisation dans KAMI :** Source directe de calibrage pour nos effets **Dimensions de Glace / Astrolabe / Château** (`BLOOM` en quart de résolution + séparation stricte cœur net `CO_*` / halo `GL_*` + palettes nommées cohérentes avec `KAMI` : *Antique Gold & Champagne*, *Silver & Ice Blue*, *Violet & Deep Purple*).

---

## 3. Récapitulatif des actions pour la suite (sans inventaire fictif)

1. **Vague suivante libre :** Vague 02 (`res_016` à `res_030`, planche `vague_02_temporelle.jpg`).
2. **Pour lever les `[NON VÉRIFIÉ — MP4 ABSENT]` de la Vague 01 (13 vidéos dont 1 doublon `res_003`≡`res_002`) :** télécharger le ZIP maître sur Drive (cf. `REPRISE_ARGON_COMPTE_2.md` §4-5) uniquement au moment de contrôler les animations/courbes temporelles continues, sans jamais relancer l’extraction des 105 sur les planches déjà livrées.
3. **Corrections signalées pour le futur `MATRICE_EXTRACTION_105_VIDEOS.md` :**
   - `res_003` = doublon SHA-256 strict de `res_002`.
   - `res_004`, `res_011`, `res_013` ne sont **pas** du Sakuga 2D mais des études géométriques / 3D procédurales.
   - `res_014` n’est **pas** un rasterizer ASCII `art.py` mais un mini-shooter tactique Python 3 voies couplé à son code.
