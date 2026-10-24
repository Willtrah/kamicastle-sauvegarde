/**
 * Les décors derrière tout le site (theme.fond). Ajouter un décor : une ligne ici, un composant dans
 * client/src/components/ et une ligne dans SCENES_DECOR (client/src/decors.tsx). Aucun script du serveur à toucher :
 * le serveur accepte tout identifiant de cette forme, et Kami peut ensuite le poser elle-même.
 * Voir docs/FICHE_TECHNIQUE.md, recette « Un nouveau décor ».
 */
export interface Decor { id: string; nom: string; mot: string; puces: readonly string[] }

export const DECORS: readonly Decor[] = [
  { id: 'ciel', nom: 'Ciel étoilé', mot: 'Le décor d’origine', puces: ['#0e152d', '#7c8cff', '#f8f3ff'] },
  { id: 'prairie', nom: 'Prairie dessinée', mot: 'Herbe et arbres en papier découpé', puces: ['#1f4d2b', '#6fae4a', '#f2c46b'] },
];

/** Forme d'un identifiant de décor (même règle que chambre/api.php). */
export const RE_DECOR = /^[a-z0-9][a-z0-9-]{0,29}$/;
export const estDecor = (id: unknown): id is string => typeof id === 'string' && DECORS.some(d => d.id === id);
export const nomDecor = (id: string): string => DECORS.find(d => d.id === id)?.nom ?? id;
