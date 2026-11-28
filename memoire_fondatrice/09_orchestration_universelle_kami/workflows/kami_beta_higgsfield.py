"""
Exécuteur opérationnel pour le workflow kami-beta-higgsfield (WF-03).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-03",
  "slug": "kami-beta-higgsfield",
  "title": "Production Higgsfield & Boucles Audiovisuelles",
  "description": "Pilotage des requêtes vidéo Seedance 2.0 et images Nano Banana Pro pour les ciels des 5 dimensions et transitions de portes.",
  "historical_source": "01_workflows_scripts/kami-beta-higgsfield-wf_238e2d9f-24b.js",
  "phases": [
    {
      "name": "Production Higgsfield",
      "model_tier": "fast_execution",
      "gemini_model": "flash",
      "agents": [
        "higgsfield"
      ],
      "target_deliverables": [
        "ACTIFS_HIGGSFIELD.md",
        "boucles_ciels.mp4"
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
