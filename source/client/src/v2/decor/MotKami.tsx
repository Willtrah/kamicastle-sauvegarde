import type { CSSProperties } from 'react';
import './mot-kami.css';

/**
 * Le mot Kami en pièces de papier : chaque lettre est tenue par une attache parisienne en laiton
 * et se met en pose une seule fois, à 12 images par seconde, avec un pivot propre.
 * `court` : version réduite en hauteur ; `court="auto"` la prend seulement sous 700 px, par CSS,
 * sans lire la largeur de la fenêtre en JavaScript.
 * Le texte reste lisible par les lecteurs d'écran (« Kami »), les pièces sont décoratives.
 */
const LETTRES: { l: string; r0: number; r1: number; px: string; py: string; d: number }[] = [
  { l: 'K', r0: -24, r1: -3, px: '30%', py: '22%', d: 0.05 },
  { l: 'a', r0: 20, r1: 2, px: '50%', py: '30%', d: 0.2 },
  { l: 'm', r0: -14, r1: -1, px: '50%', py: '28%', d: 0.32 },
  { l: 'i', r0: 28, r1: 7, px: '50%', py: '86%', d: 0.45 },
];

export function MotKami({ court = false, as: Balise = 'h1' }: { court?: boolean | 'auto'; as?: 'h1' | 'p' | 'span' }) {
  return (
    <Balise className={`mot-kami${court === 'auto' ? ' mot-kami--auto' : court ? ' mot-kami--court' : ''}`} aria-label="Kami">
      {LETTRES.map(({ l, r0, r1, px, py, d }) => (
        <span key={l} className="mot-kami-piece" aria-hidden="true"
          style={{ '--r0': `${r0}deg`, '--r1': `${r1}deg`, '--px': px, '--py': py, '--d': `${d}s` } as CSSProperties}>
          {l}<i />
        </span>
      ))}
    </Balise>
  );
}
