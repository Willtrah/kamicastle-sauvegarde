import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const stageEl = document.getElementById('vfx-stage');
const canvas = document.getElementById('vfx-canvas');
const hudEl = document.getElementById('hud');
const hintEl = document.getElementById('hint');
const btnPeak = document.getElementById('btn-peak');
const btnStrike = document.getElementById('btn-strike');
const btnLoop = document.getElementById('btn-loop');
const btnSpeed = document.getElementById('btn-speed');
const btnHideUi = document.getElementById('btn-hide-ui');
const btnExportPng = document.getElementById('btn-export-png');
const btnExportFlipbook = document.getElementById('btn-export-flipbook');
const timelineSlider = document.getElementById('timeline-slider');
const timelineVal = document.getElementById('timeline-val');
const bloomSlider = document.getElementById('bloom-slider');
const bloomVal = document.getElementById('bloom-val');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  mode: prefersReducedMotion ? 'peak' : 'peak', // 'peak' | 'playing' | 'scrub'
  autoLoop: false,
  speed: 1.0,
  duration: 0.72,
  progress: 0.16, // 0..1 (0.16 ~ t=0.115s exact peak impact frame)
  time: 0.115,
  loopCooldown: 0,
  paused: false,
  strikeCenter: new THREE.Vector3(0, 0, 0),
  shakeIntensity: 0,
};

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------- Renderer, Supersampled Composer, Camera, Two-Stage Layering ----------
const ssaaRatio = Math.min((window.devicePixelRatio || 1) * 1.65, 2.5);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(ssaaRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010203);

const overlayScene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
const baseCamPos = new THREE.Vector3(0.0, 6.85, 9.15);
const baseTarget = new THREE.Vector3(0.0, 1.05, 0.0);
camera.position.copy(baseCamPos);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(baseTarget);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 3.0;
controls.maxDistance = 20;
controls.update();

const renderTarget = new THREE.WebGLRenderTarget(
  Math.floor(window.innerWidth * ssaaRatio),
  Math.floor(window.innerHeight * ssaaRatio),
  { type: THREE.HalfFloatType }
);
const composer = new EffectComposer(renderer, renderTarget);
composer.setPixelRatio(ssaaRatio);
composer.setSize(window.innerWidth, window.innerHeight);

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth * ssaaRatio, window.innerHeight * ssaaRatio),
  0.30,
  0.16,
  0.58
);
composer.addPass(bloomPass);

const overlayPass = new RenderPass(overlayScene, camera);
overlayPass.clear = false;
overlayPass.clearDepth = true;
composer.addPass(overlayPass);

composer.addPass(new OutputPass());

// Shared GLSL noise helpers
const GLSL_NOISE = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise2(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }
`;

// ---------- Emitter 0: Scratched Matte Dark Slate Floor ----------
const groundMat = new THREE.ShaderMaterial({
  uniforms: {
    uImpactCenter: { value: new THREE.Vector3(0, 0, 0) },
    uGlow: { value: 1.0 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uImpactCenter;
    uniform float uGlow;
    uniform float uTime;
    varying vec3 vWorldPos;
    ${GLSL_NOISE}

    void main() {
      vec2 p = vWorldPos.xz;
      float dist = length(p - uImpactCenter.xz);

      // Subtle scratched dark matte slate floor (sRGB #13171b center -> #050709 edges)
      float baseGrain = fbm(p * 1.45) * 0.0018 + noise2(p * 18.0) * 0.0008;
      float s1 = smoothstep(0.92, 0.99, noise2(vec2(p.x * 20.0 + p.y * 4.5, p.y * 1.7)));
      float s2 = smoothstep(0.93, 0.995, noise2(vec2(p.y * 17.0 - p.x * 5.5, p.x * 1.9)));
      float scratches = (s1 + s2) * 0.0020;

      float vignette = exp(-dot(p, p) * 0.038);
      vec3 floorCol = vec3(0.0012, 0.0015, 0.0019) + vec3(0.0052, 0.0063, 0.0074) * vignette + baseGrain + scratches;

      // Gentle emerald bounce concentrated under the vortex ring
      float innerGlow = exp(-dist * dist * 0.95) * 0.016;
      float ringBounce = exp(-pow(dist - 2.05, 2.0) * 1.8) * 0.011;
      vec3 emeraldLight = vec3(0.0, 0.58, 0.24) * (innerGlow + ringBounce) * uGlow;

      gl_FragColor = vec4(floorCol + emeraldLight, 1.0);
    }
  `,
});

const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), groundMat);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.position.y = 0;
scene.add(groundMesh);

// ---------- Root Groups ----------
const vfxGroup = new THREE.Group();
scene.add(vfxGroup);

const overlayVfxGroup = new THREE.Group();
overlayScene.add(overlayVfxGroup);

// Foreground crisp cel-shaded group rendered after black shards inside overlayScene
const foregroundCrispGroup = new THREE.Group();
foregroundCrispGroup.renderOrder = 20;
overlayVfxGroup.add(foregroundCrispGroup);

// ---------- Emitter 1: CatmullRom S-Curve Sculpted Bolt + 3 Vertical Veins ----------
const boltCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3( 0.00, 0.06,  0.00),
  new THREE.Vector3( 0.22, 0.82,  0.03),
  new THREE.Vector3( 0.08, 1.48, -0.02),
  new THREE.Vector3( 0.56, 2.36,  0.04), // wide lower-right glowing crescent belly
  new THREE.Vector3( 0.14, 3.35,  0.00),
  new THREE.Vector3(-0.26, 4.38, -0.03), // upper-left S-knee
  new THREE.Vector3(-0.02, 5.25,  0.02),
  new THREE.Vector3(-0.34, 6.55,  0.00),
  new THREE.Vector3(-0.16, 8.00,  0.00),
]);

function buildRibbonMesh(segCount, widthProfileFn, spineFn, mat) {
  const vertexCount = (segCount + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices = [];

  for (let i = 0; i <= segCount; i++) {
    const v = i / segCount;
    uvs[i * 4 + 0] = 0;
    uvs[i * 4 + 1] = v;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = v;
    if (i < segCount) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  const pCurr = new THREE.Vector3();
  const pNext = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  const side = new THREE.Vector3();

  mesh.userData.updateRibbon = (camLocalPos, time, flickerAmp) => {
    const posAttr = geo.attributes.position;
    for (let i = 0; i <= segCount; i++) {
      const v = i / segCount;
      const vNext = Math.min(1, v + 1 / segCount);
      spineFn(v, time, flickerAmp, pCurr);
      spineFn(vNext, time, flickerAmp, pNext);

      tangent.subVectors(pNext, pCurr);
      if (tangent.lengthSq() < 1e-6) tangent.set(0, 1, 0);
      tangent.normalize();

      toCam.subVectors(camLocalPos, pCurr).normalize();
      side.crossVectors(tangent, toCam).normalize();

      const halfW = widthProfileFn(v, time) * 0.5;
      posAttr.setXYZ(i * 2, pCurr.x - side.x * halfW, pCurr.y - side.y * halfW, pCurr.z - side.z * halfW);
      posAttr.setXYZ(i * 2 + 1, pCurr.x + side.x * halfW, pCurr.y + side.y * halfW, pCurr.z + side.z * halfW);
    }
    posAttr.needsUpdate = true;
  };

  return mesh;
}

function createBoltShader(isForegroundCrisp) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isForegroundCrisp ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uAlpha: { value: 1.0 },
      uErosion: { value: 0.0 },
      uBoost: { value: isForegroundCrisp ? 1.0 : 1.55 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uAlpha;
      uniform float uErosion;
      uniform float uBoost;
      varying vec2 vUv;
      ${GLSL_NOISE}

      void main() {
        float across = abs(vUv.x - 0.5) * 2.0;
        float edgeNoise = fbm(vec2(vUv.y * 13.0 - uTime * 7.5, vUv.x * 3.0)) * 0.12;
        float distEdge = across + edgeNoise * 0.35;
        float fw = max(fwidth(distEdge), 0.008);

        // Razor-sharp calligraphic cel edge via fwidth()
        float shape = 1.0 - smoothstep(0.84 - fw * 1.35, 0.84 + fw * 1.35, distEdge);

        float dissolve = fbm(vec2(vUv.y * 12.0 - uTime * 9.0, vUv.x * 5.0));
        shape *= smoothstep(uErosion, uErosion + 0.18, dissolve + 0.38 * (1.0 - across));
        if (shape <= 0.01) discard;

        // 90% solid mint-white interior with crisp neon-emerald outer border
        float rimBand = smoothstep(0.62 - fw * 1.2, 0.62 + fw * 1.2, distEdge);
        vec3 mintWhite = vec3(0.56, 1.18, 0.78); // crisp #c6ffe2 feel in sRGB
        vec3 neonEmerald = vec3(0.0, 0.96, 0.45);
        vec3 col = mix(mintWhite, neonEmerald, rimBand) * uBoost;
        col = clamp(col, vec3(0.0), vec3(2.2));

        float a = clamp(shape * uAlpha, 0.0, 1.0);
        gl_FragColor = vec4(col * (isNanOrInf ? 0.0 : 1.0), a);
      }
    `.replace(' * (isNanOrInf ? 0.0 : 1.0)', ''),
  });
}

const mainBoltGlowMat = createBoltShader(false);
const mainBoltCrispMat = createBoltShader(true);

const boltWidthFn = (v) => {
  // Narrow touchdown, bold right belly (v~0.29), taper at crossing, bold upper-left knee (v~0.54)
  const pinch = THREE.MathUtils.smoothstep(v, 0.0, 0.05);
  const bellyR = Math.exp(-Math.pow((v - 0.29) / 0.085, 2)) * 0.29;
  const bellyL = Math.exp(-Math.pow((v - 0.54) / 0.10, 2)) * 0.26;
  const neck = 1.0 - 0.32 * Math.exp(-Math.pow((v - 0.42) / 0.05, 2));
  const base = (0.065 + 0.075 * pinch + bellyR + bellyL) * neck;
  const electricKink = 1.0 + 0.16 * Math.sin(v * 34.0);
  return base * electricKink * (1.0 - 0.18 * Math.pow(Math.max(v, 0.0), 2.0));
};

const boltSpineFn = (v, time, flickerAmp, out) => {
  boltCurve.getPoint(THREE.MathUtils.clamp(v, 0, 1), out);
  const kink = (Math.abs(((v * 11.0 + 0.18) % 1) - 0.5) - 0.25) * 0.14 * THREE.MathUtils.smoothstep(v, 0.05, 0.9);
  const jitter = Math.sin(v * 44.0 + time * 38.0) * 0.025 * flickerAmp;
  out.x += kink + jitter;
};

const mainBoltGlowMesh = buildRibbonMesh(150, boltWidthFn, boltSpineFn, mainBoltGlowMat);
vfxGroup.add(mainBoltGlowMesh);

const mainBoltCrispMesh = buildRibbonMesh(150, (v, t) => boltWidthFn(v, t) * 0.88, boltSpineFn, mainBoltCrispMat);
mainBoltCrispMesh.renderOrder = 22;
foregroundCrispGroup.add(mainBoltCrispMesh);

// ---------- Emitter 2: Irregular Central Plasma Splash ----------
function createCoreSplashMaterial(isCrisp) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: isCrisp ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uAlpha: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uAlpha;
      varying vec2 vUv;
      ${GLSL_NOISE}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ang = atan(p.y, p.x);

        // Irregular organic cel-shaded plasma splash (matches reference knot)
        float lobe = 0.26 + 0.14 * sin(ang * 3.0 + 0.7) + 0.10 * sin(ang * 7.0 - 1.4);
        float n = fbm(p * 4.8 + vec2(1.2, 2.4)) * 0.22;
        float edgeDist = r - (lobe + n);
        float fw = max(fwidth(edgeDist), 0.012);

        float splashMask = 1.0 - smoothstep(-fw * 1.4, fw * 1.4, edgeDist);
        float innerCore = 1.0 - smoothstep(-0.08 - fw, -0.08 + fw, edgeDist);
        float softHalo = exp(-r * r * 9.0) * ${isCrisp ? '0.0' : '0.85'};

        vec3 emeraldRim = vec3(0.02, 0.98, 0.45);
        vec3 mintCore = vec3(0.62, 1.24, 0.82);
        vec3 col = mix(emeraldRim, mintCore, innerCore);
        ${isCrisp ? 'if (splashMask * uAlpha <= 0.02) discard;' : 'col += vec3(0.0, 0.90, 0.40) * softHalo;'}

        float alpha = clamp((splashMask + softHalo * 0.6) * uAlpha, 0.0, 1.0);
        gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(2.0)), alpha);
      }
    `,
  });
}

const coreGlowMat = createCoreSplashMaterial(false);
const coreCrispMat = createCoreSplashMaterial(true);

const coreGlowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), coreGlowMat);
coreGlowMesh.position.set(0, 0.14, 0.06);
vfxGroup.add(coreGlowMesh);

const coreCrispMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), coreCrispMat);
coreCrispMesh.position.set(0, 0.14, 0.08);
coreCrispMesh.renderOrder = 25;
foregroundCrispGroup.add(coreCrispMesh);

// ---------- Camera-Billboarded Spear / Blade Builder ----------
function buildBillboardSpear(mat, azimDeg, elevDeg, length, width, yOffset = 0.06, radialOffset = 0.12) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(4 * 3);
  const uvs = new Float32Array([
    0.5, 0.0,  // 0: base
    0.0, 0.22, // 1: left shoulder
    1.0, 0.22, // 2: right shoulder
    0.5, 1.0,  // 3: razor tip
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex([0, 2, 1, 1, 2, 3]);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  const az = THREE.MathUtils.degToRad(azimDeg);
  const el = THREE.MathUtils.degToRad(elevDeg);
  const dir = new THREE.Vector3(
    Math.cos(az) * Math.cos(el),
    Math.sin(el),
    Math.sin(az) * Math.cos(el)
  ).normalize();

  const origin = new THREE.Vector3(
    dir.x * radialOffset,
    yOffset + dir.y * radialOffset * 0.65,
    dir.z * radialOffset
  );

  const toCam = new THREE.Vector3();
  const side = new THREE.Vector3();
  const shoulder = new THREE.Vector3();
  const tip = new THREE.Vector3();

  mesh.userData = {
    baseLen: length,
    baseWidth: width,
    updateSpear(camLocalPos, lenScale, widthScale = 1.0) {
      const L = length * lenScale;
      const hw = width * 0.5 * widthScale;
      tip.copy(origin).addScaledVector(dir, L);
      shoulder.copy(origin).addScaledVector(dir, L * 0.22);

      toCam.subVectors(camLocalPos, shoulder).normalize();
      side.crossVectors(dir, toCam);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();

      const posAttr = geo.attributes.position;
      posAttr.setXYZ(0, origin.x, origin.y, origin.z);
      posAttr.setXYZ(1, shoulder.x - side.x * hw, shoulder.y - side.y * hw, shoulder.z - side.z * hw);
      posAttr.setXYZ(2, shoulder.x + side.x * hw, shoulder.y + side.y * hw, shoulder.z + side.z * hw);
      posAttr.setXYZ(3, tip.x, tip.y, tip.z);
      posAttr.needsUpdate = true;
    },
  };

  return mesh;
}

// ---------- Emitters 3 & 4: Asymmetric Hero Spears, Shattered Shards, 45 Micro-Sparks & Black Blades ----------
function createSpearShader(isForegroundCrisp) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isForegroundCrisp ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: {
      uAlpha: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        // Exact signed distance inside diamond quad [0, 0.22, 1]
        float maxW = vUv.y < 0.22
          ? mix(0.04, 1.0, vUv.y / 0.22)
          : mix(1.0, 0.0, (vUv.y - 0.22) / 0.78);
        float normX = abs(vUv.x - 0.5) * 2.0 / max(maxW, 0.001);
        float fw = max(fwidth(normX), 0.015);
        float shape = 1.0 - smoothstep(0.92 - fw * 1.35, 0.92 + fw * 1.35, normX);
        if (shape <= 0.01) discard;

        float rim = smoothstep(0.58 - fw, 0.58 + fw, normX);
        vec3 emeraldRim = vec3(0.0, 0.94, 0.42);
        vec3 mintCore = vec3(0.58, 1.20, 0.80);
        vec3 col = mix(mintCore, emeraldRim, rim) * ${isForegroundCrisp ? '1.0' : '1.35'};

        float tipFade = smoothstep(1.0, 0.82, vUv.y);
        float alpha = clamp(shape * tipFade * uAlpha, 0.0, 1.0);
        gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(1.8)), alpha);
      }
    `,
  });
}

const brightSpearGlowMat = createSpearShader(false);
const brightSpearCrispMat = createSpearShader(true);

const darkShardMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  depthTest: true,
  side: THREE.DoubleSide,
  uniforms: {
    uAlpha: { value: 1.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uAlpha;
    varying vec2 vUv;
    void main() {
      float maxW = vUv.y < 0.22
        ? mix(0.06, 1.0, vUv.y / 0.22)
        : mix(1.0, 0.0, (vUv.y - 0.22) / 0.78);
      float normX = abs(vUv.x - 0.5) * 2.0 / max(maxW, 0.001);
      float fw = max(fwidth(normX), 0.015);
      float shape = 1.0 - smoothstep(0.92 - fw * 1.35, 0.92 + fw * 1.35, normX);
      if (shape * uAlpha <= 0.02) discard;
      gl_FragColor = vec4(vec3(0.002, 0.004, 0.003), clamp(shape * uAlpha, 0.0, 1.0));
    }
  `,
});

const brightSpikesGlowGroup = new THREE.Group();
vfxGroup.add(brightSpikesGlowGroup);

const heroSpearsCrispGroup = new THREE.Group();
heroSpearsCrispGroup.renderOrder = 21;
foregroundCrispGroup.add(heroSpearsCrispGroup);

const darkShardsGroup = new THREE.Group();
darkShardsGroup.renderOrder = 10;
overlayVfxGroup.add(darkShardsGroup);

const rng = createRng(4207);

// Curated asymmetric hero bright spears matching reference silhouette
const heroBrightSpecs = [
  [ -18, 22, 2.55, 0.14, 0.22 ], // long 2 o'clock upper-right spear past ring
  [   1,  6, 1.95, 0.15, 0.20 ], // twin 3 o'clock right spear A
  [  11,  5, 1.75, 0.13, 0.24 ], // twin 3 o'clock right spear B
  [ 127,  2, 2.30, 0.15, 0.22 ], // iconic 7 o'clock front-lower-left spear breaking ring
  [ 179,  5, 2.05, 0.16, 0.18 ], // strong 9 o'clock left spear
  [ 202, 14, 2.15, 0.13, 0.22 ], // 9:45 upper-left spear
  [ 228, 38, 2.15, 0.13, 0.22 ], // 11 o'clock steep upper-left spear
  [  28,  7, 1.45, 0.12, 0.26 ],
  [  74,  6, 1.25, 0.11, 0.24 ],
  [ 148,  8, 1.55, 0.12, 0.22 ],
  [ 318, 28, 1.55, 0.11, 0.24 ],
];

heroBrightSpecs.forEach(([az, el, len, w, rOff]) => {
  brightSpikesGlowGroup.add(buildBillboardSpear(brightSpearGlowMat, az, el, len, w, 0.07, rOff));
  const crisp = buildBillboardSpear(brightSpearCrispMat, az, el, len * 0.96, w * 0.78, 0.07, rOff);
  crisp.renderOrder = 21;
  heroSpearsCrispGroup.add(crisp);
});

// 22 Medium detached shattered shards (staggered radial offsets)
for (let i = 0; i < 22; i++) {
  const az = (i / 22) * 360 + (rng() - 0.5) * 18;
  const el = 3 + rng() * 24;
  const len = 0.45 + rng() * 0.70;
  const w = 0.065 + rng() * 0.075;
  const rOff = 0.30 + rng() * 0.95;
  brightSpikesGlowGroup.add(buildBillboardSpear(brightSpearGlowMat, az, el, len, w, 0.06, rOff));
  const crisp = buildBillboardSpear(brightSpearCrispMat, az, el, len * 0.95, w * 0.75, 0.06, rOff);
  crisp.renderOrder = 21;
  heroSpearsCrispGroup.add(crisp);
}

// 45 Tiny crisp micro-sparks / energy chips for high-definition detail
for (let i = 0; i < 45; i++) {
  const az = rng() * 360;
  const el = 2 + rng() * 28;
  const len = 0.09 + rng() * 0.19;
  const w = 0.03 + rng() * 0.035;
  const rOff = 0.35 + rng() * 1.70;
  brightSpikesGlowGroup.add(buildBillboardSpear(brightSpearGlowMat, az, el, len, w, 0.05, rOff));
}

// 12 Compact inner dark shards (negative-space pockets behind central splash & foreground spears)
for (let i = 0; i < 12; i++) {
  const az = (i / 12) * 360 + (rng() - 0.5) * 20;
  const el = 4 + rng() * 22;
  const len = 0.65 + rng() * 0.55;
  const w = 0.10 + rng() * 0.07;
  const rOff = 0.08 + rng() * 0.14;
  const m = buildBillboardSpear(darkShardMat, az, el, len, w, 0.07, rOff);
  m.renderOrder = 10;
  darkShardsGroup.add(m);
}

// Asymmetric long outer black blades matching the exact reference capture silhouettes
const heroDarkSpecs = [
  [ -56, 62, 2.35, 0.15, 0.12 ], // steep upper-right black blade flanking bolt S-belly
  [ -35, 42, 1.55, 0.10, 0.16 ], // secondary upper-right dark blade
  [   2,  4, 2.45, 0.11, 0.22 ], // 3 o'clock horizontal right black tip poking past ring
  [  54,  2, 2.55, 0.16, 0.18 ], // iconic 5 o'clock bold black blade slicing front-right ring
  [  67,  4, 1.85, 0.08, 0.20 ], // adjacent 5:30 thin dark needle
  [ 156,  5, 1.55, 0.13, 0.18 ], // left-lower dark wedge
  [ 176,  7, 1.65, 0.12, 0.18 ], // 9 o'clock left dark wedge
  [ 214, 24, 1.60, 0.11, 0.18 ], // 10:30 upper-left dark wedge
  [ 244, 54, 1.80, 0.12, 0.15 ], // steep upper-left dark blade
];
heroDarkSpecs.forEach(([az, el, len, w, rOff]) => {
  const m = buildBillboardSpear(darkShardMat, az, el, len, w, 0.07, rOff);
  m.renderOrder = 10;
  darkShardsGroup.add(m);
});

// ---------- Emitter 5: 3D Cupped Painterly Emerald Vortex Ring + Bottom Crescent ----------
function createCuppedRingGeometry(innerR, outerR, thetaSegs, radialSegs) {
  const geo = new THREE.RingGeometry(innerR, outerR, thetaSegs, radialSegs);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const t = THREE.MathUtils.clamp((r - 0.7) / (2.42 - 0.7), 0, 1);
    const dishZ = 0.02 + 0.30 * Math.pow(t, 2.15);
    pos.setZ(i, dishZ);
  }
  geo.computeVertexNormals();
  return geo;
}

const ringMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uTime: { value: 0 },
    uAlpha: { value: 1.0 },
    uExpand: { value: 1.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vPos;
    void main() {
      vPos = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uAlpha;
    uniform float uExpand;
    varying vec2 vPos;
    ${GLSL_NOISE}

    void main() {
      float r = length(vPos) / max(uExpand, 0.01);
      float ang = atan(vPos.y, vPos.x);

      // Keep inner core center dark (#040b08) so floor and shards pop cleanly
      float innerDarkMask = smoothstep(1.22, 1.52, r);
      float outerMask = smoothstep(2.65, 2.30, r);

      float swirl1 = fbm(vec2(ang * 2.4 - uTime * 1.5, r * 3.8 - uTime * 0.8));
      float swirl2 = fbm(vec2(ang * 5.2 + uTime * 1.9, r * 6.0 + 1.3));
      float swirlSharp = pow(clamp(swirl1, 0.0, 1.0), 1.35);

      // Layered C-shaped wind ribbons (r = 1.45..2.32) with double crescents
      float bandOuter = exp(-pow((r - 2.22) / 0.14, 2.0));
      float bandMid = exp(-pow((r - 1.78) / 0.22, 2.0)) * 0.72;
      float gapA = smoothstep(0.24, 0.74, swirlSharp + 0.30 * sin(ang * 2.0 + 0.6));
      float gapB = smoothstep(0.28, 0.78, swirl2 + 0.25 * cos(ang * 3.0 - 0.8));

      // Crisp detached bottom-front emerald crescent slash at 5:30-6:00 (ang ~ -1.85..-1.15 in Ring XY -> front)
      // Note: Ring rotated -PI/2 around X maps +Y_local to -Z_world (back), -Y_local to +Z_world (front)
      float frontCrescentAng = smoothstep(-2.15, -1.78, ang) * (1.0 - smoothstep(-1.32, -1.05, ang));
      float detachedCrescent = exp(-pow((r - 2.40) / 0.065, 2.0)) * frontCrescentAng * 1.25;

      float frontWeight = 0.72 + 0.34 * smoothstep(-0.3, 0.9, -sin(ang));
      float energy = ((bandOuter * (0.35 + 0.85 * gapA) + bandMid * gapB) * innerDarkMask + detachedCrescent) * frontWeight;
      energy *= outerMask * (0.70 + 0.45 * swirl2);

      if (energy <= 0.008) discard;

      vec3 deepEmerald = vec3(0.0, 0.48, 0.22);
      vec3 vividMint = vec3(0.11, 1.0, 0.52);
      vec3 col = mix(deepEmerald, vividMint, smoothstep(0.28, 0.92, energy)) * 1.08;
      col = clamp(col * energy * uAlpha, vec3(0.0), vec3(1.15));

      gl_FragColor = vec4(col, clamp(energy * uAlpha, 0.0, 1.0));
    }
  `,
});

const groundRingMesh = new THREE.Mesh(
  createCuppedRingGeometry(0.70, 2.68, 192, 48),
  ringMat
);
groundRingMesh.rotation.x = -Math.PI / 2;
groundRingMesh.position.y = 0.01;
groundRingMesh.renderOrder = 2;
vfxGroup.add(groundRingMesh);

// ---------- Emitter 6: 5-Octave Crinkled Veins, Filaments & Front-Left M-Squiggle ----------
function createJaggedArcPoints(start, end, displacements, jagScale, rngFn) {
  let pts = [start.clone(), end.clone()];
  let offset = jagScale;
  for (let iter = 0; iter < displacements; iter++) {
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mid = a.clone().lerp(b, 0.5);
      mid.x += (rngFn() - 0.5) * offset;
      mid.y += (rngFn() - 0.5) * offset * 0.85;
      mid.z += (rngFn() - 0.5) * offset;
      next.push(mid, b);
    }
    pts = next;
    offset *= 0.55;
  }
  return pts;
}

function buildArcMesh(pts, width, mat, taperEnds = true) {
  const count = pts.length;
  const positions = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices = [];

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    uvs[i * 4 + 0] = 0;
    uvs[i * 4 + 1] = t;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = t;
    if (i < count - 1) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  const tangent = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  const side = new THREE.Vector3();

  mesh.userData.updateArc = (camLocalPos) => {
    const posAttr = geo.attributes.position;
    for (let i = 0; i < count; i++) {
      const p = pts[i];
      const pNext = pts[Math.min(count - 1, i + 1)];
      const pPrev = pts[Math.max(0, i - 1)];
      tangent.subVectors(pNext, pPrev).normalize();
      toCam.subVectors(camLocalPos, p).normalize();
      side.crossVectors(tangent, toCam);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      const taper = taperEnds ? 1.0 - 0.62 * (i / (count - 1)) : 1.0;
      const hw = width * 0.5 * taper;
      posAttr.setXYZ(i * 2, p.x - side.x * hw, p.y - side.y * hw, p.z - side.z * hw);
      posAttr.setXYZ(i * 2 + 1, p.x + side.x * hw, p.y + side.y * hw, p.z + side.z * hw);
    }
    posAttr.needsUpdate = true;
  };
  return mesh;
}

const arcMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uAlpha: { value: 1.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uAlpha;
    varying vec2 vUv;
    void main() {
      float across = clamp(1.0 - abs(vUv.x - 0.5) * 2.0, 0.0001, 1.0);
      float endFade = smoothstep(1.0, 0.72, vUv.y);
      float intensity = pow(across, 0.52) * endFade;
      vec3 col = mix(vec3(0.0, 0.95, 0.42), vec3(0.45, 1.12, 0.70), across * 0.55) * 1.25;
      col = clamp(col * intensity * uAlpha, vec3(0.0), vec3(1.8));
      gl_FragColor = vec4(col, clamp(intensity * uAlpha, 0.0, 1.0));
    }
  `,
});

const arcsGroup = new THREE.Group();
vfxGroup.add(arcsGroup);

const arcRng = createRng(9012);

// 3 Crisp finely crinkled vertical lightning veins cutting across the S-belly & flanking the column
const veinSpecs = [
  [new THREE.Vector3( 0.04, 0.15, 0.02), new THREE.Vector3( 0.12, 4.90, 0.02), 0.28, 0.024],
  [new THREE.Vector3(-0.04, 0.85, 0.01), new THREE.Vector3( 0.22, 6.80, 0.00), 0.34, 0.020],
  [new THREE.Vector3( 0.14, 2.20,-0.02), new THREE.Vector3(-0.18, 6.40, 0.02), 0.30, 0.018],
];
veinSpecs.forEach(([s, e, jag, w]) => {
  arcsGroup.add(buildArcMesh(createJaggedArcPoints(s, e, 5, jag, arcRng), w, arcMat, false));
});

// Outer radial crinkled filaments (10:30 upper-left, 1:30 upper-right, 9:30 left, core crackles)
const arcSpecs = [
  [new THREE.Vector3(-0.14, 0.18,  0.00), new THREE.Vector3(-2.55, 2.35, -0.30), 0.58, 0.028], // 10:30
  [new THREE.Vector3(-0.18, 0.14,  0.08), new THREE.Vector3(-2.75, 0.95,  0.30), 0.46, 0.024], // 9:30
  [new THREE.Vector3( 0.14, 0.18,  0.00), new THREE.Vector3( 2.60, 1.95, -0.25), 0.54, 0.028], // 1:30
  [new THREE.Vector3( 0.18, 0.14,  0.10), new THREE.Vector3( 2.25, 0.95,  0.50), 0.42, 0.022],
  [new THREE.Vector3( 0.06, 0.10,  0.18), new THREE.Vector3( 0.95, 0.24,  2.10), 0.38, 0.022],
  [new THREE.Vector3(-0.08, 0.10,  0.18), new THREE.Vector3(-0.85, 0.24,  1.95), 0.38, 0.022],
  [new THREE.Vector3( 1.50, 0.18,  1.30), new THREE.Vector3( 2.08, 0.20,  0.72), 0.32, 0.022],
];

arcSpecs.forEach(([s, e, jag, w]) => {
  const pts = createJaggedArcPoints(s, e, 5, jag, arcRng);
  arcsGroup.add(buildArcMesh(pts, w, arcMat));
  if (arcRng() > 0.30) {
    const branchStart = pts[Math.floor(pts.length * 0.45)].clone();
    const branchEnd = branchStart.clone().add(
      new THREE.Vector3((arcRng() - 0.5) * 1.05, 0.40 + arcRng() * 0.55, (arcRng() - 0.5) * 0.75)
    );
    arcsGroup.add(buildArcMesh(createJaggedArcPoints(branchStart, branchEnd, 4, jag * 0.55, arcRng), w * 0.72, arcMat));
  }
});

// Hand-crafted signature bright neon-mint M-squiggle arc at 7:30-8:00 inside the left curve of the green ring
const mSquigglePts = [
  new THREE.Vector3(-2.12, 0.22, 0.62),
  new THREE.Vector3(-1.98, 0.32, 0.80),
  new THREE.Vector3(-1.86, 0.20, 0.78),
  new THREE.Vector3(-1.74, 0.34, 0.96),
  new THREE.Vector3(-1.60, 0.21, 1.08),
  new THREE.Vector3(-1.46, 0.25, 1.24),
];
arcsGroup.add(buildArcMesh(mSquigglePts, 0.036, arcMat, false));

// ---------- Animation / Strike Timeline Evaluation ----------
function evaluateVfx(progress, elapsedSec) {
  const strikeIn = THREE.MathUtils.smoothstep(progress, 0.0, 0.06);
  const fadeOut = 1.0 - THREE.MathUtils.smoothstep(progress, 0.28, 0.96);
  const reStrike = 1.0 + 0.28 * Math.exp(-Math.pow((progress - 0.38) / 0.05, 2));

  const boltAlpha = THREE.MathUtils.clamp(strikeIn * (1.0 - THREE.MathUtils.smoothstep(progress, 0.24, 0.68)) * reStrike, 0, 1.2);
  const erosion = THREE.MathUtils.smoothstep(progress, 0.22, 0.66) * 0.88;
  const flickerAmp = state.mode === 'peak' ? 0.0 : THREE.MathUtils.clamp(1.0 - progress, 0.2, 1.0);

  for (const mat of [mainBoltGlowMat, mainBoltCrispMat]) {
    mat.uniforms.uTime.value = elapsedSec;
    mat.uniforms.uAlpha.value = boltAlpha;
    mat.uniforms.uErosion.value = erosion;
  }

  // Core splash
  const coreScale = 0.65 + 0.55 * strikeIn * (1.0 - THREE.MathUtils.smoothstep(progress, 0.18, 0.6));
  const coreAlpha = THREE.MathUtils.clamp(strikeIn * (1.0 - THREE.MathUtils.smoothstep(progress, 0.22, 0.7)), 0, 1);
  for (const cm of [coreGlowMesh, coreCrispMesh]) {
    cm.scale.setScalar(coreScale);
    cm.quaternion.copy(camera.quaternion);
  }
  coreGlowMat.uniforms.uTime.value = elapsedSec;
  coreGlowMat.uniforms.uAlpha.value = coreAlpha;
  coreCrispMat.uniforms.uTime.value = elapsedSec;
  coreCrispMat.uniforms.uAlpha.value = coreAlpha;

  // Spikes & black blades
  const spikeExtend = THREE.MathUtils.clamp(
    THREE.MathUtils.smoothstep(progress, 0.01, 0.12) * 1.06 - THREE.MathUtils.smoothstep(progress, 0.28, 0.82) * 0.70,
    0.01,
    1.15
  );
  const spikeAlpha = THREE.MathUtils.clamp(strikeIn * (1.0 - THREE.MathUtils.smoothstep(progress, 0.32, 0.85)), 0, 1);
  brightSpearGlowMat.uniforms.uAlpha.value = spikeAlpha;
  brightSpearCrispMat.uniforms.uAlpha.value = spikeAlpha;
  darkShardMat.uniforms.uAlpha.value = spikeAlpha;

  const camLocal = vfxGroup.worldToLocal(camera.position.clone());
  for (const m of brightSpikesGlowGroup.children) m.userData.updateSpear(camLocal, spikeExtend);
  for (const m of heroSpearsCrispGroup.children) m.userData.updateSpear(camLocal, spikeExtend);
  for (const m of darkShardsGroup.children) m.userData.updateSpear(camLocal, spikeExtend);

  // Cupped vortex ring
  const ringExpand =
    0.35 +
    0.65 * Math.pow(THREE.MathUtils.clamp(progress / 0.16, 0, 1), 0.45) +
    THREE.MathUtils.smoothstep(progress, 0.16, 1.0) * 0.25;
  const ringAlpha = THREE.MathUtils.clamp(strikeIn * fadeOut * 1.15, 0, 1);
  ringMat.uniforms.uTime.value = elapsedSec;
  ringMat.uniforms.uAlpha.value = ringAlpha;
  ringMat.uniforms.uExpand.value = ringExpand;

  // Jagged arcs & veins
  arcMat.uniforms.uAlpha.value = THREE.MathUtils.clamp(strikeIn * (1.0 - THREE.MathUtils.smoothstep(progress, 0.26, 0.76)), 0, 1);

  // Ground bounce
  groundMat.uniforms.uImpactCenter.value.copy(state.strikeCenter);
  groundMat.uniforms.uGlow.value = THREE.MathUtils.clamp(strikeIn * fadeOut * 1.1, 0, 1.2);
  groundMat.uniforms.uTime.value = elapsedSec;

  // Camera-aligned ribbons & arcs
  mainBoltGlowMesh.userData.updateRibbon(camLocal, elapsedSec, flickerAmp);
  mainBoltCrispMesh.userData.updateRibbon(camLocal, elapsedSec, flickerAmp);
  for (const arc of arcsGroup.children) {
    arc.userData.updateArc(camLocal);
  }

  timelineSlider.value = progress.toFixed(3);
  timelineVal.textContent = `${(progress * state.duration).toFixed(2)}s`;
}

// ---------- Interactive Controls ----------
function setMode(mode) {
  state.mode = mode;
  btnPeak.classList.toggle('active', mode === 'peak');
  btnLoop.classList.toggle('active', state.autoLoop);
}

function triggerStrike(worldPoint = null) {
  if (worldPoint) {
    state.strikeCenter.copy(worldPoint);
    vfxGroup.position.copy(worldPoint);
    overlayVfxGroup.position.copy(worldPoint);
  }
  state.progress = 0;
  state.time = 0;
  state.shakeIntensity = 0.085;
  setMode('playing');
}

btnPeak.addEventListener('click', () => {
  state.autoLoop = false;
  state.progress = 0.16;
  state.time = 0.115;
  state.strikeCenter.set(0, 0, 0);
  vfxGroup.position.set(0, 0, 0);
  overlayVfxGroup.position.set(0, 0, 0);
  setMode('peak');
});

btnStrike.addEventListener('click', () => triggerStrike());

btnLoop.addEventListener('click', () => {
  state.autoLoop = !state.autoLoop;
  btnLoop.classList.toggle('active', state.autoLoop);
  if (state.autoLoop && state.mode === 'peak') {
    triggerStrike();
  }
});

const speeds = [1.0, 0.25, 0.1];
let speedIdx = 0;
btnSpeed.addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % speeds.length;
  state.speed = speeds[speedIdx];
  btnSpeed.textContent = `${state.speed}x`;
});

btnHideUi.addEventListener('click', () => {
  hudEl.classList.toggle('hidden');
  hintEl.style.opacity = hudEl.classList.contains('hidden') ? '0' : '1';
});

timelineSlider.addEventListener('input', (e) => {
  state.autoLoop = false;
  state.progress = parseFloat(e.target.value);
  state.time = state.progress * state.duration;
  setMode('scrub');
});

bloomSlider.addEventListener('input', (e) => {
  const val = parseFloat(e.target.value);
  bloomPass.strength = val;
  bloomVal.textContent = val.toFixed(2);
});

// ---------- Live Transparent PNG & Roblox 4x4 Flipbook Exporter ----------
function downloadCanvasPng(srcCanvas, filename) {
  srcCanvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, 'image/png');
}

function renderTransparentFrameToCanvas(targetCanvas, dx, dy, dSize, progress, elapsedSec) {
  const w = renderer.domElement.width;
  const h = renderer.domElement.height;
  const side = Math.min(w, h);
  const sx = Math.floor((w - side) * 0.5);
  const sy = Math.floor((h - side) * 0.5);

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = side;
  glowCanvas.height = side;
  const gCtx = glowCanvas.getContext('2d');

  const ovCanvas = document.createElement('canvas');
  ovCanvas.width = side;
  ovCanvas.height = side;
  const oCtx = ovCanvas.getContext('2d');

  const prevGroundVis = groundMesh.visible;
  const prevBg = scene.background;
  const prevOverlayEnabled = overlayPass.enabled;

  evaluateVfx(progress, elapsedSec);

  // Pass 1: Bloomed emerald glow over black (without ground or post-bloom shards)
  groundMesh.visible = false;
  scene.background = new THREE.Color(0x000000);
  overlayPass.enabled = false;
  composer.render();
  gCtx.drawImage(renderer.domElement, sx, sy, side, side, 0, 0, side, side);

  const gImg = gCtx.getImageData(0, 0, side, side);
  const gd = gImg.data;
  for (let i = 0; i < gd.length; i += 4) {
    const r = gd[i] / 255;
    const g = gd[i + 1] / 255;
    const b = gd[i + 2] / 255;
    const aGlow = Math.min(1.0, Math.max(r, g, b) * 1.15);
    if (aGlow <= 0.004) {
      gd[i] = 0;
      gd[i + 1] = 0;
      gd[i + 2] = 0;
      gd[i + 3] = 0;
    } else {
      gd[i] = Math.min(255, Math.round((r / aGlow) * 255));
      gd[i + 1] = Math.min(255, Math.round((g / aGlow) * 255));
      gd[i + 2] = Math.min(255, Math.round((b / aGlow) * 255));
      gd[i + 3] = Math.round(aGlow * 255);
    }
  }
  gCtx.putImageData(gImg, 0, 0);

  // Pass 2: Crisp post-bloom overlay (black shards + foreground cel splash/spears) with true alpha
  renderer.setRenderTarget(null);
  renderer.setClearColor(0x000000, 0);
  renderer.clear(true, true, true);
  renderer.render(overlayScene, camera);
  oCtx.drawImage(renderer.domElement, sx, sy, side, side, 0, 0, side, side);

  // Composite overlay source-over glow
  gCtx.globalCompositeOperation = 'source-over';
  gCtx.drawImage(ovCanvas, 0, 0);

  const tCtx = targetCanvas.getContext('2d');
  tCtx.drawImage(glowCanvas, 0, 0, side, side, dx, dy, dSize, dSize);

  // Restore scene state
  groundMesh.visible = prevGroundVis;
  scene.background = prevBg;
  overlayPass.enabled = prevOverlayEnabled;
  renderer.setClearColor(0x000000, 1);
}

btnExportPng.addEventListener('click', () => {
  const prevProgress = state.progress;
  const prevTime = state.time;
  const out = document.createElement('canvas');
  out.width = 1024;
  out.height = 1024;
  renderTransparentFrameToCanvas(out, 0, 0, 1024, prevProgress, prevTime);
  evaluateVfx(prevProgress, prevTime);
  composer.render();
  downloadCanvasPng(out, 'emerald_lightning_peak_alpha.png');
});

btnExportFlipbook.addEventListener('click', () => {
  const prevProgress = state.progress;
  const prevTime = state.time;
  const prevMode = state.mode;
  state.mode = 'scrub';

  const out = document.createElement('canvas');
  out.width = 1024;
  out.height = 1024;
  const cell = 256;

  for (let i = 0; i < 16; i++) {
    const p = 0.03 + (i / 15) * 0.85;
    const t = p * state.duration;
    const cx = (i % 4) * cell;
    const cy = Math.floor(i / 4) * cell;
    renderTransparentFrameToCanvas(out, cx, cy, cell, p, t);
  }

  state.mode = prevMode;
  evaluateVfx(prevProgress, prevTime);
  composer.render();
  downloadCanvasPng(out, 'flipbook_full_vfx_4x4.png');
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    triggerStrike();
  } else if (e.key === 'h' || e.key === 'H') {
    hudEl.classList.toggle('hidden');
    hintEl.style.opacity = hudEl.classList.contains('hidden') ? '0' : '1';
  }
});

const raycaster = new THREE.Raycaster();
const pointerDownPos = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos.set(e.clientX, e.clientY);
});
canvas.addEventListener('pointerup', (e) => {
  if (pointerDownPos.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) > 5) return;
  const ndc = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObject(groundMesh);
  if (hits.length > 0) {
    const pt = hits[0].point;
    pt.x = THREE.MathUtils.clamp(pt.x, -6, 6);
    pt.z = THREE.MathUtils.clamp(pt.z, -6, 6);
    pt.y = 0;
    triggerStrike(pt);
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w * ssaaRatio, h * ssaaRatio);
});

// ---------- Efficient Background Processing (Modern Web Guidance) ----------
let rafId = null;
function setPaused(paused) {
  state.paused = paused;
  if (paused && rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  } else if (!paused && rafId === null) {
    lastFrame = performance.now();
    rafId = requestAnimationFrame(animate);
  }
}

stageEl.addEventListener('contentvisibilityautostatechange', (event) => {
  setPaused(event.skipped);
});

if (!('contentVisibility' in document.documentElement.style)) {
  const observer = new IntersectionObserver(
    (entries) => setPaused(!entries[0].isIntersecting),
    { rootMargin: '200px' }
  );
  observer.observe(stageEl);
}

document.addEventListener('visibilitychange', () => {
  setPaused(document.hidden);
});

// ---------- Main Loop ----------
let lastFrame = performance.now();

function animate(now) {
  if (state.paused) return;
  rafId = requestAnimationFrame(animate);

  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  if (state.mode === 'playing') {
    const scaledDt = dt * state.speed;
    state.time += scaledDt;
    state.progress = state.time / state.duration;
    if (state.progress >= 1.0) {
      if (state.autoLoop) {
        state.loopCooldown += dt;
        state.progress = 1.0;
        if (state.loopCooldown > 0.65) {
          state.loopCooldown = 0;
          triggerStrike();
        }
      } else {
        state.progress = 1.0;
        state.mode = 'scrub';
      }
    }
  }

  if (state.shakeIntensity > 0.001) {
    const sx = (Math.random() - 0.5) * state.shakeIntensity;
    const sy = (Math.random() - 0.5) * state.shakeIntensity;
    camera.position.x += sx;
    camera.position.y += sy;
    state.shakeIntensity *= Math.pow(0.02, dt);
  }

  controls.update();
  // Expose references to window for automation / exact GLTF export
window.__vfxScene = scene;
window.__overlayScene = overlayScene;
window.__vfxGroup = vfxGroup;
window.__mainBoltGlowMesh = mainBoltGlowMesh;
window.__mainBoltCrispMesh = mainBoltCrispMesh;
window.__groundRingMesh = groundRingMesh;
window.__brightSpikesGlowGroup = brightSpikesGlowGroup;
window.__heroSpearsCrispGroup = heroSpearsCrispGroup;
window.__darkShardsGroup = darkShardsGroup;
window.__arcsGroup = arcsGroup;
window.__evaluateVfx = evaluateVfx;
window.__state = state;
window.__camera = camera;

evaluateVfx(state.progress, state.time);
  composer.render();
}

// Expose references to window for automation / exact GLTF export
window.__vfxScene = scene;
window.__overlayScene = overlayScene;
window.__vfxGroup = vfxGroup;
window.__mainBoltGlowMesh = mainBoltGlowMesh;
window.__mainBoltCrispMesh = mainBoltCrispMesh;
window.__groundRingMesh = groundRingMesh;
window.__brightSpikesGlowGroup = brightSpikesGlowGroup;
window.__heroSpearsCrispGroup = heroSpearsCrispGroup;
window.__darkShardsGroup = darkShardsGroup;
window.__arcsGroup = arcsGroup;
window.__evaluateVfx = evaluateVfx;
window.__state = state;
window.__camera = camera;

evaluateVfx(state.progress, state.time);
rafId = requestAnimationFrame(animate);
