import os, json

wf_dir = "/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami/workflows"

astra_wfs = [
    {
        "id": "WF-10",
        "slug": "kami-astra-galerie-des-allures",
        "title": "La Galerie des Allures & Cinématique Corporelle (Astra)",
        "description": "Construction, contrôle et métrologie des allures corporelles du pantin (marche 48°, course 78°), joystick tactile virtuel et épreuves multi-stations.",
        "historical_source": "PR_121_feat/genesis-vii-galerie-des-allures",
        "phases": [
            {
                "name": "Cinématique et Allures",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:galerie-des-allures"],
                "target_deliverables": ["cadence.mjs", "monde.mjs", "La_Galerie_des_allures.html"]
            },
            {
                "name": "Contrôle Qualité Mobile",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:protecteur-catalogue-chateau"],
                "target_deliverables": ["VALIDATION_REPORT.md"]
            }
        ]
    },
    {
        "id": "WF-11",
        "slug": "kami-astra-chambre-emeraude",
        "title": "La Chambre d'Émeraude & Vol de l'Hirondelle (Astra)",
        "description": "Mise en scène de la chambre narrative, alignement orbital des 3 anneaux, pliage d'origami sous Blender (hirondelle.glb) et accès privé par l'astrolabe.",
        "historical_source": "PR_119_feat/genesis-viii-chambre-emeraude",
        "phases": [
            {
                "name": "Plis et Maquette",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:chambre-emeraude"],
                "target_deliverables": ["plier_oiseau.py", "hirondelle.glb", "maquette.mjs"]
            },
            {
                "name": "Seuil et Accès",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:astrolabe-gardien"],
                "target_deliverables": ["astrolabe.webp", "chambre-emeraude.html"]
            }
        ]
    },
    {
        "id": "WF-12",
        "slug": "kami-astra-atelier-3d-godot",
        "title": "Atelier 3D & Passerelle Double Moteur Web / Godot 4 (Astra)",
        "description": "Génération procédurale de personnages humanoïdes sous Blender headless, export GLTF compressé, et contrôleur de joueur Godot 4.x.",
        "historical_source": "PR_117_feat/atelier-3d-pipeline",
        "phases": [
            {
                "name": "Génération et Rigging",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:procedural-avatar-blender"],
                "target_deliverables": ["generate_humanoid.py", "character.glb", "character_optimized.glb"]
            },
            {
                "name": "Intégration Godot",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:godot-web-bridge"],
                "target_deliverables": ["player.gd", "door.gd", "main.tscn"]
            }
        ]
    },
    {
        "id": "WF-13",
        "slug": "kami-astra-incarnation-duale",
        "title": "Incarnation Duale Planète Kami & Dark Kami (Astra)",
        "description": "Moteur narratif et vocal gérant la personnalité bienveillante de Planète Kami et l'alter ego pirate tsundere de Dark Kami avec mémoire locale.",
        "historical_source": "PR_119_source/porte/chambre-emeraude.html",
        "phases": [
            {
                "name": "Dramaturgie et Voix",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["astra:voix-emotions"],
                "target_deliverables": ["dialogues_kami_dark.json", "voix_config.json"]
            }
        ]
    }
]

for wf in astra_wfs:
    slug = wf["slug"]
    
    # JSON
    json_path = os.path.join(wf_dir, f"{slug}.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(wf, f, indent=2, ensure_ascii=False)
        
    # MD
    md_path = os.path.join(wf_dir, f"{slug}.md")
    phases_table = "\n".join([
        f"| {i+1} | **{p['name']}** | `{p['gemini_model']}` ({p['model_tier']}) | `{', '.join(p['agents'])}` | `{', '.join(p['target_deliverables'])}` |"
        for i, p in enumerate(wf["phases"])
    ])
    with open(md_path, "w", encoding="utf-8") as f:
        f.write(f"""# 📜 Workflow Astra Reconstruit : `{wf['title']}` (`{wf['id']}`)

## 1. Vue d'Ensemble
- **Identifiant Unique** : `{wf['id']}` (`{slug}`)
- **Description** : {wf['description']}
- **Source Historique** : `{wf['historical_source']}`

---

## 2. Graphe des Phases & Contrats de Livrables
| Phase | Nom de Phase | Modèle Gemini | Agents Mobilisés | Livrables Cibles |
| :---: | :--- | :--- | :--- | :--- |
{phases_table}

---

## 3. Règle de Préservation Non Négociable
- Le site original reste 100% inaltéré sans `?version=beta`.
- Le catalogue des 833 annonces demeure strictement protégé.
- Aucune fusion de Pull Request automatique.
""")

    # Python runner
    py_path = os.path.join(wf_dir, f"{slug.replace('-', '_')}.py")
    py_content = f'''"""
Exécuteur opérationnel pour le workflow {wf['slug']} ({wf['id']}).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {json.dumps(wf, ensure_ascii=False, indent=2)}

    def run(self, mission_id: str = None) -> dict:
        mid = mission_id or f"run_{{self.meta['slug']}}"
        state_dir = os.path.join(self.orchestrator.bridge.scratchpad_dir, "missions")
        state = MissionState(mid, state_dir)
        print(f"\\n🏛️ Lancement du Workflow {{self.meta['title']}} ({{mid}})")
        
        deliverables = {{}}
        for phase in self.meta["phases"]:
            phase_name = phase["name"]
            tasks = []
            for agent_lbl in phase["agents"]:
                tasks.append({{
                    "agent_id": agent_lbl,
                    "prompt": f"Exécute ton rôle {{agent_lbl}} dans la phase {{phase_name}} pour {{self.meta['title']}}"
                }})
            phase_res = self.orchestrator.execute_phase(state, phase_name, tasks)
            deliverables[phase_name] = phase_res
            
        return {{
            "workflow": self.meta["slug"],
            "status": "success",
            "deliverables": deliverables,
            "budget": self.orchestrator.budget.get_summary()
        }}
'''
    with open(py_path, "w", encoding="utf-8") as f:
        f.write(py_content)

print(f"Generated {len(astra_wfs)} Astra workflows in JSON, MD, and PY in {wf_dir}")
