"""
VFX FORGE AI - Comprehensive AAA VFX Schema Definitions
Pydantic schemas supporting real 3D meshes (Orbs, Debris, Slashes, Spirals, Fissures, Beams, Lightning, Particles).
"""

from typing import List, Optional, Literal, Tuple
from pydantic import BaseModel, Field
import uuid
import time

VFXLayerType = Literal[
    'particle',
    'shockwave',
    'lightning',
    'beam',
    'aura',
    'slash',
    'point_light',
    'orb',
    'debris',
    'spiral',
    'fissure'
]

EmissionShapeType = Literal[
    'point',
    'sphere',
    'box',
    'cylinder',
    'ring',
    'cone'
]

TextureType = Literal[
    'glow_circle',
    'spark',
    'smoke',
    'fire',
    'lightning',
    'magic_rune',
    'slash_arc',
    'star'
]

class ParticleConfig(BaseModel):
    emission_rate: float = Field(default=40.0, ge=0.1, le=500.0)
    count: int = Field(default=150, ge=1, le=1000)
    lifetime: float = Field(default=1.2, ge=0.05, le=10.0)
    lifetime_spread: float = Field(default=0.25, ge=0.0, le=5.0)
    speed: float = Field(default=7.5, ge=0.0, le=100.0)
    speed_spread: float = Field(default=2.0, ge=0.0, le=50.0)
    acceleration: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    drag: float = Field(default=0.1, ge=0.0, le=10.0)
    color_start: str = Field(default="#9900FF")
    color_end: str = Field(default="#FFCC00")
    size_start: float = Field(default=1.6, ge=0.05, le=30.0)
    size_end: float = Field(default=0.1, ge=0.0, le=30.0)
    transparency_start: float = Field(default=0.0, ge=0.0, le=1.0)
    transparency_end: float = Field(default=1.0, ge=0.0, le=1.0)
    spread_angle: float = Field(default=180.0, ge=0.0, le=360.0)
    emission_shape: EmissionShapeType = Field(default='sphere')
    texture_type: TextureType = Field(default='glow_circle')
    roblox_texture_id: str = Field(default="rbxassetid://241594419")
    light_emission: float = Field(default=0.9, ge=0.0, le=1.0)
    light_influence: float = Field(default=0.0, ge=0.0, le=1.0)
    rotation_speed: float = Field(default=45.0)
    locked_to_part: bool = Field(default=False)

class ShockwaveConfig(BaseModel):
    inner_radius: float = Field(default=0.3, ge=0.0)
    outer_radius_start: float = Field(default=0.8, ge=0.1)
    outer_radius_end: float = Field(default=12.0, ge=0.5)
    thickness: float = Field(default=0.4, ge=0.05)
    color: str = Field(default="#AA00FF")
    fade_out: bool = Field(default=True)
    distortion: float = Field(default=0.25, ge=0.0, le=1.0)
    orientation: Literal['horizontal', 'vertical', 'forward'] = Field(default='horizontal')

class LightningConfig(BaseModel):
    bolt_count: int = Field(default=8, ge=1, le=30)
    segment_count: int = Field(default=9, ge=3, le=32)
    jitter: float = Field(default=0.8, ge=0.0, le=3.0)
    branch_chance: float = Field(default=0.4, ge=0.0, le=1.0)
    color: str = Field(default="#CC66FF")
    thickness: float = Field(default=0.25, ge=0.02, le=2.0)
    radius: float = Field(default=4.0, ge=0.5, le=30.0)

class BeamConfig(BaseModel):
    length: float = Field(default=16.0, ge=0.5, le=100.0)
    width_start: float = Field(default=1.2, ge=0.05, le=20.0)
    width_end: float = Field(default=3.0, ge=0.05, le=30.0)
    color: str = Field(default="#AA00FF")
    texture_speed: float = Field(default=4.0)
    segments: int = Field(default=20, ge=4, le=64)

class LightConfig(BaseModel):
    range: float = Field(default=16.0, ge=1.0, le=60.0)
    brightness: float = Field(default=4.5, ge=0.1, le=20.0)
    color: str = Field(default="#AA00FF")
    shadows: bool = Field(default=False)

# ─── REAL 3D MESH VFX CONFIGURATIONS ─────────────────────────────────────────

class OrbConfig(BaseModel):
    radius: float = Field(default=1.6, ge=0.2, le=20.0)
    pulse_speed: float = Field(default=6.0, ge=0.0, le=30.0)
    color: str = Field(default="#7928CA")
    core_color: str = Field(default="#FFFFFF")
    has_ring: bool = Field(default=True)
    ring_radius: float = Field(default=3.2, ge=0.5, le=30.0)
    ring_color: str = Field(default="#FF0080")
    rotation_speed: float = Field(default=90.0)

class DebrisConfig(BaseModel):
    rock_count: int = Field(default=14, ge=3, le=40)
    rock_size: float = Field(default=0.45, ge=0.1, le=3.0)
    explosion_force: float = Field(default=12.0, ge=1.0, le=40.0)
    gravity: float = Field(default=22.0, ge=1.0, le=60.0)
    color: str = Field(default="#332244")
    spread: float = Field(default=5.0, ge=0.5, le=25.0)

class SpiralConfig(BaseModel):
    radius: float = Field(default=2.5, ge=0.5, le=15.0)
    height: float = Field(default=7.0, ge=1.0, le=30.0)
    turns: float = Field(default=2.5, ge=0.5, le=10.0)
    speed: float = Field(default=4.0, ge=0.5, le=20.0)
    color: str = Field(default="#00F0FF")
    thickness: float = Field(default=0.3, ge=0.05, le=2.0)

class FissureConfig(BaseModel):
    crack_count: int = Field(default=6, ge=2, le=16)
    length: float = Field(default=6.5, ge=1.0, le=25.0)
    width: float = Field(default=0.4, ge=0.1, le=2.0)
    glow_color: str = Field(default="#FF3300")
    smoke_density: float = Field(default=0.8, ge=0.0, le=1.0)

class VFXLayer(BaseModel):
    id: str = Field(default_factory=lambda: f"layer_{uuid.uuid4().hex[:8]}")
    name: str = Field(default="Couche VFX")
    type: VFXLayerType = Field(default='particle')
    enabled: bool = Field(default=True)
    start_time: float = Field(default=0.0, ge=0.0)
    duration: float = Field(default=1.5, ge=0.05)
    offset_position: List[float] = Field(default_factory=lambda: [0.0, 1.5, 0.0])
    
    # Sub-configurations
    particle: Optional[ParticleConfig] = None
    shockwave: Optional[ShockwaveConfig] = None
    lightning: Optional[LightningConfig] = None
    beam: Optional[BeamConfig] = None
    light: Optional[LightConfig] = None
    orb: Optional[OrbConfig] = None
    debris: Optional[DebrisConfig] = None
    spiral: Optional[SpiralConfig] = None
    fissure: Optional[FissureConfig] = None

class VFXProject(BaseModel):
    id: str = Field(default_factory=lambda: f"vfx_{uuid.uuid4().hex[:8]}")
    name: str = Field(default="Nouveau VFX")
    description: str = Field(default="")
    author: str = Field(default="VFX Forge AI")
    style: str = Field(default="anime")
    duration: float = Field(default=2.5, ge=0.2, le=30.0)
    loop: bool = Field(default=True)
    layers: List[VFXLayer] = Field(default_factory=list)
    created_at: float = Field(default_factory=time.time)
    updated_at: float = Field(default_factory=time.time)

class AIRequest(BaseModel):
    prompt: str
    style: Optional[str] = "anime"
    duration: Optional[float] = None
    provider: Optional[str] = "local"
    api_key: Optional[str] = None
    model: Optional[str] = None
    base_url: Optional[str] = "http://localhost:11434"

class AIModifyRequest(BaseModel):
    project: VFXProject
    instruction: str
    provider: Optional[str] = "local"
    api_key: Optional[str] = None
    model: Optional[str] = None
    base_url: Optional[str] = "http://localhost:11434"

class ExportRequest(BaseModel):
    project: VFXProject
    include_script: bool = True
    auto_cleanup: bool = True
