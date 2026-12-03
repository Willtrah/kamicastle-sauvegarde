import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { Camera, RefreshCw } from 'lucide-react';
import { AnimationProject, R6_PARTS, R15_PARTS, RigType } from '../types/animation';
import { easingAlpha } from '../utils/animationKinematics';

interface ViewportProps {
  currentProject: AnimationProject;
  currentTime: number;
  isPlaying: boolean;
  selectedPart: string | null;
  onSelectPart: (part: any) => void;
  onUpdateTransform: (part: any, position: [number, number, number], rotation: [number, number, number], quaternion?: [number, number, number, number]) => void;
  transformMode: 'translate' | 'rotate';
  snapAngle: number;
  showGrid: boolean;
  ikEnabled: boolean;
  onRegisterPoseCapturer?: (capturer: () => Record<string, { position: [number, number, number], rotation: [number, number, number], quaternion: [number, number, number, number] }>) => void;
}

export const Viewport3D: React.FC<ViewportProps> = ({
  currentProject,
  currentTime,
  isPlaying,
  selectedPart,
  onSelectPart,
  onUpdateTransform,
  transformMode,
  snapAngle,
  showGrid,
  ikEnabled,
  onRegisterPoseCapturer
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);
  const transformControlsRef = useRef<TransformControls | null>(null);
  const partsMapRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const initialPositionsRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const activeDraggedPartRef = useRef<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cameraView, setCameraView] = useState<'perspective' | 'front' | 'side' | 'top'>('perspective');

  const onUpdateTransformRef = useRef(onUpdateTransform);
  useEffect(() => {
    onUpdateTransformRef.current = onUpdateTransform;
  }, [onUpdateTransform]);

  const selectedPartRef = useRef(selectedPart);
  useEffect(() => {
    selectedPartRef.current = selectedPart;
  }, [selectedPart]);

  const onSelectPartRef = useRef(onSelectPart);
  useEffect(() => {
    onSelectPartRef.current = onSelectPart;
  }, [onSelectPart]);

  const transformModeRef = useRef(transformMode);
  useEffect(() => {
    transformModeRef.current = transformMode;
    if (transformControlsRef.current) {
      transformControlsRef.current.setMode(transformMode);
    }
  }, [transformMode]);

  const snapAngleRef = useRef(snapAngle);
  useEffect(() => {
    snapAngleRef.current = snapAngle;
    if (transformControlsRef.current) {
      transformControlsRef.current.setRotationSnap(snapAngle ? THREE.MathUtils.degToRad(snapAngle) : null);
    }
  }, [snapAngle]);

  // Register pose capturer function for App.tsx
  useEffect(() => {
    if (onRegisterPoseCapturer) {
      onRegisterPoseCapturer(() => {
        const result: Record<string, { position: [number, number, number], rotation: [number, number, number], quaternion: [number, number, number, number] }> = {};
        const partsList = Object.keys(currentProject.tracks);
        partsList.forEach((partName) => {
          const obj = partsMapRef.current.get(partName);
          if (obj) {
            const euler = new THREE.Euler().setFromQuaternion(obj.quaternion, 'XYZ');
            const rotDeg: [number, number, number] = [
              THREE.MathUtils.radToDeg(euler.x),
              THREE.MathUtils.radToDeg(euler.y),
              THREE.MathUtils.radToDeg(euler.z)
            ];
            const quat: [number, number, number, number] = [
              obj.quaternion.x,
              obj.quaternion.y,
              obj.quaternion.z,
              obj.quaternion.w
            ];
            const initPos = initialPositionsRef.current.get(partName) || new THREE.Vector3();
            const posOffset: [number, number, number] = [
              obj.position.x - initPos.x,
              obj.position.y - initPos.y,
              obj.position.z - initPos.z
            ];
            result[partName] = {
              position: posOffset,
              rotation: rotDeg,
              quaternion: quat
            };
          }
        });
        return result;
      });
    }
  }, [onRegisterPoseCapturer, currentProject]);

  const currentRig: RigType = currentProject.rigType || 'R6';

  // Main Three.js Scene Setup & Model Loading
  useEffect(() => {
    if (!mountRef.current) return;

    setIsLoading(true);
    partsMapRef.current.clear();
    initialPositionsRef.current.clear();

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene & Environment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1017);
    scene.fog = new THREE.FogExp2(0x0c1017, 0.02);
    sceneRef.current = scene;

    // 2. Camera Setup (Always facing FRONT at -Z)
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3.2, -7.5);
    cameraRef.current = camera;

    // 3. WebGL Renderer with High Precision
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const domElement = renderer.domElement;
    mountRef.current.appendChild(domElement);

    // 4. OrbitControls
    const orbit = new OrbitControls(camera, domElement);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.05;
    orbit.target.set(0, 2.5, 0);
    orbit.maxPolarAngle = Math.PI / 2 - 0.02;
    orbit.minDistance = 2;
    orbit.maxDistance = 30;
    orbitControlsRef.current = orbit;

    // 5. Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1a2233, 1.2);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(6, 12, -8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 40;
    dirLight.shadow.camera.left = -6;
    dirLight.shadow.camera.right = 6;
    dirLight.shadow.camera.top = 6;
    dirLight.shadow.camera.bottom = -6;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x60a5fa, 0.7);
    fillLight.position.set(-8, 6, 8);
    scene.add(fillLight);

    // 6. Professional Studio Grid & Base Platform
    const gridHelper = new THREE.GridHelper(24, 24, 0x00a2ff, 0x1f293d);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    const floorGeo = new THREE.PlaneGeometry(60, 60);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.35 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.005;
    floor.receiveShadow = true;
    scene.add(floor);

    // 7. Interactive Gizmo (TransformControls)
    const transformControls = new TransformControls(camera, domElement);
    transformControls.size = 0.85;
    transformControls.space = 'local';
    transformControls.setMode(transformMode || 'rotate');
    if (snapAngle) transformControls.setRotationSnap(THREE.MathUtils.degToRad(snapAngle));
    transformControlsRef.current = transformControls;
    scene.add(transformControls.getHelper());

    transformControls.addEventListener('dragging-changed', (event: any) => {
      orbit.enabled = !event.value;
      isDraggingRef.current = !!event.value;

      if (event.value) {
        activeDraggedPartRef.current = selectedPartRef.current;
      } else {
        const partName = activeDraggedPartRef.current || selectedPartRef.current;
        if (partName) {
          const obj = partsMapRef.current.get(partName);
          if (obj) {
            const euler = new THREE.Euler().setFromQuaternion(obj.quaternion, 'XYZ');
            const rotDeg: [number, number, number] = [
              THREE.MathUtils.radToDeg(euler.x),
              THREE.MathUtils.radToDeg(euler.y),
              THREE.MathUtils.radToDeg(euler.z)
            ];
            const quat: [number, number, number, number] = [
              obj.quaternion.x,
              obj.quaternion.y,
              obj.quaternion.z,
              obj.quaternion.w
            ];
            const initPos = initialPositionsRef.current.get(partName) || new THREE.Vector3();
            const posOffset: [number, number, number] = [
              obj.position.x - initPos.x,
              obj.position.y - initPos.y,
              obj.position.z - initPos.z
            ];
            onUpdateTransformRef.current(partName, posOffset, rotDeg, quat);
          }
        }
        activeDraggedPartRef.current = null;
      }
    });

    transformControls.addEventListener('objectChange', () => {
      const partName = activeDraggedPartRef.current || selectedPartRef.current;
      if (partName && isDraggingRef.current) {
        const obj = partsMapRef.current.get(partName);
        if (obj) {
          const euler = new THREE.Euler().setFromQuaternion(obj.quaternion, 'XYZ');
          const rotDeg: [number, number, number] = [
            THREE.MathUtils.radToDeg(euler.x),
            THREE.MathUtils.radToDeg(euler.y),
            THREE.MathUtils.radToDeg(euler.z)
          ];
          const quat: [number, number, number, number] = [
            obj.quaternion.x,
            obj.quaternion.y,
            obj.quaternion.z,
            obj.quaternion.w
          ];
          const initPos = initialPositionsRef.current.get(partName) || new THREE.Vector3();
          const posOffset: [number, number, number] = [
            obj.position.x - initPos.x,
            obj.position.y - initPos.y,
            obj.position.z - initPos.z
          ];
          onUpdateTransformRef.current(partName, posOffset, rotDeg, quat);
        }
      }
    });

    // Helper: Create Ultra-HD Vector Roblox Man Face Texture for Head (Identical on R6 & R15)
    const createRobloxFace = (width: number, height: number, depth: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.clearRect(0, 0, 1024, 1024);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#0f172a';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Left Eyebrow (Iconic raised high arch)
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(250, 360);
      ctx.quadraticCurveTo(360, 240, 480, 320);
      ctx.stroke();

      // Right Eyebrow (Confident slight tilt)
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(540, 320);
      ctx.quadraticCurveTo(660, 270, 770, 340);
      ctx.stroke();

      // Left Eye
      ctx.beginPath();
      ctx.ellipse(360, 430, 48, 44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Right Eye
      ctx.beginPath();
      ctx.ellipse(660, 430, 48, 44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eye Highlights (Pure White reflections)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(344, 414, 15, 0, Math.PI * 2);
      ctx.arc(644, 414, 15, 0, Math.PI * 2);
      ctx.fill();

      // Eyelid creases
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(360, 435, 62, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(660, 435, 62, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.stroke();

      // Nose bridge mark
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(492, 510);
      ctx.lineTo(512, 540);
      ctx.lineTo(532, 510);
      ctx.stroke();

      // Iconic Man Face Smirk
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(370, 670);
      ctx.quadraticCurveTo(512, 730, 680, 630);
      ctx.stroke();

      // Smirk upward flick
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(674, 636);
      ctx.lineTo(710, 600);
      ctx.stroke();

      // Strong Chin Crease
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(512, 820, 46, 0.2 * Math.PI, 0.8 * Math.PI, false);
      ctx.stroke();

      const faceTex = new THREE.CanvasTexture(canvas);
      faceTex.generateMipmaps = true;
      faceTex.minFilter = THREE.LinearMipmapLinearFilter;
      faceTex.magFilter = THREE.LinearFilter;
      faceTex.needsUpdate = true;

      const faceMat = new THREE.MeshBasicMaterial({
        map: faceTex,
        transparent: true,
        depthTest: true
      });

      const faceGeo = new THREE.PlaneGeometry(Math.max(width * 0.85, 1.0), Math.max(height * 0.85, 1.0));
      const faceMesh = new THREE.Mesh(faceGeo, faceMat);
      faceMesh.position.set(0, height * 0.45, -Math.max(depth / 2, 0.5) - 0.02);
      faceMesh.rotation.set(0, Math.PI, 0);
      faceMesh.renderOrder = 999;
      return faceMesh;
    };

    // 8. Load Model (R6 vs R15)
    const isR15 = currentRig === 'R15';
    const mtlFile = isR15 ? '/R15.mtl' : '/r6.mtl';
    const objFile = isR15 ? '/R15.obj' : '/r6.obj';

    const mtlLoader = new MTLLoader();
    mtlLoader.load(mtlFile, (materials) => {
      materials.preload();
      const objLoader = new OBJLoader();
      objLoader.setMaterials(materials);
      objLoader.load(objFile, (obj) => {
        setupLoadedModel(obj, isR15);
      }, undefined, () => createFallback(isR15));
    }, undefined, () => {
      const objLoader = new OBJLoader();
      objLoader.load(objFile, (obj) => {
        setupLoadedModel(obj, isR15);
      }, undefined, () => createFallback(isR15));
    });

    const setupLoadedModel = (obj: THREE.Group, isR15Mode: boolean) => {
      modelGroupRef.current = obj;
      const childrenArray = [...obj.children].filter(c => (c as THREE.Mesh).isMesh) as THREE.Mesh[];

      const partsData = childrenArray.map(mesh => {
        mesh.geometry.computeBoundingBox();
        const bbox = mesh.geometry.boundingBox!;
        const center = new THREE.Vector3();
        bbox.getCenter(center);
        return { mesh, center, bbox, name: '' };
      });

      const R6_EXACT_MAP: Record<string, string> = {
        'Rig6': 'Head',
        'Rig5': 'Torso',
        'Rig3': 'Right Arm',
        'Rig4': 'Left Arm',
        'Rig1': 'Right Leg',
        'Rig2': 'Left Leg'
      };

      const R15_EXACT_MAP: Record<string, string> = {
        'Rig1': 'Head',
        'Rig7': 'UpperTorso',
        'Rig3': 'LowerTorso',
        'Rig10': 'RightUpperArm',
        'Rig12': 'RightLowerArm',
        'Rig14': 'RightHand',
        'Rig11': 'LeftUpperArm',
        'Rig13': 'LeftLowerArm',
        'Rig15': 'LeftHand',
        'Rig2': 'RightUpperLeg',
        'Rig4': 'RightLowerLeg',
        'Rig5': 'RightFoot',
        'Rig6': 'LeftUpperLeg',
        'Rig8': 'LeftLowerLeg',
        'Rig9': 'LeftFoot'
      };

      partsData.forEach((p, idx) => {
        const meshName = p.mesh.name || `Rig${idx + 1}`;
        if (!isR15Mode) {
          p.name = R6_EXACT_MAP[meshName] || R6_PARTS[idx % R6_PARTS.length];
        } else {
          p.name = R15_EXACT_MAP[meshName] || R15_PARTS[idx % R15_PARTS.length];
        }
      });

      // Material Colors: identical classic scheme for both R6 & R15
      partsData.forEach((p) => {
        const mesh = p.mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        let color = 0xf3c448; // Classic Yellow Skin
        if (p.name.includes('Torso')) color = 0x00a2ff; // Roblox Blue Shirt
        else if (p.name.includes('Leg') || p.name.includes('Foot')) color = 0x1c2536; // Clean Dark Navy Pants

        mesh.material = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.35,
          metalness: 0.05
        });

        const size = new THREE.Vector3();
        p.bbox.getSize(size);
        const center = p.center;

        let pivot = new THREE.Vector3().copy(center);
        if (p.name.includes('Arm') || p.name.includes('Leg') || p.name.includes('Hand') || p.name.includes('Foot')) {
          pivot.y = p.bbox.max.y - (size.y * 0.1);
        } else if (p.name === 'Head') {
          pivot.y = p.bbox.min.y + (size.y * 0.1);
        } else if (p.name.includes('Torso')) {
          pivot.y = p.bbox.min.y + (size.y * 0.05);
        }

        mesh.geometry.translate(-pivot.x, -pivot.y, -pivot.z);
        mesh.position.copy(pivot);

        if (p.name === 'Head') {
          const face = createRobloxFace(size.x, size.y, size.z);
          if (face) mesh.add(face);
        }

        (p as any).pivot = pivot;
        mesh.userData.partName = p.name;
        partsMapRef.current.set(p.name, mesh);
      });

      // Assemble Roblox Motor6D Kinematic Hierarchy Tree
      const pMap = (name: string) => (partsData.find(p => p.name === name) as any)?.pivot?.clone() || new THREE.Vector3();

      if (!isR15Mode) {
        const torso = partsMapRef.current.get('Torso');
        const head = partsMapRef.current.get('Head');
        const rightArm = partsMapRef.current.get('Right Arm');
        const leftArm = partsMapRef.current.get('Left Arm');
        const rightLeg = partsMapRef.current.get('Right Leg');
        const leftLeg = partsMapRef.current.get('Left Leg');
        const tP = pMap('Torso');

        if (torso) {
          const hrn = new THREE.Group();
          hrn.name = 'HumanoidRootNode';
          hrn.userData.partName = 'HumanoidRootNode';
          partsMapRef.current.set('HumanoidRootNode', hrn);

          hrn.position.copy(tP);
          initialPositionsRef.current.set('HumanoidRootNode', hrn.position.clone());

          torso.position.set(0, 0, 0);
          initialPositionsRef.current.set('Torso', torso.position.clone());
          hrn.add(torso);

          if (head) { head.position.copy(pMap('Head')).sub(tP); torso.add(head); initialPositionsRef.current.set('Head', head.position.clone()); }
          if (rightArm) { rightArm.position.copy(pMap('Right Arm')).sub(tP); torso.add(rightArm); initialPositionsRef.current.set('Right Arm', rightArm.position.clone()); }
          if (leftArm) { leftArm.position.copy(pMap('Left Arm')).sub(tP); torso.add(leftArm); initialPositionsRef.current.set('Left Arm', leftArm.position.clone()); }
          if (rightLeg) { rightLeg.position.copy(pMap('Right Leg')).sub(tP); torso.add(rightLeg); initialPositionsRef.current.set('Right Leg', rightLeg.position.clone()); }
          if (leftLeg) { leftLeg.position.copy(pMap('Left Leg')).sub(tP); torso.add(leftLeg); initialPositionsRef.current.set('Left Leg', leftLeg.position.clone()); }

          obj.clear();
          obj.add(hrn);
        }
      } else {
        const lt = partsMapRef.current.get('LowerTorso');
        const ut = partsMapRef.current.get('UpperTorso');
        const head = partsMapRef.current.get('Head');

        const rua = partsMapRef.current.get('RightUpperArm');
        const rla = partsMapRef.current.get('RightLowerArm');
        const rh = partsMapRef.current.get('RightHand');

        const lua = partsMapRef.current.get('LeftUpperArm');
        const lla = partsMapRef.current.get('LeftLowerArm');
        const lh = partsMapRef.current.get('LeftHand');

        const rul = partsMapRef.current.get('RightUpperLeg');
        const rll = partsMapRef.current.get('RightLowerLeg');
        const rf = partsMapRef.current.get('RightFoot');

        const lul = partsMapRef.current.get('LeftUpperLeg');
        const lll = partsMapRef.current.get('LeftLowerLeg');
        const lf = partsMapRef.current.get('LeftFoot');

        const ltP = pMap('LowerTorso');
        const utP = pMap('UpperTorso');
        const ruaP = pMap('RightUpperArm');
        const rlaP = pMap('RightLowerArm');
        const luaP = pMap('LeftUpperArm');
        const llaP = pMap('LeftLowerArm');
        const rulP = pMap('RightUpperLeg');
        const rllP = pMap('RightLowerLeg');
        const lulP = pMap('LeftUpperLeg');
        const lllP = pMap('LeftLowerLeg');

        if (lt) {
          const hrn = new THREE.Group();
          hrn.name = 'HumanoidRootNode';
          hrn.userData.partName = 'HumanoidRootNode';
          partsMapRef.current.set('HumanoidRootNode', hrn);

          hrn.position.copy(ltP);
          initialPositionsRef.current.set('HumanoidRootNode', hrn.position.clone());

          lt.position.set(0, 0, 0);
          initialPositionsRef.current.set('LowerTorso', lt.position.clone());
          hrn.add(lt);

          if (ut) {
            ut.position.copy(utP).sub(ltP);
            lt.add(ut);
            initialPositionsRef.current.set('UpperTorso', ut.position.clone());

            if (head) { head.position.copy(pMap('Head')).sub(utP); ut.add(head); initialPositionsRef.current.set('Head', head.position.clone()); }

            if (rua) {
              rua.position.copy(ruaP).sub(utP);
              ut.add(rua);
              initialPositionsRef.current.set('RightUpperArm', rua.position.clone());
              if (rla) {
                rla.position.copy(rlaP).sub(ruaP);
                rua.add(rla);
                initialPositionsRef.current.set('RightLowerArm', rla.position.clone());
                if (rh) { rh.position.copy(pMap('RightHand')).sub(rlaP); rla.add(rh); initialPositionsRef.current.set('RightHand', rh.position.clone()); }
              }
            }

            if (lua) {
              lua.position.copy(luaP).sub(utP);
              ut.add(lua);
              initialPositionsRef.current.set('LeftUpperArm', lua.position.clone());
              if (lla) {
                lla.position.copy(llaP).sub(luaP);
                lua.add(lla);
                initialPositionsRef.current.set('LeftLowerArm', lla.position.clone());
                if (lh) { lh.position.copy(pMap('LeftHand')).sub(llaP); lla.add(lh); initialPositionsRef.current.set('LeftHand', lh.position.clone()); }
              }
            }
          }

          if (rul) {
            rul.position.copy(rulP).sub(ltP);
            lt.add(rul);
            initialPositionsRef.current.set('RightUpperLeg', rul.position.clone());
            if (rll) {
              rll.position.copy(rllP).sub(rulP);
              rul.add(rll);
              initialPositionsRef.current.set('RightLowerLeg', rll.position.clone());
              if (rf) { rf.position.copy(pMap('RightFoot')).sub(rllP); rll.add(rf); initialPositionsRef.current.set('RightFoot', rf.position.clone()); }
            }
          }

          if (lul) {
            lul.position.copy(lulP).sub(ltP);
            lt.add(lul);
            initialPositionsRef.current.set('LeftUpperLeg', lul.position.clone());
            if (lll) {
              lll.position.copy(lllP).sub(lulP);
              lul.add(lll);
              initialPositionsRef.current.set('LeftLowerLeg', lll.position.clone());
              if (lf) { lf.position.copy(pMap('LeftFoot')).sub(lllP); lll.add(lf); initialPositionsRef.current.set('LeftFoot', lf.position.clone()); }
            }
          }

          obj.clear();
          obj.add(hrn);
        }
      }

      const bbox = new THREE.Box3().setFromObject(obj);
      const center = bbox.getCenter(new THREE.Vector3());
      const size = bbox.getSize(new THREE.Vector3());
      obj.position.set(-center.x, -bbox.min.y, -center.z);

      orbit.target.set(0, size.y / 2, 0);
      camera.position.set(0, size.y / 2, -Math.max(size.y * 2.2, 7.5));
      orbit.update();

      scene.add(obj);
      setIsLoading(false);
    };

    const createFallback = (isR15Mode: boolean) => {
      const group = new THREE.Group();
      group.name = isR15Mode ? 'RobloxR15Fallback' : 'RobloxR6Fallback';

      const createBox = (name: string, size: [number, number, number], pos: [number, number, number], color: number) => {
        const geo = new THREE.BoxGeometry(...size);
        let pivotY = 0;
        if (name.includes('Arm') || name.includes('Leg') || name.includes('Hand') || name.includes('Foot')) pivotY = size[1] * 0.45;
        if (name === 'Head') pivotY = -size[1] * 0.45;
        if (name.includes('Torso')) pivotY = -size[1] * 0.45;

        geo.translate(0, -pivotY, 0);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.05 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(pos[0], pos[1] + pivotY, pos[2]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.name = name;
        mesh.userData.partName = name;

        if (name === 'Head') {
          const face = createRobloxFace(size[0], size[1], size[2]);
          if (face) mesh.add(face);
        }

        partsMapRef.current.set(name, mesh);
        initialPositionsRef.current.set(name, mesh.position.clone());
        return mesh;
      };

      if (!isR15Mode) {
        const torso = createBox('Torso', [2, 2, 1], [0, 3, 0], 0x00a2ff);
        const head = createBox('Head', [1.2, 1.2, 1.2], [0, 4.8, 0], 0xf3c448);
        const rightArm = createBox('Right Arm', [1, 2, 1], [1.6, 3, 0], 0xf3c448);
        const leftArm = createBox('Left Arm', [1, 2, 1], [-1.6, 3, 0], 0xf3c448);
        const rightLeg = createBox('Right Leg', [1, 2, 1], [0.55, 1.15, 0], 0x1c2536);
        const leftLeg = createBox('Left Leg', [1, 2, 1], [-0.55, 1.15, 0], 0x1c2536);
        group.add(torso, head, rightArm, leftArm, rightLeg, leftLeg);
      } else {
        const lowerTorso = createBox('LowerTorso', [1.9, 0.9, 0.9], [0, 2.4, 0], 0x00a2ff);
        const upperTorso = createBox('UpperTorso', [2.0, 1.3, 1.0], [0, 3.4, 0], 0x00a2ff);
        const head = createBox('Head', [1.2, 1.2, 1.2], [0, 4.8, 0], 0xf3c448);

        const rUA = createBox('RightUpperArm', [0.9, 0.9, 0.9], [1.6, 3.7, 0], 0xf3c448);
        const rLA = createBox('RightLowerArm', [0.85, 0.9, 0.85], [1.6, 2.7, 0], 0xf3c448);
        const rH = createBox('RightHand', [0.8, 0.5, 0.8], [1.6, 1.9, 0], 0xf3c448);

        const lUA = createBox('LeftUpperArm', [0.9, 0.9, 0.9], [-1.6, 3.7, 0], 0xf3c448);
        const lLA = createBox('LeftLowerArm', [0.85, 0.9, 0.85], [-1.6, 2.7, 0], 0xf3c448);
        const lH = createBox('LeftHand', [0.8, 0.5, 0.8], [-1.6, 1.9, 0], 0xf3c448);

        const rUL = createBox('RightUpperLeg', [0.9, 0.9, 0.9], [0.55, 1.8, 0], 0x1c2536);
        const rLL = createBox('RightLowerLeg', [0.85, 0.9, 0.85], [0.55, 0.9, 0], 0x1c2536);
        const rF = createBox('RightFoot', [0.85, 0.4, 1.0], [0.55, 0.2, 0], 0x1c2536);

        const lUL = createBox('LeftUpperLeg', [0.9, 0.9, 0.9], [-0.55, 1.8, 0], 0x1c2536);
        const lLL = createBox('LeftLowerLeg', [0.85, 0.9, 0.85], [-0.55, 0.9, 0], 0x1c2536);
        const lF = createBox('LeftFoot', [0.85, 0.4, 1.0], [-0.55, 0.2, 0], 0x1c2536);

        group.add(lowerTorso, upperTorso, head, rUA, rLA, rH, lUA, lLA, lH, rUL, rLL, rF, lUL, lLL, lF);
      }

      modelGroupRef.current = group;
      scene.add(group);
      orbit.target.set(0, 2.5, 0);
      camera.position.set(0, 3.2, -7.5);
      orbit.update();
      setIsLoading(false);
    };

    // 9. Raycasting for Picking Body Parts
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (event: MouseEvent) => {
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = (event: MouseEvent) => {
      const dist = Math.hypot(event.clientX - pointerDownPos.x, event.clientY - pointerDownPos.y);
      if (dist > 5) return; // ignore drags

      const rect = domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const meshes: THREE.Mesh[] = [];
      partsMapRef.current.forEach((obj) => {
        if ((obj as THREE.Mesh).isMesh) meshes.push(obj as THREE.Mesh);
      });

      const intersects = raycaster.intersectObjects(meshes, true);
      if (intersects.length > 0) {
        let hit: THREE.Object3D | null = intersects[0].object;
        let foundPartName: string | null = null;
        while (hit) {
          if (hit.userData && hit.userData.partName) {
            foundPartName = hit.userData.partName;
            break;
          }
          hit = hit.parent;
        }
        if (foundPartName) {
          activeDraggedPartRef.current = foundPartName;
          onSelectPartRef.current(foundPartName);
        }
      }
    };

    domElement.addEventListener('pointerdown', handlePointerDown as any);
    domElement.addEventListener('pointerup', handlePointerUp as any);

    // 10. Responsive Window Resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 11. Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      orbit.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      domElement.removeEventListener('pointerdown', handlePointerDown as any);
      transformControls.dispose();
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
    };
  }, [currentRig]);

  // Update Transform Mode & Snap
  useEffect(() => {
    if (transformControlsRef.current) {
      transformControlsRef.current.setMode(transformMode);
      transformControlsRef.current.setRotationSnap(snapAngle ? THREE.MathUtils.degToRad(snapAngle) : null);
    }
  }, [transformMode, snapAngle]);

  // Update Selected Gizmo Object & Visual Highlight
  useEffect(() => {
    if (!transformControlsRef.current) return;
    
    partsMapRef.current.forEach((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          mesh.material.emissive.setHex(0x000000);
          mesh.material.emissiveIntensity = 0;
        }
      }
    });

    if (selectedPart && partsMapRef.current.has(selectedPart) && !isPlaying) {
      const obj = partsMapRef.current.get(selectedPart)!;
      if (transformControlsRef.current.object !== obj) {
        transformControlsRef.current.attach(obj);
      }

      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          mesh.material.emissive.setHex(0x00a2ff);
          mesh.material.emissiveIntensity = 0.35;
        }
      }
    } else {
      transformControlsRef.current.detach();
    }
  }, [selectedPart, isPlaying, currentRig, isLoading]);

  // Update Pose based on Current Time keyframe evaluation
  useEffect(() => {
    const partsList = Object.keys(currentProject.tracks);
    partsList.forEach((partName) => {
      const obj = partsMapRef.current.get(partName);
      const track = currentProject.tracks[partName];
      
      if (isDraggingRef.current && (activeDraggedPartRef.current === partName || selectedPart === partName)) {
        return;
      }

      if (obj) {
        let keyframesList = track?.keyframes ? [...track.keyframes] : [];
        
        if (keyframesList.length === 0) {
          obj.quaternion.set(0, 0, 0, 1);
          const initPos = initialPositionsRef.current.get(partName);
          if (initPos) obj.position.copy(initPos);
          return;
        }

        keyframesList.sort((a, b) => a.time - b.time);

        let interpolatedPos = new THREE.Vector3();
        let interpolatedQuat = new THREE.Quaternion();

        const first = keyframesList[0];
        const last = keyframesList[keyframesList.length - 1];

        if (currentTime <= first.time) {
          interpolatedPos.set(...first.position);
          if (first.quaternion) {
            interpolatedQuat.set(...first.quaternion);
          } else {
            const euler = new THREE.Euler(
              THREE.MathUtils.degToRad(first.rotation[0]),
              THREE.MathUtils.degToRad(first.rotation[1]),
              THREE.MathUtils.degToRad(first.rotation[2]),
              'XYZ'
            );
            interpolatedQuat.setFromEuler(euler);
          }
        } else if (currentTime >= last.time) {
          interpolatedPos.set(...last.position);
          if (last.quaternion) {
            interpolatedQuat.set(...last.quaternion);
          } else {
            const euler = new THREE.Euler(
              THREE.MathUtils.degToRad(last.rotation[0]),
              THREE.MathUtils.degToRad(last.rotation[1]),
              THREE.MathUtils.degToRad(last.rotation[2]),
              'XYZ'
            );
            interpolatedQuat.setFromEuler(euler);
          }
        } else {
          let prevKf = first;
          let nextKf = last;

          for (let i = 0; i < keyframesList.length - 1; i++) {
            if (currentTime >= keyframesList[i].time && currentTime <= keyframesList[i + 1].time) {
              prevKf = keyframesList[i];
              nextKf = keyframesList[i + 1];
              break;
            }
          }

          const span = nextKf.time - prevKf.time;
          let t = span > 0.0001 ? (currentTime - prevKf.time) / span : 0;
          t = Math.max(0, Math.min(1, t));
          t = easingAlpha(nextKf.easing || prevKf.easing, t);

          const p0 = new THREE.Vector3(...prevKf.position);
          const p1 = new THREE.Vector3(...nextKf.position);
          interpolatedPos.lerpVectors(p0, p1, t);

          const q0 = prevKf.quaternion 
            ? new THREE.Quaternion(...prevKf.quaternion)
            : new THREE.Quaternion().setFromEuler(new THREE.Euler(
                THREE.MathUtils.degToRad(prevKf.rotation[0]),
                THREE.MathUtils.degToRad(prevKf.rotation[1]),
                THREE.MathUtils.degToRad(prevKf.rotation[2]),
                'XYZ'
              ));

          const q1 = nextKf.quaternion 
            ? new THREE.Quaternion(...nextKf.quaternion)
            : new THREE.Quaternion().setFromEuler(new THREE.Euler(
                THREE.MathUtils.degToRad(nextKf.rotation[0]),
                THREE.MathUtils.degToRad(nextKf.rotation[1]),
                THREE.MathUtils.degToRad(nextKf.rotation[2]),
                'XYZ'
              ));

          interpolatedQuat.copy(q0).slerp(q1, t);
        }

        const initialPos = initialPositionsRef.current.get(partName) || new THREE.Vector3();
        obj.position.copy(initialPos).add(interpolatedPos);
        obj.quaternion.copy(interpolatedQuat);
      }
    });
  }, [currentTime, currentProject, selectedPart]);

  // Set Standard Camera Views
  const setPredefinedView = (view: 'perspective' | 'front' | 'side' | 'top') => {
    if (!cameraRef.current || !orbitControlsRef.current) return;
    const cam = cameraRef.current;
    const orbit = orbitControlsRef.current;
    setCameraView(view);

    switch (view) {
      case 'perspective':
        cam.position.set(0, 3.2, -7.5);
        orbit.target.set(0, 2.5, 0);
        break;
      case 'front':
        cam.position.set(0, 2.5, -8);
        orbit.target.set(0, 2.5, 0);
        break;
      case 'side':
        cam.position.set(8, 2.5, 0);
        orbit.target.set(0, 2.5, 0);
        break;
      case 'top':
        cam.position.set(0, 10, 0.001);
        orbit.target.set(0, 2.5, 0);
        break;
    }
    orbit.update();
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Loading Overlay */}
      {isLoading && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(12,16,23,0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', zIndex: 10 }}>
          <RefreshCw style={{ width: '28px', height: '28px', color: '#00a2ff', animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: '13px', color: '#e5e7eb', fontWeight: 'bold' }}>Chargement du Rig {currentRig}...</span>
        </div>
      )}

      {/* Floating Camera View Presets */}
      <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '6px', backgroundColor: 'rgba(18,23,33,0.85)', backdropFilter: 'blur(8px)', padding: '4px', borderRadius: '8px', border: '1px solid #232c3d', zIndex: 5 }}>
        {(['perspective', 'front', 'side', 'top'] as const).map((view) => (
          <button
            key={view}
            onClick={() => setPredefinedView(view)}
            style={{
              backgroundColor: cameraView === view ? '#00a2ff' : 'transparent',
              color: cameraView === view ? '#ffffff' : '#9ca3af',
              border: 'none',
              borderRadius: '5px',
              padding: '5px 9px',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.15s'
            }}
          >
            {view === 'perspective' ? '3D' : view === 'front' ? 'Face' : view === 'side' ? 'Profil' : 'Haut'}
          </button>
        ))}
      </div>
    </div>
  );
};
