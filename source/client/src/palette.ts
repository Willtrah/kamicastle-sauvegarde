import { VARIABLES_PERSO, variablesPalette, type PalettePerso } from '../../shared/palette-perso';

/**
 * Pose sur toute la page les couleurs d'une palette sur mesure (ou les retire avec `null`).
 * `clair` : le site est affiché sur papier clair (les couleurs de texte y sont plus profondes).
 */
export function appliquerPalettePerso(p: PalettePerso | null, clair: boolean): void {
  const s = document.documentElement.style;
  for (const k of VARIABLES_PERSO) s.removeProperty(k);
  if (!p) return;
  for (const [k, v] of Object.entries(variablesPalette(p, clair))) s.setProperty(k, v);
}
