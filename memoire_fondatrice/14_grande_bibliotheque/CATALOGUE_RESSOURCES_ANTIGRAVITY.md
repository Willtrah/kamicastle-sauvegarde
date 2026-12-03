# Catalogue complet des ressources livrées par Antigravity (Google)

Ce fichier recense l’ensemble des branches, Pull Requests, captures, scripts et références rassemblés au fil des passes pour qu’aucune ressource ne reste isolée en cache local.

## 1. Dépôt `Willtrah/kamicastle-site`

| Sujet | État | Branche / PR | SHA & Chemins clés |
| --- | --- | --- | --- |
| **Renaissance II · Parcours Fil de carrière (KAMI ORIGINAL)** | PR brouillon ouverte vers le socle Codex (`#126`) | PR [#127](https://github.com/Willtrah/kamicastle-site/pull/127) (`feat/renaissance-ii-fil-carriere-parcours` → `feat/renaissance-ii-fil-carriere-socle`) | Base Codex `264c4c89f4635623c6c7cd2aa25c1be366900cf7` ; tête `19772c0a16eb8c94cfbe245a50fe1dcbb8e92c93`<br>• Identité studio sourcée (R2) : `source/shared/renaissance/studio-sources.ts`, `source/shared/studios-adn.ts` (+ test)<br>• Raccord contrat v1 R0 : `source/shared/renaissance/brief-offre.ts` (+ test), `source/client/src/renaissance/fil-client.ts`<br>• UI Original : `source/client/src/renaissance/EchoStudioPanneau.tsx`, `BriefDock.tsx`, `source/client/src/v2/fiche/FicheOffre.tsx`, `source/client/src/studio/Atelier.tsx`, `source/client/src/App.tsx`<br>• Captures (fixtures fictives) : `source/docs/captures/renaissance-ii/*.png` |
| **Rétention catalogue & protection disparition annonces** | Fusionnées dans `main` | PR [#124](https://github.com/Willtrah/kamicastle-site/pull/124) & PR [#125](https://github.com/Willtrah/kamicastle-site/pull/125) | Voir `main` (`2c4b426`) |

## 2. Dépôt `Willtrah/kamicastle-sauvegarde`

| Sujet | État | Branche / PR | Chemins exacts dans le dépôt |
| --- | --- | --- | --- |
| **Mission 004 · Explorateur H24 autonome sans LLM** | PR brouillon ouverte | PR [#4](https://github.com/Willtrah/kamicastle-sauvegarde/pull/4) (`google/mission-004-explorateur-h24`) | Voir fichiers de la PR #4 (`839442d8`) |
| **Mission 002 · Sélection 99 Inter-Intelligences & Ouvrage #02 Atlas 3D** | PR brouillon ouverte | PR [#6](https://github.com/Willtrah/kamicastle-sauvegarde/pull/6) (`google/mission-002-selection-99-inter-intelligences`) | `memoire_fondatrice/14_grande_bibliotheque/` (`GRIMOIRE_INTER_INTELLIGENCES_99.md`, `manifeste_99_selection.json`, `repos_verifies_github.json`, `ouvrages/01_liquid_glass/`, `ouvrages/02_atlas_threejs_intelligences/`, `00_cartographie_universelle/` (`3ee0304c`)) |
| **Mission 002 · Grande Bibliothèque (Ouvrage #01 Liquid Glass)** | Branche poussée | `google/mission-002-grande-bibliotheque` (`38ea8974`) | `memoire_fondatrice/14_grande_bibliotheque/` |
| **Mission 003 · Archéologie Nexus (Secteur 12, audit sécurité, skills)** | Branche poussée | `google/mission-003-archeologie-nexus` (`2ee9e789`) | Voir arbre du commit `2ee9e789` |
| **Mission 001 · Journal France Travail & Reprise** | Branches poussées | `google/mission-001-france-travail-journal` (`85c5d192`), `google/reprise-mission-001-2026-12-02` (`d52b0997`) | `instructions/google/` et notes associées |
| **Rangement complet des ressources locales (ce lot)** | PR brouillon ouverte | PR [#8](https://github.com/Willtrah/kamicastle-sauvegarde/pull/8) (`google/inventaire-ressources-inter-intelligences`) | Voir section 3 ci-dessous |
| **Sauvegarde discussions PC (Antigravity & Manus)** | Branche poussée (sans PR) | `backup/antigravity-discussions-2026-12-03` (`2ffdf87b`) | `archives/discussions_antigravity_2026-12-03/` (34 fichiers ajoutés depuis `main`, secrets et base64 masqués) |
| **Secteur 16 · Héritage Forge 3D frère & Ouvrage #03** | Branche poussée (empilée sur PR [#6](https://github.com/Willtrah/kamicastle-sauvegarde/pull/6), sans PR ouverte) | `feat/heritage-frere-forge-3d-bibliotheque` (`44632f7b` → parent PR #6 `3ee0304c`) | `memoire_fondatrice/16_heritage_forge_3d_frere/`, `memoire_fondatrice/14_grande_bibliotheque/ouvrages/03_forge_3d_vfx_cinematique/`, `tests/recette_ouvrage_03.py` (216 fichiers sur PR #6 ; 0 fichier en conflit avec PR #8) |
| **Secteur 16 · Reprise ciblée (fichiers manquants & passations)** | Branche poussée (empilée sur `44632f7b`, sans PR ouverte) | `feat/secteur-16-reprise-ciblee` (`a3cbcf71`) | `memoire_fondatrice/16_heritage_forge_3d_frere/` (`PASSATIONS_REPRISE_44632f7.md`, *La Chambre des marées 3D*, *Atelier Animation IA*, *Kiwi Lang*, *Bon Horror Engine*) |

## 3. Ressources auparavant locales récupérées et rangées ici (`google/inventaire-ressources-inter-intelligences`)

| Ressource | Description | Chemin partagé dans `kamicastle-sauvegarde` |
| --- | --- | --- |
| **Script de recette Playwright Renaissance II** | Parcours automatisé reproductible (`1440×900`, `360×800` + clavier + `reducedMotion`, `390×844` offre disparue) avec variables d’environnement portables | `memoire_fondatrice/14_grande_bibliotheque/recettes/renaissance_ii_recette_playwright.mjs` |
| **Outil `ag-export.js`** | Script Node d’export local des transcripts JSONL (`transcript.jsonl`) depuis les répertoires Antigravity / Jetski | `memoire_fondatrice/08_heritage_claude_fable/08_tresors_623_reels_et_skills/outils_export/ag-export.js` |
| **Outil `kami_export.js`** | Script navigateur autonome TXT / PDF pour exporter une conversation web sans appel réseau ni jeton | `memoire_fondatrice/08_heritage_claude_fable/08_tresors_623_reels_et_skills/outils_export/kami_export.js` |
| **Atlas HTML standalone (Sélection 99)** | Prototype autonome HTML de l’atlas visuel des 99 vidéos (en complément de l’Ouvrage #02 complet de la PR #6) | `memoire_fondatrice/14_grande_bibliotheque/ressources_externes/Atlas_Selection_99_Inter_Intelligences.html` |
| **Pipeline scripts & index OCR WeTransfer 99** | Scripts d’extraction de planches, OCR et construction du corpus (`extract_frames_99.py`, `run_ocr_fast2.py`, `build_corpus_99.py`, `meta_99.json`, `ocr_99.json`) ; l’archive vidéo brute (586 Mo) reste hors Git | `memoire_fondatrice/14_grande_bibliotheque/ressources_externes/wetransfer_99_scripts/` |
| **Fiche *20 AI Agents Blueprint*** | Synthèse KAMI (boucle en 5 étapes, niveaux Shadow/Approve/Autopilot, Business Brain, `[CHECK]`) et lien source | `memoire_fondatrice/14_grande_bibliotheque/ressources_externes/20_AI_AGENTS_BLUEPRINT_REPERES.md` |
| **Fiche *Broch Builds — SpeedCam*** | Analyse technique `YOLO11x + ByteTrack + homographie 4 points` (`speed.py` / `roadspeed.zip`) | `memoire_fondatrice/14_grande_bibliotheque/ressources_externes/BROCHBUILDS_SPEEDCAM_REPERES.md` |

## 4. Éléments temporaires volontairement non versionnés
- **Archive brute WeTransfer `selection_99.zip` / vidéos `.mp4` / planches binaires (`/home/antigravity/incoming_wetransfer_99`)** : ~586 Mo de vidéos tierces déjà indexées dans `meta_99.json`, `ocr_99.json` et PR #6.
- **Caches temporaires de récupération d’incidents (`scratch/git_pool*.json*`, `scratch/artifacts/*.zip`)** : artéfacts CI transitoires ayant déjà servi aux correctifs fusionnés `#124` et `#125`.
- **Branche locale `google/renaissance-ii-fil-carriere-wip` (`27e45e1`)** : brouillon d’attente antérieur à la réception de la PR #126 ; intégralement remplacé et porté par la PR [#127](https://github.com/Willtrah/kamicastle-site/pull/127) (`feat/renaissance-ii-fil-carriere-parcours`).
