"""
VFX FORGE AI - JSON Validator & Repair Engine
Ensures strict compliance with Roblox export specs and clamps numeric ranges.
"""

from typing import Tuple, Optional, Dict, Any
from ..schemas.vfx_schema import VFXProject, VFXLayer, ParticleConfig

def validate_and_repair_vfx(data: Dict[str, Any]) -> Tuple[bool, Optional[VFXProject], str]:
    """
    Validates and repairs raw JSON data into a clean, safe VFXProject.
    Returns (is_valid, repaired_project, error_message).
    """
    try:
        # Attempt direct pydantic validation
        project = VFXProject.model_validate(data)
    except Exception as e:
        # Attempt minimal repair
        try:
            if not isinstance(data, dict):
                return False, None, "Format racine invalide, un objet JSON est attendu."
            
            clean_data = dict(data)
            # Clamp duration to safe bounds
            raw_dur = clean_data.get("duration", 2.5)
            try:
                clean_data["duration"] = max(0.2, min(30.0, float(raw_dur)))
            except Exception:
                clean_data["duration"] = 2.5
                
            repaired_layers = []
            for i, l in enumerate(clean_data.get("layers", [])):
                if isinstance(l, dict):
                    l_type = l.get("type", "particle")
                    if l_type == "particle" and "particle" not in l:
                        l["particle"] = ParticleConfig().model_dump()
                    repaired_layers.append(l)
            
            clean_data["layers"] = repaired_layers
            project = VFXProject.model_validate(clean_data)
        except Exception as repair_err:
            return False, None, f"Erreur de validation de structure: {repair_err}"

    # Clamping and sanity checks
    project.duration = max(0.2, min(30.0, project.duration))
    
    if not project.layers:
        # Add default base layer if empty
        project.layers.append(VFXLayer(
            name="Émetteur Principal",
            type="particle",
            particle=ParticleConfig()
        ))

    for layer in project.layers:
        layer.start_time = max(0.0, layer.start_time)
        layer.duration = max(0.05, layer.duration)
        if len(layer.offset_position) < 3:
            layer.offset_position = [0.0, 1.5, 0.0]

        if layer.particle:
            p = layer.particle
            p.emission_rate = max(0.1, min(500.0, p.emission_rate))
            p.count = max(1, min(1000, p.count))
            p.lifetime = max(0.05, min(10.0, p.lifetime))
            p.size_start = max(0.05, min(30.0, p.size_start))
            p.size_end = max(0.0, min(30.0, p.size_end))
            p.transparency_start = max(0.0, min(1.0, p.transparency_start))
            p.transparency_end = max(0.0, min(1.0, p.transparency_end))
            # Validate hex colors
            if not p.color_start.startswith("#") or len(p.color_start) != 7:
                p.color_start = "#9900FF"
            if not p.color_end.startswith("#") or len(p.color_end) != 7:
                p.color_end = "#FFFFFF"

    return True, project, "Validation réussie"
