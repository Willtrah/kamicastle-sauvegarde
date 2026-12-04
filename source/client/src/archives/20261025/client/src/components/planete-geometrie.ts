/**
 * Géométrie de la planète des offres, identique à celle du shader (planete-shader.ts) :
 * même caméra, même plan d'anneau, même sphère. Elle sert à poser des satellites
 * (une offre = un point) exactement sur l'anneau, et à savoir lesquels passent derrière la planète.
 */
export type V3 = [number, number, number];

export interface Vue {
  W: number; H: number;       // taille de la zone en pixels CSS
  cx: number; cy: number;     // centre de la planète (unités du shader : 1 = hauteur de la zone)
  zoom: number;
}

export const R_ANNEAU = 0.91;
export const R_ORBITE_EXTERNE = 1.2;

const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };

/** Point du plan de l'anneau pour un azimut donné (même convention que `atan(hit.z, hit.x)` du shader). */
export function pointAnneau(alpha: number, R: number, px: number): V3 {
  const n = norm([0.25 + px * 0.06, 0.77, -0.6]);
  const k = -(n[0] * Math.cos(alpha) + n[2] * Math.sin(alpha)) / n[1];
  const r = R / Math.sqrt(1 + k * k);
  return [r * Math.cos(alpha), k * r, r * Math.sin(alpha)];
}

export interface Projection { x: number; y: number; derriere: boolean; z: number }

/** Écran (pixels CSS, origine en haut à gauche) d'un point 3D ; `derriere` = masqué par la planète. */
export function projeter(P: V3, vue: Vue, px: number, py: number): Projection {
  const ro: V3 = [px * 0.13, py * 0.1, 4];
  const d: V3 = [P[0] - ro[0], P[1] - ro[1], P[2] - ro[2]];
  const f = 2.55 / -d[2];
  const uvx = (d[0] * f + px * 0.024) * vue.zoom + vue.cx;
  const uvy = (d[1] * f + py * 0.024) * vue.zoom + vue.cy;
  const a = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  const b = 2 * (ro[0] * d[0] + ro[1] * d[1] + ro[2] * d[2]);
  const c = ro[0] * ro[0] + ro[1] * ro[1] + ro[2] * ro[2] - 0.32;
  const disc = b * b - 4 * a * c;
  let derriere = false;
  if (disc > 0) { const t1 = (-b - Math.sqrt(disc)) / (2 * a); derriere = t1 > 0 && t1 < 1; }
  return { x: uvx * vue.H + vue.W / 2, y: vue.H / 2 - uvy * vue.H, derriere, z: P[2] };
}

/** Où poser la planète selon la place disponible. `details` : la liste des offres occupe la droite (ou le bas sur mobile). */
export function cibleVue(W: number, H: number, details: boolean, variante: 'grand' | 'mini'): { cx: number; cy: number; zoom: number } {
  const ratio = W / Math.max(H, 1);
  const large = W >= 560;
  let fx = 0.5, fy = 0.5, place = W, plafond = variante === 'mini' ? 1.15 : 1.02;
  if (variante === 'grand') {
    if (large && details) { fx = 0.29; place = 0.56 * W; }
    else if (large) { place = 0.9 * W; }
    else { fy = details ? 0.27 : 0.45; plafond = details ? 0.6 : 0.8; }   // téléphone : la liste passe sous la planète
  }
  const zoom = Math.max(0.3, Math.min(plafond, (0.94 * place) / (1.16 * H)));
  return { cx: (fx - 0.5) * ratio, cy: 0.5 - fy, zoom };
}
