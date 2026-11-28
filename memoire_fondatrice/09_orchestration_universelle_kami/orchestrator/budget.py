"""
Surveillance et gestion du budget de jetons et des quotas.
"""
import time
from typing import Dict, Any

class BudgetManager:
    def __init__(self, max_turns: int = 50, max_tokens_per_mission: int = 1000000):
        self.max_turns = max_turns
        self.max_tokens = max_tokens_per_mission
        self.used_turns = 0
        self.estimated_tokens = 0
        self.agent_calls = []

    def track_call(self, agent_id: str, prompt_len: int, response_len: int):
        self.used_turns += 1
        # Estimation approximative (1 token ~ 4 caractères en français/code)
        tokens = (prompt_len + response_len) // 4
        self.estimated_tokens += tokens
        self.agent_calls.append({
            "agent_id": agent_id,
            "tokens": tokens,
            "time": time.time()
        })
        if self.used_turns >= self.max_turns:
            raise RuntimeError(f"Budget d'appels atteint ({self.used_turns}/{self.max_turns} tours)")
        if self.estimated_tokens >= self.max_tokens:
            raise RuntimeError(f"Budget de jetons estimé dépassé ({self.estimated_tokens}/{self.max_tokens})")

    def get_summary(self) -> Dict[str, Any]:
        return {
            "used_turns": self.used_turns,
            "max_turns": self.max_turns,
            "estimated_tokens": self.estimated_tokens,
            "max_tokens": self.max_tokens,
            "total_calls": len(self.agent_calls)
        }
