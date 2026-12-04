/**
 * Les décors derrière tout le site (theme.fond). Ajouter un décor : une ligne ici, un composant dans
 * client/src/components/ et une ligne dans SCENES_DECOR (client/src/decors.tsx). Aucun script du serveur à toucher :
 * le serveur accepte tout identifiant de cette forme, et Kami peut ensuite le poser elle-même.
 * Voir docs/FICHE_TECHNIQUE.md, recette « Un nouveau décor ».
 */
export interface Decor { id: string; nom: string; mot: string; puces: readonly string[] }

export const DECORS: readonly Decor[] = [
  { id: 'ciel', nom: 'Jardin de papier', mot: 'Le nouveau ciel cinématographique', puces: ['#0e152d', '#7c8cff', '#f8f3ff'] },
  { id: 'cinema', nom: 'Cinéma de papier', mot: 'Paysage miniature vivant', puces: ['#241c3a', '#b7a2cf', '#e9dbf2'] },
  { id: 'cosmos', nom: 'Ciel étoilé classique', mot: 'Les étoiles dessinées du premier observatoire', puces: ['#0e152d', '#7c8cff', '#f8f3ff'] },
  { id: 'prairie', nom: 'Prairie dessinée', mot: 'Herbe et arbres en papier découpé', puces: ['#1f4d2b', '#6fae4a', '#f2c46b'] },
  // L'image de fond (theme.photo) : créée par Kami avec Higgsfield. Sans image posée, c'est le ciel étoilé.
  { id: 'photo', nom: 'Image de Kami', mot: 'La dernière image mise en fond', puces: ['#1b2a3a', '#8fb6d9', '#f4e3c3'] },
];

/** Forme d'un identifiant de décor (même règle que chambre/api.php). */
export const RE_DECOR = /^[a-z0-9][a-z0-9-]{0,29}$/;
export const estDecor = (id: unknown): id is string => typeof id === 'string' && DECORS.some(d => d.id === id);
export const nomDecor = (id: string): string => DECORS.find(d => d.id === id)?.nom ?? id;
