import * as THREE from 'three';
import { BeamConfig, VFXLayer } from '../types/vfx';

export class LayerBeamSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: BeamConfig;
  private mesh: THREE.Mesh;
  private material: THREE.MeshBasicMaterial;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.beam!;
    this.group = new THREE.Group();
    this.group.name = `BeamSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    // Cylinder: radiusTop (width_end), radiusBottom (width_start), height (length)
    const geo = new THREE.CylinderGeometry(
      this.config.width_end * 0.5,
      this.config.width_start * 0.5,
      this.config.length,
      this.config.segments,
      1,
      true
    );

    // Rotate cylinder so length points along -Z (forward direction)
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -this.config.length / 2);

    this.material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.config.color),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.group.add(this.mesh);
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

    // Beam pulse
    const pulse = 1.0 + Math.sin(timelineTime * this.config.texture_speed * 10) * 0.12;
    this.mesh.scale.set(pulse, pulse, 1.0);
  }

  public dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
