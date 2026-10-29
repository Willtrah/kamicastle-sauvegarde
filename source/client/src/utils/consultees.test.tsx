// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import type { OffreAnalysee } from '../../../shared/types';
import { CLE_CONSULTEES, depuisQuand, lireConsultees, MAX_CONSULTEES, noterConsultee } from './consultees';
import Igloo from '../components/Igloo';

class Preference extends EventTarget { matches = false; }
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => new Preference());
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  // Pas de WebGL dans jsdom : l'igloo passe en repli, l'étagère « Vues récemment » doit rester là.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const offre = (id: string, entreprise: string): OffreAnalysee => ({
  id, titre: `Animateur 2D chez ${entreprise}`, entreprise, origine: 'reelle',
  lieu: { ville: 'Paris', pays: 'France' }, dateCollecte: '2026-10-28T08:00:00Z', contacts: [],
} as unknown as OffreAnalysee);

describe('Offres vues récemment', () => {
  it('la dernière ouverte passe en tête, sans doublon, et la liste reste courte', () => {
    for (let i = 0; i < MAX_CONSULTEES + 3; i++) noterConsultee(`o${i}`, 1000 + i);
    noterConsultee('o4', 5000);
    const ids = lireConsultees().map(c => c.id);
    expect(ids[0]).toBe('o4');
    expect(ids).toHaveLength(MAX_CONSULTEES);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('un stockage abîmé ne casse rien', () => {
    localStorage.setItem(CLE_CONSULTEES, '{pas du json');
    expect(lireConsultees()).toEqual([]);
    localStorage.setItem(CLE_CONSULTEES, JSON.stringify([{ id: 'a', le: 1 }, { id: 3 }, null]));
    expect(lireConsultees()).toEqual([{ id: 'a', le: 1 }]);
  });

  it('dit depuis quand, en français', () => {
    const t = Date.UTC(2026, 9, 29, 12);
    expect(depuisQuand(t, t + 20_000)).toBe('vue à l’instant');
    expect(depuisQuand(t, t + 12 * 60_000)).toBe('vue il y a 12 min');
    expect(depuisQuand(t, t + 3 * 3_600_000)).toBe('vue il y a 3 h');
    expect(depuisQuand(t, t + 30 * 3_600_000)).toBe('vue hier');
    expect(depuisQuand(t, t + 4 * 86_400_000)).toBe('vue il y a 4 jours');
  });

  it("l'igloo range les offres ouvertes dans « Vues récemment », avec un lien direct", () => {
    const offres = [offre('a', 'Studio Ours'), offre('b', 'Folimage'), offre('c', 'Xilam')];
    noterConsultee('a', Date.now() - 60_000);
    noterConsultee('inconnue');
    noterConsultee('c');
    const { container } = render(<Igloo offres={offres} depuisVisite={null} />);
    const liens = [...container.querySelectorAll<HTMLAnchorElement>('.igloo-vues .igloo-brique')];
    // La plus récente d'abord ; une offre qui n'est plus dans la veille n'apparaît pas.
    expect(liens.map(a => a.getAttribute('href'))).toEqual(['#offre/c', '#offre/a']);
    expect(liens[0]!.textContent).toContain('Xilam');
    expect(container.querySelector('.igloo-vues')?.getAttribute('aria-label')).toBe('Offres vues récemment');
    act(() => { noterConsultee('b'); });
    expect(container.querySelectorAll('.igloo-vues .igloo-brique')[0]?.getAttribute('href')).toBe('#offre/b');
  });

  it("sans offre ouverte, pas d'étagère vide", () => {
    const { container } = render(<Igloo offres={[offre('a', 'Studio Ours')]} depuisVisite={null} />);
    expect(container.querySelector('.igloo-vues')).toBeNull();
  });
});
