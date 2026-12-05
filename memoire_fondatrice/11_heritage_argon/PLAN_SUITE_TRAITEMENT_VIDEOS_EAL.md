# Plan de suite — Traitement des Vidéos & Arsenal EAL

> **Décision du propriétaire (5 décembre 2026) :** le traitement massif des vidéos est mis en pause le temps de lancer la refonte avec **Gemini 4 Neon**. Ce document scelle tout ce qui a déjà été sauvegardé sur GitHub et trace le plan exact pour l'intelligence (Carbon, Neon, Argon ou Hydrogen) qui reprendra le chantier vidéo et EAL.

---

## 1. Bilan consolidé de l'existant déjà sauvegardé sur GitHub

Ne jamais recommencer ce qui est déjà indexé ou télémétré ci-dessous :

| Corpus / Chantier | État sur GitHub | Emplacement, branche & SHA vérifié | Volume & Données exploitées |
| :--- | :--- | :--- | :--- |
| **1. Coffre des 105 vidéos originales (« Mon univers. », 814 Mo)** | **Télémétré + Planches visuelles commitées** (`main`) | `Willtrah/kamicastle-sauvegarde` (`main` @ `aea3711db5cd0d0b3c201c4d469deeb15373d7ac`)<br>• `memoire_fondatrice/11_heritage_argon/00_INDEX/TELEMETRIE_MULTIMODALE_105_VIDEOS.json`<br>• `01_ANALYSES_VIDEO/planches_temporelles/vague_01..07_temporelle.jpg`<br>• `01_ANALYSES_VIDEO/planches_temporelles/strips_individuels/res_001..105_strip.jpg` | 105 vidéos (résolution, fps, durée, palettes hex, luminance, contours, delta mouvement) + 7 planches de vagues + 105 strips 3 instants (15 %, 45 %, 78 %). |
| **2. Bibliothèque historique des 623 Reels Instagram** | **Consolidée et synthétisée** (`main`) | `Willtrah/kamicastle-sauvegarde` (`main` @ `941e27eaac060e0c323b3cce2300020289d00b4b`)<br>• `memoire_fondatrice/11_heritage_argon/00_INDEX/BASE_623_REELS_PEPITES_ET_OUTILS.json`<br>• `01_ANALYSES_VIDEO/CORPUS_623_REELS_SYNTHESE_EXHAUSTIVE.md` (753 lignes)<br>• `01_ANALYSES_VIDEO/archives_623_reels/` (47 fichiers) | 193 pépites, 150 moments visuels, 128 ressources réservées, 255 outils en 12 lots, 79 standout reels, 30 ressources DM reçues, 25 à demander. |
| **3. Sélection 99 WeTransfer & Grande Bibliothèque (« Gate of Babylon »)** | **Analysée + Ouvrages #01, #02 & #03 livrés** (PR #6, PR #8 & branche Forge 3D) | `Willtrah/kamicastle-sauvegarde`<br>• `google/mission-002-selection-99-inter-intelligences` ([PR #6](https://github.com/Willtrah/kamicastle-sauvegarde/pull/6) @ `3ee0304cd5f8e9e1f674cf1ce73a60bc13d1083c`)<br>• `google/inventaire-ressources-inter-intelligences` ([PR #8](https://github.com/Willtrah/kamicastle-sauvegarde/pull/8) @ `a0a2b429ad6b621004ff99fc0cfba0394f09c7b0`)<br>• `feat/heritage-frere-forge-3d-bibliotheque` (`44632f7b8b16fb461cf4a364a755a3fbf4b303d8`) | • `manifeste_99_selection.json` : **88 vidéos inédites** + **11 doublons SHA-256** reliés aux 105.<br>• `repos_verifies_github.json` : **44 dépôts GitHub vérifiés par API**.<br>• `GRIMOIRE_INTER_INTELLIGENCES_99.md`.<br>• `bibliotheque_index.json` (**3 ouvrages, 21 techniques** vérifiés par `gate_of_babylon.mjs check`), `pipeline_bibliotheque.mjs`, `ouvrage.schema.json`.<br>• **Ouvrage #01** (`01_liquid_glass`), **Ouvrage #02** (`02_atlas_threejs_intelligences`) & **Ouvrage #03** (`03_forge_3d_vfx_cinematique` / `forge3d-engine.mjs`).<br>• Scripts d'extraction dans `wetransfer_99_scripts/`. |
| **4. Scripts VM, Continuité Argon & Archive Session Compte 2** | **Archivés et assainis** (`main`) | `Willtrah/kamicastle-sauvegarde` (`main`)<br>• `memoire_fondatrice/11_heritage_argon/scripts/` (`extract_telemetry_105.py`, `gen_corpus_623.py` & 15 scripts dans `vm_recovery/`)<br>• `ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md` | Outillage complet de télémétrie/export/orchestration préservé sans secrets + journal consolidé (Forge 3D, spec Dock Mobile 390 px, adaptation PR #128, fiche `2lazzzy/jujutsukaisen`). |

> **Rappel important d'intégrité :** Dans `00_INDEX/INDEX_HERITAGE_ARGON.md`, le tableau d'avancement indique à tort « COMPLET » sur les deux lignes. En réalité sur `main`, seuls `00_INDEX/`, `01_ANALYSES_VIDEO/` et `scripts/` sont peuplés ; les répertoires `02_TECHNIQUES_EXTRAITES/` à `10_PASSATION_UNIVERSELLE/` sont encore vides et relèvent des lots ci-dessous.

---

## 2. Sources médias brutes (Google Drive privé — hors GitHub)

Les fichiers `.mp4` et archives `.zip` dépassant les limites Git sont stockés sur Google Drive privé (ne jamais publier en lien ouvert) :
- **Dossier Coffre 105 vidéos originales :** https://drive.google.com/drive/folders/1ksTMNrZxmmwL-_yKjFXLlanpB8PWsCow
- **Archive Maîtresse complète (814 Mo ZIP, `wetransfer_mon-univers_2026-11-28_1818.zip`) :** https://drive.google.com/file/d/1NivYBZxs_-98q2cmCS4FbNN_UbFAdDlM/view
- **Archive historique 793 Mo ZIP :** https://drive.google.com/file/d/1Je-Vpmmpkf47zhXRX2vRWvV7l9U-mmG7/view
- *(En VM locale volatile uniquement : `/home/antigravity/incoming_wetransfer_105/extracted/` et `/home/antigravity/nexus_vault/`.)*

---

## 3. Plan de suite ordonné pour la reprise du traitement vidéo & EAL

### Lot Vidéo A — Achever le Sanctuaire `11_heritage_argon` (`02_` à `10_`) à partir des 105 vidéos
1. **Entrées existantes à croiser sans relancer FFmpeg :**
   - `TELEMETRIE_MULTIMODALE_105_VIDEOS.json`
   - `01_ANALYSES_VIDEO/planches_temporelles/vague_01..07_temporelle.jpg` et `strips_individuels/res_001..105_strip.jpg`
   - `pipeline_bibliotheque.mjs` (de la PR #6, qui dédoublonne automatiquement `res_002`/`res_003` et gère la reprise par checkpoint).
2. **Livrables à rédiger par vagues de 10 à 15 vidéos (avec commit/push par vague) :**
   - `00_INDEX/MATRICE_EXTRACTION_105_VIDEOS.md` (table maîtresse des 105 vidéos avec statut `observe` / `verifie` / `hypothese` / `doublon`).
   - `01_ANALYSES_VIDEO/VAGUE_1_RES_001_A_035.md`, `VAGUE_2_RES_036_A_070.md`, `VAGUE_3_RES_071_A_105.md`.
   - `02_TECHNIQUES_EXTRAITES/FICHES_TECHNIQUES_MAITRESSES_01_A_12.md` et `13_A_24.md` (les 24 fiches d'ingénierie).
   - `04_SHADERS_ET_MATHEMATIQUES/FORMULAIRE_GLSL_ET_EQUATIONS_MAITRESSES.md`.
   - `05_ANIMATIONS_ET_CINEMATIQUES/GRAMMAIRE_SAKUGA_TIMING_ET_CAMERAS.md`.
   - Compléter `03_SKILLS_REUTILISABLES/`, `06_INVENTIONS_HYBRIDES/`, `07_PROTOTYPES_FONCTIONNELS/`, `08_APPLICATIONS_KAMI_ORIGINAL/`, `09_APPLICATIONS_KAMI_BETA/`, `10_PASSATION_UNIVERSELLE/`.

### Lot Vidéo B — Convergence Grande Bibliothèque : Ouvrages #04 à #08
*(Les Ouvrages #01 *Liquid Glass*, #02 *Atlas 3D* et #03 *Forge 3D & VFX* sont déjà livrés sur PR #6 et `feat/heritage-frere-forge-3d-bibliotheque` @ `44632f7b`.)*

Chaque nouvel ouvrage doit respecter `memoire_fondatrice/14_grande_bibliotheque/ouvrage.schema.json`, exposer un moteur ESM pur sans CDN externe, réussir le contrôle `node gate_of_babylon.mjs check` + recette Playwright (1440×900, 390×844 mobile, `prefers-reduced-motion`) et rejoindre `bibliotheque_index.json` :

1. **Ouvrage #04 — Résonateur Cymatique Chladni 432 Hz / 528 Hz & Phyllotaxie**
   - *Sources vidéo :* `res_040`, `res_051`, `res_066`, `res_070`, `res_093`, `res_099` (nombre d'or `1.618`, figures de Chladni, courbes de rose).
   - *Cible :* simulateur nodal interactif WebGL2/Canvas + pont audio/fréquence optionnel et désactivable (`reduced-motion`).
2. **Ouvrage #05 — Sakuga 24 ips, Smear Frames & Rétro-ingénierie image par image**
   - *Sources vidéo & dépôts :* `res_010`, `res_016`, `res_048`, `sel99_81` + dépôt vérifié `NiazMorshed2007/reanimate` (`repos_verifies_github.json`).
   - *Cible :* analyseur temporel 12/24 ips, comparaison d'anticipation/impact/amorti, exploitable directement par l'atelier de Joanna Original et Joanna Paper (avec `biomechanicalEngine.ts` du Secteur 16 et PR #128).
3. **Ouvrage #06 — Forêt Typographique 70 000 Glyphes, Cinéma ASCII & Fracture Voronoi 3D**
   - *Sources vidéo :* `res_014`, `res_043`, `res_062`, `res_102`, `res_103`, `res_105` (en complément de `art.py` du Secteur 06).
   - *Cible :* rendu instancié de glyphes, brisure cristalline Voronoi interactive et repli CPU léger.
4. **Ouvrage #07 — Arsenal EAL (*Empire des IA libres*) : WebGPU Headless, Inférence CPU & Moteurs C++/Rust**
   - *Sources vidéo & dépôts vérifiés (`GRIMOIRE_INTER_INTELLIGENCES_99.md`) :*
     - `sel99_41` → [`vercel-labs/vgpu`](https://github.com/vercel-labs/vgpu) (WebGPU minimal pour agents / `.wgsl` / CI headless)
     - `sel99_82` → [`synchopate/llama-modchip`](https://github.com/synchopate/llama-modchip) (inférence CPU sans GPU pour grands modèles MoE)
     - `sel99_26` → [`DeusData/codebase-memory-mcp`](https://github.com/DeusData/codebase-memory-mcp) (graphe de connaissances persistant -99 % de tokens)
     - `sel99_33` → briques 3D/jeu C++/Godot vérifiées (`jrouwe/JoltPhysics`, `bkaradzic/bgfx`, `guillaumeblanc/ozz-animation`, `recastnavigation`, `zeux/meshoptimizer`, `effekseer/Effekseer`, `Auburn/FastNoise2`, `RodZill4/material-maker`)
   - *Raccord obligatoire avec le Secteur 16 (PR #9 `feat/secteur-16-reprise-ciblee` @ `a3cbcf7122a56d9cb416cd6e215b6e681e1ba34c`) :* relier ces briques à `02_eal_moteurs_et_langages/kiwi_lang/` et `bon_horror_engine/`.
5. **Ouvrage #08 — Particules GPU 360k & Signes de Main MediaPipe Local (`2lazzzy/jujutsukaisen`)**
   - *Source inspectée :* [`2lazzzy/jujutsukaisen`](https://github.com/2lazzzy/jujutsukaisen) (code `src/` sous licence `MIT` uniquement ; exclure `public/portraits/` et `public/voice/` tiers — cf. `ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md`).
   - *Cible :* échantillonneur CPU déterministe testable sous `node:test` (360k desktop / 160k mobile < 300 ms), shaders modulaires `.field.glsl` / `.look.glsl` / `.sky.glsl`, parallaxe 2.5D locale par main (`hand_landmarker.task`), mode portrait `uAspect ≈ 0.46` et recette sans fenêtre `mockcam`.

---

## 4. Répartition des modèles Antigravity à la reprise

| Modèle Antigravity | Rôle sur les lots vidéo & EAL | Pourquoi ce modèle |
| :--- | :--- | :--- |
| **`Orchestrator (Carbon)`** | **Lot Vidéo B (Ouvrages #04, #07, #08) & Formulaire GLSL/Maths** | Profondeur de raisonnement mathématique et physique (équations Chladni, Voronoi, `.wgsl`, particules CPU/GPU, moteurs C++/Rust *Kiwi Lang* et *Bon Horror Engine*). |
| **`Orchestrator (Neon)`** | **Ouvrages interactifs autonomes & Intégration Château 3D / Original** | Construction d'applications web complexes, moteurs ESM purs, zéro régression UI/WebGL, intégration à `bibliotheque_index.json` et aux scènes KAMI. |
| **`Orchestrator (Argon)`** | **Direction artistique, Lot A créatif & 8 Inventions hybrides (`06_INVENTIONS_HYBRIDES`)** | #2 mondial en écriture créative (Arena) : scénarisation des ouvrages, fusions esthétiques et incarnation des 4 dimensions de Joanna (Secteur 10). |
| **`Gemini 4 Hydrogen`** | **Exécution en série par lots & Checkpoints `nexus.py`** | Dédoublonnage, OCR des nouvelles piles de vidéos, validation JSON contre `ouvrage.schema.json` et mise à jour des fiches sur `feat/genesis-x-bureau-nexus` à moindre coût de quota. |

---

## 5. Commandes de reprise propre (branche dédiée, zéro écrasement)

```bash
# 1. Cloner ou actualiser kamicastle-sauvegarde sur une branche dédiée
git clone https://github.com/Willtrah/kamicastle-sauvegarde.git
cd kamicastle-sauvegarde
git fetch origin "+refs/heads/*:refs/remotes/origin/*"
git switch -c google/reprise-videos-eal-$(date -u +%Y%m%d) origin/main

# 2. Explorer l'existant Mission 002 (Ouvrages 01-03 & Sélection 99) sans dupliquer
git show origin/google/mission-002-selection-99-inter-intelligences:memoire_fondatrice/14_grande_bibliotheque/README.md
git show origin/feat/heritage-frere-forge-3d-bibliotheque:memoire_fondatrice/14_grande_bibliotheque/bibliotheque_index.json
git show origin/google/mission-002-grande-bibliotheque:memoire_fondatrice/14_grande_bibliotheque/pipeline_bibliotheque.mjs

# 3. Inspecter les 105 vidéos déjà télémétrées (coût zéro)
python3 - <<'PY'
import json
t = json.load(open("memoire_fondatrice/11_heritage_argon/00_INDEX/TELEMETRIE_MULTIMODALE_105_VIDEOS.json"))
print("Videos telemetrees:", len(t) if isinstance(t, list) else len(t.get("videos", t)))
PY
```

> **Garde-fous à respecter lors de toute reprise vidéo :**
> 1. Travailler sur une branche dédiée (PR brouillon), ne jamais réécrire les branches des autres agents.
> 2. Distinguer systématiquement `observe`, `verifie`, `hypothese` et `doublon` (aucun code ou équation présenté comme vérifié sans exécution réelle).
> 3. Ne publier aucune vidéo brute protégée ni identifiant/secret ; conserver les originaux MP4 sur Drive privé.
