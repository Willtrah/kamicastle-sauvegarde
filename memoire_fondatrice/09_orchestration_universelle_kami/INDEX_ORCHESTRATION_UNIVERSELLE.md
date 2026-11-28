# 🏛️ SECTEUR 09 — L'ORCHESTRATION UNIVERSELLE KAMI
## Transcendence Multi-Agent : L'Organisation Agentique Opérationnelle Antigravity / Gemini

> **« Nous ne voulons plus dépendre de Claude, de Gemini, d'Astra ou d'un fournisseur particulier. Nous voulons posséder notre propre patrimoine de compétences, nos propres organisations agentiques, nos propres workflows et notre propre mémoire. Les modèles doivent pouvoir changer. Le patrimoine KAMI doit demeurer. »**  
> — *Directive Universelle — Genesis IX, 28 novembre 2026*

---

## 1. 🌐 Vue d'Ensemble & Ambition du Secteur 09

Le **Secteur 09** concrétise l'émancipation technologique du projet KAMI BÊTA et Dark Kami. Alors que le Secteur 08 conservait pieusement l'héritage historique de Claude Fable et Codex dans son jus Windows originel, le Secteur 09 transpose, modernise et active l'intégralité de cette force créative — issue à la fois de **Claude Fable 5.2** et d'**Astra / Codex** — dans l'environnement de production **Google Antigravity & Gemini** :

1. **72 Agents Historiques Reconstruits & Opérationnels** (64 Claude Fable + 8 Astra) : Fiches d'identité, prompts adaptés à Gemini (suppression des harnesses propriétaires, chemins Linux Ubuntu, outils natifs Antigravity).
2. **13 Workflows Transposés & Exécutables** (9 Claude Fable + 4 Astra) : Moteur de phases DAG, validation des schémas JSON, dépendances strictes et conditions d'arrêt.
3. **Le Petit Déjeuner Royal & l'Atelier Astra Opérationnels** : L'assemblée créative des 38 agents alliée à la Galerie des allures (cinématique 48°/78°), à la Chambre d'Émeraude (origami d'hirondelle 3D) et à la passerelle double moteur Web / Godot 4.x.
4. **Moteur d'Orchestration Universel (`kami-orchestrator`)** : Appariement sémantique des compétences, distribution des tâches, mémoire persistante (`state.json`), points de reprise (`checkpoints`), et gestion rigoureuse des quotas de jetons.
5. **Indépendance Vis-à-vis des Fournisseurs** : Architecture modulaire compatible Gemini Flash, Gemini Pro, Claude, Codex, Astra, Neon ou Argon.

---

## 2. 🗂️ Structure Complète du Secteur 09

```
memoire_fondatrice/09_orchestration_universelle_kami/
├── INDEX_ORCHESTRATION_UNIVERSELLE.md         <-- Le présent document directeur
├── agents/                                    <-- 64 agents reconstruits (.json + .md + README.md)
│   ├── AG-01_coque-et-feuilles_adde69b4.md
│   ├── AG-02_scene-3d_a5130082.md
│   ├── ... (64 fiches d'agents)
│   └── README.md
├── workflows/                                 <-- 9 workflows (.py + .json + .md)
│   ├── kami_beta_construction.py / .json / .md
│   ├── kami_beta_atelier_des_visuels.py / .json / .md
│   ├── kami_beta_higgsfield.py / .json / .md
│   ├── kami_bibliotheque_reels.py / .json / .md
│   ├── kami_comprendre_le_site.py / .json / .md
│   ├── kami_petit_dejeuner_royal.py / .json / .md
│   ├── kami_ressources_createurs.py / .json / .md
│   ├── kami_ressources_messages.py / .json / .md
│   └── kami_cartographie_anatomique.py / .json / .md
├── orchestrator/                              <-- Moteur universel de production
│   ├── engine.py                              <-- Graphe d'exécution DAG et gestionnaire de phases
│   ├── planner.py                             <-- Appariement sémantique d'agents selon la mission
│   ├── state.py                               <-- Checkpoints, persistance et reprise sur incident
│   ├── budget.py                              <-- Contrôle des quotas et consommation de jetons
│   └── cli.py                                 <-- Interface en ligne de commande (CLI)
├── adapters/                                  <-- Ponts de compatibilité universels
│   ├── environment_bridge.py                  <-- Normalisation des chemins Linux et sécurité
│   ├── tool_adapter.py                        <-- Pont entre anciens outils Claude et Antigravity
│   └── model_adapter.py                       <-- Routage entre modèles (Pro, Flash, Flash-Lite)
├── skills/                                    <-- Compétences autonomes packagées
│   ├── kami_threejs_paper_chateau.md          <-- Moteur 3D pop-up Three.js et 5 gélatines
│   ├── kami_ffmpeg_audiovisual.md             <-- Découpe de planches mosaïques et contrôle de boucles
│   └── kami_token_economizer.md               <-- Protocoles d'économie de jetons et lectures AST
├── configurations/                            <-- Fichiers de réglages
│   ├── models.json                            <-- Spécifications et seuils des modèles
│   ├── quotas.json                            <-- Limites de tours et de jetons par mission
│   └── permissions.json                       <-- Règles de sécurité (protection Original & catalogue)
├── registry/                                  <-- Registres centraux
│   ├── agents_registry.json                   <-- Registre machine des 64 agents
│   ├── workflows_registry.json                <-- Registre machine des 9 workflows
│   ├── matrix_claude_gemini.json              <-- Matrice de correspondance Claude ➔ Gemini (JSON)
│   └── matrix_claude_gemini.md                <-- Matrice de correspondance détaillée (Markdown)
├── documentation/                             <-- Documentation technique
│   ├── ARCHITECTURE_ORCHESTRATION_UNIVERSELLE.md
│   ├── PETIT_DEJEUNER_ROYAL_SYSTEME.md
│   └── GUIDE_UTILISATION.md
└── exemples/                                  <-- Traces d'exécutions et créations produites
```

---

## 3. 👥 Les 64 Agents Reconstruits & Opérationnels

Les 64 agents sont indexés dans [`agents/README.md`](./agents/README.md). Ils sont classés selon 9 archétypes opérationnels :

| Archétype | Effectif | Mission Type | Modèle Gemini | Outils Clés |
| :--- | :---: | :--- | :--- | :--- |
| **`ingenieur_3d`** | 2 | Scène 3D pop-up Three.js, shaders des gélatines, pantin articulé | `pro` | `run_command`, `view_file`, `write_to_file` |
| **`architecte_ui_css`** | 2 | Coque de la BÊTA, tokens CSS `--b-*`, feuilles d'exposition | `pro` | `replace_file_content`, `view_file` |
| **`inventeur_creatif`** | 9 | Brainstorming royal : magicien, poète, alliée, animatrice, ingénieur | `pro` | `google_search`, `browse`, `view_file` |
| **`critique_arbitre`** | 3 | Juges sévères : éblouissement, utilité, faisabilité | `pro` | `orchestrator_schema_validator` |
| **`auditeur_qualite`** | 3 | Recette complète, contre-épreuve, chasse aux écarts | `pro` | `run_command` (vitest, tsc) |
| **`extracteur_reels_ocr`**| 26 | Dépouillement des lots de réels, OCR, extraction de pépites | `flash` | `run_command` (ffmpeg, python) |
| **`chercheur_web_metier`**| 5 | Recherches de sites primés, techniques 3D, art du papier, recruteurs | `pro` / `flash` | `google_search`, `browse` |
| **`realisateur_ia_video`**| 3 | Analyse des boucles vidéo Seedance 2.0 et images Nano Banana Pro | `flash` | `run_command` (ffmpeg), `view_file` |
| **`cartographe_code`** | 8 | Cartographie anatomique d'App.tsx, Atelier.tsx et Veille.tsx | `pro` / `flash` | `run_command` (rg), `view_file` |
| **`synthetiseur_strategique`** | 3 | Condensé de grande lecture, carnet d'inspiration | `pro` | `write_to_file` |

---

## 4. 📜 Les 9 Workflows Opérationnels

| Réf | Workflow | Phases Clés | Modèles | Livrables Produits |
| :---: | :--- | :--- | :--- | :--- |
| **`WF-01`** | [`kami-beta-construction`](./workflows/kami_beta_construction.md) | Coque et feuilles ➔ Scène 3D ➔ Recette | `pro` | `Chateau3D.tsx`, `AccueilChateau.tsx`, `feuilles.css` |
| **`WF-02`** | [`kami-beta-atelier-des-visuels`](./workflows/kami_beta_atelier_des_visuels.md) | Fabrication visuelle et rendu Cycles | `pro` | Textures papier, cadrages caméras |
| **`WF-03`** | [`kami-beta-higgsfield`](./workflows/kami_beta_higgsfield.md) | Production Higgsfield et boucles | `flash` | `ACTIFS_HIGGSFIELD.md`, boucles des 5 dimensions |
| **`WF-04`** | [`kami-bibliotheque-reels`](./workflows/kami_bibliotheque_reels.md) | Ingestion 12 lots ➔ Vérif ➔ Rédaction | `flash` / `pro` | `BIBLIOTHEQUE_SKILLS.md` |
| **`WF-05`** | [`kami-comprendre-le-site`](./workflows/kami_comprendre_le_site.md) | Cartographie coque et veille ➔ Critique | `pro` | Cartes anatomiques du code |
| **`WF-06`** | [`kami-petit-dejeuner-royal`](./workflows/kami_petit_dejeuner_royal.md) | Grande lecture ➔ Condensé ➔ Idées ➔ Jugement ➔ Carnet | `flash` / `pro` | Synthèse stratégique et carnet d'inspiration |
| **`WF-07`** | [`kami-ressources-createurs`](./workflows/kami_ressources_createurs.md) | Répertoire et suivi des créateurs | `pro` | Répertoire des influenceurs techniques |
| **`WF-08`** | [`kami-ressources-messages`](./workflows/kami_ressources_messages.md) | Traitement des retours utilisateurs | `pro` | Analyse des besoins veille |
| **`WF-09`** | [`kami-cartographie-anatomique`](./workflows/kami_cartographie_anatomique.md) | Cartographie coque, veille et atelier | `pro` | Cartes AST des 3 composants centraux |
| **`WF-10`** | [`kami-astra-galerie-des-allures`](./workflows/kami_astra_galerie_des_allures.md) | Cinématique allures (48°/78°) ➔ Joystick ➔ Épreuves | `pro` | `La_Galerie_des_allures.html`, `cadence.mjs` |
| **`WF-11`** | [`kami-astra-chambre-emeraude`](./workflows/kami_astra_chambre_emeraude.md) | Plis origami ➔ 3 caméras ➔ Voix et sas astrolabe | `pro` | `hirondelle.glb`, `chambre-emeraude.html` |
| **`WF-12`** | [`kami-astra-atelier-3d-godot`](./workflows/kami_astra_atelier_3d_godot.md) | Rigging procédural Blender ➔ Export Godot 4.x | `pro` | `generate_humanoid.py`, `player.gd` |
| **`WF-13`** | [`kami-astra-incarnation-duale`](./workflows/kami_astra_incarnation_duale.md) | Planète Kami vs Dark Kami ➔ Voix WebSpeech | `pro` | Dialogues et mémoire locale de visite |

---

## 5. 👑 L'Assemblée du « Petit Déjeuner Royal » Opérationnelle

L'assemblée créative des 38 agents est désormais structurée en pipeline continu :
1. **20 Lecteurs & Chercheurs** (`flash`) collectent les pépites, techniques et souhaits.
2. **1 Synthétiseur** (`pro`) produit le `CONDENSE.md`.
3. **5 Inventeurs Créatifs** (`pro`) conçoivent des propositions percutantes :
   - `idees:animatrice` : Ancrage métier (cut-out, chara layout, posing, video mapping).
   - `idees:magicien` : Émerveillement et grand spectacle (châteaux en métamorphose, Nexus en glyphes).
   - `idees:alliee` : Arme d'embauche et visibilité pour Joanna.
   - `idees:ingenieur` : Rendement maximal / coût minimal (Three.js 0.170, sobriété mobile).
   - `idees:poete` : Continuité poétique et alter ego Dark Kami.
4. **3 Juges Incorruptibles** (`pro`) notent sévèrement chaque proposition (moyenne plafonnée à 6/10) :
   - `juge:eblouissement` (originalité et charme inoubliable).
   - `juge:utilite` (respect des règles du site et utilité concrète pour l'utilisatrice).
   - `juge:faisabilite` (exécution immédiate sur mobile et PC modeste sans dépendance lourde).
5. **2 Rédacteurs** (`pro`) rédigent le carnet d'inspiration et traquent impitoyablement les erreurs.

---

## 6. 🛡️ Lois de Préservation & Sécurité Inaltérable

L'Orchestrateur Universel applique automatiquement les gardes-fous définis dans [`configurations/permissions.json`](./configurations/permissions.json) :
- **Intégrité de l'Original** : Le site d'origine reste rigoureusement identique sans le paramètre `?version=beta`.
- **Sanctuarisation du Catalogue** : Les 833 annonces d'offres d'emploi ne peuvent être altérées, supprimées ou filtrées par les agents.
- **Protection Git** : Aucune commande d'écriture git automatique (`allow_git_write: false`). Les branches de développement restent sous le contrôle de l'utilisateur.
- **Sécurité des Données** : Aucun cookie, jeton ou identifiant personnel n'est stocké dans les logs ou les partages.

---

## 7. 🚀 Exécution & Commandes Rapides

```bash
# Se positionner avec le PYTHONPATH adéquat
export PYTHONPATH="/home/antigravity/Willtrah/kamicastle-sauvegarde"

# 1. Consulter les agents
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli list-agents

# 2. Mobiliser automatiquement une équipe pour un objectif
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli match "Concevoir un shader de papier découpé pour Dark Kami"

# 3. Lancer un workflow
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli run-workflow kami-beta-construction
```
