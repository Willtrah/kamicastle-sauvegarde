import * as THREE from 'three';
import { FissureConfig, VFXLayer } from '../types/vfx';

interface CrackBranch {
  points: THREE.Vector3[];
}

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 7823.123 + 1234.567) * 10000;
  return x - Math.floor(x);
}

export class LayerFissureSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: FissureConfig;
  private branches: CrackBranch[] = [];
  private meshGroup: THREE.Group;
  private crackGeometries: THREE.BufferGeometry[] = [];
  private material: THREE.MeshBasicMaterial;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.fissure!;
    this.group = new THREE.Group();
    this.group.name = `FissureSim_${layer.id}`;
    // Ground level clamp
    this.group.position.set(layer.offset_position[0], 0.02, layer.offset_position[2]);

    this.meshGroup = new THREE.Group();
    this.group.add(this.meshGroup);

    this.material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.config.glow_color || '#FF3300'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.generateBranches();
    this.buildMeshes();
  }

  private generateBranches() {
    const count = Math.min(this.config.crack_count || 6, 12);
    const maxLen = this.config.length || 6.5;

    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2 + (pseudoRand(i * 5 + 1) - 0.5) * 0.4;
      const points: THREE.Vector3[] = [];
      points.push(new THREE.Vector3(0, 0, 0));

      const segments = 8;
      let currX = 0;
      let currZ = 0;
      let currentAngle = baseAngle;

      for (let s = 1; s <= segments; s++) {
        const segDist = (maxLen / segments) * (0.8 + 0.4 * pseudoRand(i * 13 + s * 3));
        currentAngle += (pseudoRand(i * 17 + s * 7) - 0.5) * 0.6; // Jagged divergence

        currX += Math.cos(currentAngle) * segDist;
        currZ += Math.sin(currentAngle) * segDist;

        points.push(new THREE.Vector3(currX, 0, currZ));
      }

      this.branches.push({ points });
    }
  }

  private buildMeshes() {
    const baseWidth = (this.config.width || 0.4) * 0.5;

    for (let b = 0; b < this.branches.length; b++) {
      const branch = this.branches[b];
      const pts = branch.points;
      const vertexCount = pts.length * 2;
      const positions = new Float32Array(vertexCount * 3);
      const indices: number[] = [];

      for (let i = 0; i < pts.length; i++) {
        // Crack width tapers from root to tip
        const taper = Math.max(0.15, 1.0 - i / (pts.length - 1));
        const w = baseWidth * taper;

        // Tangent direction for perpendicular strip width
        let dirX = 1;
        let dirZ = 0;
        if (i < pts.length - 1) {
          dirX = pts[i + 1].x - pts[i].x;
          dirZ = pts[i + 1].z - pts[i].z;
        } else if (i > 0) {
          dirX = pts[i].x - pts[i - 1].x;
          dirZ = pts[i].z - pts[i - 1].z;
        }
        const len = Math.hypot(dirX, dirZ) || 1;
        const normX = (-dirZ / len) * w;
        const normZ = (dirX / len) * w;

        const idx = i * 6;
        positions[idx] = pts[i].x - normX;
        positions[idx + 1] = 0;
        positions[idx + 2] = pts[i].z - normZ;

        positions[idx + 3] = pts[i].x + normX;
        positions[idx + 4] = 0;
        positions[idx + 5] = pts[i].z + normZ;

        if (i < pts.length - 1) {
          const v0 = i * 2;
          const v1 = i * 2 + 1;
          const v2 = (i + 1) * 2;
          const v3 = (i + 1) * 2 + 1;

          indices.push(v0, v1, v2);
          indices.push(v2, v1, v3);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      this.crackGeometries.push(geo);
      const mesh = new THREE.Mesh(geo, this.material);
      this.meshGroup.add(mesh);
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

    const progress = localTime / durT;

    // Fast crack growth during first 20%
    const growProgress = Math.min(1.0, progress / 0.2);
    const easeGrow = Math.pow(growProgress, 0.5);

    this.meshGroup.scale.set(easeGrow, 1.0, easeGrow);

    // Color cooling & fade out at the end
    if (progress > 0.65) {
      const coolFactor = Math.max(0, 1.0 - (progress - 0.65) / 0.35);
      this.material.opacity = 0.9 * coolFactor;
    } else {
      // Magma pulse
      this.material.opacity = 0.8 + 0.2 * Math.sin(localTime * 8.0);
    }
  }

  public dispose() {
    this.crackGeometries.forEach((g) => g.dispose());
    this.material.dispose();
  }
}
