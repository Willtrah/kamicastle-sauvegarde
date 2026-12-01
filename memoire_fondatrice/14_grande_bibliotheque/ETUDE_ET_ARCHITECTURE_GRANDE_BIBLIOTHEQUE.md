# Étude de Faisabilité & Architecture — Mission 002 : La Grande Bibliothèque

- **Directive canonique :** `LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md` — Chapitre XI (*La Bibliothèque des trésors du Web*).
- **Mandat du 1er décembre 2026 :** lancer l'étude pendant l'attente administrative France Travail, exploiter Nexus Mission Control ([PR #3](https://github.com/Willtrah/kamicastle-sauvegarde/pull/3)), Genesis IX ([PR #2](https://github.com/Willtrah/kamicastle-sauvegarde/pull/2)) et l'Archéologie 003 (`google/mission-003-archeologie-nexus`), puis livrer un **premier ouvrage Glass UI consultable et une démonstration isolée vérifiée**.

---

## 1. Capacités Réelles Vérifiées vs Limites (Remote Cloud vs PC vs Drive)

| Capacité / Outil | État mesuré dans ce Remote Cloud (2026-12-01) | Rôle recommandé (Cloud vs PC) |
|---|---|---|
| **Python 3.12 + Pillow (`PIL`) + Node 22 + `jq` + `git` + `gh`** | **Présent et vérifié** | Indexation JSON, schémas, audit sécurité (`audit_archives_securise.py`), tests unitaires, export HTML autonome (`exporter.py`). |
| **Google Chrome + Playwright Python** | **Présent et vérifié** (rendu WebGL2/Canvas/CSS testé en headless) | Recettes automatisées 1440×900 & 390×844 tactile, capture visuelle, contrôle `prefers-reduced-motion`. |
| **`ffmpeg` / `ffprobe` / `tesseract` / `OpenCV (cv2)`** | **Absents par défaut** dans la VM Cloud *(installables via `apt` si autorisé, ou disponibles sur PC)* | **PC local (ou lot dédié)** pour découpage de planches contact, extraction audio/OCR brut des MP4 volumineuses. |
| **Connecteur Google Drive (`gdrive`)** | **Non connecté dans cette session** (médias 814 Mo hors VM) | **Drive** stocke les vidéos brutes volumineuses ; **GitHub** héberge uniquement les manifestes, planches légères, ouvrages et code. |
| **Google Antigravity SDK (`google-antigravity-sdk`)** | **Documentation complète archivée** (Mission 003), package Python non requis pour la structure statique | Pilotage des futurs lots d'analyse multimodale via `BudgetConfig`, `CompactionConfig`, `LiteRTAgentConfig`. |
| **Mesure GPU téléphone physique / écoute audio** | **Non disponible en VM headless** | À valider sur appareil réel avant toute promotion en BÊTA/production. |

---

## 2. Pipeline Incrémental : Vidéo → Connaissances → Ouvrage → Scène 3D

Pour transformer des centaines puis milliers de vidéos en véritables ouvrages sans épuiser les crédits ni dupliquer le déjà-analysé :

```mermaid
flowchart LR
    V["1. Vidéo / Source (Drive ou URL)"] --> S["2. Audit Sécurité & SHA-256 (0 coût API)"]
    S --> D["3. Dédoublonnage & Planche Contact (PC / ffmpeg / LiteRT)"]
    D --> L["4. Lot borné 5-10 vidéos (Gemini Flash + structured_output)"]
    L --> P["5. Synthèse Conceptuelle & Maths (Gemini Pro -> ouvrage.json)"]
    P --> G["6. Index Gate of Babylon (bibliotheque_index.json)"]
    G --> B["7. Liseuse 2D/Mobile + Rayonnage Scène 3D (Genesis IX/X/XI)"]
```

### Règles opérationnelles du pipeline
1. **Ne jamais recommencer l'existant** :
   - Les **105 vidéos** (`manifeste_105_ressources.json`, `TELEMETRIE_MULTIMODALE_105_VIDEOS.json`) et les **623 Reels Argon** (`BASE_623_REELS_PEPITES_ET_OUTILS.json`) sont déjà indexés. La chaîne repart de ces JSON sans réanalyser à l'aveugle.
   - Démonstration vérifiée par [`pipeline_bibliotheque.mjs`](./pipeline_bibliotheque.mjs) : le traitement par lots de 30 sur les 105 ressources détecte automatiquement les doublons exacts (comme `res_002` / `res_003`) et reprend proprement depuis le dernier checkpoint.
2. **Séparation des modèles & économie de crédits (`antigravity-sdk-orchestration.md`)** :
   - **Coût zéro** (`Python` / `Node` / `LiteRTAgentConfig` local) : empreinte SHA-256, détection de doublons par titre normalisé, classification initiale par rayonnage, contrôle de schéma et sécurité.
   - **Gemini Flash** : transcription, OCR des extraits de code sur les planches temporelles, extraction JSON typée (`structured_output`), bornée par `BudgetConfig(max_model_calls, max_input_tokens)`.
   - **Gemini Pro** : uniquement pour fusionner plusieurs vidéos autour d'un même concept, écrire les équations mathématiques et produire le prototype vérifié.
   - **Reprise après quota (`CompactionConfig`)** : chaque lot de 5 à 10 vidéos écrit un checkpoint atomique ; en cas de `StopReason` budget, l'agent suivant reprend au curseur exact.
3. **Rigueur épistémique & Droits** :
   - Toute entrée dans [`bibliotheque_index.json`](./bibliotheque_index.json) et [`ouvrage.schema.json`](./ouvrage.schema.json) distingue explicitement :
     - **`verifie`** : code ou équation exécuté et testé dans le dépôt.
     - **`observe`** : comportement vu dans une planche/vidéo ou décrit dans un index existant.
     - **`hypothese`** : piste d'adaptation dans KAMI BÊTA restant à mesurer.
     - **`doublon`** : référence rattachée à sa source canonique.
   - Les vidéos privées restent sur Drive ; seuls les algorithmes originaux, synthèses et composants propres KAMI sont publiés sur GitHub.

---

## 3. Pont concret entre Catalogue Réel, Scène 3D & Mobile

| Couche | Mécanisme vérifié / proposé | Fichier d'ancrage réel |
|---|---|---|
| **Index partagé (*Gate of Babylon*)** | [`bibliotheque_index.json`](./bibliotheque_index.json) + [`gate_of_babylon.mjs`](./gate_of_babylon.mjs) | 7 rayonnages thématiques ; seuls les titres réellement présents (`01-liquid-glass`) sont ouverts. |
| **Scène 3D Château BÊTA** | Réutiliser le graphe de déplacement par grille (`libre`, `stationProche`, `chemin`) de `serre/monde.mjs` (`kamicastle-site` PR #115) et les primitives caméra `evaluateCinemaCamera` (Mission 003). | Chaque meuble de rayonnage est un obstacle cliquable avec une station d'approche `stationProche` qui passe l'`ouvrage_id` à la liseuse. |
| **Liseuse accessible 2D & Mobile** | Inspirée du patron Genesis IX *Le Pli des marées* (`exporter.py`, `index.html`, clavier `←`/`→`, tactile 390 px, marque-page `localStorage` tolérant au refus de stockage). | [`ouvrages/01_liquid_glass/Ouvrage_01_Liquid_Glass.html`](./ouvrages/01_liquid_glass/Ouvrage_01_Liquid_Glass.html) |
| **Démonstrations isolées & Mode Calme** | Chaque démonstration optique propose 3 paliers (**CSS → Canvas Snell → WebGL2 GLSL**) et bascule automatiquement en Niveau 1 sous `prefers-reduced-motion: reduce`. | [`ouvrages/01_liquid_glass/glass-engine.mjs`](./ouvrages/01_liquid_glass/glass-engine.mjs) |

---

## 4. Livrable Concret : Premier Ouvrage Interactif (*Liquid Glass & Verre Vivant*)

Plutôt que de rester théorique, ce lot matérialise **Ouvrage #01** ([`OUVRAGE_01_LIQUID_GLASS.md`](./ouvrages/01_liquid_glass/OUVRAGE_01_LIQUID_GLASS.md) & [`Ouvrage_01_Liquid_Glass.html`](./ouvrages/01_liquid_glass/Ouvrage_01_Liquid_Glass.html)) à partir de **9 sources réelles** déjà présentes dans nos deux dépôts (`res_017`, `res_104`, `res_002`/`res_003`, `res_102`, Reels `76213610093_Dfgw-2iTd-h` & `De16QLgPl9c`, `verre-vivant.css`, `studio-lighting-bevel.css` de la Mission 003, et `BIBLIOTHEQUE_STYLES.md` PR #98).

- **Ce qui est testable en direct dans la liseuse :**
  - Prise du livre depuis le rayonnage *Matières & Lumière* et feuilletage des 6 chapitres + index des sources.
  - Manipulation temps réel du **Laboratoire Liquid Glass à 3 niveaux** (WebGL2 GLSL `sdRoundBox` + `refract()` + Fresnel Schlick, Canvas 2D Snell-Descartes, et CSS `backdrop-filter`/bevel) avec curseurs IOR (`1.00–2.40`), biseau, dispersion RGB, flou et sélecteur de dimension (*Glace / Nuit / Sakura*).
  - **Vérifications exécutées :** tests unitaires Node (`test_bibliotheque.mjs`) + recette navigateur Chrome headless (`recette_ouvrage_01.py`) en 1440×900 et 390×844 tactile.

---

## 5. Limites Honnêtes & Préservation des Chantiers
- Ce lot livre l'architecture complète, l'index inter-intelligences, le moteur incrémental et le **premier ouvrage interactif complet** ; il ne prétend pas avoir construit la bibliothèque entière ni la scène 3D finale dans `kamicastle-site`.
- **Aucune modification** de `kamicastle-site/main`, du catalogue des 833 offres (PR #120), de `google/france-travail-protection` ni de KAMI Original.
