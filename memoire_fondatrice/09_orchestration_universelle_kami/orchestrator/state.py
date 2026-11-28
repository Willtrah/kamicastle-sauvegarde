"""
Gestion de l'état persistant des missions et des points de reprise.
"""
import os
import json
import time
from typing import Dict, Any, List, Optional

class MissionState:
    def __init__(self, mission_id: str, state_dir: str):
        self.mission_id = mission_id
        self.state_dir = state_dir
        self.file_path = os.path.join(state_dir, f"{mission_id}_state.json")
        self.data = {
            "mission_id": mission_id,
            "created_at": time.time(),
            "updated_at": time.time(),
            "status": "initialized",
            "current_phase": None,
            "phases_completed": [],
            "completed_agents": {},
            "deliverables": {},
            "checkpoints": [],
            "errors": []
        }
        self.load_or_save()

    def load_or_save(self):
        if os.path.exists(self.file_path):
            with open(self.file_path, "r", encoding="utf-8") as f:
                self.data = json.load(f)
        else:
            self.save()

    def save(self):
        self.data["updated_at"] = time.time()
        os.makedirs(os.path.dirname(self.file_path), exist_ok=True)
        with open(self.file_path, "w", encoding="utf-8") as f:
            json.dump(self.data, f, indent=2, ensure_ascii=False)

    def record_agent_result(self, phase: str, agent_label: str, result: Dict[str, Any]):
        if phase not in self.data["deliverables"]:
            self.data["deliverables"][phase] = {}
        self.data["deliverables"][phase][agent_label] = result
        self.data["completed_agents"][agent_label] = {
            "phase": phase,
            "timestamp": time.time(),
            "success": True
        }
        self.save()

    def checkpoint(self, phase_name: str, checkpoint_label: str):
        cp = {
            "checkpoint_id": f"CP_{int(time.time())}_{phase_name}",
            "label": checkpoint_label,
            "phase": phase_name,
            "timestamp": time.time(),
            "completed_agents_count": len(self.data["completed_agents"])
        }
        self.data["checkpoints"].append(cp)
        self.save()
        return cp["checkpoint_id"]
