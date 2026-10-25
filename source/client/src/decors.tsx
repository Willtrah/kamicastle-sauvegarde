import type { ComponentType } from 'react';
import { FondCinema } from './components/FondCinema';
import { CosmosCanvas } from './components/CosmosCanvas';
import { FondPrairie } from './components/FondPrairie';

/**
 * Le composant de chaque décor. « ciel » devient le jardin filmé ; « cosmos »
 * conserve le ciel Canvas d'origine, disponible depuis L'ambiance.
 * Un décor reçoit `dark` (salle noire ou papier clair) et se dessine en position fixe derrière le site :
 * voir docs/FICHE_TECHNIQUE.md, recette « Un nouveau décor ».
 */
/** L'image de fond (theme.photo), créée par Kami avec Higgsfield : en plein écran, avec un voile pour garder le texte lisible. */
export function FondPhoto({ src, dark }: { src: string; dark: boolean }) {
  return (
    <div className="fond-photo" aria-hidden="true" style={{ backgroundImage: `url("${src.replace(/"/g, '%22')}")` }}>
      <div className={`fond-photo-voile ${dark ? 'est-sombre' : 'est-clair'}`} />
    </div>
  );
}

export const SCENES_DECOR: Record<string, ComponentType<{ dark: boolean }>> = {
  ciel: FondCinema,
  cinema: FondCinema,
  cosmos: CosmosCanvas,
  prairie: FondPrairie,
};
