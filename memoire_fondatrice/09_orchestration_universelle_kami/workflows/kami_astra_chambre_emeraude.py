"""
Exécuteur opérationnel pour le workflow kami-astra-chambre-emeraude (WF-11).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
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
      "agents": [
        "astra:chambre-emeraude"
      ],
      "target_deliverables": [
        "plier_oiseau.py",
        "hirondelle.glb",
        "maquette.mjs"
      ]
    },
    {
      "name": "Seuil et Accès",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "astra:astrolabe-gardien"
      ],
      "target_deliverables": [
        "astrolabe.webp",
        "chambre-emeraude.html"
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
