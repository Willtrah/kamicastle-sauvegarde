"""
Exécuteur opérationnel pour le workflow kami-cartographie-anatomique (WF-09).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-09",
  "slug": "kami-cartographie-anatomique",
  "title": "Cartographie Anatomique Multi-Fichiers (Session Historique)",
  "description": "Cartographie approfondie des trois pôles du site : Coque et navigation, Composants de veille, et Atelier de création / jeu pose-clé.",
  "historical_source": "02_sous_agents_et_journaux/wf_becc4818-1a1/",
  "phases": [
    {
      "name": "Cartographie",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "carte:coque",
        "carte:veille",
        "carte:atelier"
      ],
      "target_deliverables": [
        "carte_coque.md",
        "carte_veille.md",
        "carte_atelier.md"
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
