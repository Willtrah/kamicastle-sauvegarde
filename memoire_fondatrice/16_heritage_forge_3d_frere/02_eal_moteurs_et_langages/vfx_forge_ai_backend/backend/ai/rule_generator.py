"""
VFX FORGE AI - AAA Cinematic & 3D Procedural VFX Synthesizer
Generates real blockbuster Roblox visual effects: 3D Energy Orbs, Accretion Rings,
Physics Rock Debris, Twin Helix Spirals, Ground Fissures, Beams, Lightning & Particle Emitters.
"""

import uuid
from typing import List, Dict, Any
from ..schemas.vfx_schema import (
    VFXProject, VFXLayer, ParticleConfig, ShockwaveConfig,
    LightningConfig, BeamConfig, LightConfig, OrbConfig,
    DebrisConfig, SpiralConfig, FissureConfig
)

# High-Intensity Visual Palettes
COLOR_PALETTES = {
    'purple': {'primary': '#7928CA', 'secondary': '#FF0080', 'accent': '#FFFFFF', 'smoke': '#220033', 'core': '#E9D5FF'},
    'void': {'primary': '#110022', 'secondary': '#8B5CF6', 'accent': '#C084FC', 'smoke': '#0A0014', 'core': '#FFFFFF'},
    'fire': {'primary': '#FF3300', 'secondary': '#FFAA00', 'accent': '#FFFF77', 'smoke': '#1F1A17', 'core': '#FFFFFF'},
    'blue_fire': {'primary': '#0066FF', 'secondary': '#00F0FF', 'accent': '#FFFFFF', 'smoke': '#001428', 'core': '#E0F7FF'},
    'lightning': {'primary': '#00E5FF', 'secondary': '#3B82F6', 'accent': '#FFFFFF', 'smoke': '#031730', 'core': '#F0FDFA'},
    'ice': {'primary': '#38BDF8', 'secondary': '#BAE6FD', 'accent': '#FFFFFF', 'smoke': '#F0F9FF', 'core': '#FFFFFF'},
    'holy': {'primary': '#FACC15', 'secondary': '#FEF08A', 'accent': '#FFFFFF', 'smoke': '#2E2600', 'core': '#FFFBEB'},
    'blood': {'primary': '#DC2626', 'secondary': '#F87171', 'accent': '#FFE4E6', 'smoke': '#1A0000', 'core': '#FFFFFF'},
    'green': {'primary': '#10B981', 'secondary': '#6EE7B7', 'accent': '#ECFDF5', 'smoke': '#022C19', 'core': '#D1FAE5'},
    'cyber': {'primary': '#EC4899', 'secondary': '#06B6D4', 'accent': '#FDE047', 'smoke': '#18022B', 'core': '#FFFFFF'},
}

def detect_palette(text: str) -> Dict[str, str]:
    t = text.lower()
    if any(k in t for k in ['bleu', 'blue', 'azur', 'cyan']):
        if any(k in t for k in ['feu', 'flamme', 'fire']):
            return COLOR_PALETTES['blue_fire']
        return COLOR_PALETTES['lightning']
    if any(k in t for k in ['glace', 'ice', 'gel', 'givre', 'frost']):
        return COLOR_PALETTES['ice']
    if any(k in t for k in ['noir', 'black', 'sombre', 'void', 'néant', 'hollow', 'purple', 'mauve', 'pourpre', 'violet']):
        if 'noir' in t or 'void' in t or 'néant' in t:
            return COLOR_PALETTES['void']
        return COLOR_PALETTES['purple']
    if any(k in t for k in ['feu', 'flamme', 'fire', 'lave', 'magma', 'explosion']):
        return COLOR_PALETTES['fire']
    if any(k in t for k in ['foudre', 'éclair', 'eclair', 'lightning', 'tonnerre', 'électrique']):
        return COLOR_PALETTES['lightning']
    if any(k in t for k in ['or', 'jaune', 'gold', 'yellow', 'sacré', 'holy', 'divin']):
        return COLOR_PALETTES['holy']
    if any(k in t for k in ['sang', 'blood', 'rouge', 'red', 'crimson']):
        return COLOR_PALETTES['blood']
    if any(k in t for k in ['vert', 'green', 'poison', 'acide', 'toxic']):
        return COLOR_PALETTES['green']
    if any(k in t for k in ['cyber', 'neon', 'futuriste']):
        return COLOR_PALETTES['cyber']
    
    return COLOR_PALETTES['purple']

def generate_procedural_vfx(prompt: str, style: str = "anime", duration: float = None) -> VFXProject:
    """
    Synthesizes a true AAA VFX Project featuring real 3D meshes (Orbs, Debris, Spirals, Fissures, Beams, Lightning).
    """
    p_lower = prompt.lower()
    palette = detect_palette(prompt)
    total_dur = duration or 2.5
    if any(k in p_lower for k in ['court', 'rapide', 'instant']):
        total_dur = 1.8
    elif any(k in p_lower for k in ['ultime', 'boss', 'cinématique', 'long', 'hollow']):
        total_dur = 3.2

    layers: List[VFXLayer] = []
    
    has_slash = any(k in p_lower for k in ['slash', 'épée', 'epee', 'sabre', 'katana', 'lame', 'coupe'])
    has_beam = any(k in p_lower for k in ['beam', 'rayon', 'laser', 'kamehameha', 'faisceau', 'cero'])
    has_lightning = any(k in p_lower for k in ['éclair', 'eclair', 'lightning', 'foudre', 'electrique', 'électrique'])
    has_fire = any(k in p_lower for k in ['feu', 'flamme', 'fire', 'lave', 'magma', 'braise', 'chaleur'])
    has_void = any(k in p_lower for k in ['trou noir', 'void', 'néant', 'hollow purple', 'gravité', 'orb', 'sphère', 'sphere'])
    
    # ── 1. REAL 3D MESH: VOLUMETRIC ENERGY ORB (with Accretion Ring) ────────
    if has_void or not (has_slash or has_beam):
        layers.append(VFXLayer(
            id=f"layer_orb_{uuid.uuid4().hex[:6]}",
            name="Sphère d'Énergie Volumétrique 3D",
            type="orb",
            enabled=True,
            start_time=0.2,
            duration=total_dur * 0.7,
            offset_position=[0.0, 1.8, 0.0],
            orb=OrbConfig(
                radius=1.8,
                pulse_speed=7.0,
                color=palette['primary'],
                core_color=palette['core'],
                has_ring=True,
                ring_radius=3.4,
                ring_color=palette['secondary'],
                rotation_speed=110.0
            )
        ))

    # ── 2. REAL 3D MESH: VOLUMETRIC ENERGY BEAM & SPIRAL ───────────────────
    if has_beam:
        layers.append(VFXLayer(
            id=f"layer_beam_{uuid.uuid4().hex[:6]}",
            name="Faisceau Laser Central Volumétrique",
            type="beam",
            enabled=True,
            start_time=0.3,
            duration=total_dur * 0.65,
            offset_position=[0.0, 1.6, 0.0],
            beam=BeamConfig(
                length=22.0,
                width_start=1.6,
                width_end=3.8,
                color=palette['primary'],
                texture_speed=5.5,
                segments=24
            )
        ))
        # Twin-helix spiraling energy ribbon around the beam
        layers.append(VFXLayer(
            id=f"layer_spiral_beam_{uuid.uuid4().hex[:6]}",
            name="Hélice d'Énergie Spiralée",
            type="spiral",
            enabled=True,
            start_time=0.35,
            duration=total_dur * 0.6,
            offset_position=[0.0, 1.6, 0.0],
            spiral=SpiralConfig(
                radius=2.6,
                height=18.0,
                turns=3.5,
                speed=6.0,
                color=palette['secondary'],
                thickness=0.35
            )
        ))

    # ── 3. 3D ASCENDING SPIRAL VORTEX (For Auras / Energy Gathering) ───────
    if not has_beam:
        layers.append(VFXLayer(
            id=f"layer_spiral_{uuid.uuid4().hex[:6]}",
            name="Vortex Énergétique Ascendant 3D",
            type="spiral",
            enabled=True,
            start_time=0.1,
            duration=total_dur * 0.55,
            offset_position=[0.0, 0.0, 0.0],
            spiral=SpiralConfig(
                radius=2.4,
                height=6.5,
                turns=2.5,
                speed=4.5,
                color=palette['secondary'],
                thickness=0.3
            )
        ))

    # ── 4. REAL 3D MESH: GROUND CRATER FISSURE (Glowing Magma / Plasma) ─────
    layers.append(VFXLayer(
        id=f"layer_fissure_{uuid.uuid4().hex[:6]}",
        name="Fissures Sismiques au Sol 3D",
        type="fissure",
        enabled=True,
        start_time=0.35,
        duration=total_dur * 0.65,
        offset_position=[0.0, 0.02, 0.0],
        fissure=FissureConfig(
            crack_count=7,
            length=7.5,
            width=0.45,
            glow_color=palette['primary'],
            smoke_density=0.85
        )
    ))

    # ── 5. REAL 3D MESH: EXPLODING ROCK DEBRIS & BOULDERS ──────────────────
    layers.append(VFXLayer(
        id=f"layer_debris_{uuid.uuid4().hex[:6]}",
        name="Éjection de Roches & Débris 3D",
        type="debris",
        enabled=True,
        start_time=0.4,
        duration=min(1.4, total_dur * 0.55),
        offset_position=[0.0, 0.2, 0.0],
        debris=DebrisConfig(
            rock_count=16,
            rock_size=0.55,
            explosion_force=14.0,
            gravity=24.0,
            color=palette['smoke'],
            spread=6.5
        )
    ))

    # ── 6. VOLUMETRIC LIGHTNING & FORKED ELECTRIC BOLTS ────────────────────
    layers.append(VFXLayer(
        id=f"layer_lightning_{uuid.uuid4().hex[:6]}",
        name="Décharges d'Éclairs Plasma & Foudre",
        type="lightning",
        enabled=True,
        start_time=0.3,
        duration=total_dur * 0.6,
        offset_position=[0.0, 1.8, 0.0],
        lightning=LightningConfig(
            bolt_count=9,
            segment_count=10,
            jitter=0.85,
            branch_chance=0.45,
            color=palette['secondary'],
            thickness=0.3,
            radius=4.5
        )
    ))

    # ── 7. EXPANDING 3D SHOCKWAVE TORUS & RING ─────────────────────────────
    layers.append(VFXLayer(
        id=f"layer_shockwave_{uuid.uuid4().hex[:6]}",
        name="Onde de Choc Expansive Supersonique",
        type="shockwave",
        enabled=True,
        start_time=0.38,
        duration=min(0.95, total_dur * 0.4),
        offset_position=[0.0, 0.05, 0.0],
        shockwave=ShockwaveConfig(
            inner_radius=0.4,
            outer_radius_start=1.2,
            outer_radius_end=13.0,
            thickness=0.5,
            color=palette['secondary'],
            fade_out=True,
            distortion=0.3,
            orientation="horizontal"
        )
    ))

    # ── 8. HIGH INTENSITY POINT LIGHT FLASH ────────────────────────────────
    layers.append(VFXLayer(
        id=f"layer_light_{uuid.uuid4().hex[:6]}",
        name="Flash d'Impact Aveuglant",
        type="point_light",
        enabled=True,
        start_time=0.35,
        duration=min(1.1, total_dur * 0.45),
        offset_position=[0.0, 1.8, 0.0],
        light=LightConfig(
            range=22.0,
            brightness=6.0,
            color=palette['primary'],
            shadows=False
        )
    ))

    # ── 9. FAST HIGH-SPEED IMPACT SPARKS & EMBERS ──────────────────────────
    layers.append(VFXLayer(
        id=f"layer_sparks_{uuid.uuid4().hex[:6]}",
        name="Pluie d'Étincelles Incandescentes",
        type="particle",
        enabled=True,
        start_time=0.4,
        duration=total_dur * 0.65,
        offset_position=[0.0, 1.6, 0.0],
        particle=ParticleConfig(
            emission_rate=70.0,
            count=190,
            lifetime=0.9,
            lifetime_spread=0.3,
            speed=15.0,
            speed_spread=4.5,
            acceleration=[0.0, -14.0, 0.0],
            drag=1.6,
            color_start=palette['accent'],
            color_end=palette['secondary'],
            size_start=0.9,
            size_end=0.05,
            transparency_start=0.0,
            transparency_end=1.0,
            spread_angle=180.0,
            emission_shape="sphere",
            texture_type="spark",
            light_emission=1.0,
            rotation_speed=140.0
        )
    ))

    # ── 10. HEAVY VOLUMETRIC SMOKE & HEAT DISSIPATION ──────────────────────
    layers.append(VFXLayer(
        id=f"layer_smoke_{uuid.uuid4().hex[:6]}",
        name="Volutes de Fumée & Onde Thermique",
        type="particle",
        enabled=True,
        start_time=0.55,
        duration=total_dur - 0.55,
        offset_position=[0.0, 0.4, 0.0],
        particle=ParticleConfig(
            emission_rate=24.0,
            count=80,
            lifetime=1.5,
            lifetime_spread=0.4,
            speed=2.6,
            speed_spread=1.2,
            acceleration=[0.0, 2.2, 0.0],
            drag=0.9,
            color_start=palette['smoke'],
            color_end="#0d0d12",
            size_start=1.4,
            size_end=4.2,
            transparency_start=0.3,
            transparency_end=1.0,
            spread_angle=90.0,
            emission_shape="ring",
            texture_type="smoke",
            light_emission=0.15,
            rotation_speed=30.0
        )
    ))

    # Clean Name extraction
    title = prompt[:45].strip()
    if len(title) > 40:
        title = title[:37] + "..."

    return VFXProject(
        id=f"vfx_{uuid.uuid4().hex[:8]}",
        name=title.capitalize() or "Attaque Ultime AAA",
        description=f"VFX 3D Cinématique ({style}) - Composé de {len(layers)} couches volumétriques (Orbe, Débris, Fissures, Éclairs, Onde de choc)",
        style=style,
        duration=total_dur,
        loop=True,
        layers=layers
    )

def modify_vfx_with_rules(project: VFXProject, instruction: str) -> VFXProject:
    """
    Applies differential modification to an existing VFXProject.
    Preserves layer IDs and updates 3D meshes as requested.
    """
    inst_lower = instruction.lower()
    updated_project = project.model_copy(deep=True)
    
    new_palette = None
    for key in COLOR_PALETTES:
        if key in inst_lower or (key == 'fire' and 'flamme' in inst_lower) or (key == 'blue_fire' and ('bleu' in inst_lower and 'feu' in inst_lower)):
            new_palette = detect_palette(instruction)
            break
            
    if new_palette:
        for layer in updated_project.layers:
            if layer.particle:
                layer.particle.color_start = new_palette['primary']
                layer.particle.color_end = new_palette['secondary']
            if layer.shockwave:
                layer.shockwave.color = new_palette['secondary']
            if layer.lightning:
                layer.lightning.color = new_palette['secondary']
            if layer.beam:
                layer.beam.color = new_palette['primary']
            if layer.light:
                layer.light.color = new_palette['primary']
            if layer.orb:
                layer.orb.color = new_palette['primary']
                layer.orb.ring_color = new_palette['secondary']
            if layer.debris:
                layer.debris.color = new_palette['smoke']
            if layer.spiral:
                layer.spiral.color = new_palette['secondary']
            if layer.fissure:
                layer.fissure.glow_color = new_palette['primary']

    # Speed
    if any(k in inst_lower for k in ['plus rapide', 'fast', 'accélère', 'violent']):
        updated_project.duration = max(1.2, updated_project.duration * 0.75)
        for layer in updated_project.layers:
            layer.duration = max(0.4, layer.duration * 0.75)
            layer.start_time = layer.start_time * 0.75
            if layer.particle:
                layer.particle.speed *= 1.3
            if layer.debris:
                layer.debris.explosion_force *= 1.3
    elif any(k in inst_lower for k in ['plus lent', 'slow', 'ralentis']):
        updated_project.duration = min(6.0, updated_project.duration * 1.35)
        for layer in updated_project.layers:
            layer.duration *= 1.35
            layer.start_time *= 1.35

    # More impact / rocks
    if any(k in inst_lower for k in ['plus de roche', 'débris', 'cratère', 'plus puissant']):
        for layer in updated_project.layers:
            if layer.debris:
                layer.debris.rock_count = min(35, layer.debris.rock_count + 10)
                layer.debris.explosion_force *= 1.25
            if layer.fissure:
                layer.fissure.crack_count = min(14, layer.fissure.crack_count + 4)
                layer.fissure.length *= 1.3
            if layer.shockwave:
                layer.shockwave.outer_radius_end *= 1.25

    return updated_project
