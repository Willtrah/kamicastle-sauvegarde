import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { VFXProject, VFXLayer } from '../types/vfx';
import { LayerParticleSimulation } from './ParticleSystem';
import { LayerShockwaveSimulation } from './ShockwaveSystem';
import { LayerLightningSimulation } from './LightningSystem';
import { LayerBeamSimulation } from './BeamSystem';
import { LayerSlashSimulation } from './SlashSystem';
import { LayerOrbSimulation } from './OrbSystem';
import { LayerDebrisSimulation } from './DebrisSystem';
import { LayerSpiralSimulation } from './SpiralSystem';
import { LayerFissureSimulation } from './FissureSystem';
import { CameraShake } from './CameraShake';
import { createRobloxDummy } from './DummyMannequin';

export interface EngineStats {
  fps: number;
  particles: number;
  meshes: number;
}

export class VFXEngine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public controls: OrbitControls;
  public cameraShake: CameraShake;

  // PostProcessing
  public composer: EffectComposer;
  public bloomPass: UnrealBloomPass;
  private bloomEnabled: boolean = true;

  // Scene elements
  private gridHelper: THREE.GridHelper;
  private floorMesh: THREE.Mesh;
  private floorRuneMesh: THREE.Mesh;
  private floorBoundaryRing: THREE.Mesh;
  private dummyGroup: THREE.Group;
  private layerSimulators: Map<string, any> = new Map();
  private dynamicLights: Map<string, THREE.PointLight> = new Map();
  private currentProject: VFXProject | null = null;
  private animFrameId: number | null = null;

  // Camera & FOV Punch
  private defaultCameraPos = new THREE.Vector3(0, 4.5, -10.5);
  private defaultTargetPos = new THREE.Vector3(0, 2.0, 0);
  private baseFov: number = 45.0;

  // Performance & Stats
  private lastTime: number = performance.now();
  private frameCount: number = 0;
  private fpsAccumTime: number = 0;
  private currentFps: number = 60;
  public onStatsUpdate?: (stats: EngineStats) => void;

  // Impact detection tracking
  private lastEvaluatedTime: number = -1;

  constructor(container: HTMLElement) {
    this.container = container;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x04050a); // Deep atmospheric abyss

    // 2. Camera with cinematic FOV
    this.camera = new THREE.PerspectiveCamera(this.baseFov, width / height, 0.1, 1000);
    this.camera.position.copy(this.defaultCameraPos);

    // 3. High Performance Renderer with ToneMapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.container.appendChild(this.renderer.domElement);

    // 4. UnrealBloomPass Post-Processing (Authentic Anime Radiance)
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      1.85, // Intense anime bloom strength
      0.45, // Radius
      0.16  // Threshold
    );
    this.composer.addPass(this.bloomPass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);

    // 5. OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.copy(this.defaultTargetPos);
    this.controls.maxPolarAngle = Math.PI / 2 + 0.05;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 50.0;
    this.controls.update();

    // 6. Camera Shake
    this.cameraShake = new CameraShake();

    // 7. Cinematic Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(6, 14, -8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7928ca, 0.8);
    rimLight.position.set(-6, 9, 8);
    this.scene.add(rimLight);

    // 8. Reflective Wet Obsidian Arena Floor
    const floorGeo = new THREE.CircleGeometry(15, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x050711,
      roughness: 0.14, // Wet mirror reflection of glowing energy
      metalness: 0.88,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.y = -0.01;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    // Glowing Arena Perimeter Ring
    const ringGeo = new THREE.TorusGeometry(14.8, 0.06, 12, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.floorBoundaryRing = new THREE.Mesh(ringGeo, ringMat);
    this.floorBoundaryRing.rotation.x = Math.PI / 2;
    this.floorBoundaryRing.position.y = 0.01;
    this.scene.add(this.floorBoundaryRing);

    // Rotating Holographic Floor Magic Rune
    const runeGeo = new THREE.RingGeometry(2.0, 7.5, 48);
    const runeMat = new THREE.MeshBasicMaterial({
      color: 0x7928ca,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      wireframe: true,
      depthWrite: false,
    });
    this.floorRuneMesh = new THREE.Mesh(runeGeo, runeMat);
    this.floorRuneMesh.rotation.x = -Math.PI / 2;
    this.floorRuneMesh.position.y = 0.02;
    this.scene.add(this.floorRuneMesh);

    // Subtle Grid Helper (hidden by default or subtle dark)
    this.gridHelper = new THREE.GridHelper(30, 30, 0x1f293d, 0x0b0e18);
    this.gridHelper.position.y = 0.0;
    this.gridHelper.visible = false;
    this.scene.add(this.gridHelper);

    // 9. Roblox Dummy Mannequin
    this.dummyGroup = createRobloxDummy();
    this.scene.add(this.dummyGroup);

    // Handle Resize
    window.addEventListener('resize', this.onResize);
    this.renderLoop();
  }

  private onResize = () => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.resolution.set(w, h);
  };

  private renderLoop = () => {
    this.animFrameId = requestAnimationFrame(this.renderLoop);

    const now = performance.now();
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Slow atmospheric rotation of floor runes
    if (this.floorRuneMesh) {
      this.floorRuneMesh.rotation.z += dt * 0.08;
    }

    // Camera FOV punch lerp back to 45 degrees
    if (Math.abs(this.camera.fov - this.baseFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.baseFov, dt * 7.5);
      this.camera.updateProjectionMatrix();
    }

    // FPS calculation
    this.frameCount++;
    this.fpsAccumTime += dt;
    if (this.fpsAccumTime >= 0.5) {
      this.currentFps = Math.round(this.frameCount / this.fpsAccumTime);
      this.frameCount = 0;
      this.fpsAccumTime = 0;

      if (this.onStatsUpdate) {
        let totalParticles = 0;
        this.layerSimulators.forEach((sim) => {
          if (sim.getLiveCount) {
            totalParticles += sim.getLiveCount();
          } else if (sim.config?.rock_count) {
            totalParticles += sim.config.rock_count;
          }
        });

        this.onStatsUpdate({
          fps: this.currentFps,
          particles: totalParticles,
          meshes: this.layerSimulators.size,
        });
      }
    }

    // Apply Camera Shake offset
    const shake = this.cameraShake.update(dt);
    if (shake.offset.lengthSq() > 0.00001) {
      this.camera.position.add(shake.offset);
      this.camera.rotation.z += shake.roll;
    }

    this.controls.update();

    // Render with Bloom Post-Processing
    if (this.bloomEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  public syncProject(project: VFXProject) {
    this.currentProject = project;

    // Dispose old simulators
    this.layerSimulators.forEach((sim) => {
      this.scene.remove(sim.group);
      if (sim.dispose) sim.dispose();
    });
    this.layerSimulators.clear();

    // Dispose dynamic lights
    this.dynamicLights.forEach((light) => {
      this.scene.remove(light);
    });
    this.dynamicLights.clear();

    // Instantiate new layer simulators
    project.layers.forEach((layer: VFXLayer) => {
      if (layer.orb || layer.type === 'orb') {
        if (layer.orb) {
          const sim = new LayerOrbSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.debris || layer.type === 'debris') {
        if (layer.debris) {
          const sim = new LayerDebrisSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.spiral || layer.type === 'spiral') {
        if (layer.spiral) {
          const sim = new LayerSpiralSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.fissure || layer.type === 'fissure') {
        if (layer.fissure) {
          const sim = new LayerFissureSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.shockwave || layer.type === 'shockwave') {
        if (layer.shockwave) {
          const sim = new LayerShockwaveSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.lightning || layer.type === 'lightning') {
        if (layer.lightning) {
          const sim = new LayerLightningSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.type === 'slash') {
        // Dedicated 3D Crescent Blade Arc
        const sim = new LayerSlashSimulation(layer);
        this.layerSimulators.set(layer.id, sim);
        this.scene.add(sim.group);
      } else if (layer.beam || layer.type === 'beam') {
        if (layer.beam) {
          const sim = new LayerBeamSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      } else if (layer.particle || layer.type === 'particle' || layer.type === 'aura') {
        if (layer.particle) {
          const sim = new LayerParticleSimulation(layer);
          this.layerSimulators.set(layer.id, sim);
          this.scene.add(sim.group);
        }
      }

      // Dynamic PointLight with specular reflection
      if (layer.light || layer.type === 'point_light') {
        const l = layer.light;
        if (l) {
          const pl = new THREE.PointLight(new THREE.Color(l.color), l.brightness * 1.5, l.range, 1.2);
          pl.position.set(...layer.offset_position);
          pl.castShadow = l.shadows;
          this.dynamicLights.set(layer.id, pl);
          this.scene.add(pl);
        }
      }
    });
  }

  public updateTime(currentTime: number) {
    // Check for impacts when crossing layer start times
    if (this.currentProject && this.lastEvaluatedTime >= 0) {
      if (currentTime > this.lastEvaluatedTime) {
        this.currentProject.layers.forEach((layer) => {
          if (
            layer.enabled &&
            this.lastEvaluatedTime < layer.start_time &&
            currentTime >= layer.start_time
          ) {
            // Trigger impact shake & camera FOV punch for explosive elements
            if (layer.type === 'shockwave' || layer.type === 'fissure' || layer.type === 'debris') {
              this.triggerImpact(0.9);
            } else if (layer.type === 'lightning' || layer.type === 'slash') {
              this.triggerImpact(0.65);
            }
          }
        });
      }
    }
    this.lastEvaluatedTime = currentTime;

    // Update all simulators
    this.layerSimulators.forEach((sim) => {
      sim.update(currentTime);
    });

    // Update dynamic lights
    if (this.currentProject) {
      this.currentProject.layers.forEach((layer) => {
        const pl = this.dynamicLights.get(layer.id);
        if (pl && layer.light) {
          const localT = currentTime - layer.start_time;
          if (localT >= 0 && localT <= layer.duration && layer.enabled) {
            const progress = localT / layer.duration;
            pl.visible = true;
            pl.intensity = layer.light.brightness * 1.5 * (1.0 - progress);
          } else {
            pl.visible = false;
          }
        }
      });
    }
  }

  public setDummyVisible(visible: boolean) {
    this.dummyGroup.visible = visible;
  }

  public setGridVisible(visible: boolean) {
    this.gridHelper.visible = visible;
  }

  public setBloomEnabled(enabled: boolean) {
    this.bloomEnabled = enabled;
  }

  public isBloomEnabled(): boolean {
    return this.bloomEnabled;
  }

  public setCameraShakeEnabled(enabled: boolean) {
    this.cameraShake.setEnabled(enabled);
  }

  public triggerImpact(intensity: number = 0.8) {
    this.cameraShake.triggerImpact(intensity);
    // Anime Camera FOV Punch (zoom shockwave on impact)
    this.camera.fov = Math.max(38.0, this.baseFov - 6.5 * intensity);
    this.camera.updateProjectionMatrix();
  }

  public setView(view: 'perspective' | 'front' | 'side' | 'top') {
    switch (view) {
      case 'perspective':
        this.camera.position.set(0, 4.5, -10.5);
        this.controls.target.set(0, 2.0, 0);
        break;
      case 'front':
        this.camera.position.set(0, 2.5, -12);
        this.controls.target.set(0, 2.5, 0);
        break;
      case 'side':
        this.camera.position.set(12, 2.5, 0);
        this.controls.target.set(0, 2.5, 0);
        break;
      case 'top':
        this.camera.position.set(0, 16, 0.1);
        this.controls.target.set(0, 0, 0);
        break;
    }
    this.controls.update();
  }

  public dispose() {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this.onResize);
    this.layerSimulators.forEach((sim) => {
      if (sim.dispose) sim.dispose();
    });
    this.renderer.dispose();
    if (this.container && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
