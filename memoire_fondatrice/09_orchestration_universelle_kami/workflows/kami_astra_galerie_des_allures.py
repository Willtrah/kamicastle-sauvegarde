"""
Exécuteur opérationnel pour le workflow kami-astra-galerie-des-allures (WF-10).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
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
      "agents": [
        "astra:galerie-des-allures"
      ],
      "target_deliverables": [
        "cadence.mjs",
        "monde.mjs",
        "La_Galerie_des_allures.html"
      ]
    },
    {
      "name": "Contrôle Qualité Mobile",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "astra:protecteur-catalogue-chateau"
      ],
      "target_deliverables": [
        "VALIDATION_REPORT.md"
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
