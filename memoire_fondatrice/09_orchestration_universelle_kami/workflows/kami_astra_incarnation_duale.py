"""
Exécuteur opérationnel pour le workflow kami-astra-incarnation-duale (WF-13).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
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
      "agents": [
        "astra:voix-emotions"
      ],
      "target_deliverables": [
        "dialogues_kami_dark.json",
        "voix_config.json"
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
