"""
Exécuteur opérationnel pour le workflow kami-bibliotheque-reels (WF-04).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-04",
  "slug": "kami-bibliotheque-reels",
  "title": "Dépouillement des 12 Lots de Reels & Skills",
  "description": "Analyse OCR et transcription vocale des 623 réels Instagram, classement et extraction des compétences exploitables dans la bibliothèque de skills.",
  "historical_source": "01_workflows_scripts/kami-bibliotheque-reels-wf_b3e09533-133.js",
  "phases": [
    {
      "name": "Lecture des lots",
      "model_tier": "fast_execution",
      "gemini_model": "flash",
      "agents": [
        "lot:001",
        "lot:002",
        "lot:003",
        "lot:004",
        "lot:005",
        "lot:006",
        "lot:007",
        "lot:008",
        "lot:009",
        "lot:010",
        "lot:011",
        "lot:012"
      ],
      "target_deliverables": [
        "lots_notes.json"
      ]
    },
    {
      "name": "Vérification",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "verif:1/6",
        "verif:2/6"
      ],
      "target_deliverables": [
        "verifications.json"
      ]
    },
    {
      "name": "Rédaction",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "bibliotheque:redacteur"
      ],
      "target_deliverables": [
        "BIBLIOTHEQUE_SKILLS.md"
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
