import * as THREE from 'three';
import { OrbConfig, VFXLayer } from '../types/vfx';

interface InflowParticle {
  angle: number;
  elevation: number;
  dist: number;
  speed: number;
}

export class LayerOrbSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: OrbConfig;

  // Meshes
  private coreMesh: THREE.Mesh;
  private coronaMesh: THREE.Mesh;
  private outerShellMesh: THREE.Mesh;
  private ringMesh1: THREE.Mesh | null = null;
  private ringMesh2: THREE.Mesh | null = null;
  private ringMesh3: THREE.Mesh | null = null;

  // Inward gravitational suction particles (Hollow Purple effect)
  private suctionPoints: THREE.Points;
  private suctionGeo: THREE.BufferGeometry;
  private suctionMat: THREE.PointsMaterial;
  private inflowParticles: InflowParticle[] = [];

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.orb!;
    this.group = new THREE.Group();
    this.group.name = `OrbSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    const radius = this.config.radius || 1.6;
    const baseColor = new THREE.Color(this.config.color || '#7928CA');
    const coreColor = new THREE.Color(this.config.core_color || '#FFFFFF');
    const ringColor = new THREE.Color(this.config.ring_color || '#FF0080');

    // 1. Inner hyper-dense singularity core
    const coreGeo = new THREE.SphereGeometry(radius * 0.4, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.group.add(this.coreMesh);

    // 2. Radioactive mid-layer corona
    const coronaGeo = new THREE.SphereGeometry(radius * 0.7, 32, 32);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    this.group.add(this.coronaMesh);

    // 3. Outer luminous atmospheric aura sphere
    const outerGeo = new THREE.SphereGeometry(radius, 32, 32);
    const outerMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      wireframe: false,
      depthWrite: false,
    });
    this.outerShellMesh = new THREE.Mesh(outerGeo, outerMat);
    this.group.add(this.outerShellMesh);

    // 4. Tri-Axial Gyroscopic Accretion Rings
    if (this.config.has_ring) {
      const ringR = this.config.ring_radius || radius * 2.0;

      // Ring 1 (Primary tilted fast ring)
      const ring1Geo = new THREE.TorusGeometry(ringR, radius * 0.08, 16, 64);
      const ring1Mat = new THREE.MeshBasicMaterial({
        color: ringColor,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.ringMesh1 = new THREE.Mesh(ring1Geo, ring1Mat);
      this.ringMesh1.rotation.x = Math.PI / 3;
      this.group.add(this.ringMesh1);

      // Ring 2 (Secondary counter-spinning tilted ring)
      const ring2Geo = new THREE.TorusGeometry(ringR * 1.15, radius * 0.05, 12, 48);
      const ring2Mat = new THREE.MeshBasicMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.ringMesh2 = new THREE.Mesh(ring2Geo, ring2Mat);
      this.ringMesh2.rotation.x = -Math.PI / 4;
      this.ringMesh2.rotation.y = Math.PI / 6;
      this.group.add(this.ringMesh2);

      // Ring 3 (Equatorial thin orbital ring)
      const ring3Geo = new THREE.TorusGeometry(ringR * 1.35, radius * 0.03, 8, 48);
      const ring3Mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00F0FF'),
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.ringMesh3 = new THREE.Mesh(ring3Geo, ring3Mat);
      this.ringMesh3.rotation.x = Math.PI / 12;
      this.group.add(this.ringMesh3);
    }

    // 5. Inward Gravitational Suction Particles
    const particleCount = 70;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const p: InflowParticle = {
        angle: Math.random() * Math.PI * 2,
        elevation: (Math.random() - 0.5) * Math.PI,
        dist: radius * (1.5 + Math.random() * 2.5),
        speed: 3.5 + Math.random() * 4.0,
      };
      this.inflowParticles.push(p);

      positions[i * 3] = Math.cos(p.angle) * Math.cos(p.elevation) * p.dist;
      positions[i * 3 + 1] = Math.sin(p.elevation) * p.dist;
      positions[i * 3 + 2] = Math.sin(p.angle) * Math.cos(p.elevation) * p.dist;
    }

    this.suctionGeo = new THREE.BufferGeometry();
    this.suctionGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.suctionMat = new THREE.PointsMaterial({
      color: ringColor.clone().offsetHSL(0.1, 0, 0.2),
      size: 0.28,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.suctionPoints = new THREE.Points(this.suctionGeo, this.suctionMat);
    this.group.add(this.suctionPoints);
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

    // Entrance burst & exit collapse
    let scaleEnvelope = 1.0;
    if (progress < 0.15) {
      scaleEnvelope = Math.sin((progress / 0.15) * (Math.PI / 2));
    } else if (progress > 0.85) {
      scaleEnvelope = Math.max(0, 1.0 - (progress - 0.85) / 0.15);
    }

    // High frequency breathing / pulsation
    const pulseSpeed = this.config.pulse_speed || 6.0;
    const pulseFactor = 1.0 + 0.15 * Math.sin(localTime * pulseSpeed);
    const currentScale = scaleEnvelope * pulseFactor;

    this.coreMesh.scale.set(currentScale * 1.1, currentScale * 1.1, currentScale * 1.1);
    this.coronaMesh.scale.set(currentScale * 1.05, currentScale * 1.05, currentScale * 1.05);
    this.outerShellMesh.scale.set(currentScale, currentScale, currentScale);

    // Orbiting gyroscopic rings rotation
    const rotSpeedRad = ((this.config.rotation_speed || 90.0) * Math.PI) / 180;
    if (this.ringMesh1) {
      this.ringMesh1.rotation.z = localTime * rotSpeedRad * 1.2;
      this.ringMesh1.scale.set(scaleEnvelope, scaleEnvelope, scaleEnvelope);
    }
    if (this.ringMesh2) {
      this.ringMesh2.rotation.z = -localTime * rotSpeedRad * 0.8;
      this.ringMesh2.scale.set(scaleEnvelope, scaleEnvelope, scaleEnvelope);
    }
    if (this.ringMesh3) {
      this.ringMesh3.rotation.y = localTime * rotSpeedRad * 0.6;
      this.ringMesh3.scale.set(scaleEnvelope, scaleEnvelope, scaleEnvelope);
    }

    // Animate inward suction particles (swirling toward core)
    const baseRadius = this.config.radius || 1.6;
    const pos = (this.suctionGeo.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;

    for (let i = 0; i < this.inflowParticles.length; i++) {
      const p = this.inflowParticles[i];
      // Deterministic evaluation from localTime
      const cycle = (localTime * p.speed + i * 0.3) % 1.0;
      const currentDist = (1.0 - cycle) * (baseRadius * 3.5);
      const currentAngle = p.angle + cycle * 4.0; // Swirl as it falls in

      pos[i * 3] = Math.cos(currentAngle) * Math.cos(p.elevation) * currentDist;
      pos[i * 3 + 1] = Math.sin(p.elevation) * currentDist;
      pos[i * 3 + 2] = Math.sin(currentAngle) * Math.cos(p.elevation) * currentDist;
    }
    this.suctionGeo.getAttribute('position').needsUpdate = true;
    this.suctionMat.opacity = 0.85 * scaleEnvelope;
  }

  public dispose() {
    this.coreMesh.geometry.dispose();
    (this.coreMesh.material as THREE.Material).dispose();
    this.coronaMesh.geometry.dispose();
    (this.coronaMesh.material as THREE.Material).dispose();
    this.outerShellMesh.geometry.dispose();
    (this.outerShellMesh.material as THREE.Material).dispose();
    if (this.ringMesh1) {
      this.ringMesh1.geometry.dispose();
      (this.ringMesh1.material as THREE.Material).dispose();
    }
    if (this.ringMesh2) {
      this.ringMesh2.geometry.dispose();
      (this.ringMesh2.material as THREE.Material).dispose();
    }
    if (this.ringMesh3) {
      this.ringMesh3.geometry.dispose();
      (this.ringMesh3.material as THREE.Material).dispose();
    }
    this.suctionGeo.dispose();
    this.suctionMat.dispose();
  }
}
