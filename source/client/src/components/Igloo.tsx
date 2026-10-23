import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { OffreAnalysee } from '../../../shared/types';
import { playIceCrackClickSound, playIceCrackHoverSound } from '../utils/sound';
import './igloo.css';

/**
 * L'igloo des offres — Dimension de Glace.
 * Un igloo de blocs de glace sous une aurore, dans la brume des montagnes.
 * Chaque bloc qui porte un cœur lumineux est une vraie offre : cyan = déjà vue, rose = nouvelle.
 * Survol : le bloc sort du mur et donne son nom ; clic : l'annonce s'ouvre.
 * « Ouvrir l'igloo » : les blocs s'envolent en anneau autour du cœur de cristal.
 */

const propre = (t: string) => t.replace(/^\[EXEMPLE\]\s*/i, '').replace(/\s*\(fictif\)/gi, '');
const TAU = Math.PI * 2;
const MAX_COEURS = 200;
type Etat = 'assemblage' | 'igloo' | 'ouverture' | 'anneau' | 'fermeture';

interface Bloc { pos: THREE.Vector3; quat: THREE.Quaternion; taille: THREE.Vector3; normale: THREE.Vector3; anneau: number; tunnel: boolean; }

/** Un dôme en anneaux décalés (comme des briques) et un petit tunnel d'entrée. */
function blocsIgloo(R: number): Bloc[] {
  const blocs: Bloc[] = [];
  const K = 6, phiMax = Math.PI * 0.42, dPhi = phiMax / K;
  const base = new THREE.Matrix4();
  const x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3();
  const entree = Math.PI / 2;
  for (let k = 0; k < K; k++) {
    const phi = (k + 0.5) * dPhi;
    const n = Math.max(5, Math.round((TAU * Math.cos(phi)) / (dPhi * 1.35)));
    const decalage = (k % 2) * (Math.PI / n);
    for (let i = 0; i < n; i++) {
      const th = (i / n) * TAU + decalage;
      const d = Math.abs(((th - entree + Math.PI) % TAU + TAU) % TAU - Math.PI);
      if (k < 2 && d < 0.36) continue;                    // l'ouverture de l'entrée
      z.set(Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th));
      x.set(-Math.sin(th), 0, Math.cos(th));
      y.crossVectors(z, x);
      base.makeBasis(x, y, z);
      const largeur = ((TAU * R * Math.cos(phi)) / n) * 0.93;
      blocs.push({
        pos: z.clone().multiplyScalar(R), quat: new THREE.Quaternion().setFromRotationMatrix(base),
        taille: new THREE.Vector3(largeur, R * dPhi * 0.9, 0.36), normale: z.clone(), anneau: k, tunnel: false,
      });
    }
  }
  // La clé de voûte.
  blocs.push({
    pos: new THREE.Vector3(0, R * Math.sin(phiMax + dPhi * 0.35), 0),
    quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)),
    taille: new THREE.Vector3(0.62, 0.62, 0.3), normale: new THREE.Vector3(0, 1, 0), anneau: K, tunnel: false,
  });
  // Le tunnel d'entrée : deux arches de cinq blocs.
  const rt = 0.66, L = 0.5, z0 = R * 0.83;
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 5; i++) {
      const a = ((i + 0.5) / 5) * Math.PI;
      z.set(Math.cos(a), Math.sin(a), 0);
      x.set(0, 0, 1);
      y.crossVectors(z, x);
      base.makeBasis(x, y, z);
      blocs.push({
        pos: new THREE.Vector3(Math.cos(a) * rt, Math.sin(a) * rt, z0 + (j + 0.5) * L),
        quat: new THREE.Quaternion().setFromRotationMatrix(base),
        taille: new THREE.Vector3(L * 0.94, ((rt * Math.PI) / 5) * 0.9, 0.32), normale: z.clone(), anneau: K + 1, tunnel: true,
      });
    }
  }
  return blocs;
}

/** Bruit doux, sans dépendance, pour les crêtes des montagnes et la neige du sol. */
function bruit(t: number, graine: number): number {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  const h = (n: number) => { const s = Math.sin((n + graine * 57.13) * 127.1) * 43758.5453; return s - Math.floor(s); };
  return h(i) * (1 - u) + h(i + 1) * u;
}
function fbm(t: number, graine: number): number {
  let v = 0, a = 0.5, f = 1;
  for (let o = 0; o < 5; o++) { v += a * bruit(t * f, graine + o * 13); f *= 2.03; a *= 0.5; }
  return v;
}

/** Une chaîne de montagnes tout autour de la scène (pas de bord visible quand la caméra tourne). */
function anneauMontagnes(rayon: number, hauteur: number, graine: number, segments = 360): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const k = 4.2;
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * TAU, w = i / segments;
    const n = fbm(k * a, graine) * (1 - w) + fbm(k * (a - TAU), graine) * w;
    const crete = 1 - Math.abs(2 * n - 1);
    const h = hauteur * (0.28 + 0.72 * Math.pow(crete, 1.7));
    pos.push(Math.cos(a) * rayon, -1, Math.sin(a) * rayon, Math.cos(a) * rayon, h, Math.sin(a) * rayon);
  }
  for (let i = 0; i < segments; i++) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function texturePoint(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.35, 'rgba(255,255,255,0.7)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

interface Api { majOffres: (o: OffreAnalysee[], depuis: string | null) => void; basculer: () => void; }

export default function Igloo({ offres, depuisVisite }: { offres: OffreAnalysee[]; depuisVisite: string | null }) {
  const boite = useRef<HTMLDivElement | null>(null);
  const bulle = useRef<HTMLDivElement | null>(null);
  const toile = useRef<HTMLDivElement | null>(null);
  const api = useRef<Api | null>(null);
  const [repli, setRepli] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const offresRef = useRef(offres);
  offresRef.current = offres;
  const depuisRef = useRef(depuisVisite);
  depuisRef.current = depuisVisite;

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const petit = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) <= 4;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !petit, powerPreference: 'high-performance' });
    } catch {
      setRepli(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, petit ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    (toile.current ?? el).appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const brume = new THREE.Color('#4f6f90');
    scene.fog = new THREE.FogExp2(brume, 0.036);
    const jetables: Array<{ dispose: () => void }> = [];
    const garder = <T extends { dispose: () => void }>(o: T): T => { jetables.push(o); return o; };

    const pmrem = new THREE.PMREMGenerator(renderer);
    const salle = new RoomEnvironment();
    const env = pmrem.fromScene(salle, 0.04).texture;
    scene.environment = env;
    garder(env); garder(pmrem);

    // Ciel : dégradé de nuit et aurore qui ondule.
    const ciel = new THREE.Mesh(
      garder(new THREE.SphereGeometry(80, 48, 24)),
      garder(new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { uTemps: { value: 0 } },
        vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `
          uniform float uTemps; varying vec3 vDir;
          void main(){
            vec3 d = normalize(vDir); float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 horizon = vec3(0.31, 0.435, 0.565); vec3 haut = vec3(0.02, 0.05, 0.12);
            vec3 c = mix(horizon, haut, smoothstep(0.47, 0.92, h));
            float ang = atan(d.z, d.x);
            float bande = smoothstep(0.06, 0.13, d.y) * smoothstep(0.5, 0.2, d.y);
            float rideau = pow(max(0.0, sin(ang * 7.0 + sin(d.y * 12.0 + uTemps * 0.35) * 1.6 + uTemps * 0.07)), 3.0);
            float voile = 0.55 + 0.45 * sin(ang * 3.0 - uTemps * 0.11);
            c += vec3(0.12, 0.95, 0.78) * rideau * bande * voile * 0.6;
            c += vec3(0.95, 0.32, 0.62) * rideau * bande * smoothstep(0.16, 0.32, d.y) * 0.3;
            gl_FragColor = vec4(c, 1.0);
          }`,
      })),
    );
    scene.add(ciel);

    // Montagnes dans la brume (trois plans).
    ([[26, 2.8, 3, '#1f3958'], [34, 4.4, 7, '#355172'], [46, 6.8, 11, '#56718f']] as const).forEach(([r, h, g, c]) => {
      scene.add(new THREE.Mesh(garder(anneauMontagnes(r, h, g)), garder(new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }))));
    });

    // Sol de neige, doucement bosselé, plat autour de l'igloo.
    const sol = garder(new THREE.PlaneGeometry(90, 90, 120, 120));
    const sp = sol.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) {
      const px = sp.getX(i), py = sp.getY(i), r = Math.hypot(px, py);
      const plat = THREE.MathUtils.smoothstep(r, 3.4, 7);
      sp.setZ(i, (fbm(px * 0.18 + 3, 2) * 0.9 + fbm(py * 0.21, 5) * 0.6 - 0.75) * plat);
    }
    sol.computeVertexNormals();
    const solMesh = new THREE.Mesh(sol, garder(new THREE.MeshStandardMaterial({ color: '#b9cde0', roughness: 0.95, metalness: 0, envMapIntensity: 0.35 })));
    solMesh.rotation.x = -Math.PI / 2;
    scene.add(solMesh);

    // Lumières : lune froide, ciel, et la lanterne rose à l'intérieur.
    scene.add(new THREE.HemisphereLight('#9cc0ef', '#1d2840', 0.55));
    const lune = new THREE.DirectionalLight('#cfe4ff', 1.3);
    lune.position.set(-6, 9, 5);
    scene.add(lune);
    const lanterne = new THREE.PointLight('#ffc58a', 40, 9, 2);
    lanterne.position.set(0, 0.75, 0.2);
    scene.add(lanterne);
    const flamme = new THREE.Mesh(garder(new THREE.SphereGeometry(0.16, 20, 12)), garder(new THREE.MeshBasicMaterial({ color: '#ffe7c4', toneMapped: false })));
    flamme.position.copy(lanterne.position);
    scene.add(flamme);
    // Intérieur sombre : donne de la profondeur à l'entrée et aux blocs.
    const R = 2;
    const dedans = new THREE.Mesh(garder(new THREE.SphereGeometry(R - 0.3, 32, 16, 0, TAU, 0, Math.PI / 2)), garder(new THREE.MeshStandardMaterial({ color: '#c9def4', roughness: 1, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.15 })));
    scene.add(dedans);
    const porte = new THREE.Mesh(garder(new THREE.CircleGeometry(0.5, 28, 0, Math.PI)), garder(new THREE.MeshBasicMaterial({ color: '#0a1526' })));
    porte.position.set(0, 0.02, R * 0.83 + 0.03);
    scene.add(porte);
    const degrade = (stops: Array<[number, string]>) => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d')!; const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [o, col] of stops) d.addColorStop(o, col);
      g.fillStyle = d; g.fillRect(0, 0, 128, 128);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return garder(tx);
    };
    const ombre = new THREE.Mesh(garder(new THREE.PlaneGeometry(7.5, 7.5)), garder(new THREE.MeshBasicMaterial({ map: degrade([[0, 'rgba(8,18,36,0.6)'], [0.45, 'rgba(8,18,36,0.32)'], [1, 'rgba(8,18,36,0)']]), transparent: true, depthWrite: false })));
    ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.012;
    scene.add(ombre);
    const flaque = new THREE.Mesh(garder(new THREE.PlaneGeometry(3.2, 3.2)), garder(new THREE.MeshBasicMaterial({ map: degrade([[0, 'rgba(255,190,120,0.55)'], [1, 'rgba(255,190,120,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    flaque.rotation.x = -Math.PI / 2; flaque.position.set(0, 0.02, R * 0.83 + 1.9);
    scene.add(flaque);

    // Les blocs de glace.
    const blocs = blocsIgloo(R);
    const N = blocs.length;
    const glace = garder(new THREE.MeshPhysicalMaterial({
      color: '#ffffff', transmission: 1, thickness: 0.5, ior: 1.31, roughness: 0.12, metalness: 0,
      attenuationColor: new THREE.Color('#6cc6ff'), attenuationDistance: 0.85, clearcoat: 1, clearcoatRoughness: 0.08,
      envMapIntensity: 0.75, specularIntensity: 1,
    }));
    const geoBloc = garder(new RoundedBoxGeometry(1, 1, 1, petit ? 1 : 2, 0.1));
    const murs = new THREE.InstancedMesh(geoBloc, glace, N);
    murs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    murs.frustumCulled = false;
    murs.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.5, 0), 16);
    scene.add(murs);
    const geoCoeur = garder(new THREE.OctahedronGeometry(0.5, 0));
    const coeurs = new THREE.InstancedMesh(geoCoeur, garder(new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })), MAX_COEURS);
    coeurs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    coeurs.count = 0;
    coeurs.frustumCulled = false;
    scene.add(coeurs);

    // Le cœur de cristal (visible quand l'igloo s'ouvre).
    const cristal = new THREE.Mesh(garder(new THREE.IcosahedronGeometry(0.85, 0)), glace);
    cristal.position.set(0, 2.0, 0);
    cristal.scale.setScalar(0.001);
    scene.add(cristal);
    const cristalCoeur = new THREE.Mesh(garder(new THREE.OctahedronGeometry(0.34, 0)), garder(new THREE.MeshBasicMaterial({ color: '#ff7ab4', toneMapped: false })));
    cristal.add(cristalCoeur);
    const halo = new THREE.Sprite(garder(new THREE.SpriteMaterial({ map: degrade([[0, 'rgba(255,214,232,0.95)'], [0.25, 'rgba(255,120,180,0.45)'], [1, 'rgba(255,120,180,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })));
    halo.scale.setScalar(3.4);
    scene.add(halo);

    // Neige qui tombe.
    const nbNeige = petit ? 450 : 900;
    const neigePos = new Float32Array(nbNeige * 3);
    const neigeVit = new Float32Array(nbNeige);
    for (let i = 0; i < nbNeige; i++) {
      neigePos[i * 3] = (Math.random() - 0.5) * 22; neigePos[i * 3 + 1] = Math.random() * 9; neigePos[i * 3 + 2] = (Math.random() - 0.5) * 22;
      neigeVit[i] = 0.25 + Math.random() * 0.55;
    }
    const geoNeige = garder(new THREE.BufferGeometry());
    geoNeige.setAttribute('position', new THREE.BufferAttribute(neigePos, 3));
    const flocon = garder(texturePoint());
    const neige = new THREE.Points(geoNeige, garder(new THREE.PointsMaterial({ size: 0.07, map: flocon, transparent: true, opacity: 0.9, depthWrite: false, color: '#ffffff' })));
    scene.add(neige);

    // État de chaque bloc : pose courante, départ, tempo.
    const cur = blocs.map(b => ({ p: b.pos.clone(), q: b.quat.clone() }));
    const dep = blocs.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() }));
    const t0 = new Float32Array(N), duree = new Float32Array(N), levee = new Float32Array(N);
    const hasard = blocs.map((_, i) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); });
    let etat: Etat = reduit ? 'igloo' : 'assemblage';
    let debutEtat = 0;
    const horloge = new THREE.Clock();
    const maintenant = () => horloge.getElapsedTime();

    const zz = new THREE.Vector3(), xx = new THREE.Vector3(), yy = new THREE.Vector3(), mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), axeZ = new THREE.Vector3(0, 0, 1);
    const posAnneau = (i: number, t: number, p: THREE.Vector3, q: THREE.Quaternion) => {
      const a = (i / N) * TAU + t * 0.16;
      const r = 2.9 + 0.2 * Math.sin(i * 1.7);
      p.set(Math.cos(a) * r, 2.0 + 0.25 * Math.sin(a * 3 + t * 0.9) + 0.16 * Math.sin(i * 2.3), Math.sin(a) * r);
      zz.set(Math.cos(a), 0, Math.sin(a)); xx.set(-Math.sin(a), 0, Math.cos(a)); yy.crossVectors(zz, xx);
      q.setFromRotationMatrix(mm.makeBasis(xx, yy, zz));
      q.multiply(qq.setFromAxisAngle(axeZ, Math.sin(i * 1.3 + t * 0.6) * 0.35));
    };
    const posDome = (i: number, p: THREE.Vector3, q: THREE.Quaternion) => {
      const b = blocs[i]!;
      p.copy(b.pos).addScaledVector(b.normale, levee[i]!);
      q.copy(b.quat);
    };

    const lancer = (suivant: Etat) => {
      const t = maintenant();
      etat = suivant; debutEtat = t;
      for (let i = 0; i < N; i++) {
        dep[i]!.p.copy(cur[i]!.p); dep[i]!.q.copy(cur[i]!.q);
        const b = blocs[i]!, h = hasard[i]!;
        if (reduit) { t0[i] = t; duree[i] = 0.001; continue; }
        if (suivant === 'assemblage') { t0[i] = t + 0.2 + b.anneau * 0.17 + h * 0.25; duree[i] = 1.05; }
        if (suivant === 'ouverture') { t0[i] = t + h * 0.4; duree[i] = 1.35; }
        if (suivant === 'fermeture') { t0[i] = t + b.anneau * 0.09 + h * 0.22; duree[i] = 1.15; }
      }
    };
    if (!reduit) {
      // Départ : les blocs viennent de la brume.
      blocs.forEach((b, i) => {
        const h = hasard[i]!;
        cur[i]!.p.copy(b.pos).addScaledVector(b.normale, 6 + h * 6).add(new THREE.Vector3(0, 2.5 + h * 4, 0));
        cur[i]!.q.setFromEuler(new THREE.Euler(h * 6, h * 9, h * 4));
      });
      lancer('assemblage');
    }

    // Offres → blocs. Les plus récentes sur la face qu'on voit d'abord.
    let blocOffre = new Int32Array(N).fill(-1);
    let offreDeBloc: OffreAnalysee[] = [];
    let neuve: boolean[] = [];
    const teinte = new THREE.Color();
    const majOffres = (liste: OffreAnalysee[], depuis: string | null) => {
      const jour = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
      const tri = liste.filter(o => o.origine !== 'exemple').slice().sort((a, b) => b.dateCollecte.localeCompare(a.dateCollecte));
      const face = new THREE.Vector3(0.32, 0.1, 1).normalize();
      const visibles = blocs.map((b, i) => ({ i, s: b.tunnel ? -9 : b.normale.dot(face) - b.anneau * 0.04 })).filter(x => x.s > -9).sort((a, b) => b.s - a.s);
      const M = Math.min(tri.length, visibles.length, MAX_COEURS);
      const pas = visibles.length >= M * 2 ? 2 : 1;
      blocOffre = new Int32Array(N).fill(-1);
      offreDeBloc = [];
      neuve = [];
      for (let k = 0; k < M; k++) {
        const v = visibles[Math.min(visibles.length - 1, k * pas)]!;
        blocOffre[v.i] = k;
        const o = tri[k]!;
        offreDeBloc.push(o);
        neuve.push(depuis ? o.dateCollecte > depuis : jour(o.dateCollecte) <= 1);
      }
      for (let i = 0; i < N; i++) {
        const k = blocOffre[i]!;
        teinte.set(k < 0 ? '#c9e4fb' : neuve[k] ? '#ffd6e7' : '#eef9ff');
        murs.setColorAt(i, teinte);
      }
      if (murs.instanceColor) murs.instanceColor.needsUpdate = true;
      coeurs.count = M;
      for (let k = 0; k < M; k++) {
        teinte.set(neuve[k] ? '#ff4f93' : '#6fe3ff');
        coeurs.setColorAt(k, teinte);
      }
      if (coeurs.instanceColor) coeurs.instanceColor.needsUpdate = true;
    };
    majOffres(offresRef.current, depuisRef.current);

    // Caméra : tourne lentement ; on peut la faire pivoter à la souris.
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    const cible = new THREE.Vector3(0, 1.3, 0.2);
    const vise = new THREE.Vector3();
    let dist = 8.4, distAnneau = 11.5, az = -0.42, elev = 0.13, azMain = 0, elMain = 0;
    const redimensionner = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const tg = Math.tan(THREE.MathUtils.degToRad(19)) * camera.aspect;
      dist = Math.max(8.4, 3.0 / tg);
      distAnneau = Math.max(11.5, 4.4 / tg);
    };
    redimensionner();
    const ro = new ResizeObserver(redimensionner);
    ro.observe(el);

    // Survol, clic, glisser.
    const lanceur = new THREE.Raycaster();
    const souris = new THREE.Vector2(9, 9);
    let survol = -1, aChercher = false, glisse = false, x0 = 0, y0 = 0, bouge = false;
    const ecran = new THREE.Vector3();
    const majBulle = () => {
      const b = bulle.current;
      if (!b) return;
      const k = survol >= 0 ? blocOffre[survol]! : -1;
      if (k < 0) { b.classList.remove('est-visible'); el.style.cursor = glisse ? 'grabbing' : 'grab'; return; }
      const o = offreDeBloc[k]!;
      const lieu = [o.lieu.ville, o.lieu.pays].filter(Boolean).join(', ');
      b.innerHTML = '';
      const em = document.createElement('em'); em.textContent = neuve[k] ? '✦ Nouvelle offre' : 'Offre vérifiée';
      const s = document.createElement('b'); s.textContent = propre(o.entreprise);
      const ti = document.createElement('span'); ti.textContent = propre(o.titre);
      const li = document.createElement('small'); const geste = matchMedia('(hover: hover)').matches ? 'cliquer pour ouvrir' : 'toucher encore pour ouvrir';
      li.textContent = lieu ? `${lieu} · ${geste}` : geste;
      b.append(em, s, ti, li);
      b.classList.toggle('est-neuve', Boolean(neuve[k]));
      b.classList.add('est-visible');
      el.style.cursor = 'pointer';
    };
    const placerBulle = () => {
      const b = bulle.current;
      if (!b || survol < 0 || blocOffre[survol]! < 0) return;
      ecran.copy(cur[survol]!.p).project(camera);
      const w = el.clientWidth, h = el.clientHeight;
      const px = Math.min(w - 130, Math.max(130, (ecran.x * 0.5 + 0.5) * w));
      const py = Math.max(90, (-ecran.y * 0.5 + 0.5) * h);
      b.style.transform = `translate(${px}px, ${py}px) translate(-50%, calc(-100% - 16px))`;
    };
    const pointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      souris.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const chercher = () => {
      lanceur.setFromCamera(souris, camera);
      const hit = lanceur.intersectObject(murs, false)[0];
      const i = hit && typeof hit.instanceId === 'number' ? hit.instanceId : -1;
      if (i !== survol) {
        survol = i;
        if (i >= 0 && blocOffre[i]! >= 0) playIceCrackHoverSound();
        majBulle();
      }
    };
    const ouvrirOffre = () => {
      const k = survol >= 0 ? blocOffre[survol]! : -1;
      if (k < 0) return false;
      playIceCrackClickSound();
      location.hash = `#offre/${offreDeBloc[k]!.id}`;
      return true;
    };
    const dansScene = (e: Event) => e.target instanceof Node && el.contains(e.target) && !(e.target instanceof Element && e.target.closest('button, a'));
    const surDown = (e: PointerEvent) => {
      if (!dansScene(e)) return;
      x0 = e.clientX; y0 = e.clientY; bouge = false;
      if (e.pointerType === 'mouse' && e.button === 0) { glisse = true; el.style.cursor = 'grabbing'; }
    };
    const surMove = (e: PointerEvent) => {
      if (glisse) {
        const dx = e.clientX - x0, dy = e.clientY - y0;
        if (Math.abs(dx) + Math.abs(dy) > 4) bouge = true;
        azMain -= (e.movementX || 0) * 0.006;
        elMain = Math.max(-0.12, Math.min(0.42, elMain + (e.movementY || 0) * 0.004));
      }
      if ((e.pointerType === 'mouse' || e.pointerType === 'pen') && (glisse || dansScene(e))) { pointer(e); aChercher = true; }
    };
    const surUp = (e: PointerEvent) => {
      const etaitGlisse = glisse;
      glisse = false;
      if (!dansScene(e)) { if (etaitGlisse) majBulle(); return; }
      if (e.pointerType === 'touch') {
        if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 10) return;
        const avant = survol;
        pointer(e); chercher();
        if (survol >= 0 && survol === avant) ouvrirOffre();      // deuxième toucher sur le même bloc : on ouvre
        return;
      }
      if (etaitGlisse && !bouge) ouvrirOffre();
      majBulle();
    };
    const surLeave = () => { if (!glisse) { souris.set(9, 9); survol = -1; majBulle(); } };
    el.addEventListener('pointerdown', surDown);
    window.addEventListener('pointermove', surMove);
    window.addEventListener('pointerup', surUp);
    el.addEventListener('pointerleave', surLeave);

    api.current = {
      majOffres,
      basculer: () => {
        if (etat === 'igloo' || etat === 'assemblage') { lancer('ouverture'); setOuvert(true); playIceCrackClickSound(); }
        else { lancer('fermeture'); setOuvert(false); playIceCrackClickSound(); }
      },
    };

    // N'animer que lorsque la scène se voit.
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); }, { threshold: 0.01 });
    io.observe(el);

    const m = new THREE.Matrix4(), s = new THREE.Vector3(), pDest = new THREE.Vector3(), qDest = new THREE.Quaternion();
    let raf = 0, precedent = 0, dernierRayon = 0, cumul = 0, nbImages = 0, bilan = 0;
    let dpr = renderer.getPixelRatio();
    const image = () => {
      raf = requestAnimationFrame(image);
      if (!visible || document.hidden) return;
      const t = maintenant();
      const brut = t - precedent;
      const dt = Math.min(0.05, brut); precedent = t;
      cumul += brut; nbImages++;
      if (t - bilan > 2) {
        if (nbImages > 0 && cumul / nbImages > 0.034 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); redimensionner(); }
        bilan = t; cumul = 0; nbImages = 0;
      }

      // Caméra.
      const azT = az + (reduit ? 0 : Math.sin(t * 0.05) * 0.55) + azMain;
      const elT = el0(elev + elMain);
      const ouv = Math.min(1, Math.max(0, cristal.scale.x));
      const d = dist + (distAnneau - dist) * ouv;
      const e2 = elT + ouv * 0.25;
      vise.set(cible.x, cible.y + ouv * 0.8, cible.z);
      camera.position.set(vise.x + Math.sin(azT) * Math.cos(e2) * d, vise.y + Math.sin(e2) * d, vise.z + Math.cos(azT) * Math.cos(e2) * d);
      camera.lookAt(vise);

      // Levée des blocs survolés.
      for (let i = 0; i < N; i++) {
        const vise = i === survol && blocOffre[i]! >= 0 && (etat === 'igloo') ? 0.16 : 0;
        levee[i] = levee[i]! + (vise - levee[i]!) * Math.min(1, dt * 12);
      }

      let fini = true;
      for (let i = 0; i < N; i++) {
        if (etat === 'anneau') posAnneau(i, t, cur[i]!.p, cur[i]!.q);
        else if (etat === 'igloo') posDome(i, cur[i]!.p, cur[i]!.q);
        else {
          if (etat === 'ouverture') posAnneau(i, t, pDest, qDest); else posDome(i, pDest, qDest);
          const e = Math.max(0, Math.min(1, (t - t0[i]!) / duree[i]!));
          if (e < 1) fini = false;
          const k = etat === 'assemblage' ? easeOut(e) : easeInOut(e);
          cur[i]!.p.lerpVectors(dep[i]!.p, pDest, k);
          cur[i]!.q.slerpQuaternions(dep[i]!.q, qDest, k);
        }
        m.compose(cur[i]!.p, cur[i]!.q, blocs[i]!.taille);
        murs.setMatrixAt(i, m);
        const ko = blocOffre[i]!;
        if (ko >= 0) {
          const pulse = neuve[ko] ? 1 + 0.12 * Math.sin(t * 3 + i) : 1;
          const grand = i === survol ? 1.45 : 1;
          s.setScalar(0.3 * pulse * grand * Math.min(blocs[i]!.taille.x, blocs[i]!.taille.y) / 0.4);
          m.compose(cur[i]!.p, cur[i]!.q, s);
          coeurs.setMatrixAt(ko, m);
        }
      }
      murs.instanceMatrix.needsUpdate = true;
      coeurs.instanceMatrix.needsUpdate = true;
      if (fini && etat === 'assemblage') etat = 'igloo';
      if (fini && etat === 'fermeture') etat = 'igloo';
      if (fini && etat === 'ouverture') etat = 'anneau';

      // Cœur de cristal et lanterne.
      const ouvre = etat === 'ouverture' || etat === 'anneau';
      const cible2 = ouvre ? 1 : 0.001;
      cristal.scale.setScalar(cristal.scale.x + (cible2 - cristal.scale.x) * Math.min(1, dt * 3));
      cristal.rotation.y += dt * 0.4; cristal.rotation.x = Math.sin(t * 0.5) * 0.2;
      cristal.position.y = 2.0 + Math.sin(t * 1.2) * 0.08;
      lanterne.intensity = (ouvre ? 70 : 40) * (1 + 0.08 * Math.sin(t * 2.1));
      const ouvC = Math.min(1, Math.max(0, cristal.scale.x));
      lanterne.position.set(0, 0.75 + (2.0 - 0.75) * ouvC, 0.2 * (1 - ouvC));
      flamme.position.copy(lanterne.position);
      halo.position.copy(cristal.position);
      halo.material.opacity = ouvC * (0.85 + 0.15 * Math.sin(t * 2.4));
      halo.visible = ouvC > 0.01;
      dedans.visible = etat === 'igloo';
      porte.visible = etat === 'igloo';
      ombre.visible = flaque.visible = !ouvre;

      // Neige et aurore.
      if (!reduit) {
        for (let i = 0; i < nbNeige; i++) {
          let y = neigePos[i * 3 + 1]! - neigeVit[i]! * dt;
          if (y < 0) y += 9;
          neigePos[i * 3 + 1] = y;
          neigePos[i * 3] = neigePos[i * 3]! + Math.sin(t * 0.7 + i) * 0.003;
        }
        geoNeige.attributes.position!.needsUpdate = true;
        (ciel.material as THREE.ShaderMaterial).uniforms.uTemps!.value = t;
      }

      if (souris.x < 2 && t - dernierRayon > 0.05) { aChercher = true; }
      if (aChercher) { aChercher = false; dernierRayon = t; chercher(); }
      placerBulle();
      renderer.render(scene, camera);
    };
    const el0 = (v: number) => Math.max(0.04, Math.min(0.5, v));
    raf = requestAnimationFrame(image);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      el.removeEventListener('pointerdown', surDown);
      window.removeEventListener('pointermove', surMove);
      window.removeEventListener('pointerup', surUp);
      el.removeEventListener('pointerleave', surLeave);
      api.current = null;
      murs.dispose(); coeurs.dispose();
      for (const j of jetables) j.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => { api.current?.majOffres(offres, depuisVisite); }, [offres, depuisVisite]);

  const reelles = offres.filter(o => o.origine !== 'exemple');
  const nbNeuves = reelles.filter(o => (depuisVisite ? o.dateCollecte > depuisVisite : Date.now() - new Date(o.dateCollecte).getTime() < 2 * 86400000)).length;

  if (repli) {
    return (
      <div className="igloo igloo-repli" role="img" aria-label="L'igloo des offres">
        <p><strong>L’igloo des offres</strong>{reelles.length} vraies offres t’attendent. Ce navigateur ne peut pas afficher la scène 3D.</p>
      </div>
    );
  }
  return (
    <div className="igloo" ref={boite}>
      <div className="igloo-toile" ref={toile} />
      <div className="igloo-legende">
        <strong>L’igloo des offres</strong>
        <span>Chaque bloc qui brille est une vraie offre · {reelles.length} au total{nbNeuves > 0 ? <> · <b className="rose">{nbNeuves} nouvelle{nbNeuves > 1 ? 's' : ''} en rose</b></> : null}</span>
      </div>
      <p className={`igloo-annonce${ouvert ? ' est-visible' : ''}`} aria-live="polite">{ouvert ? `${reelles.length} offres vérifiées, rien que pour toi` : ''}</p>
      <div className="igloo-bulle" ref={bulle} aria-hidden="true" />
      <button type="button" className="igloo-bouton" onClick={() => api.current?.basculer()} aria-pressed={ouvert}>
        <span aria-hidden="true">{ouvert ? '⌂' : '❄'}</span> {ouvert ? 'Refermer l’igloo' : 'Ouvrir l’igloo'}
      </button>
      <ul className="sr-only">
        {reelles.slice(0, 60).map(o => <li key={o.id}><a href={`#offre/${o.id}`}>{propre(o.entreprise)} — {propre(o.titre)}</a></li>)}
      </ul>
    </div>
  );
}
