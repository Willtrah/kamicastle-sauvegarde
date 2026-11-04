/**
 * Sobriété graphique (demande du propriétaire, 4 novembre 2026 : « ça rame de ouf sur mon Redmi Note 11,
 * allège intelligemment », sans détruire la qualité).
 *
 * Mesures du 4 novembre (écran 393 × 873 à 2,75, comme le Redmi Note 11) : la toile du ciel en plein écran
 * à 2 pixels par point et le verre dépoli des fiches posé sur ce ciel animé coûtaient l'essentiel de chaque
 * image ; le calcul JavaScript restait minoritaire. On garde donc le même rendu, mais avec moins de pixels
 * et d'images là où l'appareil peine :
 *
 * - « riche » : ordinateur à l'aise. Réglages d'origine, rien ne change.
 * - « fluide » : téléphone ou tablette (pointeur tactile), ou ordinateur mesuré lent. Toiles décoratives à
 *   1,25 pixel par point (au lieu de 2 : le ciel est flou par nature), scènes à 1,5, décor à 24 images par
 *   seconde au plus, figurants (étoiles, pétales, signes) à 60 %, décor figé pendant le défilement du doigt,
 *   fiches sans flou d'arrière-plan mais aussi lisibles (fond plus dense, voir sobriete.css).
 * - « sobre » : appareil encore lent en « fluide » (mesuré). En plus : plus aucun flou d'arrière-plan,
 *   figurants à 45 %, décor à 20 images par seconde, scènes à 1,25.
 *
 * Le niveau mesuré est retenu quinze jours (`kami-fluidite-v1`), puis remesuré ; `?fluidite=riche|fluide|sobre`
 * dans l'adresse le fixe à la main (utile pour comparer, ou pour revenir en arrière).
 */
export type NiveauGraphique = 'riche' | 'fluide' | 'sobre';

const CLE = 'kami-fluidite-v1';
const ORDRE: NiveauGraphique[] = ['riche', 'fluide', 'sobre'];
const valide = (v: unknown): v is NiveauGraphique => v === 'riche' || v === 'fluide' || v === 'sobre';

function tactile(): boolean {
  try { return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; } catch { return false; }
}

const QUINZE_JOURS = 15 * 24 * 3600 * 1000;
/** Valeur retenue : « niveau|manuel » (choisi dans l'adresse) ou « niveau|date » (mesuré, oublié après 15 jours). */
function lireRetenu(): { v: NiveauGraphique; manuel: boolean } | null {
  try {
    const demande = new URLSearchParams(location.search).get('fluidite');
    if (valide(demande)) { localStorage.setItem(CLE, `${demande}|manuel`); return { v: demande, manuel: true }; }
    const [v, quand] = (localStorage.getItem(CLE) || '').split('|');
    if (!valide(v)) return null;
    if (quand === 'manuel') return { v, manuel: true };
    const date = Number(quand);
    if (!Number.isFinite(date) || Date.now() - date > QUINZE_JOURS) { localStorage.removeItem(CLE); return null; }
    return { v, manuel: false };
  } catch { return null; }
}

let manuel = false;
function calculer(): NiveauGraphique {
  const base: NiveauGraphique = tactile() ? 'fluide' : 'riche';
  const retenu = lireRetenu();
  if (!retenu) return base;
  // Un choix manuel l'emporte toujours (et n'est plus remesuré) ; un niveau mesuré ne remonte jamais au-dessus
  // de la base de l'appareil.
  if (retenu.manuel) { manuel = true; return retenu.v; }
  return ORDRE.indexOf(retenu.v) > ORDRE.indexOf(base) ? retenu.v : base;
}

let niveau: NiveauGraphique = typeof window === 'undefined' ? 'riche' : calculer();

export function niveauGraphique(): NiveauGraphique { return niveau; }

/** Pixels par point des toiles décoratives (ciels, pluies, pétales). */
export function dprDecor(max = 2): number {
  const d = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
  const plafond = niveau === 'riche' ? max : niveau === 'fluide' ? Math.min(max, 1.25) : 1;
  return Math.min(d, plafond);
}

/** Pixels par point des scènes où l'on regarde un personnage (planète Kami, igloo, astrolabe). */
export function dprScene(max = 2): number {
  const d = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
  const plafond = niveau === 'riche' ? max : niveau === 'fluide' ? Math.min(max, 1.5) : Math.min(max, 1.25);
  return Math.min(d, plafond);
}

/** Images par seconde au plus pour un décor. */
export function ipsDecor(ips: number): number {
  return niveau === 'riche' ? ips : Math.min(ips, niveau === 'fluide' ? 24 : 20);
}

/** Images par seconde au plus pour une scène (personnage en mouvement : un peu plus généreux). */
export function ipsScene(ips: number): number {
  return niveau === 'riche' ? ips : Math.min(ips, niveau === 'fluide' ? 30 : 24);
}

/** Intervalle minimal entre deux images (ms), avec une marge pour ne pas sauter une image sur deux. */
export const pasDecor = (ips: number) => 1000 / ipsDecor(ips) - 2;
export const pasScene = (ips: number) => 1000 / ipsScene(ips) - 2;

/** Nombre de figurants (étoiles, pétales, signes…) : le décor reste peuplé, avec moins d'éléments à dessiner. */
export function partDecor(n: number): number {
  if (niveau === 'riche') return n;
  return Math.max(1, Math.round(n * (niveau === 'fluide' ? 0.6 : 0.45)));
}

let finDefilement = 0;
/** Vrai pendant un défilement (et 160 ms après) hors niveau riche : les décors gardent leur dernière image. */
export function enDefilement(now: number = performance.now()): boolean {
  return niveau !== 'riche' && now < finDefilement;
}

function appliquer() {
  try { document.documentElement.dataset.fluidite = niveau; } catch { /* sans document */ }
}

function descendre() {
  const i = ORDRE.indexOf(niveau);
  if (i >= ORDRE.length - 1) return;
  niveau = ORDRE[i + 1]!;
  try { localStorage.setItem(CLE, `${niveau}|${Date.now()}`); } catch { /* préférence en mémoire */ }
  appliquer();
  // Les toiles relisent leurs pixels par point à « resize » : le nouveau niveau s'applique sans recharger.
  window.dispatchEvent(new Event('resize'));
  window.dispatchEvent(new CustomEvent('kami-fluidite', { detail: niveau }));
}

let demarre = false;
/**
 * À appeler une fois, avant le premier rendu. Pose `data-fluidite` sur <html>, écoute le défilement et mesure
 * la fluidité réelle quelques secondes après l'ouverture : si les images dépassent 24 ms (moins de 42 images
 * par seconde) en médiane, on descend d'un niveau, et ce choix est retenu pour les visites suivantes.
 */
export function demarrerSobriete(): void {
  if (demarre || typeof window === 'undefined') return;
  demarre = true;
  appliquer();
  const defile = () => { finDefilement = performance.now() + 160; };
  window.addEventListener('scroll', defile, { passive: true, capture: true });
  window.addEventListener('touchmove', defile, { passive: true });
  window.addEventListener('wheel', defile, { passive: true });

  let reduit = false;
  try { reduit = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* sans media */ }
  if (reduit || manuel || typeof requestAnimationFrame !== 'function') return;

  // Deux mesures au plus par visite : à 3,5 s puis, si l'on est descendu, de nouveau 4 s plus tard.
  let mesures = 0;
  const mesurer = () => {
    if (document.hidden || niveau === 'sobre' || mesures >= 2) return;
    mesures++;
    const ecarts: number[] = [];
    let precedent = 0;
    const fin = performance.now() + 2500;
    const image = (t: number) => {
      if (precedent) ecarts.push(t - precedent);
      precedent = t;
      if (t < fin && !document.hidden) { requestAnimationFrame(image); return; }
      if (ecarts.length < 20 || document.hidden) return;
      ecarts.sort((a, b) => a - b);
      const mediane = ecarts[Math.floor(ecarts.length / 2)]!;
      if (mediane > 24) { descendre(); window.setTimeout(mesurer, 4000); }
    };
    requestAnimationFrame(image);
  };
  window.setTimeout(mesurer, 3500);
}
