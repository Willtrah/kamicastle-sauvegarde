import * as THREE from 'three';
import { DebrisConfig, VFXLayer } from '../types/vfx';

interface RockData {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rotAxis: THREE.Vector3;
  rotSpeed: number;
  baseSize: number;
}

// Deterministic pseudo-random generator
function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 9999.123 + 4321.456) * 10000;
  return x - Math.floor(x);
}

export class LayerDebrisSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: DebrisConfig;
  private rocks: RockData[] = [];
  private baseMaterials: THREE.MeshStandardMaterial[] = [];
  private baseGeometries: THREE.BufferGeometry[] = [];

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.debris!;
    this.group = new THREE.Group();
    this.group.name = `DebrisSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    const rockCount = Math.min(this.config.rock_count || 14, 30);
    const rockBaseSize = this.config.rock_size || 0.45;
    const force = this.config.explosion_force || 12.0;
    const spread = this.config.spread || 5.0;

    const baseColor = new THREE.Color(this.config.color || '#332244');
    const glowColor = new THREE.Color(0xff4422);

    for (let i = 0; i < rockCount; i++) {
      // Deterministic random seeds per rock
      const r1 = pseudoRand(i * 3 + 1);
      const r2 = pseudoRand(i * 3 + 2);
      const r3 = pseudoRand(i * 3 + 3);
      const r4 = pseudoRand(i * 7 + 4);

      // Low poly jagged rock shape
      const geo = new THREE.DodecahedronGeometry(rockBaseSize * (0.6 + 0.8 * r1), 0);
      this.baseGeometries.push(geo);

      // Material: dark volcanic rock with subtle emissive hot edges
      const mat = new THREE.MeshStandardMaterial({
        color: baseColor.clone().offsetHSL((r2 - 0.5) * 0.1, 0, (r3 - 0.5) * 0.15),
        roughness: 0.9,
        metalness: 0.15,
        emissive: glowColor,
        emissiveIntensity: 1.8 + 1.2 * r4,
        transparent: true,
        opacity: 1.0,
      });
      this.baseMaterials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);

      // Velocity vectors
      const angle = (i / rockCount) * Math.PI * 2 + (r1 - 0.5) * 0.8;
      const speedHoriz = spread * (0.4 + 0.8 * r2);
      const vx = Math.cos(angle) * speedHoriz;
      const vz = Math.sin(angle) * speedHoriz;
      const vy = force * (0.7 + 0.6 * r3);

      const rotAxis = new THREE.Vector3(r1 - 0.5, r2 - 0.5, r3 - 0.5).normalize();
      const rotSpeed = 4.0 + 8.0 * r4;

      this.rocks.push({
        mesh,
        vx,
        vy,
        vz,
        rotAxis,
        rotSpeed,
        baseSize: rockBaseSize,
      });
    }
  }

  public update(timelineTime: number) {
    if (!this.layer.enabled) {
      this.group.visible = false;
      return;
    }

    const startT = this.layer.start_time;
    const durT = this.layer.duration;
    const localTime = timelineTime - startT;

    if (localTime < 0 || localTime > durT) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;

    const gravity = this.config.gravity || 22.0;
    const progress = localTime / durT;
    const fadeOutScale = progress > 0.8 ? Math.max(0, 1.0 - (progress - 0.8) / 0.2) : 1.0;

    for (let i = 0; i < this.rocks.length; i++) {
      const rock = this.rocks[i];
      const t = localTime;

      // Ballistic trajectory
      const x = rock.vx * t;
      const z = rock.vz * t;
      let y = rock.vy * t - 0.5 * gravity * t * t;

      // Ground plane collision (offset y so rocks don't sink below floor level)
      const floorLevel = -this.layer.offset_position[1] + rock.baseSize * 0.5;
      if (y < floorLevel) {
        y = floorLevel; // Rest on floor
      }

      rock.mesh.position.set(x, y, z);

      // Tumble rotation
      const rotAngle = rock.rotSpeed * t;
      rock.mesh.setRotationFromAxisAngle(rock.rotAxis, rotAngle);

      // Scale & opacity
      rock.mesh.scale.set(fadeOutScale, fadeOutScale, fadeOutScale);
      (rock.mesh.material as THREE.MeshStandardMaterial).opacity = fadeOutScale;
    }
  }

  public dispose() {
    this.baseGeometries.forEach((g) => g.dispose());
    this.baseMaterials.forEach((m) => m.dispose());
    this.rocks = [];
  }
}
