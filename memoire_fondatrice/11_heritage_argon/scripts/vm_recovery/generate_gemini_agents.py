import os, re, json, glob

src_dir = '/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/08_heritage_claude_fable/03_instructions_agents'
dst_dir = '/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami/agents'

files = sorted([f for f in os.listdir(src_dir) if f.endswith('.md') and f != 'README.md'])

def map_model(claude_model):
    claude_model = (claude_model or '').lower().strip()
    if 'opus' in claude_model:
        return {'primary': 'pro', 'fallback': 'flash', 'tier': 'high_reasoning'}
    elif 'sonnet' in claude_model:
        return {'primary': 'flash', 'fallback': 'flash_lite', 'tier': 'fast_execution'}
    else:
        return {'primary': 'flash', 'fallback': 'flash_lite', 'tier': 'utility'}

def map_tools(claude_tools_str):
    tools_map = {
        'Bash': 'run_command',
        'PowerShell': 'run_command',
        'Read': 'view_file',
        'Edit': 'replace_file_content',
        'Write': 'write_to_file',
        'Glob': 'run_command (find/glob)',
        'Grep': 'run_command (rg)',
        'WebSearch': 'google_search',
        'WebFetch': 'browse',
        'ToolSearch': 'lookup_skill',
        'Skill': 'lookup_skill',
        'StructuredOutput': 'orchestrator_schema_validator',
        'Artifact': 'write_to_file (artifacts/)',
        'mcp__Claude_Browser__': 'browse',
    }
    legacy = [t.strip() for t in re.split(r'[,()]+', claude_tools_str) if t.strip() and not t.strip().isdigit()]
    mapped = []
    for l in legacy:
        found = False
        for k, v in tools_map.items():
            if k in l:
                if v not in mapped: mapped.append(v)
                found = True
                break
        if not found and l not in mapped:
            mapped.append(f'adapter_{l}')
    if 'run_command' not in mapped: mapped.append('run_command')
    if 'view_file' not in mapped: mapped.append('view_file')
    return mapped

def adapt_instructions(text):
    # Remove Claude harness wrapper
    text = re.sub(r'\[Workflow harness — [^\]]+\][^\n]*\n(?:  [^\n]*\n)*', '', text)
    text = re.sub(r'\[Workflow harness — [^\]]+\][^\n]*', '', text)
    
    # Path replacements
    text = text.replace('C:/Users/SaidiFamily/Desktop/kamicastle-site', '/home/antigravity/Willtrah/kamicastle-site')
    text = text.replace('C:\\Users\\SaidiFamily\\Desktop\\kamicastle-site', '/home/antigravity/Willtrah/kamicastle-site')
    text = text.replace('C:/Users/SaidiFamily/Desktop/kamicastle-sauvegarde', '/home/antigravity/Willtrah/kamicastle-sauvegarde')
    text = text.replace('C:\\Users\\SaidiFamily\\Desktop\\kamicastle-sauvegarde', '/home/antigravity/Willtrah/kamicastle-sauvegarde')
    text = text.replace('C:/Users/SaidiFamily/Desktop/Armes du site ultime', '/home/antigravity/recovery_vault/extracted_projets/Armes du site ultime')
    text = text.replace('C:\\Users\\SaidiFamily\\Desktop\\Armes du site ultime', '/home/antigravity/recovery_vault/extracted_projets/Armes du site ultime')
    text = re.sub(r'C:[/\\]Users[/\\][A-Za-z0-9_~]+[/\\]AppData[/\\]Local[/\\]Temp[/\\]claude[/\\][a-f0-9]+[/\\][a-f0-9-]+[/\\]scratchpad', '/home/antigravity/kami_orchestrator/scratchpad', text)
    text = re.sub(r'C:[/\\]Users[/\\]SaidiFamily[/\\]AppData[/\\]Local[/\\]Programs[/\\]node22[/\\]node-v22\.23\.4-win-x64', '/opt/nvm/current/bin', text)
    text = re.sub(r'\$env:Path="[^"]+";\$env:Path', '# Node est deja sur PATH sous Linux', text)
    text = text.replace('curl.exe', 'curl')
    
    # Tool replacements in text
    text = text.replace('ToolSearch', 'lookup_skill / tools natifs')
    text = text.replace('WebSearch', 'google_search')
    text = text.replace('WebFetch', 'browse')
    text = text.replace('Grep', 'rg / run_command')
    text = text.replace('Read', 'view_file')
    text = text.replace('Edit', 'replace_file_content')
    text = text.replace('Write', 'write_to_file')
    
    return text.strip()

registry = []

for idx, f in enumerate(files, 1):
    src_file = os.path.join(src_dir, f)
    with open(src_file, 'r', encoding='utf-8') as fp:
        raw_content = fp.read()
    
    wf_match = re.search(r'\*\*Workflow parent\*\* : `([^`]+)`', raw_content)
    ph_match = re.search(r'\*\*Phase\*\* : ([^\n]+)', raw_content)
    mo_match = re.search(r'\*\*Modèle\*\* : `([^`]+)`', raw_content)
    tools_match = re.search(r'\*\*Outils mobilisés\*\* : ([^\n]+)', raw_content)
    label_match = re.search(r'# 🤖 Fiche Agent : `([^`]+)` \(([a-f0-9]+)\)', raw_content)
    
    raw_label = label_match.group(1) if label_match else f.replace('.md', '')
    raw_hash = label_match.group(2) if label_match else f"agent_{idx}"
    wf_id = wf_match.group(1) if wf_match else "wf_unassigned"
    phase = ph_match.group(1).strip() if ph_match else "General"
    claude_model = mo_match.group(1) if mo_match else "opus"
    claude_tools = tools_match.group(1).strip() if tools_match else "Standard"
    
    instr_match = re.search(r'## 📜 Instructions Reçues\s+```(?:text)?\s*(.*?)\s*```', raw_content, re.DOTALL)
    raw_instructions = instr_match.group(1) if instr_match else ""
    adapted_instructions = adapt_instructions(raw_instructions)
    
    agent_id = f"AG-{idx:02d}_{raw_label.replace(':', '_').replace('/', '_')}_{raw_hash[:8]}"
    gemini_model_info = map_model(claude_model)
    gemini_tools = map_tools(claude_tools)
    
    # Archetype classification
    archetype = "artisan_visuel"
    if "juge" in raw_label: archetype = "critique_arbitre"
    elif "idees" in raw_label: archetype = "inventeur_creatif"
    elif "scene" in raw_label or "3d" in raw_label: archetype = "ingenieur_3d"
    elif "coque" in raw_label or "style" in raw_label: archetype = "architecte_ui_css"
    elif "carte" in raw_label or "comprendre" in wf_id: archetype = "cartographe_code"
    elif "lot" in raw_label or "reels" in wf_id: archetype = "extracteur_reels_ocr"
    elif "higgsfield" in raw_label: archetype = "realisateur_ia_video"
    elif "recherche" in raw_label: archetype = "chercheur_web_metier"
    elif "recette" in raw_label or "contre" in raw_label or "verif" in raw_label: archetype = "auditeur_qualite"
    elif "carnet" in raw_label or "condense" in raw_label: archetype = "synthetiseur_strategique"
    
    agent_data = {
        "id": agent_id,
        "index": idx,
        "historical_label": raw_label,
        "historical_hash": raw_hash,
        "historical_file": f,
        "workflow_parent": wf_id,
        "phase": phase,
        "archetype": archetype,
        "claude_reference": {
            "model": claude_model,
            "tools": claude_tools
        },
        "gemini_operational": {
            "model_primary": gemini_model_info['primary'],
            "model_fallback": gemini_model_info['fallback'],
            "tier": gemini_model_info['tier'],
            "native_tools": gemini_tools,
            "quota_budget_category": "medium" if gemini_model_info['tier'] == 'fast_execution' else "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": "recherche" in raw_label or "carte" in raw_label
        },
        "adapted_instructions": adapted_instructions
    }
    
    registry.append(agent_data)
    
    # Write JSON spec
    json_path = os.path.join(dst_dir, f"{agent_id}.json")
    with open(json_path, 'w', encoding='utf-8') as out_f:
        json.dump(agent_data, out_f, indent=2, ensure_ascii=False)
        
    # Write Markdown documentation card
    md_path = os.path.join(dst_dir, f"{agent_id}.md")
    md_content = f"""# 🛡️ Agent Gemini Reconstruit : `{raw_label}` (`{agent_id}`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `{agent_id}` (Index: #{idx:02d})
- **Label Historique** : `{raw_label}` (Hash: `{raw_hash}`)
- **Archétype Fonctionnel** : `{archetype}`
- **Workflow d'Origine** : `{wf_id}`
- **Phase Opérationnelle** : `{phase}`
- **Fichier Historique Source** : [`{f}`](../../08_heritage_claude_fable/03_instructions_agents/{f})

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `{claude_model}` | **`{gemini_model_info['primary']}`** (Repli: `{gemini_model_info['fallback']}`) |
| **Profil de Raisonnement** | {claude_model.upper()} high effort | `{gemini_model_info['tier']}` |
| **Outils Mobilisés** | `{claude_tools}` | `{", ".join(gemini_tools)}` |
| **Environnement Système** | Windows (`C:\\Users\\SaidiFamily\\...`) | Linux Ubuntu (`/home/antigravity/...`) |
| **Contrôle d'Exécution** | Harness Claude Code | Orchestrateur Universel Kami (`kami_orchestrator`) |

---

## 3. Garde-Fous & Permissions
- **Mode BÊTA Strict** : Toute modification sur le site Kami s'effectue sous le flag `?version=beta` (`data-kami-version="beta"`).
- **Intégrité de l'Original** : Aucun impact sur le catalogue de 833 annonces ou le DOM standard sans paramètre beta.
- **Git Sécurisé** : Lecture seule par défaut (`allow_git_write: false`). Aucun commit ni push direct sans arbitrage explicite.
- **Sobriété de Jetons** : Lectures ciblées AST/grep, pas de relecture exhaustive des fichiers géants sans index préalable.

---

## 4. Instructions Opérationnelles Adaptées pour Gemini

```text
{adapted_instructions}
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{{
  "agent_id": "{agent_id}",
  "model": "{gemini_model_info['primary']}",
  "tools": {json.dumps(gemini_tools)},
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}}
```
"""
    with open(md_path, 'w', encoding='utf-8') as out_f:
        out_f.write(md_content)

print(f"Generated {len(registry)} agent specs in JSON and MD.")

# Write master README in agents directory
with open(os.path.join(dst_dir, 'README.md'), 'w', encoding='utf-8') as f:
    f.write(f"""# 👥 Registre Opérationnel des 64 Agents Gemini Reconstruits

Ce répertoire contient l'intégralité des **64 fiches d'agents historiques** de Claude Fable et Codex, intégralement transposées pour l'environnement **Google Antigravity & Gemini**.

## 📊 Répartition par Archétype
""")
    archetypes = {}
    for a in registry:
        archetypes[a['archetype']] = archetypes.get(a['archetype'], 0) + 1
    for arch, count in sorted(archetypes.items(), key=lambda x: -x[1]):
        f.write(f"- **`{arch}`** : {count} agents\n")
    
    f.write("\n## 📋 Inventaire Complet des 64 Agents\n\n")
    f.write("| # | ID Matricule | Label Historique | Archétype | Workflow | Modèle Gemini | Outils Principaux |\n")
    f.write("| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n")
    for a in registry:
        f.write(f"| {a['index']:02d} | [`{a['id']}`](./{a['id']}.md) | `{a['historical_label']}` | `{a['archetype']}` | `{a['workflow_parent']}` | `{a['gemini_operational']['model_primary']}` | `{', '.join(a['gemini_operational']['native_tools'][:3])}` |\n")

