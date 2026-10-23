/**
 * Ciel — champ d'étoiles WebGL 1 natif (sans bibliothèque).
 *
 * Pourquoi pas Three.js : 2 appels de dessin suffisent (points + traînées),
 * soit ~4 Ko au lieu de ~130 Ko gzip. Les étoiles sont réparties dans un
 * tube de profondeur ; la caméra avance avec le temps ET avec le défilement
 * (réversible : remonter la page fait reculer la caméra), à la manière des
 * sites « voyage en Z » étudiés (Samana Studio). La vitesse de défilement et
 * le bouton « Maintenir pour décoller » étirent les étoiles en traînées.
 *
 * Mouvement réduit : une seule image fixe, redessinée au redimensionnement.
 * Pas de WebGL : `creer` renvoie null, la nébuleuse (image) reste seule.
 */
export interface OptionsCiel {
  reduit: boolean;
  nombre: number;
  dprMax: number;
}

const COMMUN = `
precision mediump float;
attribute vec4 aEtoile;
uniform float uCam;
uniform vec2 uRes;
uniform vec2 uPtr;
uniform float uTemps;
uniform float uDpr;
uniform float uWarp;
varying float vA;
varying float vS;
float distanceZ(float z) { return mix(9.0, 0.45, z); }
vec2 projeter(vec3 q, float z) {
  float d = distanceZ(z);
  vec2 p = q.xy * vec2(7.5, 5.0) + uPtr * (0.9 / d);
  vec2 n = p / d;
  n.x *= uRes.y / uRes.x;
  return n;
}
float fondu(float z) { return smoothstep(0.0, 0.18, z) * (1.0 - smoothstep(0.9, 1.0, z)); }
`;

const VS_POINTS = `${COMMUN}
void main() {
  float z = fract(aEtoile.z + uCam);
  gl_Position = vec4(projeter(aEtoile.xyz, z), 0.0, 1.0);
  float scintille = 0.72 + 0.28 * sin(uTemps * (0.6 + aEtoile.w * 2.4) + aEtoile.w * 50.0);
  vA = fondu(z) * scintille;
  vS = aEtoile.w;
  float taille = (0.7 + aEtoile.w * aEtoile.w * 2.6) * (2.0 / distanceZ(z));
  gl_PointSize = clamp(taille * uDpr, 0.9 * uDpr, 6.5 * uDpr);
}`;

const VS_TRAINEES = `${COMMUN}
attribute float aQueue;
void main() {
  float z = fract(aEtoile.z + uCam);
  float zq = max(z - aQueue * uWarp * 0.05, 0.0);
  gl_Position = vec4(projeter(aEtoile.xyz, zq), 0.0, 1.0);
  vA = fondu(z) * uWarp * (1.0 - aQueue * 0.92);
  vS = aEtoile.w;
}`;

const TEINTE = `
vec3 teinte(float s) {
  if (s > 0.93) return vec3(1.0, 0.84, 0.62);
  if (s > 0.82) return vec3(1.0, 0.66, 0.82);
  if (s > 0.5) return vec3(0.76, 0.83, 1.0);
  return vec3(1.0, 0.96, 0.9);
}`;

const FS_POINTS = `precision mediump float;
varying float vA; varying float vS;
${TEINTE}
void main() {
  float d = length(gl_PointCoord - 0.5);
  float n = smoothstep(0.5, 0.0, d);
  n *= n;
  float a = n * vA;
  gl_FragColor = vec4(teinte(vS) * a, a);
}`;

const FS_TRAINEES = `precision mediump float;
varying float vA; varying float vS;
${TEINTE}
void main() {
  float a = vA * 0.55;
  gl_FragColor = vec4(teinte(vS) * a, a);
}`;

const UNIFORMES = ['uCam', 'uRes', 'uPtr', 'uTemps', 'uDpr', 'uWarp'] as const;
type Uniforme = (typeof UNIFORMES)[number];

interface Programme {
  p: WebGLProgram;
  u: Record<Uniforme, WebGLUniformLocation | null>;
  etoile: number;
  queue: number;
}

/** Générateur pseudo-aléatoire déterministe : même ciel à chaque visite et capture. */
function mulberry32(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const s = gl.createShader(type);
  if (!s) throw new Error('shader');
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'compilation');
  return s;
}

function programme(gl: WebGLRenderingContext, vs: string, fs: string): Programme {
  const p = gl.createProgram();
  if (!p) throw new Error('programme');
  gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'liaison');
  const u = Object.fromEntries(UNIFORMES.map(n => [n, gl.getUniformLocation(p, n)])) as Programme['u'];
  return { p, u, etoile: gl.getAttribLocation(p, 'aEtoile'), queue: gl.getAttribLocation(p, 'aQueue') };
}

export class Ciel {
  private raf = 0;
  private dernier = 0;
  private temps = 0;
  private derive = 0;
  private defilement = 0;
  private vitesse = 0;
  private warp = 0;
  private warpCible = 0;
  private ptr = { x: 0, y: 0 };
  private ptrCible = { x: 0, y: 0 };
  private dpr = 1;
  private actif = false;
  private readonly points: Programme;
  private readonly trainees: Programme;
  private readonly bPoints: WebGLBuffer;
  private readonly bTrainees: WebGLBuffer;
  private readonly visibilite = () => (document.hidden ? this.arreter() : this.demarrer());
  private readonly redim = () => this.redimensionner();

  static creer(canvas: HTMLCanvasElement, o: OptionsCiel): Ciel | null {
    try {
      const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      return gl ? new Ciel(canvas, gl, o) : null;
    } catch {
      return null;
    }
  }

  private constructor(private readonly canvas: HTMLCanvasElement, private readonly gl: WebGLRenderingContext, private readonly o: OptionsCiel) {
    this.points = programme(gl, VS_POINTS, FS_POINTS);
    this.trainees = programme(gl, VS_TRAINEES, FS_TRAINEES);
    const alea = mulberry32(2026);
    const pts = new Float32Array(o.nombre * 4);
    const trn = new Float32Array(o.nombre * 10);
    for (let i = 0; i < o.nombre; i++) {
      const x = alea() * 2 - 1, y = alea() * 2 - 1, z = alea(), w = alea();
      pts.set([x, y, z, w], i * 4);
      trn.set([x, y, z, w, 0, x, y, z, w, 1], i * 10);
    }
    const bP = gl.createBuffer(), bT = gl.createBuffer();
    if (!bP || !bT) throw new Error('tampon');
    this.bPoints = bP;
    this.bTrainees = bT;
    gl.bindBuffer(gl.ARRAY_BUFFER, bP);
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bT);
    gl.bufferData(gl.ARRAY_BUFFER, trn, gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    document.addEventListener('visibilitychange', this.visibilite);
    window.addEventListener('resize', this.redim, { passive: true });
    this.redimensionner();
  }

  demarrer(): void {
    if (this.o.reduit) { this.dessiner(); return; }
    if (this.actif || document.hidden) return;
    this.actif = true;
    this.dernier = 0;
    this.raf = requestAnimationFrame(this.boucle);
  }

  arreter(): void {
    this.actif = false;
    cancelAnimationFrame(this.raf);
  }

  /** Position du pointeur normalisée (-1…1) : légère parallaxe des étoiles proches. */
  viser(x: number, y: number): void { this.ptrCible = { x, y: -y }; }

  /** Défilement de la page : avance la caméra (réversible) et étire les étoiles selon la vitesse. */
  defiler(y: number): void {
    const delta = y - this.defilement;
    this.defilement = y;
    if (this.o.reduit) return;
    this.vitesse = Math.min(1, this.vitesse + Math.abs(delta) / Math.max(1, window.innerHeight) * 1.4);
  }

  /** 1 = passage en vitesse lumière (bouton maintenu), 0 = retour au calme. */
  propulser(v: number): void { this.warpCible = this.o.reduit ? 0 : v; }

  detruire(): void {
    this.arreter();
    document.removeEventListener('visibilitychange', this.visibilite);
    window.removeEventListener('resize', this.redim);
    const gl = this.gl;
    gl.deleteBuffer(this.bPoints);
    gl.deleteBuffer(this.bTrainees);
    gl.deleteProgram(this.points.p);
    gl.deleteProgram(this.trainees.p);
  }

  private redimensionner(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, this.o.dprMax);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.dpr = dpr;
    if (!this.actif) this.dessiner();
  }

  private readonly boucle = (t: number): void => {
    const dt = this.dernier ? Math.min(0.05, (t - this.dernier) / 1000) : 0.016;
    this.dernier = t;
    this.temps += dt;
    const monte = this.warpCible > this.warp;
    this.warp += (this.warpCible - this.warp) * Math.min(1, dt * (monte ? 2.2 : 5));
    this.vitesse *= Math.pow(0.05, dt);
    this.derive += dt * (0.0035 + this.warp * 0.55);
    const k = Math.min(1, dt * 3);
    this.ptr.x += (this.ptrCible.x - this.ptr.x) * k;
    this.ptr.y += (this.ptrCible.y - this.ptr.y) * k;
    this.dessiner();
    if (this.actif) this.raf = requestAnimationFrame(this.boucle);
  };

  private uniformes(pr: Programme, warp: number): void {
    const gl = this.gl;
    const cam = this.o.reduit ? 0 : this.derive + (this.defilement / Math.max(1, window.innerHeight)) * 0.05;
    gl.uniform1f(pr.u.uCam, cam);
    gl.uniform2f(pr.u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform2f(pr.u.uPtr, this.ptr.x, this.ptr.y);
    gl.uniform1f(pr.u.uTemps, this.temps);
    gl.uniform1f(pr.u.uDpr, this.dpr);
    gl.uniform1f(pr.u.uWarp, warp);
  }

  private dessiner(): void {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const warp = Math.min(1, Math.max(this.warp, this.vitesse * 0.55));
    if (warp > 0.02) {
      const t = this.trainees;
      gl.useProgram(t.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bTrainees);
      gl.enableVertexAttribArray(t.etoile);
      gl.vertexAttribPointer(t.etoile, 4, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(t.queue);
      gl.vertexAttribPointer(t.queue, 1, gl.FLOAT, false, 20, 16);
      this.uniformes(t, warp);
      gl.drawArrays(gl.LINES, 0, this.o.nombre * 2);
      gl.disableVertexAttribArray(t.queue);
    }
    const p = this.points;
    gl.useProgram(p.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bPoints);
    gl.enableVertexAttribArray(p.etoile);
    gl.vertexAttribPointer(p.etoile, 4, gl.FLOAT, false, 16, 0);
    this.uniformes(p, warp);
    gl.drawArrays(gl.POINTS, 0, this.o.nombre);
  }
}
