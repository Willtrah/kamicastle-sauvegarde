"""
Client direct Python pour Venice AI et Perplexity AI (Système EGO).
Permet aux agents de l'Orchestrateur Universel d'exécuter des requêtes Venice et Perplexity en direct.
"""
import os
import json
from typing import Dict, Any, List, Optional
try:
    from .venice_mcp_server import execute_tool as execute_venice
    from .perplexity_mcp_server import execute_tool as execute_perplexity
    from .ego_unified_mcp_server import execute_ego_meta_tool
except (ImportError, ValueError):
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from venice_mcp_server import execute_tool as execute_venice
    from perplexity_mcp_server import execute_tool as execute_perplexity
    from ego_unified_mcp_server import execute_ego_meta_tool

class EgoIntelligenceClient:
    def __init__(self, venice_api_key: Optional[str] = None, perplexity_api_key: Optional[str] = None):
        if venice_api_key:
            os.environ["VENICE_API_KEY"] = venice_api_key
        if perplexity_api_key:
            os.environ["PERPLEXITY_API_KEY"] = perplexity_api_key

    def venice_search(self, query: str, model: str = "default") -> str:
        return execute_venice("venice_search", {"query": query, "model": model})

    def venice_chat(self, prompt: str, system_prompt: Optional[str] = None, model: str = "default") -> str:
        args = {"prompt": prompt, "model": model}
        if system_prompt:
            args["system_prompt"] = system_prompt
        return execute_venice("venice_chat", args)

    def venice_list_models(self) -> str:
        return execute_venice("venice_list_models", {})

    def perplexity_search(self, query: str, recency: str = "week", model: str = "sonar") -> str:
        return execute_perplexity("perplexity_search", {
            "query": query,
            "search_recency_filter": recency,
            "model": model
        })

    def perplexity_deep_research(self, problem: str, context: Optional[str] = None) -> str:
        args = {"problem": problem}
        if context:
            args["system_context"] = context
        return execute_perplexity("perplexity_deep_research", args)

    def perplexity_benchmark_radar(self, models: Optional[List[str]] = None, pillar: str = "tous") -> str:
        args = {"pillar": pillar}
        if models:
            args["models_to_track"] = models
        return execute_perplexity("perplexity_benchmark_radar", args)

    def elect_champion(self, mission_description: str, primary_pillar: str = "auto") -> str:
        return execute_ego_meta_tool({
            "mission_description": mission_description,
            "primary_pillar": primary_pillar
        })
