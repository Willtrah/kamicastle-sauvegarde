export type VFXLayerType = 
  | 'particle'
  | 'shockwave'
  | 'lightning'
  | 'beam'
  | 'aura'
  | 'slash'
  | 'point_light'
  | 'orb'
  | 'debris'
  | 'spiral'
  | 'fissure';

export type EmissionShapeType = 
  | 'point'
  | 'sphere'
  | 'box'
  | 'cylinder'
  | 'ring'
  | 'cone';

export type TextureType = 
  | 'glow_circle'
  | 'spark'
  | 'smoke'
  | 'fire'
  | 'lightning'
  | 'magic_rune'
  | 'slash_arc'
  | 'star';

export interface ParticleConfig {
  emission_rate: number;
  count: number;
  lifetime: number;
  lifetime_spread: number;
  speed: number;
  speed_spread: number;
  acceleration: [number, number, number];
  drag: number;
  color_start: string;
  color_end: string;
  size_start: number;
  size_end: number;
  transparency_start: number;
  transparency_end: number;
  spread_angle: number;
  emission_shape: EmissionShapeType;
  texture_type: TextureType;
  roblox_texture_id?: string;
  light_emission: number;
  light_influence: number;
  rotation_speed: number;
  locked_to_part: boolean;
}

export interface ShockwaveConfig {
  inner_radius: number;
  outer_radius_start: number;
  outer_radius_end: number;
  thickness: number;
  color: string;
  fade_out: boolean;
  distortion: number;
  orientation: 'horizontal' | 'vertical' | 'forward';
}

export interface LightningConfig {
  bolt_count: number;
  segment_count: number;
  jitter: number;
  branch_chance: number;
  color: string;
  thickness: number;
  radius: number;
}

export interface BeamConfig {
  length: number;
  width_start: number;
  width_end: number;
  color: string;
  texture_speed: number;
  segments: number;
}

export interface LightConfig {
  range: number;
  brightness: number;
  color: string;
  shadows: boolean;
}

export interface OrbConfig {
  radius: number;
  pulse_speed: number;
  color: string;
  core_color: string;
  has_ring: boolean;
  ring_radius: number;
  ring_color: string;
  rotation_speed: number;
}

export interface DebrisConfig {
  rock_count: number;
  rock_size: number;
  explosion_force: number;
  gravity: number;
  color: string;
  spread: number;
}

export interface SpiralConfig {
  radius: number;
  height: number;
  turns: number;
  speed: number;
  color: string;
  thickness: number;
}

export interface FissureConfig {
  crack_count: number;
  length: number;
  width: number;
  glow_color: string;
  smoke_density: number;
}

export interface VFXLayer {
  id: string;
  name: string;
  type: VFXLayerType;
  enabled: boolean;
  start_time: number;
  duration: number;
  offset_position: [number, number, number];
  particle?: ParticleConfig;
  shockwave?: ShockwaveConfig;
  lightning?: LightningConfig;
  beam?: BeamConfig;
  light?: LightConfig;
  orb?: OrbConfig;
  debris?: DebrisConfig;
  spiral?: SpiralConfig;
  fissure?: FissureConfig;
}

export interface VFXProject {
  id: string;
  name: string;
  description: string;
  author: string;
  style: string;
  duration: number;
  loop: boolean;
  layers: VFXLayer[];
  created_at: number;
  updated_at: number;
}

export interface PresetItem {
  id: string;
  name: string;
  description: string;
  style: string;
  project: VFXProject;
}
