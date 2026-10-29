/**
 * Offres consultées récemment (dans ce navigateur seulement) : pour retrouver une annonce qui a plu.
 * Rien ne part sur le serveur ; la liste garde les dernières ouvertes, la plus récente d'abord.
 */
export const CLE_CONSULTEES = 'kami-consultees-v1';
export const MAX_CONSULTEES = 6;
export const EVENEMENT_CONSULTEES = 'kami-consultees';

export interface Consultee { id: string; le: number }

export function lireConsultees(): Consultee[] {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_CONSULTEES) ?? '[]') as unknown;
    if (!Array.isArray(brut)) return [];
    return brut
      .filter((x): x is Consultee => Boolean(x) && typeof (x as Consultee).id === 'string' && typeof (x as Consultee).le === 'number')
      .slice(0, MAX_CONSULTEES);
  } catch {
    return [];
  }
}

/** Note l'ouverture d'une offre : elle passe en tête, sans doublon. */
export function noterConsultee(id: string, maintenant = Date.now()): Consultee[] {
  if (!id) return lireConsultees();
  const liste = [{ id, le: maintenant }, ...lireConsultees().filter(c => c.id !== id)].slice(0, MAX_CONSULTEES);
  try {
    localStorage.setItem(CLE_CONSULTEES, JSON.stringify(liste));
  } catch { /* stockage indisponible : la liste vit le temps de la page */ }
  try { window.dispatchEvent(new CustomEvent(EVENEMENT_CONSULTEES)); } catch { /* sans fenêtre */ }
  return liste;
}

/** « vue à l'instant », « vue il y a 12 min », « vue hier »… */
export function depuisQuand(le: number, maintenant = Date.now()): string {
  const min = Math.max(0, Math.round((maintenant - le) / 60000));
  if (min < 1) return 'vue à l’instant';
  if (min < 60) return `vue il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `vue il y a ${h} h`;
  const j = Math.floor(h / 24);
  return j === 1 ? 'vue hier' : `vue il y a ${j} jours`;
}
