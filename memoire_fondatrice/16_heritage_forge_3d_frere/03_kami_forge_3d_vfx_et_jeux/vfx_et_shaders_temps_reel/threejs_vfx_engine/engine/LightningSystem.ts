import * as THREE from 'three';
import { LightningConfig, VFXLayer } from '../types/vfx';

export class LayerLightningSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: LightningConfig;

  // Dual rendering: Line skeleton + Glowing plasma node points
  private lines: THREE.LineSegments;
  private geometry: THREE.BufferGeometry;
  private material: THREE.LineBasicMaterial;

  private nodes: THREE.Points;
  private nodeGeometry: THREE.BufferGeometry;
  private nodeMaterial: THREE.PointsMaterial;

  private maxVertices: number;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.lightning!;
    this.group = new THREE.Group();
    this.group.name = `LightningSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    const boltCount = this.config.bolt_count || 8;
    const segCount = this.config.segment_count || 9;
    this.maxVertices = boltCount * (segCount + 4) * 2;

    const baseColor = new THREE.Color(this.config.color || '#00F0FF');
    const hotCoreColor = new THREE.Color('#FFFFFF');

    // 1. Line segments
    this.geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxVertices * 3);
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.material = new THREE.LineBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.lines = new THREE.LineSegments(this.geometry, this.material);
    this.group.add(this.lines);

    // 2. Glowing plasma nodes at vertex intersections (creates thick blinding joints)
    this.nodeGeometry = new THREE.BufferGeometry();
    const nodePositions = new Float32Array(this.maxVertices * 3);
    this.nodeGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));

    this.nodeMaterial = new THREE.PointsMaterial({
      color: hotCoreColor,
      size: 0.45,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.nodes = new THREE.Points(this.nodeGeometry, this.nodeMaterial);
    this.group.add(this.nodes);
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

    // Fast violent crackle flicker (~28 FPS tick)
    const tick = Math.floor(timelineTime * 28.0);
    const pos = (this.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
    const nodePos = (this.nodeGeometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
    let ptr = 0;
    let nodePtr = 0;

    const radius = this.config.radius || 4.0;
    const segs = this.config.segment_count || 9;
    const jitter = this.config.jitter || 0.8;
    const boltCount = Math.min(this.config.bolt_count || 8, 16);

    for (let b = 0; b < boltCount; b++) {
      const angle = (b / boltCount) * Math.PI * 2 + (tick * 0.45);
      let curX = 0;
      let curY = 0;
      let curZ = 0;

      const targetX = Math.cos(angle) * radius;
      const targetY = (Math.sin(b * 12.3 + tick) - 0.25) * (radius * 0.8);
      const targetZ = Math.sin(angle) * radius;

      for (let s = 1; s <= segs; s++) {
        const frac = s / segs;
        const nextX = frac * targetX + (Math.sin(s * 7.7 + b * 3.1 + tick) * jitter);
        const nextY = frac * targetY + (Math.cos(s * 5.5 + b * 2.3 + tick) * jitter);
        const nextZ = frac * targetZ + (Math.sin(s * 9.1 + b * 4.7 + tick) * jitter);

        if (ptr + 6 <= pos.length) {
          pos[ptr++] = curX;
          pos[ptr++] = curY;
          pos[ptr++] = curZ;

          pos[ptr++] = nextX;
          pos[ptr++] = nextY;
          pos[ptr++] = nextZ;
        }

        if (nodePtr + 3 <= nodePos.length && s % 2 === 0) {
          nodePos[nodePtr++] = nextX;
          nodePos[nodePtr++] = nextY;
          nodePos[nodePtr++] = nextZ;
        }

        curX = nextX;
        curY = nextY;
        curZ = nextZ;
      }
    }

    // Zero out unused
    for (let i = ptr; i < pos.length; i++) pos[i] = 0;
    for (let i = nodePtr; i < nodePos.length; i++) nodePos[i] = 0;

    this.geometry.getAttribute('position').needsUpdate = true;
    this.nodeGeometry.getAttribute('position').needsUpdate = true;

    // Fade out towards duration end
    const progress = localTime / durT;
    const alpha = progress > 0.8 ? Math.max(0, 1.0 - (progress - 0.8) / 0.2) : 1.0;
    this.material.opacity = 0.98 * alpha;
    this.nodeMaterial.opacity = 0.95 * alpha;
  }

  public dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.nodeGeometry.dispose();
    this.nodeMaterial.dispose();
  }
}
