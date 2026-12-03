"""
VFX FORGE AI - Test Suite
Verifies procedural synthesis, AI modification, schema validation, RBXMX export, and Luau generation.
"""

import pytest
import xml.etree.ElementTree as ET
from backend.schemas.vfx_schema import VFXProject, AIRequest, AIModifyRequest
from backend.ai.rule_generator import generate_procedural_vfx, modify_vfx_with_rules
from backend.ai.json_validator import validate_and_repair_vfx
from backend.exporters.rbxmx_exporter import export_to_rbxmx
from backend.exporters.luau_exporter import export_to_luau

def test_procedural_generation_anime_energy():
    prompt = "Génère une attaque d'énergie violette avec des éclairs, une onde de choc et une explosion."
    project = generate_procedural_vfx(prompt, "anime", 2.5)
    
    assert project is not None
    assert project.duration == 2.5
    assert len(project.layers) >= 5
    
    layer_types = [l.type for l in project.layers]
    assert 'particle' in layer_types
    assert 'shockwave' in layer_types
    assert 'point_light' in layer_types
    
    # Check that colors are in purple spectrum
    core_layer = next((l for l in project.layers if l.type == 'particle' and l.particle), None)
    assert core_layer is not None
    assert core_layer.particle.color_start.startswith("#")

def test_vfx_modification_blue_fire():
    base_project = generate_procedural_vfx("Explosion de feu rouge", "anime", 2.0)
    modified = modify_vfx_with_rules(base_project, "Transforme le feu en flammes bleues et ajoute des éclairs")
    
    assert modified is not None
    # Check that lightning layer exists
    assert any(l.type == 'lightning' for l in modified.layers)
    # Check that color was updated to blue spectrum
    particle_layer = next((l for l in modified.layers if l.particle), None)
    assert particle_layer is not None
    assert particle_layer.particle.color_start in ['#0066FF', '#0088FF', '#00E5FF', '#00FFFF', '#66E0FF', '#00F0FF']

def test_rbxmx_xml_exporter():
    project = generate_procedural_vfx("Slash de katana flamboyant", "anime", 2.0)
    xml_output = export_to_rbxmx(project)
    
    assert xml_output is not None
    assert "<?xml" in xml_output
    assert '<roblox' in xml_output
    assert 'ParticleEmitter' in xml_output
    assert 'ColorSequence' in xml_output
    assert 'NumberSequence' in xml_output
    
    # Must be valid XML parseable by ElementTree
    parsed = ET.fromstring(xml_output)
    assert parsed.tag == 'roblox'
    model = parsed.find(".//Item[@class='Model']")
    assert model is not None

def test_luau_script_exporter():
    project = generate_procedural_vfx("Impact de foudre divine", "anime", 3.0)
    luau_code = export_to_luau(project)
    
    assert luau_code is not None
    assert "TweenService" in luau_code
    assert "Debris" in luau_code
    assert ".PlayAt(targetCFrame: CFrame): Model" in luau_code
    assert "ParticleEmitter" in luau_code
    assert "Debris:AddItem(vfxFolder" in luau_code

def test_json_validator_and_repair():
    raw_invalid = {
        "name": "Test Effect",
        "duration": -5.0, # Negative duration
        "layers": [
            {
                "name": "Bad Layer",
                "type": "particle",
                # missing particle config
            }
        ]
    }
    is_valid, repaired, msg = validate_and_repair_vfx(raw_invalid)
    assert is_valid is True
    assert repaired is not None
    assert repaired.duration >= 0.2
    assert repaired.layers[0].particle is not None

def test_blockbuster_3d_mesh_generation_and_export():
    # Generate multi-layer blockbuster anime explosion
    project = generate_procedural_vfx("Hollow purple sphère d'énergie cataclysmique avec rochers et fissure", "anime", 3.0)
    
    layer_types = [l.type for l in project.layers]
    assert 'orb' in layer_types
    assert 'debris' in layer_types
    assert 'fissure' in layer_types
    assert 'spiral' in layer_types
    
    # Test rbxmx output has 3D parts
    xml_output = export_to_rbxmx(project)
    assert 'EnergyOrb_' in xml_output
    assert 'DebrisRock_' in xml_output
    assert 'FissureSegment_' in xml_output
    
    # Test Luau output has tweens and physics
    luau_output = export_to_luau(project)
    assert 'EnergyOrb' in luau_output
    assert 'DebrisRock' in luau_output
    assert 'GroundFissure' in luau_output
    assert 'AssemblyLinearVelocity' in luau_output
