import * as THREE from 'three';
import { ParticleConfig, VFXLayer } from '../types/vfx';
import { getOrCreateVFXTexture } from './TextureGenerator';

interface SimulatedParticle {
  active: boolean;
  spawnTime: number;
  life: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  acc: THREE.Vector3;
  rot: number;
  rotSpeed: number;
  seed: number;
}

export class LayerParticleSimulation {
  public group: THREE.Group;
  private layer: VFXLayer;
  private config: ParticleConfig;
  private points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.ShaderMaterial;
  
  private maxCount: number;
  private particles: SimulatedParticle[] = [];
  
  private posAttr: THREE.BufferAttribute;
  private colAttr: THREE.BufferAttribute;
  private sizeAttr: THREE.BufferAttribute;
  private alphaAttr: THREE.BufferAttribute;

  constructor(layer: VFXLayer) {
    this.layer = layer;
    this.config = layer.particle!;
    this.group = new THREE.Group();
    this.group.name = `ParticleSim_${layer.id}`;
    this.group.position.set(...layer.offset_position);

    this.maxCount = Math.max(10, Math.min(600, this.config.count));
    this.geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(this.maxCount * 3);
    const colors = new Float32Array(this.maxCount * 3);
    const sizes = new Float32Array(this.maxCount);
    const alphas = new Float32Array(this.maxCount);

    this.posAttr = new THREE.BufferAttribute(positions, 3);
    this.colAttr = new THREE.BufferAttribute(colors, 3);
    this.sizeAttr = new THREE.BufferAttribute(sizes, 1);
    this.alphaAttr = new THREE.BufferAttribute(alphas, 1);

    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('customColor', this.colAttr);
    this.geometry.setAttribute('customSize', this.sizeAttr);
    this.geometry.setAttribute('customAlpha', this.alphaAttr);

    const texture = getOrCreateVFXTexture(this.config.texture_type);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        pointTexture: { value: texture },
      },
      vertexShader: `
        attribute vec3 customColor;
        attribute float customSize;
        attribute float customAlpha;

        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = customColor;
          vAlpha = customAlpha;

          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = customSize * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          if (vAlpha <= 0.001) discard;
          vec4 texColor = texture2D(pointTexture, gl_PointCoord);
          gl_FragColor = vec4(vColor * texColor.rgb, vAlpha * texColor.a);
        }
      `,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.group.add(this.points);

    this.initPool();
  }

  private initPool() {
    this.particles = [];
    for (let i = 0; i < this.maxCount; i++) {
      const seed = Math.sin(i * 991.13) * 10000;
      const rnd = (seed - Math.floor(seed));

      // Deterministic spread vector
      const phi = rnd * Math.PI * 2;
      const theta = (rnd * 0.7) * (this.config.spread_angle * (Math.PI / 180));
      const speed = this.config.speed + (rnd - 0.5) * this.config.speed_spread;

      const vx = Math.sin(theta) * Math.cos(phi) * speed;
      const vy = Math.cos(theta) * speed;
      const vz = Math.sin(theta) * Math.sin(phi) * speed;

      // Spawn offset based on emission shape
      let ox = 0, oy = 0, oz = 0;
      if (this.config.emission_shape === 'sphere') {
        ox = (Math.sin(phi) * rnd) * 0.5;
        oy = (Math.cos(phi) * rnd) * 0.5;
        oz = ((rnd * 2 - 1)) * 0.5;
      } else if (this.config.emission_shape === 'ring') {
        ox = Math.cos(phi) * 1.5;
        oz = Math.sin(phi) * 1.5;
      }

      this.particles.push({
        active: false,
        spawnTime: i * (1.0 / Math.max(1, this.config.emission_rate)),
        life: Math.max(0.1, this.config.lifetime + (rnd - 0.5) * this.config.lifetime_spread),
        pos: new THREE.Vector3(ox, oy, oz),
        vel: new THREE.Vector3(vx, vy, vz),
        acc: new THREE.Vector3(...this.config.acceleration),
        rot: 0,
        rotSpeed: this.config.rotation_speed * (rnd - 0.5) * 2,
        seed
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

    // Check if layer is active on timeline
    if (localTime < 0 || localTime > durT) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;

    const cStart = new THREE.Color(this.config.color_start);
    const cEnd = new THREE.Color(this.config.color_end);

    const pos = this.posAttr.array as Float32Array;
    const col = this.colAttr.array as Float32Array;
    const size = this.sizeAttr.array as Float32Array;
    const alpha = this.alphaAttr.array as Float32Array;

    const totalEmittedTime = localTime;

    for (let i = 0; i < this.maxCount; i++) {
      const p = this.particles[i];
      const i3 = i * 3;

      // Calculate particle age taking into account repeating cycles within layer duration
      const period = (this.maxCount / Math.max(1, this.config.emission_rate));
      const adjustedSpawn = p.spawnTime % period;
      
      let pAge = (totalEmittedTime - adjustedSpawn);
      if (pAge < 0) {
        pAge = (pAge % period) + period;
      }
      pAge = pAge % p.life;

      const progress = pAge / p.life; // 0.0 to 1.0

      if (progress >= 0 && progress <= 1 && totalEmittedTime >= adjustedSpawn) {
        // Drag calculation
        const dragFactor = Math.max(0, 1.0 - this.config.drag * 0.1 * pAge);
        
        // Dynamic position: P = P0 + V*t*drag + 0.5*A*t^2
        const curX = p.pos.x + p.vel.x * pAge * dragFactor + 0.5 * p.acc.x * pAge * pAge;
        const curY = p.pos.y + p.vel.y * pAge * dragFactor + 0.5 * p.acc.y * pAge * pAge;
        const curZ = p.pos.z + p.vel.z * pAge * dragFactor + 0.5 * p.acc.z * pAge * pAge;

        pos[i3] = curX;
        pos[i3 + 1] = curY;
        pos[i3 + 2] = curZ;

        // Color interpolation
        const cCur = cStart.clone().lerp(cEnd, progress);
        col[i3] = cCur.r;
        col[i3 + 1] = cCur.g;
        col[i3 + 2] = cCur.b;

        // Size interpolation
        const curSize = THREE.MathUtils.lerp(this.config.size_start, this.config.size_end, progress);
        size[i] = curSize;

        // Transparency interpolation (inverted to alpha: 1.0 - transparency)
        const curTrans = THREE.MathUtils.lerp(this.config.transparency_start, this.config.transparency_end, progress);
        alpha[i] = Math.max(0, Math.min(1, 1.0 - curTrans));
      } else {
        alpha[i] = 0;
        size[i] = 0;
      }
    }

    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;
    this.alphaAttr.needsUpdate = true;
  }

  public getLiveCount(): number {
    if (!this.layer.enabled || !this.group.visible) return 0;
    return this.particles.filter((p) => p.active).length;
  }

  public dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
