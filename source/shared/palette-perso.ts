/**
 * La palette sur mesure : quatre couleurs (choisies par Joanna, ou par Kami à sa demande) deviennent les jetons
 * --pal-* de tout le site, comme les six lumières prêtes à l'emploi.
 *
 * Une couleur choisie à l'œil peut être illisible : chaque couleur est donc ajustée pour garder un contraste
 * d'au moins 4,5:1 avec le fond (éclaircie sur la salle noire, assombrie sur le papier clair). Les teintes
 * restent celles demandées ; seule la clarté bouge.
 */

export const CLES_PERSO = ['cool', 'hot', 'warm', 'violet'] as const;
export type ClePerso = (typeof CLES_PERSO)[number];
export interface PalettePerso { nom: string; cool: string; hot: string; warm: string; violet: string }

/** Le rôle de chaque couleur, dit simplement (chambre, consignes de Kami). */
export const ROLES_PERSO: Record<ClePerso, string> = {
  cool: 'Couleur principale : liens, boutons, reflets',
  hot: 'Couleur vive : accents, nouveautés, poses clés',
  warm: 'Couleur douce : lumière chaude, dorures',
  violet: 'Couleur d’appoint : titres secondaires, détails',
};

const FOND_SOMBRE: Rgb = [5, 5, 11];        // --paper de la salle noire
const FOND_CLAIR: Rgb = [246, 244, 252];    // --paper du papier clair
const CONTRASTE_MIN = 4.5;

type Rgb = [number, number, number];

export const hexValide = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

export function hexVersRgb(h: string): Rgb {
  const n = Number.parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbVersHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map(x => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('')}`;
}

function luminance([r, g, b]: Rgb): number {
  const l = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * l(r) + 0.7152 * l(g) + 0.0722 * l(b);
}

export function contraste(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

/** Mélange a vers b (t = 0 : a ; t = 1 : b). */
export const melanger = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** La couleur, éclaircie (vers le blanc) ou assombrie (vers le noir) juste assez pour être lisible sur le fond. */
export function lisible(c: Rgb, fond: Rgb, min = CONTRASTE_MIN): Rgb {
  if (contraste(c, fond) >= min) return c.map(Math.round) as Rgb;
  const cible: Rgb = luminance(fond) < 0.5 ? [255, 255, 255] : [0, 0, 0];
  for (let t = 0.04; t <= 1.0001; t += 0.04) {
    const m = melanger(c, cible, t);
    if (contraste(m, fond) >= min) return m.map(Math.round) as Rgb;
  }
  return cible;
}

const rgbTexte = (c: Rgb) => c.map(Math.round).join(', ');

/** Les variables CSS de la palette sur mesure pour l'affichage en cours (salle noire ou papier clair). */
export function variablesPalette(p: PalettePerso, clair: boolean): Record<string, string> {
  const fond = clair ? FOND_CLAIR : FOND_SOMBRE;
  const blanc: Rgb = [255, 255, 255];
  const noir: Rgb = [0, 0, 0];
  // Sur la salle noire, les couleurs servent aussi de texte : on les rend lisibles. Sur papier clair, les jetons
  // --pal-* restent décoratifs (halos, bordures) ; les textes passent par les jetons foncés plus bas.
  const base = (k: ClePerso) => { const c = hexVersRgb(p[k]); return clair ? c : lisible(c, fond); };
  const cool = base('cool'), hot = base('hot'), warm = base('warm'), violet = base('violet');
  const coolLt = melanger(cool, blanc, 0.3), coolXlt = melanger(cool, blanc, 0.6);
  const violetB = melanger(violet, blanc, 0.25), violetC = melanger(violet, noir, 0.2);
  const v: Record<string, string> = {
    '--pal-cool': rgbVersHex(cool), '--pal-cool-rgb': rgbTexte(cool),
    '--pal-cool-lt': rgbVersHex(coolLt), '--pal-cool-lt-rgb': rgbTexte(coolLt),
    '--pal-cool-xlt': rgbVersHex(coolXlt), '--pal-cool-xlt-rgb': rgbTexte(coolXlt),
    '--pal-hot': rgbVersHex(hot), '--pal-hot-rgb': rgbTexte(hot),
    '--pal-warm': rgbVersHex(warm), '--pal-warm-rgb': rgbTexte(warm),
    '--pal-violet': rgbVersHex(violet), '--pal-violet-rgb': rgbTexte(violet),
    '--pal-violet-b': rgbVersHex(violetB), '--pal-violet-b-rgb': rgbTexte(violetB),
    '--pal-violet-c-rgb': rgbTexte(violetC),
  };
  if (clair) {
    // Papier clair : teintes plus profondes pour le texte (comme les palettes prêtes à l'emploi).
    const fonce = (c: Rgb, min: number) => rgbVersHex(lisible(c, fond, min));
    Object.assign(v, {
      '--rough': fonce(cool, 7), '--key': fonce(hot, CONTRASTE_MIN), '--kraft': fonce(warm, CONTRASTE_MIN),
      '--violet': fonce(violet, CONTRASTE_MIN), '--cobalt': fonce(cool, CONTRASTE_MIN), '--sapphire': fonce(hot, 5.5),
    });
  }
  return v;
}

/** Toutes les variables qu'une palette sur mesure peut poser (pour les retirer en changeant de palette). */
export const VARIABLES_PERSO = [
  ...Object.keys(variablesPalette({ nom: '', cool: '#888888', hot: '#888888', warm: '#888888', violet: '#888888' }, true)),
];

/** Rend sûre une palette reçue (contenu du serveur, Kami) : quatre couleurs #rrggbb et un nom court ; sinon null. */
export function palettePropre(brut: unknown): PalettePerso | null {
  if (!brut || typeof brut !== 'object') return null;
  const o = brut as Record<string, unknown>;
  if (!CLES_PERSO.every(k => hexValide(o[k]))) return null;
  const nom = typeof o.nom === 'string' ? o.nom.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  return { nom: nom || 'Sur mesure', cool: (o.cool as string).toLowerCase(), hot: (o.hot as string).toLowerCase(), warm: (o.warm as string).toLowerCase(), violet: (o.violet as string).toLowerCase() };
}

/** Une palette en une ligne : « Vert sapin et or (#1f5f45, #d4a017, #f3e5ab, #5eead4) ». Format des opérations de Kami. */
export const paletteEnTexte = (p: PalettePerso) => `${CLES_PERSO.map(k => p[k]).join(' ')}`;
export function paletteDepuisTexte(valeur: string, nom: string): PalettePerso | null {
  const c = valeur.match(/#[0-9a-f]{6}\b/gi);
  if (!c || c.length !== 4) return null;
  return palettePropre({ nom, cool: c[0], hot: c[1], warm: c[2], violet: c[3] });
}
