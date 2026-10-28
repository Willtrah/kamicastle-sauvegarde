// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { DecorPeint, DUREE_CHASSIS, PLAQUES } from './DecorPeint';
import { MotKami } from './MotKami';

let reduit = false;
const frames = new Map<number, FrameRequestCallback>();
let n = 0;

beforeEach(() => {
  vi.useFakeTimers();
  reduit = false; frames.clear(); n = 0;
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduced-motion') ? reduit : false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { frames.set(++n, fn); return n; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const plaques = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('.decor-plaque')];

describe('DecorPeint', () => {
  it('montre la plaque et le plan avant de l’ambiance, sans rien annoncer aux lecteurs d’écran', () => {
    const { container } = render(<DecorPeint ambiance="glace" />);
    const racine = container.querySelector('.decor-peint')!;
    expect(racine.getAttribute('aria-hidden')).toBe('true');
    const imgs = [...container.querySelectorAll('img')].map(i => i.getAttribute('src'));
    expect(imgs.some(s => s?.endsWith('media/v2/glace.webp'))).toBe(true);
    expect(imgs.some(s => s?.endsWith('media/v2/glace-avant.webp'))).toBe(true);
  });

  it('expose lumière, accent et ombre de l’ambiance sur la racine du document, et les retire au démontage', () => {
    const { unmount } = render(<DecorPeint ambiance="nexus" />);
    const s = document.documentElement.style;
    expect(s.getPropertyValue('--decor-lumiere')).toBe(PLAQUES.nexus.lumiere);
    expect(s.getPropertyValue('--decor-ombre')).toBe(PLAQUES.nexus.ombre);
    expect(document.documentElement.dataset.decor).toBe('nexus');
    unmount();
    expect(s.getPropertyValue('--decor-lumiere')).toBe('');
    expect(document.documentElement.dataset.decor).toBeUndefined();
  });

  it('change de décor comme un châssis : deux plaques pendant la transition, une seule ensuite', () => {
    const { container, rerender } = render(<DecorPeint ambiance="nuit" />);
    rerender(<DecorPeint ambiance="sakura" />);
    const pendant = plaques(container);
    expect(pendant.map(p => p.className)).toEqual(['decor-plaque decor-plaque--sort', 'decor-plaque decor-plaque--entre']);
    expect(pendant.map(p => p.dataset.ambiance)).toEqual(['nuit', 'sakura']);
    act(() => { vi.advanceTimersByTime(DUREE_CHASSIS); });
    const apres = plaques(container);
    expect(apres).toHaveLength(1);
    expect(apres[0]?.dataset.ambiance).toBe('sakura');
    expect(apres[0]?.className).toContain('decor-plaque--stable');
  });

  it('en mouvement réduit, change de décor d’un coup et ne suit pas le pointeur', () => {
    reduit = true;
    const { container, rerender } = render(<DecorPeint ambiance="nuit" />);
    rerender(<DecorPeint ambiance="glace" />);
    expect(plaques(container)).toHaveLength(1);
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10 }));
    expect(frames.size).toBe(0);
  });

  it('en pause, ne lance aucune image d’animation', () => {
    render(<DecorPeint ambiance="nuit" pause />);
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10 }));
    expect(frames.size).toBe(0);
  });
});

describe('MotKami', () => {
  it('se lit « Kami » et garde ses quatre pièces décoratives', () => {
    const { container } = render(<MotKami court />);
    const mot = container.querySelector('.mot-kami')!;
    expect(mot.tagName).toBe('H1');
    expect(mot.getAttribute('aria-label')).toBe('Kami');
    expect(mot.className).toContain('mot-kami--court');
    expect(container.querySelectorAll('.mot-kami-piece[aria-hidden="true"]')).toHaveLength(4);
  });
});
