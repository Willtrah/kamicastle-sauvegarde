import type { ComponentType } from 'react';
import { FondPrairie } from './components/FondPrairie';

/**
 * Le composant de chaque décor (sauf « ciel », le ciel étoilé d'origine dessiné par CosmosCanvas).
 * Un décor reçoit `dark` (salle noire ou papier clair) et se dessine en position fixe derrière le site :
 * voir docs/FICHE_TECHNIQUE.md, recette « Un nouveau décor ».
 */
export const SCENES_DECOR: Record<string, ComponentType<{ dark: boolean }>> = {
  prairie: FondPrairie,
};
