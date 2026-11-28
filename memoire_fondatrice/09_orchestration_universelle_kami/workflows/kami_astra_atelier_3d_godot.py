"""
Exécuteur opérationnel pour le workflow kami-astra-atelier-3d-godot (WF-12).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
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
      "agents": [
        "astra:procedural-avatar-blender"
      ],
      "target_deliverables": [
        "generate_humanoid.py",
        "character.glb",
        "character_optimized.glb"
      ]
    },
    {
      "name": "Intégration Godot",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "astra:godot-web-bridge"
      ],
      "target_deliverables": [
        "player.gd",
        "door.gd",
        "main.tscn"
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
