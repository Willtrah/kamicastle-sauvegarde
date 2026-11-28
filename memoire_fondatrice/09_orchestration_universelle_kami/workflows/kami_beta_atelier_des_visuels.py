"""
Exécuteur opérationnel pour le workflow kami-beta-atelier-des-visuels (WF-02).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-02",
  "slug": "kami-beta-atelier-des-visuels",
  "title": "Atelier des Visuels & Fabrication 3D",
  "description": "Fabrication visuelle des décors et textures papier, modélisation Blender Cycles, cadrages caméras et génération des ciels.",
  "historical_source": "01_workflows_scripts/kami-beta-atelier-des-visuels-wf_4f65bef4-0f0.js",
  "phases": [
    {
      "name": "Fabrication",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "visuels:chateau",
        "visuels:ciels"
      ],
      "target_deliverables": [
        "textures_papier.png",
        "ciels_dimensions.json"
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
