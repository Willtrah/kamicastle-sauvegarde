# MANIFESTE DES RESSOURCES & DU PATRIMOINE — OPÉRATION INCARNATION

> Inventaire structuré et vérifié (avec empreintes cryptographiques SHA-256) des ressources historiques, branches, PRs et médias exploités par Carbon.

---

## 1. Patrimoine `Willtrah/kamicastle-site` Audité

| Référence | Branche / PR | Éléments Clés Vérifiés & Exploités |
|---|---|---|
| **Base `main`** | `34e8f6e` | 42 suites Vitest (343 tests 100 % verts avec `NODE_OPTIONS=--no-experimental-webstorage`). |
| **Bible Dark Kami** | PR #97 (`concept/dark-kami-bible-20261115`) | Doppelgänger masculin autonome, planète kawaii non-horrifique, voix grave sobre, entrée coup de pied cartoon (pieds éphémères), tsundere serviable (« la politesse n'est jamais une condition d'accès »), rougissement rose intégral, fuite valise, Porte Interdite, choix prioritaire de l'interlocuteur par Joanna avec caméos rares. |
| **Voix & Âme Kami** | PR #99 (`feat/planete-kami-voix-vivante-phase1`) | Modèle des 6 émotions faciales (`VISAGES_KAMI`), joie sur obtention d'entretien, carnet de préférences contrôlable/exportable/oubliable localement sans toucher aux notes privées de la Chambre. |
| **Éclipse Noire** | PR #137 (`feat/dark-kami-eclipse-noire`) | Palette observatoire nocturne obsidienne (`#09090d`) & or d'éclipse (`#d3b17e`), horizon découpé, scène agrandie en profondeur et accessibilité clavier/contraste renforcée. |
| **Château 360° & Dépliage** | `public/media/beta/chateau-nuit/` | 72 vues orbitales (`orbite/00..71.webp`) + 34 images de dépliage (`deplie/00..33.webp`) + `PortailChateauNeon.tsx` (5 portes interactives : `vigie`, `observatoire`, `chambre`, `atelier`, `mur`). |
| **Banque Audio Kami** | `public/audio/kami-voix/*.mp3` | 39 répliques MP3 françaises enregistrées + synthèse vocale française locale (`voix-kami.ts`). |

---

## 2. Productions Cinématographiques Higgsfield Vérifiées & Visionnées Localement (`1920x1080` @ 24 ips)

Récupérées depuis les URLs patrimoniales `ACTIFS_HIGGSFIELD.md` (Secteur 08 Claude Fable) dans `D:\KAMI\CARBON_INCARNATION\medias\higgsfield\` et inspectées image par image via FFprobe/FFmpeg :

| Fichier | Résolution / Cadence / Durée | Empreinte SHA-256 Vérifiée | Analyse Visuelle & Usage Acte II |
|---|---|---|---|
| `v-chateau-entree.mp4` | `1920x1080` · 24 ips · `10.04 s` | `FAACFABE25F495D3C22DBDCBC9A69C43234BE85C6E6398BE3199F2EA37C9328A` | **Pépite majeure** : travelling avant vers le Château sur table lumineuse, ouverture de la porte en papier sur une lumière dorée intense, puis **traversée physique du seuil dans la lumière** (base idéale de franchissement vers la Chambre de Joanna et les pièces). |
| `v-chateau-portes.mp4` | `1920x1080` · 24 ips · `10.04 s` | `9383904F83025AB2D87AED50D96C6D2B7CCBBFBCAE36AA9134CB376B7B0AA1C1` | Ouverture séquentielle des 6 portes colorées du Château révélant la lueur chaude intérieure de chaque salle. |
| `v-chateau-dessus.mp4` | `1920x1080` · 24 ips · `10.04 s` | `78A8CDC7F06C3D891C408995B1E80A1FAC6F3B58C1AC5305224C738BC77AAE55` | Mouvement de grue 3D plongeant du zénith de la table lumineuse circulaire jusqu'à la façade frontale du Château (idéal pour L'Observatoire / La Vigie). |
| `v-chateau-nuit-vivante.mp4` | `1920x1080` · 24 ips · `8.04 s` | `83BEC3F8066D34EF79C291ADA0DADC8CA32555F23CC925E1E54F985F389EEB7D` | Respiration nocturne vivante du Château et de ses étoiles/lunes suspendues dans l'atelier sombre. |
| `v-chateau-depliage.mp4` | `1920x1080` · 24 ips · `10.04 s` | `C638D885F553242599D1C500FBC6E4244ACD15DBB044108811B088F39A2B49D6` | Éclosion pop-up origami complète du Château depuis une feuille à plat sur la table lumineuse. |
| `chateau-affiche.png` | `2K 16:9` (`6 003 Ko`) | Image source de référence | Poster haute définition sans artefact pour préchargement instantané. |

---

## 3. Patrimoine `Willtrah/kamicastle-sauvegarde` & Grande Bibliothèque

- **Grande Bibliothèque (`origin/biblio-002` / PR #8)** : Architecture *Gate of Babylon* (`ETUDE_ET_ARCHITECTURE_GRANDE_BIBLIOTHEQUE.md`), dégradation gracieuse à 3 niveaux (WebGL2/Vidéo → Canvas 2D → CSS/Poster calme sous `prefers-reduced-motion: reduce`), tolérance au refus de `localStorage` et ergonomie mobile `390x844` — principes intégralement repris dans notre Moteur des Passages (Acte II), la bibliothèque 3D complète restant réservée à la BÊTA conformément au mandat.
- **Secteur 07 (`INDEX_CINEMATIQUES.md`)** : 105 vidéos indexées sur Google Drive + recettes Liquid Glass (`res_002`, `res_017`), Sakuga 24 ips (`02_sakuga_et_decoupage_24ips.md`) et Cymatique Chladni.


---

## 4. Médias Finaux Forgés pour l'Acte II (`source/client/public/media/passages/`)

Générés reproductiblement par `forge_passages_chateau.py` (Higgsfield 1080p24 + Blender 5.1.2 EEVEE + FFmpeg `libx264 -movflags +faststart` @ `960x540` 24 ips) :

| Porte (`PorteChateauId`) | Source Higgsfield + Seuil 3D Blender 5.1.2 | Fichier Vidéo (`size_kb`) | Poster WebP (`poster_kb`) | Empreinte SHA-256 Vérifiée |
|---|---|---|---|---|
| `chambre` | `v-chateau-entree.mp4` + Clé dorée origami & lucioles | `passage-chambre.mp4` (`271.0 Ko`) | `passage-chambre.webp` (`14.3 Ko`) | `ef4f99c6ad92af17...` (voir `manifest.json`) |
| `atelier` | `v-chateau-entree.mp4` + Tenons & feuilles cellulo 24 ips | `passage-atelier.mp4` (`269.4 Ko`) | `passage-atelier.webp` (`14.0 Ko`) | `050ffe0baac1338c...` (voir `manifest.json`) |
| `vigie` | `v-chateau-portes.mp4` + Astrolabe laiton à 3 anneaux | `passage-vigie.mp4` (`232.1 Ko`) | `passage-vigie.webp` (`15.3 Ko`) | `175a05ff7e546112...` (voir `manifest.json`) |
| `mur` | `v-chateau-dessus.mp4` + Galerie d'œuvres suspendues | `passage-mur.mp4` (`278.0 Ko`) | `passage-mur.webp` (`10.3 Ko`) | `62f43f654d7b4b04...` (voir `manifest.json`) |
| `observatoire` | `v-chateau-dessus.mp4` + Mobile céleste doré | `passage-observatoire.mp4` (`273.1 Ko`) | `passage-observatoire.webp` (`12.5 Ko`) | `10c058c37e1ffdc2...` (voir `manifest.json`) |
