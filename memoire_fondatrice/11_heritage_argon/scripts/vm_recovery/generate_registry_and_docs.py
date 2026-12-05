import os, json, glob

sec09_dir = "/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami"
agents_dir = os.path.join(sec09_dir, "agents")
wf_dir = os.path.join(sec09_dir, "workflows")
reg_dir = os.path.join(sec09_dir, "registry")
doc_dir = os.path.join(sec09_dir, "documentation")

# Load all agent json
agents = []
for f in sorted(os.listdir(agents_dir)):
    if f.endswith(".json") and f != "README.md":
        with open(os.path.join(agents_dir, f), "r", encoding="utf-8") as fp:
            agents.append(json.load(fp))

# Load all workflow json
workflows = []
for f in sorted(os.listdir(wf_dir)):
    if f.endswith(".json"):
        with open(os.path.join(wf_dir, f), "r", encoding="utf-8") as fp:
            workflows.append(json.load(fp))

# 1. agents_registry.json
with open(os.path.join(reg_dir, "agents_registry.json"), "w", encoding="utf-8") as fp:
    json.dump({
        "version": "1.0.0",
        "total_agents": len(agents),
        "agents": agents
    }, fp, indent=2, ensure_ascii=False)

# 2. workflows_registry.json
with open(os.path.join(reg_dir, "workflows_registry.json"), "w", encoding="utf-8") as fp:
    json.dump({
        "version": "1.0.0",
        "total_workflows": len(workflows),
        "workflows": workflows
    }, fp, indent=2, ensure_ascii=False)

# 3. matrix_claude_gemini.json
matrix = []
for a in agents:
    matrix.append({
        "id": a["id"],
        "historical_label": a["historical_label"],
        "workflow": a["workflow_parent"],
        "phase": a["phase"],
        "archetype": a["archetype"],
        "claude_model": a["claude_reference"]["model"],
        "gemini_model": a["gemini_operational"]["model_primary"],
        "gemini_fallback": a["gemini_operational"]["model_fallback"],
        "tools_mapping": a["gemini_operational"]["native_tools"]
    })

with open(os.path.join(reg_dir, "matrix_claude_gemini.json"), "w", encoding="utf-8") as fp:
    json.dump(matrix, fp, indent=2, ensure_ascii=False)

# 4. matrix_claude_gemini.md
with open(os.path.join(reg_dir, "matrix_claude_gemini.md"), "w", encoding="utf-8") as fp:
    fp.write("""# 🔄 Matrice Complète de Correspondance Claude ➔ Gemini (64 Agents & 9 Workflows)

> **Loi de Préservation et de Succession des Intelligences** :  
> *« Nous ne sommes pas dans une compétition entre fournisseurs. Nous construisons un patrimoine cumulatif. Lorsque Claude reviendra, il devra retrouver ses fondations préservées et un château considérablement agrandi. »*

---

## 1. Vue Synthétique des Équivalences Modèles & Outils

| Dimension | Standard Historique Claude Fable | Standard Opérationnel Gemini / Antigravity | Rôle / Justification |
| :--- | :--- | :--- | :--- |
| **Haute Création / Raisonnement** | Claude 3.5 Opus / Claude Fable 5.2 | **Gemini 1.5/2.0 Pro** | Scène 3D, arbitrage critique des juges, vision architecturale. |
| **Exécution Rapide / Données** | Claude 3.5 Sonnet | **Gemini 1.5/2.0 Flash** | Lecture des lots de réels, OCR, analyse de métadonnées, cartographie. |
| **Vérification / Hachage** | Claude 3.5 Haiku | **Gemini Flash-Lite** | Vérifications de complétude, hachage SHA-256, tri de listes. |
| **Terminal & Shell** | Bash / PowerShell | `run_command` (Linux Bash Ubuntu) | Commandes système contrôlées par bac à sable. |
| **Lecture de Fichiers** | Read | `view_file` | Fenêtrage sobre de lignes pour limiter les tokens. |
| **Édition de Fichiers** | Edit | `replace_file_content` | Remplacement chirurgical et déterministe. |
| **Création de Fichiers** | Write | `write_to_file` | Écriture contrôlée hors du catalogue protégé. |
| **Recherche Web** | WebSearch | `google_search` | Exploration en temps réel des sources et références. |
| **Extraction Web** | WebFetch | `browse` | Lecture directe de la documentation et des pages web. |
| **Gestion Multi-Agents** | agent(), phase() | `UniversalOrchestrator` / `invoke_subagent` | Moteur DAG à phases avec contrats et mémoire d'état. |

---

## 2. Table Exhaustive des 64 Agents Reconstruits

| Matricule | Label Historique | Archétype | Workflow | Modèle Claude | Modèle Gemini | Outils Antigravity Clés |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
""")
    for m in matrix:
        fp.write(f"| `{m['id']}` | `{m['historical_label']}` | `{m['archetype']}` | `{m['workflow']}` | `{m['claude_model']}` | **`{m['gemini_model']}`** | `{', '.join(m['tools_mapping'][:3])}` |\n")

# 5. Documentation files
with open(os.path.join(doc_dir, "ARCHITECTURE_ORCHESTRATION_UNIVERSELLE.md"), "w", encoding="utf-8") as fp:
    fp.write("""# 🏛️ Architecture de l'Orchestration Universelle KAMI

## 1. Principes Fondateurs
L'Orchestrateur Universel KAMI est conçu pour affranchir le projet KAMI BÊTA et Dark Kami de toute dépendance exclusive envers un fournisseur d'intelligence artificielle particulier.
Que le système soit piloté par Claude, Gemini, Astra, Codex, Neon ou Argon, l'organisation agentique, les règles de préservation, les contrats d'interface et le patrimoine technique demeurent identiques et directement exécutables.

## 2. Diagramme Architectural

```mermaid
graph TD
    User([Utilisateur / Mission]) --> Orchestrator[Orchestrateur Universel Kami]
    Orchestrator --> Planner[AgentPlanner - Appariement de Compétences]
    Orchestrator --> State[MissionState - Checkpoints & Reprise]
    Orchestrator --> Budget[BudgetManager - Quotas & Sobriété]
    
    Planner --> Registry[(Registre des 64 Agents)]
    
    Orchestrator --> PhaseEngine[Moteur de Phases DAG]
    
    subgraph "Assemblée Créative du Petit Déjeuner Royal"
        PhaseEngine --> Lecteurs[Lecteurs & Chercheurs - 22 agents]
        Lecteurs --> Condense[Condensé de Synthèse - 1 agent]
        Condense --> Inventeurs[5 Inventeurs : Magicien, Poète, Alliée, Animatrice, Ingénieur]
        Inventeurs --> Juges[3 Juges Sévères : Éblouissement, Utilité, Faisabilité]
        Juges --> Redacteurs[2 Rédacteurs : Carnet & Contre-Épreuve]
    end
    
    subgraph "Chantier KAMI BÊTA & Dark Kami"
        PhaseEngine --> Coque[Coque & Feuilles CSS - Tokens --b-*]
        PhaseEngine --> Three3D[Scène 3D Three.js Pop-up]
        PhaseEngine --> Recette[Recette & Contrôle Qualité]
    end
    
    PhaseEngine --> ToolBridge[Pont d'Outils & Sandbox Antigravity]
    ToolBridge --> Output[(Livrables, Artefacts & Code BÊTA)]
```

## 3. Reprise & Tolérance aux Pannes
Chaque phase validée génère un **point de reprise (`checkpoint`)** enregistré dans `scratchpad/missions/<mission_id>_state.json`.
En cas de coupure réseau, d'interruption de session ou de quota atteint, l'orchestrateur peut reprendre exactement à la phase interrompue sans relancer les étapes antérieures (`kami-orchestrator resume <mission_id>`).
""")

with open(os.path.join(doc_dir, "PETIT_DEJEUNER_ROYAL_SYSTEME.md"), "w", encoding="utf-8") as fp:
    fp.write("""# 👑 Le Petit Déjeuner Royal : L'Assemblée des 38 Agents Créatifs

## 1. Origine & Ambition
Conçu par Claude Fable le 12 novembre 2026, le **Petit Déjeuner Royal** (`wf_6be35709-847`) représente l'assemblée créative suprême du projet Kami : 38 agents mobilisés pour absorber des centaines de réels, des vidéos Higgsfield, le style public de Joanna et les souhaits du propriétaire, afin d'engendrer des concepts « jamais vus », rigoureusement jugés et rédigés.

## 2. Les 5 Regards d'Inventeurs
1. **`idees:animatrice`** : Regard métier de l'intérieur (cut-out, chara layout, posing, video mapping, outils de table d'animation).
2. **`idees:magicien`** : Le moment d'émerveillement et de spectacle (châteaux qui se métamorphosent, fusion de deux mondes, château en glyphes de lettres, portails).
3. **`idees:alliee`** : L'alliée de carrière (transformer le site en machine d'embauche pour Joanna sans rien inventer ni envoyer à sa place).
4. **`idees:ingenieur`** : L'ingénieur du possible (le plus grand effet pour le plus faible coût de calcul, Three.js 0.170, compatibilité mobile).
5. **`idees:poete`** : L'âme et la continuité (rituels, saisons, heures du jour, dark kami tsundere, mémoire des passages).

## 3. Les 3 Juges Critiques
- **`juge:eblouissement`** : Sévérité maximale sur l'originalité et la beauté.
- **`juge:utilite`** : Utilité réelle pour Joanna et fidélité absolue aux règles du site.
- **`juge:faisabilite`** : Faisabilité technique immédiate et fluidité sur smartphone modeste.
*Note moyenne plafonnée à 6/10 pour garantir l'excellence des idées retenues.*
""")

with open(os.path.join(doc_dir, "GUIDE_UTILISATION.md"), "w", encoding="utf-8") as fp:
    fp.write("""# 📖 Guide d'Utilisation de l'Orchestrateur Universel Kami

## 1. Commandes Disponibles
L'orchestrateur est accessible en Python ou via le CLI normalisé :

```bash
# Se placer dans le dépôt ou définir le PYTHONPATH
export PYTHONPATH="/home/antigravity/Willtrah/kamicastle-sauvegarde"

# Afficher l'aide
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli --help

# Consulter l'inventaire des 64 agents
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli list-agents

# Consulter les 9 workflows
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli list-workflows

# Sélectionner automatiquement des agents pour une mission
python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli match "Créer une porte d'animation cut-out"
```

## 2. Règles de Sécurité Inviolables
1. **L'Original reste intact** : Aucune retouche sur le site Kami n'est active sans `?version=beta`.
2. **Protection du catalogue** : Les 833 annonces d'offres d'emploi ne doivent jamais être altérées ou filtrées sans autorisation.
3. **Zéro commit/push non consenti** : Aucune fusion automatique de Pull Request.
""")

print("Documentation and registry generated successfully.")
