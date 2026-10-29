// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { DecorPeint, DUREE_CHASSIS, PLAQUES } from './DecorPeint';
import { MotKami } from './MotKami';

let reduit = false;
const ecouteurs = new Set<() => void>();
function changerReduit(v: boolean) { reduit = v; for (const f of ecouteurs) f(); }
let cache = false;
const frames = new Map<number, FrameRequestCallback>();
let n = 0;

beforeEach(() => {
  vi.useFakeTimers();
  reduit = false; cache = false; frames.clear(); n = 0; ecouteurs.clear();
  vi.stubGlobal('matchMedia', (q: string) => ({
    get matches() { return q.includes('reduced-motion') ? reduit : false; },
    addEventListener: (_: string, f: () => void) => { ecouteurs.add(f); },
    removeEventListener: (_: string, f: () => void) => { ecouteurs.delete(f); },
  }));
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => cache);
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { frames.set(++n, fn); return n; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const bougerPointeur = () => window.dispatchEvent(Object.assign(new MouseEvent('pointermove', { clientX: 900, clientY: 700 }), { pointerType: 'mouse' }));
const jouerImages = (k = 30) => { for (let i = 0; i < k; i++) { const [id, f] = [...frames][0] ?? []; if (!f) return; frames.delete(id!); f(0); } };

const plaques = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('.decor-plaque')];

describe('DecorPeint', () => {
  it('montre la plaque et le plan avant de l’ambiance, sans rien annoncer aux lecteurs d’écran', () => {
    const { container } = render(<DecorPeint ambiance="glace" />);
    const racine = container.querySelector('.decor-peint')!;
    expect(racine.getAttribute('aria-hidden')).toBe('true');
    const imgs = [...container.querySelectorAll('img')].map(i => i.getAttribute('src'));
    expect(imgs.some(s => s?.includes('media/v2/glace.webp'))).toBe(true);
    expect(imgs.some(s => s?.includes('media/v2/glace-avant.webp'))).toBe(true);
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

  it('Bureau : une photographie seule, sans plan avant, sans châssis ni parallaxe', () => {
    const { container, rerender } = render(<DecorPeint ambiance="nuit" />);
    rerender(<DecorPeint ambiance="bureau" />);
    expect(plaques(container)).toHaveLength(1);
    const imgs = [...container.querySelectorAll('img')].map(i => i.getAttribute('src'));
    expect(imgs).toHaveLength(1);
    expect(imgs[0]?.includes('media/v2/bureau.webp')).toBe(true);
    expect(document.documentElement.dataset.decor).toBe('bureau');
    bougerPointeur();
    expect(frames.size).toBe(0);
    rerender(<DecorPeint ambiance="sakura" />);
    expect(plaques(container)).toHaveLength(1);
  });
});

describe('DecorPeint, préférences en cours de session', () => {
  it('en pause, change de décor d’un coup, sans châssis', () => {
    const { container, rerender } = render(<DecorPeint ambiance="nuit" pause />);
    rerender(<DecorPeint ambiance="nexus" pause />);
    expect(plaques(container).map(p => p.dataset.ambiance)).toEqual(['nexus']);
  });

  it('si le mouvement réduit s’active pendant la session, les plans reviennent à zéro et plus aucune image n’est dessinée', () => {
    const { container } = render(<DecorPeint ambiance="nuit" />);
    bougerPointeur(); jouerImages(5);
    const avant = container.querySelector<HTMLElement>('.decor-avant')!;
    expect(avant.style.translate).not.toBe('');
    act(() => changerReduit(true));
    expect(avant.style.translate).toBe('');
    expect(frames.size).toBe(0);
    bougerPointeur();
    expect(frames.size).toBe(0);
  });

  it('si le mouvement réduit s’active pendant un changement de décor, le châssis s’arrête tout de suite', () => {
    const { container, rerender } = render(<DecorPeint ambiance="nuit" />);
    rerender(<DecorPeint ambiance="glace" />);
    expect(plaques(container)).toHaveLength(2);
    act(() => changerReduit(true));
    expect(plaques(container).map(p => p.dataset.ambiance)).toEqual(['glace']);
  });

  it('onglet masqué : l’image en attente est annulée et ne dessine plus', () => {
    const { container } = render(<DecorPeint ambiance="sakura" />);
    bougerPointeur(); jouerImages(3);
    expect(frames.size).toBe(1);
    cache = true; document.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);
    expect(container.querySelector<HTMLElement>('.decor-avant')!.style.translate).toBe('');
  });
});

describe('MotKami', () => {
  it('court="auto" laisse la réduction au CSS', () => {
    const { container } = render(<MotKami court="auto" as="p" />);
    const mot = container.querySelector('.mot-kami')!;
    expect(mot.tagName).toBe('P');
    expect(mot.className).toBe('mot-kami mot-kami--auto');
  });

  it('se lit « Kami » et garde ses quatre pièces décoratives', () => {
    const { container } = render(<MotKami court />);
    const mot = container.querySelector('.mot-kami')!;
    expect(mot.tagName).toBe('H1');
    expect(mot.getAttribute('aria-label')).toBe('Kami');
    expect(mot.className).toContain('mot-kami--court');
    expect(container.querySelectorAll('.mot-kami-piece[aria-hidden="true"]')).toHaveLength(4);
  });
});
