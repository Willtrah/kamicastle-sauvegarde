"""
Exécuteur opérationnel pour le workflow kami-beta-construction (WF-01).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-01",
  "slug": "kami-beta-construction",
  "title": "Construction Maîtresse KAMI BÊTA « Château de papier »",
  "description": "Construire la BÊTA Château de papier : coque et feuilles (CSS tokens, bascule ?version=beta), scène 3D Three.js (pop-up, 6 portes, pantin cut-out), relecture adverse et recette.",
  "historical_source": "01_workflows_scripts/kami-beta-construction-wf_09179514-cfe.js",
  "phases": [
    {
      "name": "Coque et feuilles",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "coque-et-feuilles"
      ],
      "target_deliverables": [
        "ChateauPapier.tsx",
        "types.ts",
        "AccueilChateau.tsx",
        "feuilles.css"
      ]
    },
    {
      "name": "Scène 3D",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "scene-3d"
      ],
      "target_deliverables": [
        "Chateau3D.tsx",
        "scene.ts",
        "pantin.ts",
        "glyphes.ts",
        "beta-labo.html"
      ]
    },
    {
      "name": "Relecture et recette",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "relecture-recette"
      ],
      "target_deliverables": [
        "RAPPORT_RECETTE_BETA.md"
      ]
    }
  ]
}

    def run(self, mission_id: str = None) -> dict:
        mid = mission_id or f"run_{self.meta['slug']}"
        state_dir = os.path.join(self.orchestrator.bridge.scratchpad_dir, "missions")
        state = MissionState(mid, state_dir)
        print(f"\n🏛️ Lancement du Workflow {self.meta['title']} ({mid})")
        
        deliverables = {}
        for phase in self.meta["phases"]:
            phase_name = phase["name"]
            tasks = []
            for agent_lbl in phase["agents"]:
                tasks.append({
                    "agent_id": agent_lbl,
                    "prompt": f"Exécute ton rôle {agent_lbl} dans la phase {phase_name} pour {self.meta['title']}"
                })
            phase_res = self.orchestrator.execute_phase(state, phase_name, tasks)
            deliverables[phase_name] = phase_res
            
        return {
            "workflow": self.meta["slug"],
            "status": "success",
            "deliverables": deliverables,
            "budget": self.orchestrator.budget.get_summary()
        }
