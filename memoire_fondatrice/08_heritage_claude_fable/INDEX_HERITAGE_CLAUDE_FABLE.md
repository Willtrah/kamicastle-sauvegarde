# 🏛️ SECTEUR 08 — L'HÉRITAGE CLAUDE FABLE & CODEX
## La Mémoire Opérationnelle Complète de la Forge BÊTA « Château de papier » & Dark Kami

> **« Il ne s'agit pas de redémarrer le projet, de réinventer son histoire ou de repartir d'un simple prompt. L'objectif est de reconstituer la continuité du travail réel, en utilisant les dépôts GitHub, les archives, les journaux des agents, les conversations Claude et Claude Code ainsi que les fichiers de développement. »**
> — *Directive Universelle du 28 novembre 2026, §1*

---

## 1. 🌐 Vue d'Ensemble & Emplacement des Coffres

Le **Secteur 08** rassemble les sources réelles, configurations, outils, prompts, journaux et trésors d'ingénierie créés par **Claude Fable 5.2**, **Codex / Astra** et l'armée de sous-agents mobilisée entre le 7 et le 14 novembre 2026.

Toutes les données ont été décantées, assainies (aucun cookie, jeton ou identifiant personnel) et ordonnées pour permettre à **Astra**, **Claude Code**, **Codex**, **Neon** et **Argon** de bâtir directement sans redéchiffrer les archives.

### 📁 Coffre Privé Google Drive (Grandes Archives & Originaux)
Un dossier dédié a été créé sur Google Drive, accessible aux intelligences autorisées :
- 🔗 **Dossier Google Drive** : [KAMI_HERITAGE_CLAUDE_FABLE](https://drive.google.com/drive/folders/1x6720p_AGS2tsbThuBSKJ_o6nIM9TDd2) *(ID: `1x6720p_AGS2tsbThuBSKJ_o6nIM9TDd2`)*
  - 📦 `SUBAGENTS_WORKFLOWS_CLAUDE_FABLE.zip` (139 Mo) : L'archive brute complète des 9 répertoires de sous-agents et journaux. *(ID: `173BxmqJ3fycDVziQHlZ2YnCu0DcXMxoX`)*
  - 📜 `a2d8cd6a-d634-4f39-8394-e6eb07cd9184.jsonl` (22 Mo) : Le journal maître Claude Code originel non fragmenté. *(ID: `1Uoq5Olo4YbxhF2bb-jbp9buE614EHOVc`)*
  - 🔒 `CLAUDE-CODE-LOCAL.7z` (71 Mo) : L'archive chiffrée originale complète de Claude Code. *(ID: `16v0NG9simi1x90xCSSlkzVekRxqpZrwT`)*
  - 🔒 `CODEX-LOCAL.7z` (264 Mo) : L'archive chiffrée originale complète de Codex. *(ID: `1mabt9CWbpgQ_ACJ1J0mVcNO44-IFzcAV`)*
- 🎬 **Rappel Coffre Audiovisuel (102 Vidéos)** : [KAMI_COFFRE_102_VIDEOS_ORIGINALES](https://drive.google.com/drive/folders/1ksTMNrZxmmwL-_yKjFXLlanpB8PWsCow) *(ID: `1ksTMNrZxmmwL-_yKjFXLlanpB8PWsCow`)*

---

## 2. 🗂️ Structure du Secteur 08 dans ce Dépôt

```
memoire_fondatrice/08_heritage_claude_fable/
├── INDEX_HERITAGE_CLAUDE_FABLE.md           <-- Le présent index directeur
├── 01_workflows_scripts/                     <-- Les 8 scripts JS et 7 JSON de workflows originaux
├── 02_sous_agents_et_journaux/                <-- Arborescence complète des 9 workflows et logs JSONL
├── 03_instructions_agents/                   <-- 64 fiches d'instructions individuelles détaillées
│   └── README.md                            <-- Sommaire des agents et accès rapide
├── 04_mcp_et_configurations/                 <-- Configurations assainies (Blender MCP, Settings, Shells)
├── 05_journal_maitre_claude/                 <-- 22 Mo découpés en 64 fragments < 340 Ko
│   └── INDEX_JOURNAL_MAITRE.md              <-- Table de navigation fragment par fragment
├── 06_resultats_outils_et_assets/            <-- Captures d'écran, rendus Browser MCP et PDF
├── 07_actifs_higgsfield_et_art/              <-- ACTIFS_HIGGSFIELD.md, art.py, scripts de géométrie
├── 08_tresors_623_reels_et_skills/           <-- BIBLIOTHEQUE_SKILLS.md, catalogues, OCR/Whisper
└── 09_skills_codex/                          <-- Skills officiels Codex (imagegen, review-agent...)
```

---

## 3. 📜 Les 8 Scripts de Workflows Originaux (`01_workflows_scripts/`)

Les workflows constituent le chef-d'œuvre méthodologique de Claude Fable : ils découpent les missions complexes en phases avec des modèles adaptés (Opus pour la création pure, Sonnet pour les analyses de masse), des contrats d'interfaces stricts et des recettes impitoyables.

| Script Workflow | Rôle & Ambition | Modèles | Fichiers Produits / Cibles |
| :--- | :--- | :--- | :--- |
| [`kami-beta-construction-wf_09179514-cfe.js`](./01_workflows_scripts/kami-beta-construction-wf_09179514-cfe.js) | **La construction maîtresse de KAMI BÊTA** en 3 phases : 1. Coque & feuilles papier, 2. Scène 3D Three.js du château, 3. Relecture adversaire & recette. | Opus | `Chateau3D.tsx`, `AccueilChateau.tsx`, `feuilles.css`, `types.ts`, `pantin.ts` |
| [`kami-petit-dejeuner-royal-wf_6be35709-847.js`](./01_workflows_scripts/kami-petit-dejeuner-royal-wf_6be35709-847.js) | **L'Assemblée des 38 Agents** : ingestion des 12 lots de réels, analyse des souhaits, brainstorming multi-personae et arbitrage critique. | Opus / Sonnet | Synthèse stratégique des réels, propositions d'incarnation Kami & Dark Kami |
| [`kami-comprendre-le-site-wf_88ff0199-cd7.js`](./01_workflows_scripts/kami-comprendre-le-site-wf_88ff0199-cd7.js) | **Cartographie anatomique du code** : lecture de `App.tsx` et `Atelier.tsx` sans saturer le budget de jetons. | Opus | Cartes `01-coque-navigation.md` et `02-composants-veille.md` |
| [`kami-beta-higgsfield-wf_238e2d9f-24b.js`](./01_workflows_scripts/kami-beta-higgsfield-wf_238e2d9f-24b.js) | **Pilotage de l'essai illimité Higgsfield** : génération automatisée des vidéos Seedance 2.0 et images Nano Banana Pro. | Sonnet | `ACTIFS_HIGGSFIELD.md`, boucles des ciels de dimensions |
| [`kami-beta-atelier-des-visuels-wf_4f65bef4-0f0.js`](./01_workflows_scripts/kami-beta-atelier-des-visuels-wf_4f65bef4-0f0.js) | **Fabrication visuelle des décors** : extraction des textures de papier, cadrages de caméras, composition lumière. | Opus | Vignettes du château et textures d'ambiance |
| [`kami-bibliotheque-reels-wf_b3e09533-133.js`](./01_workflows_scripts/kami-bibliotheque-reels-wf_b3e09533-133.js) | **Dépouillement des 12 lots de réels Instagram** : analyse OCR des textes à l'écran, transcription des voix. | Opus / Sonnet | `BIBLIOTHEQUE_SKILLS.md`, catalogue des pépites techniques |
| [`kami-ressources-createurs-wf_a611d28e-aff.js`](./01_workflows_scripts/kami-ressources-createurs-wf_a611d28e-aff.js) | **Extraction et indexation des créateurs clés** découverts dans les réels Instagram. | Opus | `createurs_messages.py`, répertoire d'influenceurs techniques |
| [`kami-ressources-messages-wf_b7a1d352-86d.js`](./01_workflows_scripts/kami-ressources-messages-wf_b7a1d352-86d.js) | **Traitement des retours et messages** pour nourrir les cas d'usage de veille emploi. | Opus | Fiches de requêtes réelles et attentes utilisateurs |

---

## 4. 👥 Le Panthéon des Sous-Agents (64 Agents Cartographiés)

Chaque agent dispose d'une fiche complète dans [`03_instructions_agents/`](./03_instructions_agents/) avec ses instructions brutes, ses outils et ses traces.

| Agent / Label | Workflow | Phase | Modèle | Outils | Réutilisation Opérationnelle par Astra |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `scene-3d` | `wf_09179514-cfe` | Scene 3D | `opus` | 4 | Réutilisation directe pour le moteur Three.js pop-up et les shaders du château |
| `coque-et-feuilles` | `wf_09179514-cfe` | Coque et feuilles | `opus` | 8 | Reprise des jetons CSS --b-*, de la feuille d'exposition et de la bascule de version |
| `higgsfield` | `wf_238e2d9f-24b` | Production Higgsfield | `sonnet` | 6 | Modèle d'automatisation des requêtes vidéo et des boucles de ciels des dimensions |
| `visuels:ciels` | `wf_4f65bef4-0f0` | Fabrication | `opus` | 7 | Modèle d'automatisation des requêtes vidéo et des boucles de ciels des dimensions |
| `visuels:chateau` | `wf_4f65bef4-0f0` | Fabrication | `opus` | 4 | Réutilisation directe pour le moteur Three.js pop-up et les shaders du château |
| `recherche:sites-primes` | `wf_6be35709-847` | Grande lecture | `opus` | 6 | Banque d'expérimentation et briques d'automatisation |
| `lot:010` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `legendes:1` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `idees:alliee` | `wf_6be35709-847` | Idées | `opus` | 3 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `kami:style` | `wf_6be35709-847` | Grande lecture | `sonnet` | 14 | Banque d'expérimentation et briques d'automatisation |
| `higgsfield:revue` | `wf_6be35709-847` | Grande lecture | `opus` | 9 | Modèle d'automatisation des requêtes vidéo et des boucles de ciels des dimensions |
| `lot:003` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `idees:magicien` | `wf_6be35709-847` | Idées | `opus` | 4 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `lot:012` | `wf_6be35709-847` | Grande lecture | `sonnet` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `idees:ingenieur` | `wf_6be35709-847` | Idées | `opus` | 2 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `lot:002` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:006` | `wf_6be35709-847` | Grande lecture | `sonnet` | 5 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `proprietaire:souhaits` | `wf_6be35709-847` | Grande lecture | `sonnet` | 3 | Banque d'expérimentation et briques d'automatisation |
| `idees:alliee` | `wf_6be35709-847` | Idées | `opus` | 1 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `lot:007` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `contre-epreuve` | `wf_6be35709-847` | Carnet | `opus` | 7 | Cadre d'évaluation rigoureuse, métriques d'éblouissement et conformité mobile |
| `lot:005` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `idees:animatrice` | `wf_6be35709-847` | Idées | `opus` | 2 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `lot:004` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `recherche:transformations` | `wf_6be35709-847` | Grande lecture | `opus` | 8 | Banque d'expérimentation et briques d'automatisation |
| `carnet` | `wf_6be35709-847` | Carnet | `opus` | 5 | Cadre d'évaluation rigoureuse, métriques d'éblouissement et conformité mobile |
| `juge:utilite` | `wf_6be35709-847` | Jugement | `opus` | 2 | Cadre d'évaluation rigoureuse, métriques d'éblouissement et conformité mobile |
| `legendes:2` | `wf_6be35709-847` | Grande lecture | `sonnet` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `higgsfield:revue` | `wf_6be35709-847` | Grande lecture | `opus` | 6 | Modèle d'automatisation des requêtes vidéo et des boucles de ciels des dimensions |
| `idees:animatrice` | `wf_6be35709-847` | Idées | `opus` | 2 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `recherche:techniques-3d` | `wf_6be35709-847` | Grande lecture | `opus` | 9 | Banque d'expérimentation et briques d'automatisation |
| `recherche:recruteurs` | `wf_6be35709-847` | Grande lecture | `opus` | 7 | Banque d'expérimentation et briques d'automatisation |
| `recherche:metier-papier` | `wf_6be35709-847` | Grande lecture | `opus` | 7 | Banque d'expérimentation et briques d'automatisation |
| `idees:magicien` | `wf_6be35709-847` | Idées | `opus` | 3 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `lot:008` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `idees:poete` | `wf_6be35709-847` | Idées | `opus` | 2 | Personas et dialogues incarnés pour Planète Kami et Dark Kami |
| `condense` | `wf_6be35709-847` | Condensé | `opus` | 6 | Banque d'expérimentation et briques d'automatisation |
| `lot:001` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:011` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `juge:faisabilite` | `wf_6be35709-847` | Jugement | `opus` | 2 | Cadre d'évaluation rigoureuse, métriques d'éblouissement et conformité mobile |
| `lot:009` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `juge:eblouissement` | `wf_6be35709-847` | Jugement | `opus` | 2 | Cadre d'évaluation rigoureuse, métriques d'éblouissement et conformité mobile |
| `proprietaire:souhaits` | `wf_6be35709-847` | Grande lecture | `sonnet` | 4 | Banque d'expérimentation et briques d'automatisation |
| `carte:coque` | `wf_88ff0199-cd7` | Cartographie | `opus` | 2 | Reprise des jetons CSS --b-*, de la feuille d'exposition et de la bascule de version |
| `carte:veille` | `wf_88ff0199-cd7` | Cartographie | `opus` | 3 | Cartographie structurelle du code et des flux de navigation du site |
| `ressources-createurs` | `wf_a611d28e-aff` | Ressources des créateurs | `opus` | 8 | Réseau relationnel et intégration des retours de la communauté |
| `lot:012` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:002` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:006` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:009` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:005` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:007` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `verif:1/6` | `wf_b3e09533-133` | Verification | `opus` | 3 | Banque d'expérimentation et briques d'automatisation |
| `lot:003` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `verif:2/6` | `wf_b3e09533-133` | Verification | `opus` | 3 | Banque d'expérimentation et briques d'automatisation |
| `lot:011` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:004` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:010` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:008` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `lot:001` | `wf_b3e09533-133` | Lecture des lots | `opus` | 3 | Ingestion des skills graphiques et animations cut-out issus des 623 réels |
| `ressources-messages` | `wf_b7a1d352-86d` | Ressources des messages | `opus` | 5 | Réseau relationnel et intégration des retours de la communauté |
| `carte:veille` | `wf_becc4818-1a1` | Cartographie | `opus` | 4 | Cartographie structurelle du code et des flux de navigation du site |
| `carte:coque` | `wf_becc4818-1a1` | Cartographie | `opus` | 4 | Reprise des jetons CSS --b-*, de la feuille d'exposition et de la bascule de version |
| `carte:atelier` | `wf_becc4818-1a1` | Cartographie | `opus` | 2 | Cartographie structurelle du code et des flux de navigation du site |

---

## 5. 💎 Les 623 Réels Instagram & la Bibliothèque de Skills (`08_tresors_623_reels_et_skills/`)

Le dossier `08_tresors_623_reels_et_skills/` préserve les trésors techniques extraits des 623 réels Instagram :
1. **[`BIBLIOTHEQUE_SKILLS.md`](./08_tresors_623_reels_et_skills/BIBLIOTHEQUE_SKILLS.md)** : La matrice de correspondance entre chaque vidéo analysée et un composant précis de Kami Castle :
   - **Pop-up Three.js & Découpage papier** : Three.js / React Three Fiber (`DfM5a5Bte_M`), Vanta.js (`DdmzJkXz_4M`), Paper texture canvas (`DW6tkCjsAUO`).
   - **Sablier Nexus en Glyphes ASCII** : Shader typographique matriciel (`64480625398_DfW-F-foqaB`).
   - **Pantin Rig Cut-out** : Système d'os 2D et cycle de marche 12 fps (`DZS0E13s9kR`).
   - **Sobriété & Économie de tokens** : Caveman (~75% d'économie, `DXPKGicDAaz`), Stop-slop (`DYbz8-iJNtL`), AntigravityAwesome (1 412 patterns, `DXMmYC6DAhX`).
2. **Pipelines Python d'Automatisation** :
   - `preparer_videos.py` : Mosaïques 3x3, OCR d'images clés, transcription faster-whisper.
   - `generer_bibliotheque_skills.py` : Synthèse et génération automatique de fiches de compétences.
   - `catalogue.csv` & `index_enregistrements.csv` : Répertoire tabulaire exhaustif des 623 réels avec notes d'intérêt.

---

## 6. 🎬 Actifs Higgsfield & Forge 3D (`07_actifs_higgsfield_et_art/`)

Le dossier `07_actifs_higgsfield_et_art/` rassemble les instructions de génération sous la contrainte stricte de l'essai gratuit :
- **[`ACTIFS_HIGGSFIELD.md`](./07_actifs_higgsfield_et_art/ACTIFS_HIGGSFIELD.md)** : Registre complet des prompts, identifiants de génération Cloudfront et réglages des modèles **Seedance 2.0 std/fast** (1080p/720p) et **Nano Banana Pro** (2K, 16:9).
- **Géométrie Mathématique Pure** :
  - `art.py` : Générateur ASCII 3D et projection spatiale.
  - `geometrie_cle.py` & `knockout.py` : Algorithmes de détourage vectoriel de papier.
  - `suivi-higgsfield.csv` : Chronologie des rendus d'accueil et des boucles de ciel.

---

## 7. ⚙️ Configurations MCP & Environnement (`04_mcp_et_configurations/`)

- **`mcp_config_blender.json`** : Configuration du serveur **Blender Lab MCP Ultra** (248 outils d'ingénierie 3D et de scripting headless via Cycles CPU).
- **`settings.json`** : Activation native des workflows dans Claude Code (`enableWorkflows: true`).
- **`claude_config_assainie.json`** : Configuration interne assainie des prompts d'onboarding, seuils de fenêtres de tokens et règles de compression.
- **`shell-snapshots/`** : Hooks d'isolation shell (`pkill`, `rg`, sécurisation des processus).

---

## 8. 🚀 Guide d'Exploitation Immédiate pour Astra & Antigravity

Pour reprendre les travaux de Claude Fable sans refaire l'analyse :
1. **Pour KAMI BÊTA** :
   - Se référer au workflow [`kami-beta-construction-wf_09179514-cfe.js`](./01_workflows_scripts/kami-beta-construction-wf_09179514-cfe.js) et inspecter la branche `claude/beta-fable` sur `Willtrah/kamicastle-site`.
   - Utiliser la fiche [`wf_09179514-cfe_coque-et-feuilles_adde69b4.md`](./03_instructions_agents/wf_09179514-cfe_coque-et-feuilles_adde69b4.md) pour les règles CSS `--b-*` et la feuille d'exposition.
   - Utiliser la fiche [`wf_09179514-cfe_scene-3d_a5130082.md`](./03_instructions_agents/wf_09179514-cfe_scene-3d_a5130082.md) pour le code du château Three.js, les 6 portes (`vigie`, `atelier`, `mur`, `observatoire`, `chambre`, `pont`) et le pantin articulé.
2. **Pour Dark Kami** :
   - Exploiter les personas développés par les agents du « Petit Déjeuner Royal » : [`wf_6be35709-847_idees_magicien_aa790170.md`](./03_instructions_agents/wf_6be35709-847_idees_magicien_aa790170.md) et la bible tsundere (PR #97 / PR #100).
3. **Pour la lecture d'historique Claude Code** :
   - Consulter [`05_journal_maitre_claude/INDEX_JOURNAL_MAITRE.md`](./05_journal_maitre_claude/INDEX_JOURNAL_MAITRE.md) pour lire n'importe quelle tranche d'exécution sans saturer la fenêtre de contexte.
