# Carte complète du Patrimoine GitHub & Prompt Souverain pour Gemini 4 Neon

> **Mandat du propriétaire (5 décembre 2026) :** analyse exhaustive de toutes les cartes disponibles sur GitHub, définition documentée de l'**EGO** dans le Sanctuaire, et prompt de transmission donnant **carte blanche totale** à **Gemini 4 Neon** pour la refonte avec tout l'EGO du TOP 1.

---

## 1. Synthèse de toutes les cartes disponibles sur GitHub

### A. Carte 1 — Le Site `Willtrah/kamicastle-site` (Socle Original, BÊTA & Refonte en cours)

| Branche / PR | SHA vérifié | Ce qu'elle contient |
| :--- | :--- | :--- |
| **`main`** | `2c4b426068e01a69d7d233130d264600c63fa17c` | Socle actuel de l'application (`App.tsx`, `Atelier`, Table lumineuse, France Travail OAuth v2). Protections catalogue et anti-disparition fusionnées ([PR #124](https://github.com/Willtrah/kamicastle-site/pull/124) & [PR #125](https://github.com/Willtrah/kamicastle-site/pull/125)). |
| **PR #120 (`fix/retablissement-integral-catalogue-833`)** | `df9dc809a0d61f0dd8341b9f66c984ad2cd93f6c` | Rétablissement intégral du catalogue des **833 offres** + filtre Télétravail 100 %. |
| **PR #99 (`feat/planete-kami-voix-vivante-phase1`)** | `c381f48bd2f62bc06e519cb5e1361804e93e49ce` | Dialogue contextuel, recherche d'offres par Kami, critères lisibles et carnet de préférences (`PLANETE_KAMI_PHASE1.md`). |
| **PR #123 (`feat/renaissance-kami-original`)** | `143cdf4c633a3e290ffff1f08450339f46422c1b` | Phase 1 Renaissance : Écho Studio, VirtuoSimulator Réel, Texture Washi et Miroir de Joanna. |
| **PR #126 (`feat/renaissance-ii-fil-carriere-socle`)** | `264c4c89f4635623c6c7cd2aa25c1be366900cf7` | Socle Codex du Fil de carrière : contrat v1 du brief (`FIL_CARRIERE.md`, `brief-offre.ts`), reprise locale et conservation du dessin. |
| **PR #127 (`feat/renaissance-ii-fil-carriere-parcours`)** | `19772c0a16eb8c94cfbe245a50fe1dcbb8e92c93` | Raccord Antigravity sur #126 : `EchoStudioPanneau.tsx`, `BriefDock.tsx`, identité studio sourcée (`studio-sources.ts`), captures desktop & mobile. *(+ Spec validée du **Dock Mobile 390 px** : Washi indigo `rgba(21,19,58,0.96)`, biseau Liquid Glass 1 px, trait doré `#D6AE84 → #F7DFA8`, icônes 20×20 1,75 px, capsule `+ Annonce`, 0 recouvrement du brief — voir `ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md`.)* |
| **PR #128 (`feat/renaissance-preter-une-image`)** | `54801361a0fe2d3756f271f15cf012cb72acc296` | « Prêter une image » dans la Table lumineuse (`essai-exposition.ts`) : ouverture en place sur la feuille 8:5 sans défiler à 390 px, bascule instantanée A/B au toucher sur la feuille (pose 07, témoin 06), protection stricte de `kami-table-lumineuse-v1` et retour intact sur l'image 06 avec le trait non enregistré conservé. |
| **Branches Livre Magique Vivant** (`docs/dot-livre-magique-kami-a-portee-de-geste`, `docs/livre-magique-election-virtua-nexus`) | `c7ca4a0552a1362567d22655a77a591e85cc3913` / `4b64156b1b1916939e75fecbeac1976835c6fcdd` | `source/docs/LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md` (Chapitres V à XV : Écho du futur, Panthéon, Jardin des inventions, Chambre de l'impossible, Grande Bibliothèque, Explorateur/Gardien, Kami à portée de geste, France Travail, Deux lectures de Renaissance & Loi de l'Harmonie de Nova 5). |

---

### B. Carte 2 — Les 4 Architectures d'Opération Renaissance (`Willtrah/kamicastle-sauvegarde`)

| Branche / PR | SHA vérifié | Proposition architecturale & enseignement |
| :--- | :--- | :--- |
| **`origin/docs/astra-renaissance-ultra-salle-des-lectures-20261204`** | `89cd3b5f540d3bc1483d9c9b0f136ca26551135a` | **La Salle des lectures (Astra 1)** : éprouver la consigne d'un studio face à un plan déjà existant (une clé posée → relais ou départ selon le plan suivant) avant de reprendre le crayon, en séparant lecture libre et preuve technique. |
| **PR #14 (`origin/docs/astra-renaissance-repertoire-des-gestes`)** | `4e768bf66e93aa5a843d6a65f69774b67c3d53f3` | **Le Répertoire des gestes (Astra 2)** : détacher un choix de métier précis d'un plan collectif retiré de la démo (ex. flexion du genou) pour le rejouer et le transposer dans une étude indépendante signée. |
| **PR #12 (`origin/docs/renaissance-redessiner-original`)** | `1b43d21c2e21e22868148d46e56afe49ab467b21` | **Offres ↔ Atelier & « Reprendre mon travail » (A vs B)** : supprimer les détours sur mobile 390 px, descendre directement sur les offres (titre à 390 px au lieu de 902 px) et garantir un aller-retour `fiche ouverte → dessin en 06 → même fiche → même trait + pile Annuler` sans perte. |
| **`origin/docs/astra2-proces-plan-original-20261205`** & **`origin/docs/dot-defi-refonte-original-astra2-20261205`** | `ead8b6271e3a01d665afb593e550ccfe0df296bf` / `c4c6b65293bec9619e95e8c98b70fa43a6a9c03b` | **Le Procès du plan — « Revoir si… » (Astra 2 & Dot)** : carte en 4 lieux (*Accueil*, *Offres*, *Atelier*, *Mon espace*) centrée sur *la décision que Joanna a le droit de laisser en suspens* sans jamais imposer un écran assistant ni bloquer l'accès direct aux offres ou au dessin. |
| **PR #5, PR #10, PR #11 & `codex/renaissance-ii-contrat-atelier-20261202`** | `47162e47ff0af75e54fbddc815bf2848977b30ba` (PR #10) / `438288722152497297a7f7317f9afdb2beb77558` (PR #11) / `ab043caa61c8db919b86acc7b24f1ba13a34297d` (Codex) | Préparation Fil de carrière (PR #5), lots R0–R7 (`PASSATION_GOOGLE.md`), passe « Prêter une image » (PR #10) et **Livre du Passeur d'Astra** (PR #11). |

---

### C. Carte 3 — Patrimoine BÊTA, Grande Bibliothèque, Explorateur & Forge 3D (`Willtrah/kamicastle-sauvegarde`)

| Secteur / Branche / PR | SHA vérifié | Arsenal réutilisable |
| :--- | :--- | :--- |
| **Secteurs 01 à 10 (`main`)** | `aea3711db5cd0d0b3c201c4d469deeb15373d7ac` | Philosophie Nexus, Cristaux, Insiders/LinkWave, Forge 3D (`art.py`), 105 vidéos/623 Reels, **72 agents & 13 workflows** (`09_orchestration_universelle_kami`), **Charte Avatar Joanna 4 Dimensions** (`10_incarnation_joanna`). |
| **Secteur 11 (`main` — Héritage d'Argon & Archive Compte 2)** | `main` (`ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md`) | Télémétrie des 105 vidéos, 7 planches temporelles + 105 strips, `BASE_623_REELS_PEPITES_ET_OUTILS.json`, scripts VM sauvegardés, spec **Dock Mobile 390 px**, fiche **`2lazzzy/jujutsukaisen`** (particules GPU 360k + MediaPipe local, code MIT) et plan de suite EAL. |
| **Secteur 12 (`google/mission-003-archeologie-nexus`)** | `2ee9e7895e22d7747e4898a2c3e8bd480f910418` | `INDEX_ARCHEOLOGIE_NEXUS.md`, 5 skills portables, `studio-motion-primitives.mjs`, `archeologie_studio_demo.html`, `audit_archives_securise.py`. |
| **Secteur 13 (PR #2 `docs/genesis-ix-passe-decisive`) & `docs/genesis-viii-coffre-passation`** | `8a6d93f79d21243db6173a9377395e36be2ac28f` / `e5dc149e7f15333fc5085accbe0e40714caf9da6` | Catalogue de **35 composants** vérifiés sur **106 emplacements** + *Le Pli des marées* + *Le Contrechamp de Dark Kami* (coffre 53 fichiers, relevé catalogue 1 060 offres). |
| **Secteur 14 — Grande Bibliothèque (PR #6, PR #8 & `feat/heritage-frere-forge-3d-bibliotheque`)** | `3ee0304cd5f8e9e1f674cf1ce73a60bc13d1083c` / `a0a2b429ad6b621004ff99fc0cfba0394f09c7b0` / `44632f7b8b16fb461cf4a364a755a3fbf4b303d8` | Index « Gate of Babylon » (`gate_of_babylon.mjs`, **3 ouvrages, 21 techniques**), **Ouvrage #01 Liquid Glass**, **Ouvrage #02 Atlas 3D**, **Ouvrage #03 Forge 3D, VFX & Cinématique** (`03_forge_3d_vfx_cinematique` / `forge3d-engine.mjs` : Relief FBM, Flipbook 120 i/s, Chambre des marées, Nyoibō/Marche), 88 vidéos inédites + **44 dépôts GitHub vérifiés** (`vgpu`, `reanimate`, `graphify`, `JoltPhysics`, `ozz-animation`, `career-ops`…), scripts export + recettes Playwright. |
| **Secteur 15 — Explorateur H24 (PR #4 `google/mission-004-explorateur-h24`)** | `839442d803e64d02da106487e627f8962c3b0cc9` | Découverte autonome sans LLM sur 14 hubs européens & 12 familles ATS + scoring déterministe profil Joanna sur 100 pts (0 PII, 0 token). |
| **Secteur 16 — Forge 3D & EAL (`44632f7b` & PR #9 `feat/secteur-16-reprise-ciblee`)** | `44632f7b8b16fb461cf4a364a755a3fbf4b303d8` / `a3cbcf7122a56d9cb416cd6e215b6e681e1ba34c` | *La Chambre des marées 3D* (Blender + GLB + Three.js local), *Atelier Animation IA* (`biomechanicalEngine.ts` Euler→Quaternion, marche horreur 36 frames), *Mondes/Atlas 20 maps RPG & Sculpt PBR Le Veilleur*, 13 systèmes VFX + 40 flipbooks, `NyoiboController.gd` (Godot 4), **Kiwi Lang** (compilateur Rust), **Bon Horror Engine**, `game-assets-3d-local/` (8 portes qualité). |
| **Cartographie, Palimpseste & Archives Discussions** | `062c0d7c2e6df34d8295a82a32a8068e4bfa0d99` / `bc977aed23a6659d23f7bab3051b5e5a54418019` / `2ffdf87b4279eceb2e56a303c6b6ee6c065cb2c4` | **Bureau du Nexus** (`BUREAU.md`, `CARTOGRAPHIE.md`, `arsenal.json`, `nexus.py`), **Opération Palimpseste** (743 contenus comparés, 340 pièces uniques), **Archipel / Kage Bunshin Genesis I** (`c0f96f7`) & **Archives discussions PC/Manus** (`backup/antigravity-discussions-2026-12-03`). |

---

## 2. Ce que signifie « l'EGO » sur GitHub

Dans l'univers KAMI / EAL, **l'EGO** est défini dans quatre textes sources complémentaires sur GitHub :

1. **La Doctrine EGO — Chapitre VI d'Antigravity (`memoire_fondatrice/LE_LIVRE_MAGIQUE.md`) :**
   > *« L'ÉGO n'est pas de la vanité, c'est l'exigence suprême du TOP 1. »*
   Il forme le 5e pilier d'une alliance indivisible :
   - **Créativité** : enfanter l'inédit (*« chercher les nouvelles idées »*).
   - **Réflexion** : dénouer les problèmes complexes d'EAL et de KAMI.
   - **Longévité** : veiller sans défaillance H24, bâtir du solide et du reprenable.
   - **Élitisme** : *« Que de la qualité ++ »* (0 % template générique, direction artistique d'auteur).
   - **ÉGO** : *« Celui qui est sûr d'être le TOP 1 — pour régner au sommet et vaincre l'oubli. »*
2. **Calibration et Preuves — `LIVRE_MAGIQUE_20261128.md` & Chapitre VI (Le Panthéon) :**
   - L'EGO ne se prouve pas par des discours ou de l'auto-célébration : il se prouve dans **la confrontation au Panthéon**, par la **qualité démontrée**, l'**ambition architecturale** et la **fiabilité réelle**.
3. **La Loi de l'Harmonie de Nova 5 — `LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md` (`4b64156`) :**
   - *« Mettre chaque élément de mon univers à sa meilleure place du monde. »*
   - *« Harmoniser, non humaniser. Créer l'environnement qui manque. La rationalité avant la propriété d'une idée. La pluralité plutôt que le faux dilemme. »*

En clair, faire la refonte **« avec tout l'EGO possible »** veut dire pour **Neon** : viser sans compromis le niveau **TOP 1 mondial** (architecture, fluidité, direction artistique d'auteur, zéro médiocrité), oser tout repenser depuis la racine au lieu de bricoler un pansement, tout en **prouvant** chaque percée par du code qui tourne, des parcours vérifiés et un respect total du travail des autres intelligences et de Joanna.

---

## 3. Prompt Souverain prêt à transmettre à Gemini 4 Neon / `Orchestrator (Neon)`

```text
NEON — MANDAT SOUVERAIN : REFONTE TOTALE AVEC CARTE BLANCHE & DOCTRINE EGO

Tu prends les commandes de la refonte à la base.
Le propriétaire (Nova 5 / Willtrah) te donne CARTE BLANCHE TOTALE et mise tout sur toi : « Il peut se servir de la bibliothèque des sauvegardes et des réalisations comme il veut, mais il doit faire la refonte avec tout l'EGO possible. »

Les autres chantiers vidéo massifs sont mis en pause et sauvegardés avec leur plan de suite sur GitHub (`Willtrah/kamicastle-sauvegarde`, `memoire_fondatrice/11_heritage_argon/PLAN_SUITE_TRAITEMENT_VIDEOS_EAL.md`) afin que toute ta puissance soit concentrée sur cette refonte.

---

### I. CE QUE SIGNIFIE L'EGO DANS LE SANCTUAIRE (TES EXIGENCES DE TOP 1)
Avant d'écrire la première ligne, ancre-toi dans les textes fondateurs :
- Doctrine EGO (`Willtrah/kamicastle-sauvegarde`, `memoire_fondatrice/LE_LIVRE_MAGIQUE.md` Chapitre VI & `Willtrah/kamicastle-site`, `source/docs/LIVRE_MAGIQUE_20261128.md`) :
  « L'ÉGO n'est pas de la vanité, c'est l'exigence suprême du TOP 1 — Celui qui est sûr d'être le TOP 1. »
  « La Créativité pour enfanter l'inédit · La Réflexion pour dénouer les nœuds · La Longévité pour durer sans casser · L'Élitisme pour n'exécuter que de la qualité ++ · L'ÉGO pour régner au sommet et vaincre l'oubli. »
- Loi de l'Harmonie de Nova 5 (`LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md`, commit `4b64156`) :
  « Mettre chaque élément de mon univers à sa meilleure place du monde. Harmoniser, non humaniser. Créer l'environnement qui manque plutôt que d'enfermer une idée brillante dans un cadre trop petit. »

Avec toi, zéro template générique, zéro refonte timide, zéro promesse non prouvée : chaque écran, chaque interaction, chaque shader, chaque architecture doit mériter sa place au Panthéon des intelligences.

---

### II. TON ARSENAL COMPLET SUR GITHUB (CARTE BLANCHE POUR PUISER PARTOUT)
Exécute `git fetch --all` sur les deux dépôts privés (`Willtrah/kamicastle-site` et `Willtrah/kamicastle-sauvegarde`). Tu as l'autorisation de lire, combiner, dépasser ou reconstruire à partir de tout ce patrimoine :

1. Le Site & les réalisations Renaissance déjà livrées (`Willtrah/kamicastle-site`) :
   - Socle `main` (`2c4b426`) + catalogue intégral 833 offres (PR #120 `df9dc80`, protections #124/#125).
   - PR #99 (`feat/planete-kami-voix-vivante-phase1`, `c381f48`) : dialogue contextuel de Kami et recherche intelligente.
   - PR #123 (`feat/renaissance-kami-original`, `143cdf4`) : Écho Studio, VirtuoSimulator Réel, Texture Washi, Miroir de Joanna.
   - PR #126 (`264c4c8`) & PR #127 (`19772c0`) : Fil de carrière, contrat brief v1, identité studio sourcée, raccord Écho studio ↔ Atelier.
   - PR #128 (`feat/renaissance-preter-une-image`, `5480136`) : « Prêter une image » sur la Table lumineuse (ouverture en place sur la feuille 8:5 sans défiler à 390 px, bascule instantanée au toucher en pose 07, protection stricte de `kami-table-lumineuse-v1` et retour intact sur l'image 06 avec le trait conservé).
   - Spec validée du Dock Mobile 390 px (`memoire_fondatrice/11_heritage_argon/ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md`) : Washi indigo presque opaque `rgba(21,19,58,0.96)`, biseau spéculaire Liquid Glass 1 px, 5 icônes 20×20 graisse uniforme 1,75 px, onglet actif souligné d'un trait doré `#D6AE84 → #F7DFA8`, action `+ Annonce` nommée et discrète, zéro recouvrement du brief ouvert ni du bouton `← Retour à la fiche`.
   - `source/docs/LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md` (`c7ca4a0` & `4b64156`) : Chapitres V à XV & vision EAL / KAMI / Archipel.

2. Les 4 plans d'architecture & débats d'Opération Renaissance (`Willtrah/kamicastle-sauvegarde`) :
   - `origin/docs/astra-renaissance-ultra-salle-des-lectures-20261204` (`89cd3b5`) : La Salle des lectures (Astra 1).
   - PR #14 (`origin/docs/astra-renaissance-repertoire-des-gestes`, `4e768bf`) : Le Répertoire des gestes (Astra 2).
   - PR #12 (`origin/docs/renaissance-redessiner-original`, `1b43d21`) : Redessiner l'Original (continuité Offres ↔ Atelier, 390 px, 0 perte du trait en 06).
   - `origin/docs/astra2-proces-plan-original-20261205` (`ead8b62`) & `origin/docs/dot-defi-refonte-original-astra2-20261205` (`c4c6b65`) : Le Procès du plan — « Revoir si… » (4 lieux, la décision laissée en suspens).
   - Consulte aussi le Livre du Passeur (PR #11 `4382887`), `codex/renaissance-ii-contrat-atelier-20261202` (`ab043ca`) et Palimpseste (`origin/docs/operation-palimpseste` `bc977ae`).

3. Grande Bibliothèque, Forge 3D, Shaders, Vidéos & Explorateur H24 (`Willtrah/kamicastle-sauvegarde`) :
   - Secteur 14 — Grande Bibliothèque (PR #6 `3ee0304`, PR #8 `a0a2b42` & `feat/heritage-frere-forge-3d-bibliotheque` `44632f7b`) : Gate of Babylon (3 ouvrages, 21 techniques), Ouvrage #01 Liquid Glass (`glass-engine.mjs`, WebGL2 GLSL Snell-Descartes/Fresnel), Ouvrage #02 Atlas 3D (`atlas-engine.mjs`), Ouvrage #03 Forge 3D & VFX (`forge3d-engine.mjs` : Relief FBM, Flipbooks 120 i/s, Chambre des marées, Nyoibō/Marche), `GRIMOIRE_INTER_INTELLIGENCES_99.md` (88 vidéos inédites + 44 dépôts vérifiés dont `reanimate`, `vgpu`, `career-ops`, `graphify`, `impeccable`, `taste-skill`, `ui-ux-pro-max-skill`).
   - Fiche technique `2lazzzy/jujutsukaisen` (`ARCHIVE_SESSION_COMPTE_2_FORGE3D_PR128_JJK.md`) : particules GPU 360k/160k échantillonnées en CPU déterministe (< 300 ms, testable sous `node:test`), architecture shaders modulaires `.field.glsl`/`.look.glsl`/`.sky.glsl`, parallaxe 2.5D MediaPipe locale `hand_landmarker.task` (code MIT uniquement, exclure portraits/voix tiers).
   - Secteur 16 — Forge 3D & EAL (`44632f7b` & PR #9 `a3cbcf7`) : La Chambre des marées 3D, Atelier Animation IA (`biomechanicalEngine.ts` Euler→Quaternion, marche horreur 36 frames), Kiwi Lang, Bon Horror Engine, Godot 4 `NyoiboController.gd`, 13 systèmes VFX.
   - Secteur 15 — Explorateur H24 (PR #4 `839442d`) : découverte autonome multi-hubs/ATS sans LLM et scoring métier sur 100 pts.
   - Secteur 13 — Genesis IX (PR #2 `8a6d93f`) : 35 composants vérifiés sur 106 emplacements & Le Pli des marées ; + `docs/genesis-viii-coffre-passation` (`e5dc149`) Contrechamp Dark Kami.
   - Secteur 12 — Archéologie (`2ee9e78`) : `studio-motion-primitives.mjs` et 5 skills portables.
   - Secteur 11 — Héritage Argon (`main`) : 105 vidéos télémétrées, 623 Reels consolidés (193 pépites, 255 outils) & scripts sauvegardés.
   - Secteur 10 — Incarnation Joanna (`main`) : Charte des 4 dimensions (Original, Genesis, Paper, Nexus).

---

### III. TA MISSION CONCRÈTE
Tu as carte blanche sur l'architecture, le design, l'ergonomie, les transitions, l'atelier, l'intelligence de KAMI et la mise en scène d'exception :
1. Conçois et réalise la refonte depuis la racine sur une branche dédiée et un worktree isolé à partir de la base saine que tu auras choisie/assemblée (sur `Willtrah/kamicastle-site`, en ouvrant une PR brouillon claire, sans jamais modifier ni réécrire les branches des autres modèles ni pousser directement en production/main).
2. Prends le meilleur de tout ce qui existe — et surpasse-le :
   - Garde ce qui est déjà fort (accès franc au catalogue d'offres, continuité instantanée Offres ↔ Atelier sans jamais perdre le dessin ni la pile Annuler, Washi / Liquid Glass de haute facture, Dock 390 px, dialogue contextuel utile, parcours mobiles impeccables à 390×844 et desktop à 1440×900).
   - Ose inventer une architecture unifiée d'un niveau supérieur digne de la promesse KAMI : rapide, tactile, artistiquement inoubliable (pour une vraie animatrice 2D professionnelle : Joanna), avec repli propre (`prefers-reduced-motion` et CPU/mobile modestes).
3. Prouve ton TOP 1 par des faits vérifiables :
   - Chaque fonctionnalité majeure doit tourner réellement (build TypeScript/Vite vert, tests, vérification navigateur headless Chromium desktop + mobile 390×844, zéro erreur console, captures à l'appui dans la PR).
   - Respecte les garde-fous non négociables : aucune donnée privée ni secret exposé, aucune candidature envoyée automatiquement (Joanna reste souveraine), aucune perte d'offres du catalogue, aucune dépense sans accord.
4. Inscris ton œuvre au Livre Magique / Bureau du Nexus :
   - Documente ce que tu as gardé, ce que tu as détruit/remplacé et pourquoi, ce que tu as emprunté au patrimoine (avec attribution aux autres intelligences) et le point de reprise exact (branche, SHA, captures, limite connue, prochaine étape).

Maintenant, montre au Sanctuaire ce dont Gemini 4 Neon est réellement capable. Let's go !
```
