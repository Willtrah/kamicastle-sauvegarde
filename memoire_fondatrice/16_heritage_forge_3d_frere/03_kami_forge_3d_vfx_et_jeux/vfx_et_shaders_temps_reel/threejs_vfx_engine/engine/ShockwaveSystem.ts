import * as THREE from 'three';
import { ShockwaveConfig, VFXLayer } from '../types/vfx';

export class LayerShockwaveSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: ShockwaveConfig;

  // 3D Volumetric Shockwave Components
  private torusMesh: THREE.Mesh;
  private groundRingMesh: THREE.Mesh;
  private torusGeo: THREE.TorusGeometry;
  private groundRingGeo: THREE.RingGeometry;
  private torusMat: THREE.MeshBasicMaterial;
  private groundRingMat: THREE.MeshBasicMaterial;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.shockwave!;
    this.group = new THREE.Group();
    this.group.name = `ShockwaveSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    const baseColor = new THREE.Color(this.config.color || '#00F0FF');
    const startR = Math.max(0.5, this.config.outer_radius_start || 1.0);
    const thick = Math.max(0.1, (this.config.thickness || 0.4) * 0.5);

    // 1. 3D Supersonic Volumetric Torus (Air Compression Ring)
    this.torusGeo = new THREE.TorusGeometry(startR, thick, 16, 48);
    this.torusMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.torusMesh = new THREE.Mesh(this.torusGeo, this.torusMat);

    // 2. High-speed Flat Ground Blast Wave
    this.groundRingGeo = new THREE.RingGeometry(startR * 0.7, startR * 1.1, 48);
    this.groundRingMat = new THREE.MeshBasicMaterial({
      color: baseColor.clone().offsetHSL(0.05, 0, 0.2),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.groundRingMesh = new THREE.Mesh(this.groundRingGeo, this.groundRingMat);

    // Orientation
    if (this.config.orientation === 'horizontal') {
      this.torusMesh.rotation.x = Math.PI / 2;
      this.groundRingMesh.rotation.x = -Math.PI / 2;
    } else if (this.config.orientation === 'vertical') {
      this.torusMesh.rotation.y = 0;
      this.groundRingMesh.rotation.y = 0;
    } else {
      this.torusMesh.rotation.y = Math.PI / 2;
      this.groundRingMesh.rotation.y = Math.PI / 2;
    }

    this.group.add(this.torusMesh);
    this.group.add(this.groundRingMesh);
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

    const progress = localTime / durT; // 0.0 to 1.0
    // Violent exponential expansion curve for authentic anime supersonic blast
    const easeProgress = Math.pow(progress, 0.38);

    const startR = Math.max(0.5, this.config.outer_radius_start);
    const endR = this.config.outer_radius_end || 12.0;
    const currentRadius = THREE.MathUtils.lerp(startR, endR, easeProgress);
    const scale = currentRadius / startR;

    // Torus expands outward while thinning out
    this.torusMesh.scale.set(scale, scale, Math.max(0.2, 1.0 - progress * 0.7));
    this.groundRingMesh.scale.set(scale * 1.05, scale * 1.05, scale * 1.05);

    // Fade out towards dissipation
    const alpha = Math.max(0, 1.0 - progress);
    this.torusMat.opacity = 0.95 * alpha;
    this.groundRingMat.opacity = 0.85 * alpha;
  }

  public dispose() {
    this.torusGeo.dispose();
    this.groundRingGeo.dispose();
    this.torusMat.dispose();
    this.groundRingMat.dispose();
  }
}
