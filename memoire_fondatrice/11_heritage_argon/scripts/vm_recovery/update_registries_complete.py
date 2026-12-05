import os, json

sec09_dir = "/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami"
agents_dir = os.path.join(sec09_dir, "agents")
wf_dir = os.path.join(sec09_dir, "workflows")
reg_dir = os.path.join(sec09_dir, "registry")

# Load all agents
agents = []
for f in sorted(os.listdir(agents_dir)):
    if f.endswith(".json") and f != "README.md":
        with open(os.path.join(agents_dir, f), "r", encoding="utf-8") as fp:
            agents.append(json.load(fp))

# Sort by index
agents.sort(key=lambda x: x.get("index", 999))

# Load all workflows
workflows = []
for f in sorted(os.listdir(wf_dir)):
    if f.endswith(".json"):
        with open(os.path.join(wf_dir, f), "r", encoding="utf-8") as fp:
            workflows.append(json.load(fp))

workflows.sort(key=lambda x: x.get("id", "WF-99"))

# 1. agents_registry.json
with open(os.path.join(reg_dir, "agents_registry.json"), "w", encoding="utf-8") as fp:
    json.dump({
        "version": "1.1.0",
        "total_agents": len(agents),
        "agents": agents
    }, fp, indent=2, ensure_ascii=False)

# 2. workflows_registry.json
with open(os.path.join(reg_dir, "workflows_registry.json"), "w", encoding="utf-8") as fp:
    json.dump({
        "version": "1.1.0",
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
        "original_model": a["claude_reference"]["model"],
        "gemini_model": a["gemini_operational"]["model_primary"],
        "gemini_fallback": a["gemini_operational"]["model_fallback"],
        "tools_mapping": a["gemini_operational"]["native_tools"]
    })

with open(os.path.join(reg_dir, "matrix_claude_gemini.json"), "w", encoding="utf-8") as fp:
    json.dump(matrix, fp, indent=2, ensure_ascii=False)

# 4. matrix_claude_gemini.md
with open(os.path.join(reg_dir, "matrix_claude_gemini.md"), "w", encoding="utf-8") as fp:
    fp.write(f"""# 🔄 Matrice Universelle de Correspondance : Claude & Astra ➔ Gemini ({len(agents)} Agents & {len(workflows)} Workflows)

> **Loi de Préservation et de Succession des Intelligences** :  
> *« Nous ne sommes pas dans une compétition entre fournisseurs. Nous construisons un patrimoine cumulatif. Lorsque Claude ou Astra reviendront, ils devront retrouver leurs fondations préservées et un château considérablement agrandi. »*

---

## 1. Vue Synthétique des Équivalences Modèles & Outils

| Dimension | Standard Historique (Claude Fable / Astra) | Standard Opérationnel Gemini / Antigravity | Rôle / Justification |
| :--- | :--- | :--- | :--- |
| **Haute Création / Raisonnement** | Claude 3.5 Opus / GPT-6 Astra High | **Gemini 1.5/2.0 Pro** | Scène 3D, arbitrage critique, Galerie des allures, Chambre d'Émeraude. |
| **Exécution Rapide / Données** | Claude 3.5 Sonnet / GPT-6 Astra Fast | **Gemini 1.5/2.0 Flash** | Analyse de masse, cinématique, OCR des réels, cadran orbital. |
| **Vérification / Contrôle** | Claude 3.5 Haiku | **Gemini Flash-Lite** | Vérifications de parité des 833 offres, hachage, contrôle d'intégrité. |
| **Double Moteur 3D** | Blender MCP Ultra / Three.js | `generate_humanoid.py` + Godot 4.x | Rendu WebGL léger + scènes jouables Godot synchronisées. |
| **Synthèse Vocale & Émotions** | Web Speech API / Prompts Astra | Moteur vocal Planète Kami / Dark Kami | Double voix (Amélie douce vs Thomas pirate) avec mémoire localStorage. |
| **Gestion Multi-Agents** | agent(), phase(), Codex Harness | `UniversalOrchestrator` / `invoke_subagent` | Moteur DAG à phases avec contrats et mémoire d'état. |

---

## 2. Table Exhaustive des {len(agents)} Agents Reconstruits

| Matricule | Label Historique | Archétype | Workflow | Modèle d'Origine | Modèle Gemini | Outils Antigravity Clés |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
""")
    for m in matrix:
        fp.write(f"| `{m['id']}` | `{m['historical_label']}` | `{m['archetype']}` | `{m['workflow']}` | `{m['original_model']}` | **`{m['gemini_model']}`** | `{', '.join(m['tools_mapping'][:3])}` |\n")

# 5. agents/README.md
with open(os.path.join(agents_dir, "README.md"), "w", encoding="utf-8") as f:
    f.write(f"""# 👥 Registre Opérationnel des {len(agents)} Agents Gemini Reconstruits (Claude Fable & Astra)

Ce répertoire contient l'intégralité des **{len(agents)} fiches d'agents** de Claude Fable, Codex et Astra, intégralement transposées pour l'environnement **Google Antigravity & Gemini**.

## 📊 Répartition par Archétype
""")
    archetypes = {}
    for a in agents:
        archetypes[a['archetype']] = archetypes.get(a['archetype'], 0) + 1
    for arch, count in sorted(archetypes.items(), key=lambda x: -x[1]):
        f.write(f"- **`{arch}`** : {count} agents\n")
    
    f.write(f"\n## 📋 Inventaire Complet des {len(agents)} Agents\n\n")
    f.write("| # | ID Matricule | Label Historique | Archétype | Workflow | Modèle Gemini | Outils Principaux |\n")
    f.write("| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n")
    for a in agents:
        f.write(f"| {a['index']:02d} | [`{a['id']}`](./{a['id']}.md) | `{a['historical_label']}` | `{a['archetype']}` | `{a['workflow_parent']}` | `{a['gemini_operational']['model_primary']}` | `{', '.join(a['gemini_operational']['native_tools'][:3])}` |\n")

print(f"Updated registries: {len(agents)} agents, {len(workflows)} workflows.")
