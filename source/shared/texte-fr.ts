/**
 * Petites règles d'écriture partagées : titres en casse de phrase, « à Paris / en Estonie / au Luxembourg »,
 * pourcentages avec espace insécable. La direction artistique demande la casse de phrase et la typographie française.
 */

/** Sigles qui restent en capitales quand on remet un titre en casse de phrase. */
const SIGLES = new Set(['H', 'F', '2D', '3D', 'VFX', 'FX', 'CG', 'CGI', 'UI', 'UX', 'RPG', 'AAA', 'VR', 'AR', 'XR', 'TV', 'CDI', 'CDD', 'CDDU', 'DA', 'II', 'III', 'IV']);

/** « 2D CONCEPT DESIGN ARTIST » → « 2D concept design artist » ; un titre déjà en casse mixte ne bouge pas. */
export function casseTitre(t: string): string {
  const lettres = t.replace(/[^\p{L}]/gu, '');
  if (lettres.length < 4 || lettres !== lettres.toUpperCase()) return t;
  let premier = true;
  return t.split(/(\s+|[-/,()&])/).map(m => {
    if (!/\p{L}/u.test(m)) return m;
    if (SIGLES.has(m.toUpperCase()) || /\d/.test(m)) { premier = false; return m.toUpperCase(); }
    const bas = m.toLocaleLowerCase('fr-FR');
    if (premier) { premier = false; return bas.charAt(0).toLocaleUpperCase('fr-FR') + bas.slice(1); }
    return bas;
  }).join('');
}

const AU = new Set(['Luxembourg', 'Portugal', 'Danemark', 'Royaume-Uni', 'Canada', 'Japon', 'Brésil', 'Mexique', 'Maroc', 'Sénégal', 'Chili', 'Pérou', 'Liechtenstein', 'Monténégro']);
const AUX = new Set(['Pays-Bas', 'États-Unis', 'Émirats arabes unis', 'Philippines']);

/** Où se trouve une annonce, dans une phrase : « à Paris », « en Estonie », « au Luxembourg », « à distance ». */
export function dansLieu(lieu: { ville?: string | null; pays?: string | null }, teletravail?: string): string {
  if (lieu.ville) return `à ${lieu.ville}`;
  if (teletravail === 'total') return 'à distance';
  const p = lieu.pays?.trim();
  if (!p) return '';
  if (AUX.has(p)) return `aux ${p}`;
  if (AU.has(p)) return `au ${p}`;
  return `en ${p}`;
}

/** « 75 % » avec espace insécable. */
export const pourcent = (n: number) => `${Math.round(n)} %`;

/** Typographie française : espace insécable dans les guillemets, espace fine avant « : ? ! ; », insécable avant %. */
export function typo(s: string): string {
  return s.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ ([:?!;])/g, '\u202f$1').replace(/ %/g, '\u00a0%');
}
