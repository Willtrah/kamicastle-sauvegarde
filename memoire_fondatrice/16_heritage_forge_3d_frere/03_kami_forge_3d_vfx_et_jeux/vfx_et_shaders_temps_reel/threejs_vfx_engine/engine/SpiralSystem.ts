import * as THREE from 'three';
import { SpiralConfig, VFXLayer } from '../types/vfx';

export class LayerSpiralSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: SpiralConfig;
  private mesh1: THREE.Mesh;
  private mesh2: THREE.Mesh;
  private geometry1: THREE.BufferGeometry;
  private geometry2: THREE.BufferGeometry;
  private material: THREE.MeshBasicMaterial;

  private segmentCount = 64;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.spiral!;
    this.group = new THREE.Group();
    this.group.name = `SpiralSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    this.material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.config.color || '#00F0FF'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.geometry1 = this.createRibbonGeometry();
    this.geometry2 = this.createRibbonGeometry();

    this.mesh1 = new THREE.Mesh(this.geometry1, this.material);
    this.mesh2 = new THREE.Mesh(this.geometry2, this.material);

    this.group.add(this.mesh1);
    this.group.add(this.mesh2);
  }

  private createRibbonGeometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    const vertexCount = (this.segmentCount + 1) * 2;
    const positions = new Float32Array(vertexCount * 3);
    const indices: number[] = [];

    for (let i = 0; i < this.segmentCount; i++) {
      const v0 = i * 2;
      const v1 = i * 2 + 1;
      const v2 = (i + 1) * 2;
      const v3 = (i + 1) * 2 + 1;

      // Two triangles per ribbon segment
      indices.push(v0, v1, v2);
      indices.push(v2, v1, v3);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    return geo;
  }

  private updateHelixRibbon(
    geo: THREE.BufferGeometry,
    phaseOffset: number,
    time: number,
    progress: number
  ) {
    const positions = geo.attributes.position.array as Float32Array;
    const radius = this.config.radius || 2.5;
    const height = this.config.height || 7.0;
    const turns = this.config.turns || 2.5;
    const speed = this.config.speed || 4.0;
    const halfThick = (this.config.thickness || 0.3) * 0.5;

    // Expand height as it spawns
    const activeHeight = height * Math.min(1.0, progress * 2.5);

    for (let i = 0; i <= this.segmentCount; i++) {
      const u = i / this.segmentCount; // 0 to 1 along height
      const y = (u - 0.5) * activeHeight;

      // Funnel expansion towards top
      const r = radius * (0.4 + 0.6 * u);
      const angle = u * turns * Math.PI * 2 + phaseOffset + time * speed;

      const cx = Math.cos(angle) * r;
      const cz = Math.sin(angle) * r;

      // Normal offset for ribbon width
      const nx = -Math.sin(angle) * halfThick;
      const nz = Math.cos(angle) * halfThick;

      const idx = i * 6;
      // Vertex A (inner/lower)
      positions[idx] = cx - nx;
      positions[idx + 1] = y - halfThick;
      positions[idx + 2] = cz - nz;

      // Vertex B (outer/higher)
      positions[idx + 3] = cx + nx;
      positions[idx + 4] = y + halfThick;
      positions[idx + 5] = cz + nz;
    }

    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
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

    // Fade out towards the end
    const alpha = progress > 0.75 ? Math.max(0, 1.0 - (progress - 0.75) / 0.25) : 1.0;
    this.material.opacity = 0.85 * alpha;

    // Update the twin strands (strand 1: 0, strand 2: Math.PI)
    this.updateHelixRibbon(this.geometry1, 0, localTime, progress);
    this.updateHelixRibbon(this.geometry2, Math.PI, localTime, progress);
  }

  public dispose() {
    this.geometry1.dispose();
    this.geometry2.dispose();
    this.material.dispose();
  }
}
