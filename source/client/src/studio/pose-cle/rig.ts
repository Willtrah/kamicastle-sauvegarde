/**
 * Pose clé — le pantin découpé et ses poses (logique pure, sans DOM).
 * Repris du prototype validé (planche-typo, commit ab3e2d6) : mêmes pièces, mêmes niveaux, mêmes tolérances.
 *
 * Convention : angle absolu θ en degrés, direction (sin θ, cos θ), θ = 0 vers le bas.
 * Chaque pièce tourne autour de son articulation de pivot ; ses enfants la suivent (vraie hiérarchie d'os).
 * Le pantin est un personnage original du site : ce n'est ni Joanna ni une de ses œuvres.
 */
export type PieceId = 'torse' | 'tete' | 'brasG' | 'avbrasG' | 'brasD' | 'avbrasD' | 'jambeG' | 'tibiaG' | 'jambeD' | 'tibiaD';
export type Angles = Record<PieceId, number>;
type Point = { x: number; y: number };

const ARTICULATIONS = {
  cou: [660, 298], bassin: [660, 525], epauleG: [588, 332], coudeG: [522, 392], mainG: [446, 452],
  epauleD: [733, 332], coudeD: [800, 392], mainD: [878, 447], hancheG: [615, 528], genouG: [603, 603],
  piedG: [588, 738], hancheD: [707, 528], genouD: [718, 603], piedD: [748, 733],
} as const;
type Articulation = keyof typeof ARTICULATIONS;

/** Découpe de chaque pièce dans l'image source (px) et angle de repos. */
export const PIECES: Record<PieceId, { x: number; y: number; w: number; h: number; pivot: readonly [number, number]; angle: number }> = {
  tete: { x: 453, y: 15, w: 376, h: 298, pivot: [660, 298], angle: 180 },
  torse: { x: 520, y: 300, w: 249, h: 269, pivot: [660, 525], angle: 180 },
  brasG: { x: 491, y: 301, w: 129, h: 123, pivot: [588, 332], angle: -47.7 },
  avbrasG: { x: 438, y: 366, w: 114, h: 109, pivot: [522, 392], angle: -51.7 },
  brasD: { x: 702, y: 301, w: 130, h: 123, pivot: [733, 332], angle: 48.2 },
  avbrasD: { x: 771, y: 364, w: 137, h: 113, pivot: [800, 392], angle: 54.8 },
  jambeG: { x: 570, y: 495, w: 79, h: 142, pivot: [615, 528], angle: -9.1 },
  tibiaG: { x: 547, y: 560, w: 100, h: 203, pivot: [603, 603], angle: -6.3 },
  jambeD: { x: 674, y: 495, w: 78, h: 142, pivot: [707, 528], angle: 8.3 },
  tibiaD: { x: 690, y: 560, w: 102, h: 199, pivot: [718, 603], angle: 13 },
};

/** id, parent, articulation de pivot, articulation de bout. */
export const OS: readonly (readonly [PieceId, PieceId | null, Articulation, Articulation | null])[] = [
  ['torse', null, 'bassin', 'cou'], ['tete', 'torse', 'cou', null],
  ['brasG', 'torse', 'epauleG', 'coudeG'], ['avbrasG', 'brasG', 'coudeG', 'mainG'],
  ['brasD', 'torse', 'epauleD', 'coudeD'], ['avbrasD', 'brasD', 'coudeD', 'mainD'],
  ['jambeG', 'torse', 'hancheG', 'genouG'], ['tibiaG', 'jambeG', 'genouG', 'piedG'],
  ['jambeD', 'torse', 'hancheD', 'genouD'], ['tibiaD', 'jambeD', 'genouD', 'piedD'],
];
export const IDS: PieceId[] = OS.map(o => o[0]);
/** Ordre de dessin (du fond vers l'avant). */
export const ORDRE: PieceId[] = ['brasG', 'avbrasG', 'jambeG', 'tibiaG', 'jambeD', 'tibiaD', 'torse', 'brasD', 'avbrasD', 'tete'];
/** « G » est à gauche de l'écran, donc le côté droit du pantin. */
export const NOMS: Record<PieceId, string> = {
  torse: 'buste', tete: 'tête', brasG: 'bras droit', avbrasG: 'avant-bras droit', brasD: 'bras gauche', avbrasD: 'avant-bras gauche',
  jambeG: 'cuisse droite', tibiaG: 'jambe droite', jambeD: 'cuisse gauche', tibiaD: 'jambe gauche',
};

export const PARENT = Object.fromEntries(OS.map(o => [o[0], o[1]])) as Record<PieceId, PieceId | null>;
const PIV = Object.fromEntries(OS.map(o => [o[0], o[2]])) as Record<PieceId, Articulation>;
const BOUT = Object.fromEntries(OS.map(o => [o[0], o[3]])) as Record<PieceId, Articulation | null>;
function profondeur(id: PieceId): number { let n = 0, c: PieceId | null = id; while (c && PARENT[c]) { c = PARENT[c]; n++; } return n; }
/** Parents avant enfants. */
export const HIERARCHIE = [...OS].sort((a, b) => profondeur(a[0]) - profondeur(b[0]));

export const A0 = Object.fromEntries(IDS.map(id => [id, PIECES[id].angle])) as Angles;
export const REPOS: Angles = { ...A0 };
export const ECHELLE = 0.6;
export const ORIGINE: Point = { x: 300, y: 372 };
/** Tolérance d'une pièce juste, en degrés. */
export const TOLERANCE = 10;
/** Seuil d'une pose retenue, en pour cent de justesse. */
export const SEUIL = 80;

export interface Pose { nom: string; a: Angles; fixe?: boolean; aide?: string; /** Pièces que l'on peut bouger (apprentissage). */ mobiles?: PieceId[] }
export interface Niveau { nom: string; apprendre?: boolean; poses: Pose[] }

const p = (a: Omit<Angles, never>): Angles => a;
export const NIVEAUX: Niveau[] = [
  { nom: 'Premiers pas', apprendre: true, poses: [
    { nom: 'Lever le bras pour saluer', fixe: true, mobiles: ['brasD', 'avbrasD', 'tete'],
      aide: 'Seules trois pièces bougent : le bras gauche, l’avant-bras gauche et la tête. Attrape l’avant-bras et monte-le vers la silhouette bleue.',
      a: { ...A0, brasD: 112, avbrasD: 142, tete: 192 } }] },
  { nom: 'Niveau 1 — Action', poses: [
    { nom: 'Élan de course', a: p({ torse: 168, tete: 172, brasD: 62, avbrasD: 128, brasG: -48, avbrasG: -18, jambeD: 55, tibiaD: 5, jambeG: -35, tibiaG: -80 }) },
    { nom: 'Apex du saut', a: p({ torse: 180, tete: 186, brasD: 150, avbrasD: 172, brasG: -150, avbrasG: -172, jambeD: 70, tibiaD: -10, jambeG: -62, tibiaG: 12 }) },
    { nom: 'Réception', a: p({ torse: 196, tete: 186, brasD: 75, avbrasD: 105, brasG: -75, avbrasG: -105, jambeD: 48, tibiaD: -15, jambeG: -48, tibiaG: 15 }) }] },
  { nom: 'Niveau 2 — Acting', poses: [
    { nom: 'Surprise', a: p({ torse: 186, tete: 196, brasD: 140, avbrasD: 190, brasG: -140, avbrasG: -190, jambeD: 12, tibiaD: 6, jambeG: -14, tibiaG: -6 }) },
    { nom: 'Pensive, main au menton', a: p({ torse: 176, tete: 166, brasD: 35, avbrasD: 205, brasG: -20, avbrasG: -2, jambeD: 8, tibiaD: 2, jambeG: -16, tibiaG: -4 }) },
    { nom: 'Salut de scène', a: p({ torse: 150, tete: 135, brasD: 95, avbrasD: 80, brasG: -115, avbrasG: -150, jambeD: 12, tibiaD: 0, jambeG: -26, tibiaG: -8 }) }] },
  { nom: 'Niveau 3 — Combat', poses: [
    { nom: 'Garde', a: p({ torse: 172, tete: 176, brasD: 115, avbrasD: 200, brasG: -100, avbrasG: -195, jambeD: 38, tibiaD: 0, jambeG: -38, tibiaG: 0 }) },
    { nom: 'Coup de pied', a: p({ torse: 155, tete: 162, brasD: 125, avbrasD: 165, brasG: -95, avbrasG: -55, jambeD: 105, tibiaD: 92, jambeG: -10, tibiaG: -5 }) },
    { nom: 'Victoire', a: p({ torse: 182, tete: 190, brasD: 165, avbrasD: 182, brasG: -55, avbrasG: -12, jambeD: 28, tibiaD: 5, jambeG: -10, tibiaG: -2 }) }] },
];

const rad = (d: number) => d * Math.PI / 180;
export const deg = (r: number) => r * 180 / Math.PI;
/** Écart angulaire minimal, entre 0 et 180°. */
export const ecart = (a: number, b: number) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
/** Angle d'une pièce relatif à son parent (ce que le joueur règle vraiment). */
export const local = (id: PieceId, A: Angles) => { const par = PARENT[id]; return par ? A[id] - A[par] : A[id]; };
function rot(v: Point, phi: number): Point { const c = Math.cos(phi), s = Math.sin(phi); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; }

/** Position de l'articulation de pivot de chaque pièce dans la scène. */
export function articulations(A: Angles): Record<PieceId, Point> {
  const P = {} as Record<PieceId, Point>;
  for (const [id, par] of HIERARCHIE) {
    if (!par) { P[id] = { ...ORIGINE }; continue; }
    const a = ARTICULATIONS[PIV[id]], b = ARTICULATIONS[PIV[par]];
    const w = rot({ x: (a[0] - b[0]) * ECHELLE, y: (a[1] - b[1]) * ECHELLE }, rad(-(A[par] - A0[par])));
    P[id] = { x: P[par].x + w.x, y: P[par].y + w.y };
  }
  return P;
}
/** Bout de la pièce (pour la zone de prise), ou null pour la tête. */
export function bout(id: PieceId, A: Angles, P: Record<PieceId, Point>): Point | null {
  const b = BOUT[id]; if (!b) return null;
  const a = ARTICULATIONS[b], piv = ARTICULATIONS[PIV[id]];
  const w = rot({ x: (a[0] - piv[0]) * ECHELLE, y: (a[1] - piv[1]) * ECHELLE }, rad(-(A[id] - A0[id])));
  return { x: P[id].x + w.x, y: P[id].y + w.y };
}
/** Tourne une pièce à un nouvel angle absolu : ses enfants suivent, les pièces restent attachées. */
export function tourner(A: Angles, id: PieceId, nouvelAbs: number): Angles {
  const delta = nouvelAbs - A[id], R = { ...A }, file: PieceId[] = [id];
  while (file.length) { const c = file.shift()!; R[c] += delta; for (const k of IDS) if (PARENT[k] === c) file.push(k); }
  return R;
}
export const estJuste = (id: PieceId, A: Angles, cible: Angles) => ecart(local(id, A), local(id, cible)) < TOLERANCE;
/** Justesse de 0 à 1 sur les pièces jouables (toutes par défaut) : chaque pièce perd tout à 60° d'écart.
 *  Pendant l'apprentissage, seules les pièces mobiles comptent : le repos intact ne doit jamais réussir. */
export function justesse(A: Angles, cible: Angles, pieces: readonly PieceId[] = IDS): number {
  let s = 0; for (const id of pieces) s += Math.max(0, 1 - ecart(local(id, A), local(id, cible)) / 60); return s / pieces.length;
}
export function absDepuisLocal(L: Angles): Angles {
  const A = {} as Angles; for (const [id, par] of HIERARCHIE) A[id] = par ? A[par] + L[id] : L[id]; return A;
}
/** Points d'une pose réussie : justesse, bonus de vitesse, bonus du fantôme fugitif. */
export function points(justessePct: number, secondes: number, fugitif: boolean): number {
  if (justessePct < SEUIL) return justessePct;
  return justessePct + Math.max(0, Math.round(40 - secondes * 2)) + (fugitif ? 20 : 0);
}
export function etoiles(total: number, nbPoses: number): 1 | 2 | 3 { const m = total / nbPoses; return m >= 110 ? 3 : m >= 87 ? 2 : 1; }
/**
 * La scène finale : du repos aux poses réellement faites, puis retour au repos,
 * 8 images par intervalle (« en deux » à 12 images par seconde), interpolées sur les angles locaux.
 */
export function imagesScene(poses: Angles[]): Angles[] {
  const seq = [REPOS, ...poses, REPOS], images: Angles[] = [];
  for (let i = 0; i < seq.length - 1; i++) for (let f = 0; f < 8; f++) {
    const t = f / 8, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, L = {} as Angles;
    for (const k of IDS) { const a = local(k, seq[i]!), b = local(k, seq[i + 1]!); const d = ((b - a) % 360 + 540) % 360 - 180; L[k] = a + d * e; }
    images.push(absDepuisLocal(L));
  }
  return images;
}
/** Cible d'une pose : un léger hasard (sauf pose fixe) pour que chaque partie diffère. */
export function cibleDe(pose: Pose, hasard: () => number = Math.random): Angles {
  if (pose.fixe) return { ...pose.a };
  const vrac = (hasard() - .5) * 12, c = {} as Angles;
  for (const k of IDS) c[k] = pose.a[k] + (k === 'torse' ? vrac : (hasard() - .5) * 10);
  return c;
}
