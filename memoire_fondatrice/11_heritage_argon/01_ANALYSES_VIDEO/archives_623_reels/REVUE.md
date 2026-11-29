# Revue des médias Higgsfield de la BÊTA « Château de papier »

12 novembre 2026. Revue faite en lecture seule : aucune génération lancée, aucun outil Higgsfield qui crée, modifie, téléverse ou achète n'a été appelé. Seul `show_generations` (lecture de l'historique) a servi.

## Ce qui a été fait

- Historique lu : **26 vidéos** (type `video`, only_completed) et **2 images** (type `image`). Une 3e image, `b958d72e` (l'atelier « Bureau »), n'apparaît pas dans l'historique image : elle n'est connue que comme image de départ et de fin de la vidéo `3bc6238a`. Je l'ai téléchargée depuis l'URL inscrite dans ces paramètres.
- Les 29 fichiers sont dans `C:/Users/SaidiFamily/Desktop/Armes du site ultime/Higgsfield/generations/`, nommés `<date>_<identifiant>.mp4|.png`. Chaque taille a été comparée au `Content-Length` du serveur : **les 29 fichiers sont complets**. Les 17 fichiers déjà présents avaient la bonne taille, les 12 manquants ont été téléchargés avec `curl.exe --retry 6 -C - -L`.
- Les planches sont dans `petit-dejeuner/higgsfield/planches/` :
  - `<date>_<id8>_planche.jpg` : 12 images réparties sur toute la durée, en grille 4 × 3, 320 px de large par image ;
  - `<date>_<id8>_premiere_derniere.jpg` : la première et la dernière image côte à côte ;
  - `<date>_<id8>_image.jpg` : les images fixes réduites à 1280 px ;
  - quelques planches de contrôle : `20261112_4e62b50c_fin_2ips.jpg` (orbite à 2 images par seconde), `20261111_1c65c57e_portes_2ips.jpg` (ordre d'ouverture des portes), `20261111_a9258ba1_diff_0s_4s.jpg` (différence amplifiée de la boucle d'attente), `portes_premiere_derniere_groupe.jpg` (les 6 gros plans de portes) ;
  - `refs_blender/` : des vues extraites pour la modélisation (profil, dos, autre profil, vue de dessus, porte principale).
- Les fichiers sans préfixe de date (`1a661ac7_planche.jpg`, `*_zoom_*.jpg`, `image_*.jpg`) dataient d'une passe précédente. Je les ai laissés en place.
- Toutes les vidéos sont en 24 images par seconde, sans audio, sauf indication contraire. Seedance 2.0 ajoute 1 image : les clips de 8 s durent 8,04 s (193 images), ceux de 10 s 10,04 s (241 images), ceux de 15 s 15,04 s (361 images).

### Mesure des raccords de boucle (première image contre dernière)

| Média | PSNR (dB) | SSIM | Lecture |
| --- | --- | --- | --- |
| 4e62b50c orbite v2 | 40,6 | 0,950 | raccord quasi parfait |
| 3bc6238a bureau | 40,4 | 0,980 | raccord quasi parfait (début et fin sur la même image) |
| a9258ba1 attente château | 30,7 | 0,864 | léger saut (lumière qui respire, petite dérive) : fondu de 0,5 s |
| ef015aba Nexus | 28,7 | 0,959 | bon (la pluie diffère, la structure est identique) |
| 1a661ac7 Nuit | 28,4 | 0,957 | bon pour le décor, étoiles tournées et une étoile filante en vol : fondu de 0,75 s |
| e924e7df Sakura 1080p | 26,3 | 0,906 | pétales absents au début, nombreux à la fin : fondu de 1 s |
| 50bd6364 Glace 1080p | 24,3 | 0,874 | flocons différents : fondu de 0,75 s |
| db14d61f Glace 720p | 21,6 | 0,844 | moyen |
| de3a42d0 Sakura 720p | 19,9 | 0,886 | **cassé** : le soleil se lève pendant le clip |
| df852fc4 orbite v1 | 18,5 | 0,567 | **cassé** : le château ne revient pas au même angle |

Les deux seules boucles vraiment propres ont été générées avec la même image en départ et en fin (`3bc6238a`, et `ef015aba` sur la structure). C'est la méthode à garder pour toute boucle future.

### Poids web estimés (essais réels sur ce PC)

- Une image de l'orbite en WebP qualité 70 pèse environ 14 Ko à 960 px de large et 9 Ko à 640 px. Une image du dépliage pèse environ 15 Ko à 960 px.
- La boucle Nuit, 8 s en H.264 à 1280 × 720 (CRF 28, preset slow), pèse 199 Ko.

## Tableau par média

Liens : tous les `rawUrl` commencent par `https://d8j0ntlcm91z4.cloudfront.net/user_3LujTR4i7wc9tHuhyYvJfiXPQ5N/`. Seule la fin du lien est notée ci-dessous.

### Château (image de référence et vidéos tirées d'elle)

| Média | Prompt (résumé) | Durée, résolution | Fin du rawUrl | Jugement | Verdict | Usage dans la BÊTA |
| --- | --- | --- | --- | --- | --- | --- |
| **bf4b1123** image (nano_banana_2) | Château pop-up de papier sur le disque d'une table lumineuse, réglette à tenons, six portes de couleurs différentes, toits vermillon et bleu nuit, étoiles et lune sur tiges, vue de trois quarts | 2752 × 1536 | `hf_20261111_123713_bf4b1123-….png` | Papier, grain et palette très fidèles (ivoire, kraft, vermillon, bleu nuit, halo ambre). Défauts : **7 portes visibles et non 6** (la porte verte de la haute tour centrale en plus). La réglette montre deux tenons cylindriques et une bille, pas « un rond entre deux rectangles ». Le fond montre un vrai bureau gris, pas un aubergine uni. Aucune lettre. | **Garder** | 1) Référence principale de modélisation Blender : silhouettes, hauteurs relatives, nombre de créneaux, forme des portes en arc, tiges des étoiles. 2) Image fixe de secours provisoire (sans WebGL, mouvement réduit) en attendant le rendu Blender. 3) Image d'attente (poster) des vidéos du château, car plusieurs vidéos finissent ou commencent exactement sur elle. Dans Blender, corriger la réglette (rond entre deux rectangles) et décider du sort de la 7e porte (fenêtre décorative). |
| **89b601b9** dépliage | La feuille ivoire se déplie en château pop-up, murs puis tours, toits puis étoiles. Caméra fixe. Image de fin = bf4b1123 | 10,04 s, 1920 × 1080 | `hf_20261111_123814_89b601b9-….mp4` | Excellent. Montée lisible pièce par pièce, caméra stable, aucun texte, dernière image identique à la référence. La feuille de départ est grise ou kraft sombre, pas ivoire. Tout se joue entre 0,4 s et environ 7,5 s, puis l'image reste fixe. | **Garder** | **Entrée du site** (« le château se déplie, 2 à 3 s, passable »). Option A : vidéo de 0,4 à 7,5 s accélérée 2,5 fois (environ 2,8 s), H.264 1280 × 720, poster = bf4b1123. Option B, défilement ou glisser : 48 images à 960 × 540 en WebP q70 (environ 0,7 Mo), 32 images à 640 px sur téléphone (environ 0,3 Mo). En mouvement réduit : la dernière image seule. |
| **4e62b50c** orbite v2 | Orbite de 360° en 15 s, vitesse demandée constante. Départ = bf4b1123 | 15,04 s, 1920 × 1080 | `hf_20261112_094931_4e62b50c-….mp4` | Très bon. Château stable, dos crédible (murs kraft, une porte rose, une porte orange sur le flanc), retour exact à l'angle de départ (PSNR 40,6 dB). **Vitesse non constante** : quasi immobile de 0 à environ 2,5 s et de 11,5 à 15 s. La rotation utile va d'environ 3 s à 11,5 s (estimation sur la planche à 2 images par seconde). Le fond d'atelier tourne avec le château, ce qui se lit comme un plateau tournant. | **Garder** (le meilleur média du lot) | **« On tourne autour du château » au glisser.** Garder 3 à 11,5 s et réindexer les images à pas d'angle égal (repérage à l'œil sur 8 angles clés, ou repères manuels). Bureau : 72 images, une tous les 5°, 960 × 540 WebP q70, environ 1 Mo. Téléphone : 48 images en recadrage 4:5 centré sur le château (864 × 1080, ramené à 640 × 800), environ 0,5 Mo. Les vues de profil et de dos (`refs_blender/orbite_5.5s.png`, `7.5s`, `9.25s`) servent de référence Blender. |
| **df852fc4** orbite v1 | Plateau tournant de 360°, 15 s | 15,04 s, 1920 × 1080 | `hf_20261111_124209_df852fc4-….mp4` | Rotation correcte, mais angle final décalé (SSIM 0,57) et dos du château un peu différent de la v2. Remplacée par 4e62b50c. | **Écarter** (référence Blender secondaire seulement) | Contrôle croisé des faces arrière si un doute subsiste dans la v2. |
| **5ae8a80e** descente | Vue de dessus qui descend jusqu'au trois quarts, château fixe. Fin = bf4b1123 | 10,04 s, 1920 × 1080 | `hf_20261111_125001_5ae8a80e-….mp4` | Beau mouvement en spirale, lumière du disque superbe, dernière image identique à la référence. La vue de dessus n'est pas orthographique (toits écrasés en triangles) et le château y paraît plus étalé. | **Garder** | 1) Variante d'entrée au défilement : la caméra « descend sur la table » pendant que l'on fait défiler la page, 60 images à 960 px (environ 0,9 Mo). Ne l'utiliser que si l'entrée par dépliage n'est pas retenue : ne pas cumuler les deux. 2) Plan au sol approximatif pour Blender (`refs_blender/plan_dessus_0s.png`) : disposition des tours d'angle et de la cour, à recouper avec la vue de face. |
| **a9258ba1** attente | Boucle d'attente : étoiles qui se balancent, lumière qui vacille, château immobile. Départ et fin = bf4b1123 | 8,04 s, 1920 × 1080 | `hf_20261111_134931_a9258ba1-….mp4` | Château bien fixe. Mouvements très discrets (étoiles, respiration de la lumière). La différence amplifiée montre une légère variation globale et de fins contours : petite dérive. Pas de drapeaux, alors que le prompt en demandait. | **Garder** | **Boucle d'accueil de secours** prévue par BETA_DIRECTION, pour un téléphone sans WebGL ou un PC faible : 1280 × 720 H.264, fondu de 0,5 s au raccord, environ 200 à 400 Ko (estimation d'après l'essai Nuit). Se met en pause avec « Pause », en mouvement réduit et onglet caché. Poster = bf4b1123. |
| **1c65c57e** six portes | Les six portes s'ouvrent l'une après l'autre, la lumière en sort. Départ = bf4b1123 | 10,04 s, 1920 × 1080 | `hf_20261111_125613_1c65c57e-….mp4` | Château et caméra fixes. Six portes s'ouvrent, la porte verte du haut reste fermée, ce qui confirme qu'il y a 6 portes « vraies ». Ordre observé (à vérifier image par image) : bleue centrale vers 0,5 s, verte en bas à gauche vers 3,5 à 4 s, rose en bas à droite vers 4 à 4,5 s, orange centrale vers 5 à 5,5 s, sarcelle vers 6 à 6,5 s, jaune vers 7 à 7,5 s. La lumière intérieure arrive tard (après 6 s). | **Garder avec recadrage** (par masques) | **Survol et focus des portes** : le château étant fixe, on découpe pour chaque porte un petit rectangle autour d'elle et on joue seulement ses images d'ouverture (8 à 12 images, 160 à 240 px), posées sur l'affiche fixe. Coût : environ 6 × 12 petites images, moins de 150 Ko en tout. Donne aussi la liste des 6 portes à nommer dans Blender (`porte_vigie`, etc.). |
| **9d48f8e3** plongée dans la porte | La caméra avance vers la porte principale, la traverse et finit dans une lumière blanche chaude. Départ = bf4b1123 | 10,04 s, 1920 × 1080 | `hf_20261111_140959_9d48f8e3-….mp4` | Très bon. La porte bleue du bloc kraft s'entrouvre en lumière, la caméra y entre et l'image finit en blanc chaud uni, presque la couleur `--b-papier`. Aucun texte. | **Garder** | **Transition « ouvrir une feuille de travail »** : l'image blanche chaude se fond dans la feuille claire. Version courte : 3 à 10 s accélérée 2,5 fois (environ 2,8 s), ou 36 images au glisser. Par couleur, cela correspond au **pont-levis** (porte bleue centrale). Utilisable aussi comme transition générique tant que les autres portes n'ont pas la leur. |
| **9c280f95** repli | Le château se replie à plat, toits, tours puis murs. Départ = bf4b1123 | 10,04 s, 1920 × 1080 | `hf_20261111_153904_9c280f95-….mp4` | Bon repli progressif et caméra fixe. Il finit sur un tas de pièces à plat, pas sur une feuille unique ivoire, et ne raccorde donc pas avec la première image de 89b601b9. | **Garder avec recadrage** (temporel) | **Changement de dimension, temps 1 « le château se défait »** : 0 à 8 s accélérée 3 fois (environ 2,7 s), puis fondu vers le dépliage de l'autre dimension. Aujourd'hui seul le château Nuit existe en vidéo : en attendant, enchaîner repli, fondu du ciel, dépliage. |

### Gros plans de portes (image de référence = bf4b1123)

| Média | Prompt (résumé) | Durée, résolution | Fin du rawUrl | Jugement | Verdict | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| **b8bddf0f** « atelier » | Aile d'atelier à grande verrière, la porte bleue s'ouvre | 8,04 s, 1920 × 1080 | `hf_20261112_063633_b8bddf0f-….mp4` | Très beau : kraft fibreux, porte bleu-gris qui pivote, lumière chaude au sol, caméra fixe. **Pas de verrière** : c'est en réalité la porte bleue du bloc kraft central (celle du pont-levis), pas une aile d'atelier. | **Garder** | Gros plan d'ouverture de la **porte bleue** (pont-levis), à enchaîner avec 9d48f8e3, ou en version courte de 2 s (images de 1,5 à 5 s). Surtout, c'est **le gabarit de cadrage** à réutiliser pour les 5 autres portes (voir les prompts plus bas). |
| **fec2685d** chambre | Clé d'or qui tourne dans la serrure d'une porte de tourelle, la porte s'entrouvre | 8,04 s, 1920 × 1080 | `hf_20261112_070640_fec2685d-….mp4` | Charmant : la clé arrive, tourne, la porte s'ouvre en deux battants sur la lumière. **Faute de continuité** : une fois la porte ouverte, la clé reste suspendue en l'air à l'endroit de l'ancienne serrure (dès 6 s environ). C'est une clé de remontoir, pas une clé de porte : ça passe. | **Garder avec recadrage** (temporel) | **Transition de la Chambre (porte à serrure, privée)** : garder 0,5 à 5,8 s environ, puis fondu vers le blanc chaud avant que la clé flotte. Version de 2,5 s accélérée, 1280 × 720. Peut aussi servir d'animation du verrou de la chambre privée. |
| **d7573b51** observatoire | Une coupole s'ouvre, une planète à anneaux monte sur un fil | 8,04 s, 1920 × 1080 | `hf_20261112_065819_d7573b51-….mp4` | Bien. La coupole posée devant le château s'ouvre, la planète monte et tourne doucement, caméra fixe. La coupole est posée sur la réglette, ce qui n'est pas logique, et la planète a l'air en bois. | **Garder avec recadrage** | **Transition de l'Observatoire** : recadrer au centre (environ 60 % de la largeur, la coupole et la planète). 0 à 4 s accélérée, poster = dernière image. |
| **d53b599e** mur | Petit projecteur sur trépied qui s'allume et projette sur un mur ivoire | 8,04 s, 1920 × 1080 | `hf_20261112_065003_d53b599e-….mp4` | L'ambiance est là (cône de lumière, tache ronde), mais l'éclairage est incohérent : l'objectif regarde vers la gauche, la lumière sort à l'arrière vers la droite, et elle ne frappe aucun mur (tache en l'air). Le château du fond est redessiné (murs blancs, porte sarcelle). | **Garder avec recadrage**, idéalement à refaire | Transition du **Mur** en ne gardant que la moitié droite (le faisceau et la tache) pour masquer le projecteur, puis fondu vers le Mur des œuvres. À refaire si une génération se libère. |
| **2f0a6849** vigie | Tour de guet à lanterne, petite porte rouge qui s'ouvre | 8,04 s, 1920 × 1080 | `hf_20261112_062851_2f0a6849-….mp4` | Raté : pas de tour de guet, pas de lanterne. Une petite porte orange entre deux tours s'entrouvre à peine, le cadrage est confus et sans sujet clair. | **À refaire** | Aucun usage tel quel. |
| **6d8d6872** pont-levis | Le pont-levis de la porte du château s'abaisse | 8,04 s, 1920 × 1080 | `hf_20261112_071638_6d8d6872-….mp4` | Raté : pas de gros plan, château redessiné (plus large, tours ajoutées), « pont » minuscule qui ne fait presque rien. | **Écarter** | Inutile : le pont-levis est déjà couvert par b8bddf0f et 9d48f8e3. |

### Ciels des gélatines (dimensions)

| Média | Prompt (résumé) | Durée, résolution | Fin du rawUrl | Jugement | Verdict | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| **1a661ac7** Nuit | Collines indigo et violettes, lune pâle en haut à droite, étoiles sur fils, une étoile filante, lueur ambre | 8,04 s, 1920 × 1080 (std) | `hf_20261111_130931_1a661ac7-….mp4` | Très bon. Papier et palette justes, ligne d'horizon basse, tiers inférieur sombre et calme, lune en haut à droite. Plusieurs étoiles filantes passent au lieu d'une seule, et les étoiles pivotent sur leur fil. | **Garder** | **Boucle de fond de la gélatine Nuit (par défaut)** : 1280 × 720 H.264 CRF 28 (199 Ko mesurés), fondu de 0,75 s au raccord (pas d'aller-retour, sinon l'étoile filante reculerait). Version 1920 pour les grands écrans si le poids le permet. Poster = première image. |
| **50bd6364** Glace 1080p | Montagnes de papier bleu et blanc, aurore en rubans de calque turquoise, flocons, cristaux sur les bords | 8,04 s, 1920 × 1080 (std) | `hf_20261112_074759_50bd6364-….mp4` | Belle matière, aurore réussie. Défauts : **gros flocon en haut au centre**, qui tombera sur la flèche du château. Les montagnes remplissent le tiers inférieur au lieu de le laisser sombre, et un cristal est caché derrière les montagnes au centre. | **Garder avec recadrage**, à refaire de préférence | Boucle de la gélatine Glace en attendant mieux : recadrer en montant légèrement l'image (zoom de 1,15 calé vers le bas) pour sortir le flocon central, ou poser le château plus bas. Fondu de 0,75 s. |
| **db14d61f** Glace 720p (fast) | Même prompt, modèle rapide | 8,04 s, 1280 × 720 | `hf_20261111_132055_db14d61f-….mp4` | Plus chargé : montagnes au premier plan, gros flocons en bas au centre, 720p. | **Écarter** | Remplacé par 50bd6364. |
| **e924e7df** Sakura 1080p | Vallée de collines roses et prune, branches de cerisier sur les bords, pétales, soleil bas | 8,04 s, 1920 × 1080 (std) | `hf_20261112_080125_e924e7df-….mp4` | Bon. Branches en haut à gauche et à droite, **soleil au centre**, qui fera un halo naturel derrière le château. Tiers inférieur sombre. Collines un peu « vectorielles » (dégradés lisses, peu de grain). Ciel clair : contraste fort avec l'atelier sombre, à doser. | **Garder** | **Boucle de la gélatine Sakura** : fondu de 1 s au raccord (pétales). Centrer le château sur le soleil. 1280 × 720 H.264. |
| **de3a42d0** Sakura 720p (fast) | Même prompt, modèle rapide | 8,04 s, 1280 × 720 | `hf_20261111_133013_de3a42d0-….mp4` | Le soleil se lève pendant le clip, donc pas de boucle possible. 720p. | **Écarter** | Aucun. |
| **26db0ba4** image Nexus | Vide sombre, grille en perspective, colonnes de petites marques lumineuses blanches froides | 2752 × 1536 | `hf_20261111_125458_26db0ba4-….png` | Très réussi en papier : bandes et grille découpées, confettis lumineux. **Pas de glyphes** (des marques abstraites, comme demandé), et un cadre de papier visible à environ 6 % des bords. | **Garder avec recadrage** | **Image fixe de secours de la gélatine Nexus** (sans WebGL, mouvement réduit). Recadrer à l'intérieur du cadre, ou garder le cadre comme « fenêtre ». Le château en glyphes reste rendu à l'exécution. |
| **ef015aba** Nexus boucle | Les colonnes de marques tombent comme une pluie, la grille pulse. Départ et fin = 26db0ba4 | 8,04 s, 1920 × 1080 | `hf_20261111_133948_ef015aba-….mp4` | Stable, bon raccord (SSIM 0,96), tiers inférieur calme. Même cadre de papier visible. Ce sont des marques, pas des caractères : conforme au prompt, mais pas encore au contrat « la pluie est faite de glyphes ». | **Garder avec recadrage** | **Fond de la gélatine Nexus** derrière le château en glyphes rendu par three.js, ou boucle de secours sans WebGL. Recadrer au cadre intérieur. Si la pluie de glyphes est rendue en temps réel, n'en garder que le fond (première image). |
| **b958d72e** image Bureau | Atelier de jour en papier, grande fenêtre, table lumineuse inclinée, lampe, étagères (référence à l'image de départ de 3bc6238a) | 2688 × 1520 | `hf_20261112_072909_b958d72e-….png` | Très joli, calme, papier crédible. Lumière de jour grise et beige, très différente de l'atelier de nuit : cohérent pour le Bureau, « le calme ». Croquis de lièvres au mur, sans lettres. | **Garder** | **Fond fixe de la gélatine Bureau** (le contrat dit : aucun mouvement de fond). WebP 1920 et 1280. |
| **3bc6238a** Bureau boucle | Poussière dans la lumière, une feuille se soulève et retombe. Départ et fin = b958d72e | 8,04 s, 1920 × 1080 | `hf_20261112_073536_3bc6238a-….mp4` | Raccord excellent (40 dB), mouvement à peine visible. | **Garder avec réserve** | BETA_DIRECTION interdit tout mouvement de fond pour le Bureau. À ne proposer qu'en option si le propriétaire assouplit la règle ; sinon seule l'image b958d72e sert. |

### Pantin et table lumineuse

| Média | Prompt (résumé) | Durée, résolution | Fin du rawUrl | Jugement | Verdict | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| **24aff9a1** marche | Pantin de papier à attaches de laiton, marche sur place, de profil | 8,04 s, 1920 × 1080 | `hf_20261111_143624_24aff9a1-….mp4` | Hors sujet : mannequin d'artiste en bois en 3D, pas en papier, fond bordeaux. Bras levé incohérent, le corps pivote vers la caméra. Rien à voir avec le pantin de Kami (cheveux noirs, haut rouge, short bleu, collant rayé). | **Écarter** | Aucun. Le pantin doit venir du dessin du site (jeu Pose clé) et de Blender. |
| **51b409c4** assemblage | Les pièces d'un pantin glissent depuis les bords et s'attachent par des attaches de laiton, vue de dessus | 10,04 s, 1920 × 1080 | `hf_20261111_151350_51b409c4-….mp4` | Ombre chinoise brune sur disque lumineux, jolie lumière. Mais les pièces se multiplient (5 au départ, une douzaine à la fin) et l'anatomie finale est incohérente (trois membres du même côté). | **Écarter** | Au mieux, une référence d'ambiance pour un écran de chargement « ombre chinoise ». |
| **025beb21** allumage | Disque lumineux et réglette, la lumière s'allume, une feuille est posée sur les tenons | 8,04 s, 1920 × 1080 | `hf_20261112_081653_025beb21-….mp4` | L'allumage (0 à 3 s) est beau, mais il n'y a **pas de réglette** : une douzaine d'épingles plantées partout. **Des mains humaines** apparaissent et la feuille posée n'est pas perforée. | **Écarter** | À refaire (prompt plus bas). |
| **cb7b0f47** feuilles feuilletées | Feuilles de calque feuilletées sur la table, formes visibles par transparence | 8,04 s, 1920 × 1080 | `hf_20261112_083340_cb7b0f47-….mp4` | Vue oblique au lieu de la vue de dessus demandée, feuilles sans perforations, formes abstraites (lune, soleil, puis formes vagues). L'effet de calque est joli. | **Écarter** | Référence d'ambiance pour la transition « pelure d'oignon », qui se fait mieux en CSS. |
| **1db13298** feuilles qui s'empilent | Feuilles d'animation perforées qui arrivent des bords et s'empilent | 8,04 s, 1920 × 1080 | `hf_20261112_085225_1db13298-….mp4` | Vue oblique, pas de table lumineuse (sol kraft sous un projecteur), feuilles non perforées et aquarellées en vert et bleu. La pile finale est propre. | **Écarter** | Aucun dans la direction actuelle. |

## Bilan

- Garder : **bf4b1123, 89b601b9, 4e62b50c, 5ae8a80e, a9258ba1, 9d48f8e3, b8bddf0f, 1a661ac7, e924e7df, b958d72e** (10).
- Garder avec recadrage : **1c65c57e** (masques par porte), **9c280f95** (temporel), **fec2685d** (temporel), **d7573b51**, **d53b599e**, **50bd6364**, **26db0ba4**, **ef015aba** (8). **3bc6238a** est gardé avec réserve.
- À refaire : **2f0a6849** (vigie).
- Écarter : **df852fc4, 6d8d6872, db14d61f, de3a42d0, 24aff9a1, 51b409c4, 025beb21, cb7b0f47, 1db13298** (9).

### Proposition de correspondance porte et couleur (à confirmer avec la matrice de parité)

Selon l'image bf4b1123 et l'ordre observé dans 1c65c57e, les 6 portes qui s'ouvrent sont : bleu-gris en bas au centre (bloc kraft), verte en bas à gauche, rose en bas à droite, orange au centre (kraft), sarcelle à droite au milieu, jaune à gauche au milieu. La 7e, verte en haut de la grande tour, reste fermée : elle devient une fenêtre décorative. Pont-levis = porte bleu-gris en bas au centre, ce qui est cohérent avec b8bddf0f et 9d48f8e3. Les 5 autres attributions sont libres. Je n'en impose aucune : c'est au propriétaire de décider.

### Plan de montage suggéré (aucun fichier écrit dans le dépôt)

1. Entrée : 89b601b9 accélérée, ou 5ae8a80e au défilement (une seule des deux).
2. Exploration : 4e62b50c au glisser (72 ou 48 images), et 1c65c57e découpée en masques pour le survol des portes.
3. Ouverture d'une porte : gros plan propre à la porte (b8bddf0f, fec2685d, d7573b51, d53b599e recadrée), puis 9d48f8e3 (ou un fondu vers le blanc chaud) qui se fond dans la feuille claire.
4. Changement de dimension : 9c280f95 accélérée, fondu du ciel (1a661ac7, 50bd6364, e924e7df, ef015aba, ou b958d72e fixe), puis dépliage.
5. Secours : a9258ba1 en boucle, ou bf4b1123 fixe ; pour chaque gélatine, la première image de son ciel.

## Ce qui manque encore

1. **Les gros plans des portes vigie et atelier**, et une série cohérente : aujourd'hui seuls la porte bleue, la chambre, l'observatoire et le mur (moyen) ont le leur, et pas au même cadrage.
2. **Le pantin de Kami en papier** (marche de profil en boucle) : rien d'utilisable. À faire de préférence dans Blender à partir du dessin du site. Si Higgsfield sert, il faudra l'accord du propriétaire pour envoyer le dessin du pantin, et je ne sais pas si ce dessin est une œuvre de Joanna : à vérifier avant tout envoi.
3. **Les châteaux propres à chaque dimension** (décision du 12 novembre) : palais de cristal (Glace), temple sous les cerisiers (Sakura), atelier calme (Bureau). Ils manquent comme références de modélisation et comme images fixes de secours. Le château de lettres (Nexus) se fait à l'exécution.
4. **Une planche de vues de face, profil, dos et dessus** du château de référence, plus proche de l'orthographique, pour Blender.
5. **L'allumage de la table** avec la bonne réglette (un rond entre deux rectangles), sans épingles ni mains.
6. **Un ciel Glace propre** (rien en haut au centre, tiers inférieur sombre).
7. **Un repli qui finit sur une feuille unique**, pour boucler parfaitement avec le dépliage. Cela demande d'utiliser la première image de 89b601b9 comme image de fin, donc un téléversement : à décider par le propriétaire.
8. **Le signe de fusion** : deux anneaux de laiton en papier découpé (image fixe).

Rappel : le compte a 10 crédits payants à ne jamais entamer, et l'illimité ne fonctionne pas depuis cette session. Les prompts ci-dessous sont **prêts à coller par le propriétaire**, au moment et dans l'outil qu'il choisira. Je n'ai rien lancé.

## Prochaines générations proposées (anglais, prêtes à coller)

Suffixe de style commun, identique aux générations précédentes. Il est déjà inclus dans chaque prompt.

> layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark

Méthode de boucle à garder : générer d'abord une image fixe, puis la vidéo avec cette image en `start_image` **et** en `end_image`. Les deux seules boucles propres du lot ont été faites ainsi.

### P1. Planche de vues du château (image, nano_banana_2, 16:9, image de référence bf4b1123), priorité haute pour Blender

```
Orthographic turnaround sheet of the reference paper pop-up castle, four views side by side on a plain dark aubergine background with even soft light: front view, left side view, back view, top view. Same castle, same proportions, same colours, same six coloured arched doors, same paper stars and moon on thin wires, camera perfectly level for the three elevations and straight down for the top view, no perspective distortion, views aligned on a common ground line. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P2. Série de gros plans de portes au cadrage de b8bddf0f (vidéo seedance_2_0, 8 s, 16:9, image de référence bf4b1123). Une génération par porte : remplacer `[COLOUR]` et `[POSITION]`

Valeurs pour `[COLOUR]` et `[POSITION]` : `green` et `at the bottom left of the front wall`, `dusty pink` et `at the bottom right of the front wall`, `orange` et `in the centre of the kraft keep`, `teal` et `in the right inner tower`, `mustard yellow` et `in the left inner tower`.

```
Close-up of the [COLOUR] arched paper door [POSITION] of the reference paper castle, framed straight on at door height like a doorstep shot, the door filling the centre third of the frame. The door swings slowly open on its left hinge and warm amber light pours out across the floor. Fixed locked camera from the first to the last frame, the castle wall does not move or change, very dark aubergine background. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P3. Vigie (vidéo seedance_2_0, 8 s, 16:9, image de référence bf4b1123), remplace 2f0a6849

```
Close-up of the tallest tower of the reference paper castle seen as a watchtower: a small cut-paper lantern hangs beside its arched door and glows softly. The door swings open and warm light pours out, the lantern sways once and settles. Fixed locked camera from the very first frame, tower centred, nothing else in the castle changes, very dark aubergine background. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P4. Projecteur du Mur (vidéo seedance_2_0, 8 s, 16:9, image de référence bf4b1123), remplace d53b599e

```
Close-up of a small cut-paper film projector on a paper tripod beside the reference paper castle, its lens clearly pointing to the right. The projector switches on, a soft cone of light leaves the front lens and lands as a bright rectangle on a blank ivory paper wall standing on the right side of the frame. Light comes only out of the lens. Fixed locked camera throughout, very dark aubergine background. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P5. Allumage de la table (vidéo seedance_2_0, 6 à 8 s, 16:9, sans référence), remplace 025beb21

```
Top-down view, fixed locked camera. A round animation light table disc in a dark studio at night, with a single registration peg bar at the bottom edge: one round peg between two flat rectangular pegs, nothing else on the disc, no pins, no hands, no people. The light under the disc fades on slowly from dark to a warm amber glow and then stays still. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P6. Ciel Glace v2, d'abord l'image (nano_banana_2, 16:9, 2k), puis la boucle (seedance_2_0, 8 s, départ = fin = cette image)

Image :

```
Cut-paper ice landscape backdrop: low small mountains of blue and white paper only along the horizon, an aurora made of translucent turquoise tracing-paper ribbons across the upper sky, two small paper ice crystals only at the far left and far right edges. Horizon at about 58% of the height; the upper centre is open sky with nothing hanging in it; lower third and centre calm, dark and almost empty; no castle, no building, no character. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

Boucle :

```
Seamless loop: the translucent aurora ribbons ripple slowly, a few small paper snowflakes drift down at the edges, the mountains do not move. Locked camera, lower third stays calm and dark. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P7. Châteaux par dimension (image, nano_banana_2, 16:9, 2k, image de référence bf4b1123). Un par dimension, références de modélisation et affiches de secours

Glace :

```
The same storybook pop-up castle rebuilt as a crystal palace of pale blue, white and translucent tracing paper, faceted ice-like towers instead of conical roofs, standing on the round glowing disc of an animator's light table, same overall footprint and silhouette height, the six small arched doors in exactly the same positions and the same colours as the reference, cold blue light from below, three-quarter view from slightly above, deep aubergine-black background, no people. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

Sakura :

```
The same storybook pop-up castle rebuilt as a small temple under cherry trees, curved layered paper roofs in plum and pink, cut-paper cherry blossom branches arching over it, standing on the round glowing disc of an animator's light table, same overall footprint and silhouette height, the six small arched doors in exactly the same positions and the same colours as the reference, soft pink light from below, three-quarter view from slightly above, deep aubergine-black background, no people. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

Bureau :

```
The same storybook pop-up castle rebuilt as a calm animator's workshop building of grey and kraft card, flat roofs with small skylights, a tiny drawing desk visible through a large window, standing on the round glowing disc of an animator's light table, same overall footprint and silhouette height, the six small arched doors in exactly the same positions and the same colours as the reference, neutral white work light from below, three-quarter view from slightly above, deep aubergine-black background, no people. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P8. Signe de fusion (image, nano_banana_2, 1:1)

```
Two interlocking rings cut from brass-coloured paper, like the brass paper fasteners of an articulated paper puppet, lying on a dark aubergine sheet, soft warm light from below, centred, plenty of empty space around. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

### P9. Pantin de Kami (à ne lancer qu'avec l'accord du propriétaire sur la référence)

Image de référence du pantin, nano_banana_2, 16:9 (sans image envoyée, d'après la description de BETA_DIRECTION) :

```
Side view of a flat cut-paper articulated puppet girl standing on a plain very dark aubergine background: black paper hair with a red ribbon, red top, navy blue shorts, striped tights, brown boots, small brass paper fasteners visible at shoulders, elbows, hips and knees, full body centred, soft shadow under the feet. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

Marche en boucle, seedance_2_0, 8 s, départ = fin = l'image ci-dessus :

```
The flat cut-paper puppet walks in place in strict side view, limbs rotating only around the brass fasteners like a cut-out animation, animated on twos, seamless walk cycle loop, the body stays flat paper and never turns toward the camera, locked camera. layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark
```

Note : même avec ce prompt, une vidéo générée risque de redonner un mannequin en 3D (c'est ce qui est arrivé avec 24aff9a1). Pour le pantin, Blender ou une animation par pivots dans le navigateur reste plus sûr.

### Ordre de priorité conseillé

P1 (vues pour Blender), puis P2 (portes cohérentes), P3 (vigie), P7 Glace et Sakura, P6, P5, P4, P8. P9 seulement si Blender ne suffit pas.
