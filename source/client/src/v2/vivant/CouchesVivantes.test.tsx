// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CouchesVivantes } from './CouchesVivantes';
import type { AmbianceDecor } from '../decor/DecorPeint';

class Preference extends EventTarget { matches = false; }

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => new Preference());
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  // Pas de moteur de dessin dans jsdom : les toiles se montent, sans rien peindre.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const monter = (ambiance: AmbianceDecor, sur: { pause?: boolean; suspendu?: boolean; gel?: boolean; ouvertureNexus?: boolean } = {}) =>
  render(<CouchesVivantes ambiance={ambiance} pause={sur.pause ?? false} suspendu={sur.suspendu ?? false} dark gel={sur.gel ?? false}
    ouvertureNexus={sur.ouvertureNexus ?? false} etiquettes={[]} />);

const fond = (c: HTMLElement) => c.querySelector('.couches-vivantes')!;
const avant = (c: HTMLElement) => c.querySelector('.couches-avant')!;

describe('CouchesVivantes : le fond derrière, le geste devant', () => {
  it('Glace : la vidéo reste au fond ; le gel, la vitre givrée et les cristaux du curseur sont au premier plan', () => {
    const { container } = monter('glace', { gel: true });
    expect(fond(container).querySelector('.fond-cinema')).not.toBeNull();
    expect(fond(container).querySelector('[data-frost]')).toBeNull();
    expect(avant(container).querySelector('[data-frost="dendrites"]')).not.toBeNull();
    expect(avant(container).querySelector('[data-frost="wake"]')).not.toBeNull();
    // Pendant l'entrée, la superposition de gel est en mode « gel » (au-dessus des fiches).
    expect(avant(container).querySelector('.kaguya-frost-overlay.is-freezing')).not.toBeNull();
  });

  it('le premier plan ne crée aucun contexte d\'empilement (ses niveaux d\'origine passent devant .shell)', () => {
    const { container } = monter('glace');
    const enveloppe = avant(container);
    // Pas de z-index ni d'isolation posés en ligne : le style vient de verre-vivant.css (display: contents).
    expect((enveloppe as HTMLElement).style.zIndex).toBe('');
    expect(fond(container).contains(enveloppe)).toBe(false);
  });

  it('Sakura : le paysage derrière, les koï, pétales proches et lucioles sur une toile au premier plan', () => {
    const { container } = monter('sakura');
    const paysage = avant(container).querySelector('.eden-sakura-canvas') as HTMLCanvasElement;
    const devant = avant(container).querySelector('[data-vivant="sakura-avant"]') as HTMLCanvasElement;
    expect(paysage.style.zIndex).toBe('0');
    expect(devant.style.zIndex).toBe('12');
    expect(devant.style.pointerEvents).toBe('none');
  });

  it('Étoiles filantes : le cosmos au fond, l\'étoile du clic au premier plan', () => {
    const { container } = monter('nuit');
    expect(fond(container).querySelector('canvas')).not.toBeNull();
    expect(avant(container).querySelector('[data-vivant="etoiles-avant"]')).not.toBeNull();
  });

  it('Nexus : le ciel au fond, l\'ouverture du portail au premier plan', () => {
    const { container } = monter('nexus', { ouvertureNexus: true });
    expect(fond(container).querySelector('canvas')).not.toBeNull();
    expect(avant(container).querySelector('.nexus-portal-overlay.is-activating')).not.toBeNull();
    expect(avant(container).querySelector('[data-vivant="nexus-avant"]')).not.toBeNull();
  });

  it('pause, portail ouvert ou Bureau : rien n\'est monté, ni devant ni derrière', () => {
    for (const [a, sur] of [['glace', { pause: true, gel: true }], ['sakura', { suspendu: true }], ['bureau', {}]] as const) {
      const { container, unmount } = monter(a, sur);
      expect(container.innerHTML).toBe('');
      unmount();
    }
  });
});
