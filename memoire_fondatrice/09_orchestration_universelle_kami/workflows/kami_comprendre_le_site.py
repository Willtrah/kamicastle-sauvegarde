"""
Exécuteur opérationnel pour le workflow kami-comprendre-le-site (WF-05).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-05",
  "slug": "kami-comprendre-le-site",
  "title": "Cartographie Anatomique du Code Source",
  "description": "Lecture sobre et cartographie de App.tsx, Atelier.tsx et des flux de données sans saturer la fenêtre de contexte.",
  "historical_source": "01_workflows_scripts/kami-comprendre-le-site-wf_88ff0199-cd7.js",
  "phases": [
    {
      "name": "Cartographie",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "carte:coque",
        "carte:veille"
      ],
      "target_deliverables": [
        "01-coque-navigation.md",
        "02-composants-veille.md"
      ]
    },
    {
      "name": "Critique",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "critique-architecture"
      ],
      "target_deliverables": [
        "RAPPORT_ARCHITECTURE.md"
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
