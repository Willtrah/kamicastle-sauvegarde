"""
VFX FORGE AI - Ollama & External LLM Client
Asynchronously queries local Ollama or external models, with automatic fallback to procedural synthesis.
"""

import json
import logging
import httpx
from typing import Optional, Dict, Any
from .prompt_builder import VFX_SYSTEM_PROMPT, build_generate_prompt, build_modify_prompt
from .rule_generator import generate_procedural_vfx, modify_vfx_with_rules
from ..schemas.vfx_schema import VFXProject, AIRequest, AIModifyRequest

logger = logging.getLogger("vfx_forge.ai")

async def generate_vfx_with_ai(request: AIRequest) -> VFXProject:
    """
    Attempts to generate VFX JSON using Ollama or API.
    Falls back to procedural generation if unavailable or invalid.
    """
    provider = (request.provider or "local").lower()
    
    if provider == "local" or not request.base_url:
        logger.info("Using local procedural VFX synthesizer.")
        return generate_procedural_vfx(request.prompt, request.style or "anime", request.duration)

    if provider == "ollama":
        base_url = request.base_url.rstrip("/")
        model = request.model or "qwen2.5-coder"
        prompt = build_generate_prompt(request.prompt, request.style or "anime", request.duration)
        
        try:
            async with httpx.AsyncClient(timeout=35.0) as client:
                res = await client.post(
                    f"{base_url}/api/generate",
                    json={
                        "model": model,
                        "system": VFX_SYSTEM_PROMPT,
                        "prompt": prompt,
                        "format": "json",
                        "stream": False
                    }
                )
                if res.status_code == 200:
                    data = res.json()
                    response_text = data.get("response", "")
                    clean_json = response_text.strip()
                    if clean_json.startswith("```"):
                        clean_json = clean_json.split("```")[1]
                        if clean_json.startswith("json"):
                            clean_json = clean_json[4:]
                    clean_json = clean_json.strip()
                    parsed = json.loads(clean_json)
                    return VFXProject.model_validate(parsed)
        except Exception as e:
            logger.warning(f"Ollama generation failed ({e}), falling back to procedural synthesizer.")

    # Fallback to rich procedural generation
    return generate_procedural_vfx(request.prompt, request.style or "anime", request.duration)

async def modify_vfx_with_ai(request: AIModifyRequest) -> VFXProject:
    """
    Attempts to modify VFX with Ollama or falls back to rule-based modifier.
    """
    provider = (request.provider or "local").lower()
    
    if provider == "local" or not request.base_url:
        return modify_vfx_with_rules(request.project, request.instruction)

    if provider == "ollama":
        base_url = request.base_url.rstrip("/")
        model = request.model or "qwen2.5-coder"
        current_json = request.project.model_dump_json(indent=2)
        prompt = build_modify_prompt(current_json, request.instruction)

        try:
            async with httpx.AsyncClient(timeout=35.0) as client:
                res = await client.post(
                    f"{base_url}/api/generate",
                    json={
                        "model": model,
                        "system": VFX_SYSTEM_PROMPT,
                        "prompt": prompt,
                        "format": "json",
                        "stream": False
                    }
                )
                if res.status_code == 200:
                    data = res.json()
                    response_text = data.get("response", "")
                    clean_json = response_text.strip()
                    if clean_json.startswith("```"):
                        clean_json = clean_json.split("```")[1]
                        if clean_json.startswith("json"):
                            clean_json = clean_json[4:]
                    clean_json = clean_json.strip()
                    parsed = json.loads(clean_json)
                    return VFXProject.model_validate(parsed)
        except Exception as e:
            logger.warning(f"Ollama modification failed ({e}), falling back to procedural modifier.")

    return modify_vfx_with_rules(request.project, request.instruction)
