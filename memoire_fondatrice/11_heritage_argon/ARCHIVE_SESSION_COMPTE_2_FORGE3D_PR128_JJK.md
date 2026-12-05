# Archive de Session — Compte 2 : Discussions PC, Forge 3D (Secteur 16 / Ouvrage #03), Dock Mobile 390 px, PR #128 & `2lazzzy/jujutsukaisen`

> **Origine :** journal complet transmis par le propriétaire le 5 décembre 2026 (session Antigravity *« Sauvegarde et Héritage d'Argon »*) afin qu'aucune réalisation, spécification visuelle ni piste d'architecture ne soit perdue lors de la fermeture de l'ancienne discussion. Aucun secret ni donnée sensible n'est inclus.

---

## 1. Chronologie et réalisations vérifiées dans la session

1. **Archivage des discussions PC locales (3 décembre 2026) :**
   - Branche `backup/antigravity-discussions-2026-12-03` sur `Willtrah/kamicastle-sauvegarde` (`2ffdf87b4279eceb2e56a303c6b6ee6c065cb2c4`, basée sur `origin/main` `aea3711`).
   - 14 fichiers inédits archivés sous `archives/discussions_antigravity_2026-12-03/` + 18 fragments (< 900 Ko) sous `archives/fragments/discussions_antigravity_2026-12-03/_INDEX.md`, avec passe anti-secrets (`[SECRET_REDACTED]`, `[IMAGE_BASE64_OMITTED]`).
2. **Mise à jour inter-intelligences sur Git & Indexation (`PR #8`) :**
   - Consolidation des passations récentes sur `Willtrah/kamicastle-sauvegarde` :
     - `docs/genesis-viii-coffre-passation` (`e5dc149e7f15333fc5085accbe0e40714caf9da6`) : *Le Contrechamp de Dark Kami*, coffre 53 fichiers (`Coffre_Astra_Genesis_VII_VIII.zip`), relevé catalogue du 3 décembre (1 060 offres actives et 38 à revérifier).
     - `docs/genesis-ix-passe-decisive` (`8a6d93f79d21243db6173a9377395e36be2ac28f`) : Secteur 13 + *Le Pli des marées*.
     - `feat/genesis-x-bureau-nexus` (`062c0d7c2e6df34d8295a82a32a8068e4bfa0d99`) & `feat/genesis-x-gardien-nexus` : Bureau du Nexus & Gardien H24.
     - `codex/renaissance-ii-contrat-atelier-20261202` (`ab043caa61c8db919b86acc7b24f1ba13a34297d`) : passation Fil de carrière en lots R0–R7 (`PASSATION_GOOGLE.md`).
   - Mise à jour de `memoire_fondatrice/14_grande_bibliotheque/CATALOGUE_RESSOURCES_ANTIGRAVITY.md` sur `google/inventaire-ressources-inter-intelligences` (PR #8, commit `a0a2b429ad6b621004ff99fc0cfba0394f09c7b0`).
3. **Secteur 16 (Forge 3D, VFX & Moteurs EAL) + Ouvrage #03 de la Grande Bibliothèque :**
   - Branche : `feat/heritage-frere-forge-3d-bibliotheque` sur `Willtrah/kamicastle-sauvegarde` (commit `44632f7b8b16fb461cf4a364a755a3fbf4b303d8`, empilée sur la PR #6 `3ee0304cd5f8e9e1f674cf1ce73a60bc13d1083c`).
   - Contenu :
     - `memoire_fondatrice/16_heritage_forge_3d_frere/01_archipel_pipeline_3d/` : Skill V4 *WORLD FORGE* (`game-assets-3d-local/` avec 8 portes qualité et 7 tests unitaires verts), revue parallèle à 3 groupes d'agents, `AgentRemoteConsole.tsx`, `nexus_desktop_rust/`.
     - `02_eal_moteurs_et_langages/` : compilateur **Kiwi Lang** en Rust (`kiwi-ast`, `kiwi-lexer`, `kiwi-parser`, `kiwi-sema`, `kiwi-eval`, spec EBNF), moteur 3D **Bon Horror Engine** (Macroquad + chargeur OBJ + pont FFI DLL), synthétiseur `vfx_forge_ai_backend`, noyaux `anim_engine_cpp_rust/`.
     - `03_kami_forge_3d_vfx_et_jeux/` : *La Chambre des marées 3D* (FPS Three.js + Blender), *Atelier Animation IA* (`biomechanicalEngine.ts` Euler → Quaternion, `TimelineUI.tsx`, `Viewport3D.tsx`, marche horreur 36 frames), mondes/atlas 20 maps RPG & sculpt PBR *Le Veilleur*, 13 systèmes VFX Three.js + `UnrealBloomPass`, 40 flipbooks 4×4 @ 120 i/s, GLB animés, `NyoiboController.gd` (Godot 4) + `spectralab/`.
     - `04_sources_antigravity_codex_github/` : `INVENTAIRE_JOTAROKUJO749_ET_DISCUSSIONS.md` (audit des 8 dépôts publics `Jotarokujo749`, 45 sessions Codex locales).
     - `memoire_fondatrice/14_grande_bibliotheque/ouvrages/03_forge_3d_vfx_cinematique/` : **Ouvrage #03 — Forge Procédurale 3D, VFX Temps Réel & Cinématique** (`forge3d-engine.mjs`, liseuse HTML autonome à 4 démos interactives : Relief FBM, Flipbook, Chambre des Marées, Nyoibō/Marche ; active le rayonnage `animation_24ips`). Vérifications rapportées : `gate_of_babylon.mjs check` (`ok: true, ouvrages: 3, techniques: 21`), `test_bibliotheque.mjs`, `recette_ouvrage_01..03.py` (Chrome headless 1440×900 + 390×844 + `reduced-motion`), 0 secret sur 219 fichiers.
   - **Reprise ciblée Secteur 16 :** branche `feat/secteur-16-reprise-ciblee` ([PR #9](https://github.com/Willtrah/kamicastle-sauvegarde/pull/9) @ `a3cbcf7122a56d9cb416cd6e215b6e681e1ba34c`), ajoutant les fichiers complets et preuves de lancement copie neuve pour *La Chambre des marées 3D*, *Atelier Animation IA*, *Kiwi Lang* et *Bon Horror Engine*.
4. **Spécification visuelle du Dock Mobile 390 px (Renaissance II) :**
   - Artefacts générés dans la session précédente (`Apercu_Dock_Mobile_390px_Renaissance_II.html` et `Apercu_Avant_Apres_Dock_390px.png`, restés dans les artefacts de l'autre session et **spécifiés intégralement ci-dessous pour Neon**).
5. **Matérialisation de la PR #128 (« Prêter une image » sur la Table lumineuse) :**
   - [PR #128](https://github.com/Willtrah/kamicastle-site/pull/128) (`feat/renaissance-preter-une-image` → PR #127) au SHA `54801361a0fe2d3756f271f15cf012cb72acc296`.
   - Adaptation mobile clef : remplacement sur place de la zone d'édition 8:5 par `EssaiExposition` (en gardant `TableLumineuse` montée en mémoire) au lieu d'empiler une seconde vue sous `.table-outils` ; ouverture directe sur `Essai +1 image` (pose 07, témoin 06) et bascule A/B au tapotement sur la feuille sans défiler ; invariance stricte de `kami-table-lumineuse-v1` dans `localStorage` et retour garanti sur `06 / 12` avec trait non enregistré conservé.
6. **Veille & Analyse technique de [`2lazzzy/jujutsukaisen`](https://github.com/2lazzzy/jujutsukaisen) :**
   - Fiche technique complète conservée en section 3 ci-dessous.

---

## 2. Spécification validée — Dock Mobile 390 px (KAMI Original / Renaissance II)

À appliquer directement par **Neon** (aucune modification n'avait encore été poussée dans le code sur #127 — uniquement l'aperçu comparatif 390 px sur vue `Pose clé` avec brief ouvert) :

- **Matière & Finition :**
  - Fond **Washi indigo presque opaque** inspiré d'Écho Studio (`BriefDock`) : `rgba(21, 19, 58, 0.96)`, évitant toute fuite illisible du texte sous-jacent.
  - Finition empruntée à l'Ouvrage #01 *Liquid Glass* (pour la netteté des arêtes, **pas** pour la transparence) : **biseau spéculaire d'arête haute `1 px`** et contre-reflet interne subtil.
- **Iconographie & Onglet actif :**
  - 5 entrées uniformisées sur un **gabarit `20 × 20` et une graisse de trait uniforme `1,75 px`** : `Aujourd’hui`, `Offres`, `+ Annonce`, `Atelier`, `Profil`.
  - L'onglet actif (`Atelier`) reçoit un **soulignement doré** (`#D6AE84 → #F7DFA8`) accompagné d'un léger halo Washi chaud.
- **Action `+` rendue lisible et sobre :**
  - Remplacement de l'ancienne pastille magenta anonyme par une capsule discrète comportant le libellé lisible **`Annonce`** sous l'icône `+` (destination `#ajouter` et action d'ajout manuel d'annonce conservées à l'identique).
- **Contraintes d'ergonomie à 390 px (invariants) :**
  - En vue `#atelier/pose-cle` avec brief ouvert : en-tête compacté et dégagement inférieur suffisant pour que le brief ouvert, **`← Retour à la fiche`**, **`Plier le brief`** et le pantin Pose clé restent intégralement visibles et cliquables, sans aucun chevauchement par le dock.
  - Ne touche pas à la BÊTA et respecte le contrat Codex `#126` ainsi que le parcours offre → atelier → retour.

---

## 3. Fiche Technique — `2lazzzy/jujutsukaisen` (Particules GPU 360k + Signes de Main MediaPipe Local)

- **Dépôt source :** https://github.com/2lazzzy/jujutsukaisen
- **Démo en ligne :** https://jujutsukaisen.2lazzzy.com
- **Licence :** **`MIT` sur le code source (`src/`)** — **ATTENTION :** les 5 portraits (`public/portraits/*.jpg`) et les fichiers vocaux (`public/voice/*.mp3`) mentionnés au `README.md` ne sont **pas** réutilisables (actifs tiers protégés). Ne retenir que les motifs d'architecture, shaders GLSL et la détection de main locale pour des créations propres KAMI BÊTA / Secteur 16.
- **Architecture à réemployer :**
  1. **Pile légère & traitement 100 % local :** Vite SPA + React + TypeScript + Three.js / React Three Fiber + MediaPipe (`public/hand_landmarker.task` exécuté localement dans le navigateur ; zéro image caméra envoyée à un serveur).
  2. **Organisation modulaire par dimension/domaine (`src/domains/`, assemblés par `src/shaders.ts`) :** chaque univers tient en 4 modules :
     - `<key>.ts` : échantillonneur CPU déterministe pur, sans DOM ni `<canvas>`, testable directement via `node:test` — génère **360 000 particules** sur desktop et **160 000** sur mobile en **< 300 ms**.
     - `<key>.field.glsl` : champ de forces GPU des particules (`glow`, `snap`, `quick`).
     - `<key>.look.glsl` : colorisation additive maîtrisée.
     - `<key>.sky.glsl` : atmosphère et fond dédiés.
  3. **Parallaxe 2.5D pilotée par la main (`src/Swarm.tsx`, `src/hand.ts`, `src/input.ts`) :**
     - Suivi caméra/œil indexé sur la position détectée de la main.
     - Adaptation native mobile portrait (`uAspect ≈ 0.46`) et bokeh doux au premier plan (`k > 1.25`).
  4. **Outillage de recette visuelle sans fenêtre :** `tools/shot.mjs --size 420x860 --query mockcam` (permet des captures automatisées reproductibles sans matériel caméra physique).
