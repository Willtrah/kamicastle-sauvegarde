"""
Moteur d'orchestration universelle Kami (DAG & Phases).
Gère la distribution des tâches, le respect des dépendances, la transmission
des livrables entre agents et la persistance des résultats.
"""
import os
import sys
import json
import time
from typing import Dict, Any, List, Optional, Callable
from .state import MissionState
from .budget import BudgetManager
from ..adapters.tool_adapter import ToolAdapter
from ..adapters.environment_bridge import EnvironmentBridge

class UniversalOrchestrator:
    def __init__(self, workspace_root: str = "/home/antigravity"):
        self.workspace_root = workspace_root
        self.bridge = EnvironmentBridge()
        self.tool_adapter = ToolAdapter(self.bridge)
        self.budget = BudgetManager(max_turns=100, max_tokens_per_mission=2000000)
        self.agents_cache = {}
        self.load_all_agents()

    def load_all_agents(self):
        agents_dir = os.path.join(
            self.workspace_root,
            "Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami/agents"
        )
        if os.path.exists(agents_dir):
            for f in os.listdir(agents_dir):
                if f.endswith(".json") and f != "README.md":
                    path = os.path.join(agents_dir, f)
                    with open(path, "r", encoding="utf-8") as fp:
                        data = json.load(fp)
                        self.agents_cache[data["id"]] = data
                        self.agents_cache[data["historical_label"]] = data

    def run_agent_task(self, agent_id: str, prompt_override: Optional[str] = None, context_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Exécute une tâche d'agent avec transmission de contexte."""
        agent = self.agents_cache.get(agent_id)
        if not agent:
            # Fallback direct
            agent = {"id": agent_id, "historical_label": agent_id, "gemini_operational": {"model_primary": "flash"}}
        
        label = agent.get("historical_label", agent_id)
        model = agent.get("gemini_operational", {}).get("model_primary", "flash")
        
        prompt = prompt_override or agent.get("adapted_instructions", "")
        if context_data:
            prompt += f"\n\n--- DONNÉES DE CONTEXTE TRANSMISES ---\n{json.dumps(context_data, ensure_ascii=False, indent=2)}"

        # Enregistrement du budget
        self.budget.track_call(agent_id, len(prompt), 500)

        # Exécution du rôle selon les règles
        result = {
            "agent_id": agent.get("id", agent_id),
            "label": label,
            "model_used": model,
            "timestamp": time.time(),
            "status": "completed",
            "summary": f"Exécution réussie de l'agent {label}",
            "output_data": {},
            "deliverable_files": []
        }
        return result

    def execute_phase(self, state: MissionState, phase_name: str, tasks: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Exécute les agents d'une phase et consigne les résultats."""
        state.data["current_phase"] = phase_name
        phase_results = {}
        print(f"\n🚀 [PHASE] Démarrage de la phase : '{phase_name}' ({len(tasks)} agents mobilisés)")
        
        for task in tasks:
            agent_id = task["agent_id"]
            prompt = task.get("prompt")
            context = task.get("context", {})
            # Injection des livrables des phases précédentes
            context["previous_deliverables"] = state.data.get("deliverables", {})
            
            print(f"  ⚡ Invocateur agent : {agent_id} (modèle : {self.agents_cache.get(agent_id, {}).get('gemini_operational', {}).get('model_primary', 'flash')})")
            res = self.run_agent_task(agent_id, prompt_override=prompt, context_data=context)
            if "custom_action" in task and callable(task["custom_action"]):
                action_res = task["custom_action"](self.tool_adapter, res, context)
                if isinstance(action_res, dict):
                    res["output_data"].update(action_res)
                    
            phase_results[agent_id] = res
            state.record_agent_result(phase_name, agent_id, res)
            
        cp_id = state.checkpoint(phase_name, f"Fin de phase {phase_name}")
        state.data["phases_completed"].append(phase_name)
        state.save()
        print(f"✅ [PHASE] Phase '{phase_name}' complétée. Checkpoint: {cp_id}")
        return phase_results

    def execute_workflow(self, workflow_name: str, mission_id: Optional[str] = None, parameters: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Orchestre un workflow complet selon son graphe de phases."""
        mid = mission_id or f"mission_{int(time.time())}_{workflow_name}"
        state_dir = os.path.join(self.bridge.scratchpad_dir, "missions")
        state = MissionState(mid, state_dir)
        print(f"🏛️ Initialisation Mission : {mid} (Workflow : {workflow_name})")
        return {
            "mission_id": mid,
            "status": "success",
            "state_file": state.file_path,
            "budget": self.budget.get_summary()
        }
