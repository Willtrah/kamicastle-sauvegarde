import * as THREE from 'three';
import { VFXLayer } from '../types/vfx';

export class LayerSlashSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private bladeMesh: THREE.Mesh;
  private coreMesh: THREE.Mesh;
  private bladeGeo: THREE.BufferGeometry;
  private coreGeo: THREE.BufferGeometry;
  private bladeMat: THREE.MeshBasicMaterial;
  private coreMat: THREE.MeshBasicMaterial;
  private sparks: THREE.Points;
  private sparkGeo: THREE.BufferGeometry;
  private sparkMat: THREE.PointsMaterial;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.group = new THREE.Group();
    this.group.name = `SlashSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    const baseColor = new THREE.Color(layer.particle?.color_start || '#FF0055');
    const coreColor = new THREE.Color('#FFFFFF');

    // 1. Crescent Blade Outer Arc
    this.bladeGeo = this.createCrescentGeometry(3.5, 2.2, Math.PI * 0.75, 48);
    this.bladeMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bladeMesh = new THREE.Mesh(this.bladeGeo, this.bladeMat);
    this.bladeMesh.rotation.x = Math.PI / 4;
    this.group.add(this.bladeMesh);

    // 2. Razor-Sharp Inner White Core Blade
    this.coreGeo = this.createCrescentGeometry(3.55, 3.25, Math.PI * 0.65, 48);
    this.coreMat = new THREE.MeshBasicMaterial({
      color: coreColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.coreMesh = new THREE.Mesh(this.coreGeo, this.coreMat);
    this.coreMesh.rotation.x = Math.PI / 4;
    this.group.add(this.coreMesh);

    // 3. Slicing Sparks shooting from cutting edge
    const sparkCount = 40;
    const sparkPositions = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 0.7;
      const r = 3.5 + (Math.random() - 0.5) * 0.8;
      sparkPositions[i * 3] = Math.cos(angle) * r;
      sparkPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      sparkPositions[i * 3 + 2] = Math.sin(angle) * r;
    }
    this.sparkGeo = new THREE.BufferGeometry();
    this.sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    this.sparkMat = new THREE.PointsMaterial({
      color: baseColor.clone().offsetHSL(0.05, 0, 0.2),
      size: 0.25,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparks = new THREE.Points(this.sparkGeo, this.sparkMat);
    this.sparks.rotation.x = Math.PI / 4;
    this.group.add(this.sparks);
  }

  private createCrescentGeometry(outerR: number, innerR: number, arcAngle: number, segments: number): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    const vertexCount = (segments + 1) * 2;
    const positions = new Float32Array(vertexCount * 3);
    const indices: number[] = [];

    const startAngle = -arcAngle / 2;
    const angleStep = arcAngle / segments;

    for (let i = 0; i <= segments; i++) {
      const theta = startAngle + i * angleStep;
      // Taper the tips of the crescent to zero thickness
      const tipFactor = Math.sin((i / segments) * Math.PI);
      const currInnerR = outerR - (outerR - innerR) * tipFactor;

      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      // Inner vertex
      positions[i * 6] = cos * currInnerR;
      positions[i * 6 + 1] = 0;
      positions[i * 6 + 2] = sin * currInnerR;

      // Outer vertex (cutting edge)
      positions[i * 6 + 3] = cos * outerR;
      positions[i * 6 + 4] = 0;
      positions[i * 6 + 5] = sin * outerR;

      if (i < segments) {
        const v0 = i * 2;
        const v1 = i * 2 + 1;
        const v2 = (i + 1) * 2;
        const v3 = (i + 1) * 2 + 1;

        indices.push(v0, v1, v2);
        indices.push(v2, v1, v3);
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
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

    // Hyper-speed anime blade sweep (first 30% is lightning-fast stroke)
    const sweepProgress = Math.min(1.0, progress / 0.35);
    const easeSweep = 1 - Math.pow(1 - sweepProgress, 3);

    // Scale expansion as the slice cuts the air
    const scale = 0.4 + 1.2 * easeSweep;
    this.bladeMesh.scale.set(scale, scale, scale);
    this.coreMesh.scale.set(scale, scale, scale);

    // Blade sweep angle rotation
    const rotZ = -Math.PI * 0.4 + easeSweep * Math.PI * 0.8;
    this.bladeMesh.rotation.z = rotZ;
    this.coreMesh.rotation.z = rotZ;
    this.sparks.rotation.z = rotZ;

    // Fade out trail
    const fadeOut = progress > 0.4 ? Math.max(0, 1.0 - (progress - 0.4) / 0.6) : 1.0;
    this.bladeMat.opacity = 0.95 * fadeOut;
    this.coreMat.opacity = 0.98 * fadeOut;
    this.sparkMat.opacity = 0.9 * fadeOut;

    // Jitter sparks
    this.sparks.scale.set(scale * 1.1, scale * 1.1, scale * 1.1);
  }

  public dispose() {
    this.bladeGeo.dispose();
    this.coreGeo.dispose();
    this.bladeMat.dispose();
    this.coreMat.dispose();
    this.sparkGeo.dispose();
    this.sparkMat.dispose();
  }
}
