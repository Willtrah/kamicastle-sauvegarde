"""
Adaptateur de modèles universel.
Fournit le routage entre les tiers Gemini (Pro, Flash, Flash-Lite) et Claude historique.
"""
import os
import json
from typing import Dict, Any

class ModelAdapter:
    def __init__(self, config_path: str):
        with open(config_path, "r", encoding="utf-8") as f:
            self.config = json.load(f)

    def get_model_for_tier(self, tier: str) -> str:
        tier_cfg = self.config.get("tiers", {}).get(tier)
        if tier_cfg:
            return tier_cfg.get("model", "flash")
        return "flash"

    def get_fallback_model(self, model: str) -> str:
        return self.config.get("fallbacks", {}).get(model, "flash_lite")
