"""
Exécuteur opérationnel pour le workflow kami-petit-dejeuner-royal (WF-06).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {
  "id": "WF-06",
  "slug": "kami-petit-dejeuner-royal",
  "title": "L'Assemblée Royale des 38 Agents Créatifs",
  "description": "La grande assemblée créative de KAMI BÊTA et Dark Kami : 20 lecteurs/chercheurs, 1 condensé de synthèse, 5 regards d'inventeurs (magicien, poète, alliée, animatrice, ingénieur), 3 juges critiques sévères (éblouissement, utilité, faisabilité), et 2 rédacteurs (carnet & contre-épreuve).",
  "historical_source": "01_workflows_scripts/kami-petit-dejeuner-royal-wf_6be35709-847.js",
  "phases": [
    {
      "name": "Grande lecture",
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
        "lot:012",
        "legendes:1",
        "legendes:2",
        "higgsfield:revue",
        "kami:style",
        "proprietaire:souhaits",
        "recherche:sites-primes",
        "recherche:techniques-3d",
        "recherche:metier-papier",
        "recherche:transformations",
        "recherche:recruteurs"
      ],
      "target_deliverables": [
        "notes_lecture.json"
      ]
    },
    {
      "name": "Condensé",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "condense"
      ],
      "target_deliverables": [
        "CONDENSE.md"
      ]
    },
    {
      "name": "Idées",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "idees:animatrice",
        "idees:magicien",
        "idees:alliee",
        "idees:ingenieur",
        "idees:poete"
      ],
      "target_deliverables": [
        "idees_propositions.json"
      ]
    },
    {
      "name": "Jugement",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "juge:eblouissement",
        "juge:utilite",
        "juge:faisabilite"
      ],
      "target_deliverables": [
        "classement_podium.json"
      ]
    },
    {
      "name": "Carnet",
      "model_tier": "high_reasoning",
      "gemini_model": "pro",
      "agents": [
        "carnet",
        "contre-epreuve"
      ],
      "target_deliverables": [
        "BETA_INSPIRATION.md"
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
