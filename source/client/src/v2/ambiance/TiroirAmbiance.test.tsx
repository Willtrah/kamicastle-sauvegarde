// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TiroirAmbiance, type ReglagesAmbiance } from './TiroirAmbiance';

afterEach(cleanup);

function monter(sur: Partial<ReglagesAmbiance> = {}) {
  const r: ReglagesAmbiance = {
    immersif: true, ambiance: 'nuit', onAmbiance: vi.fn(), sombre: true, onSombre: vi.fn(), pause: false, onPause: vi.fn(),
    son: false, onSon: vi.fn(), presentation: 'immersif', onPresentation: vi.fn(), ...sur,
  };
  render(<TiroirAmbiance {...r} />);
  return r;
}
const ouvrir = () => fireEvent.click(screen.getByRole('button', { name: 'Ambiance' }));

describe('TiroirAmbiance', () => {
  it('s’ouvre en dialogue nommé, met le focus sur la dimension actuelle, se ferme avec Échap et rend le focus au bouton', () => {
    monter({ ambiance: 'glace' });
    const declencheur = screen.getByRole('button', { name: 'Ambiance' });
    declencheur.focus(); ouvrir();
    const dialogue = screen.getByRole('dialog', { name: 'Choisir une dimension' });
    expect(dialogue.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement?.getAttribute('data-ambiance')).toBe('glace');
    expect(declencheur.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(declencheur);
  });

  it('cinq châssis ; survol, toucher et flèches ouvrent l’aperçu sans rien changer ; seul le bouton confirme', () => {
    const r = monter({ pause: true });
    ouvrir();
    const chassis = screen.getAllByRole('radio').filter(x => x.hasAttribute('data-ambiance'));
    expect(chassis.map(x => x.getAttribute('data-ambiance'))).toEqual(['nuit', 'nexus', 'glace', 'sakura', 'bureau']);
    fireEvent.mouseEnter(chassis[3]!);
    fireEvent.click(chassis[3]!);
    fireEvent.keyDown(chassis[3]!, { key: 'ArrowLeft' });
    expect(r.onAmbiance).not.toHaveBeenCalled();
    expect(chassis[2]!.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Entrer dans la Glace' }));
    // En pause : changement immédiat, sans agrandissement, et le portail se ferme.
    expect(r.onAmbiance).toHaveBeenCalledWith('glace');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('entrée animée : le châssis s’agrandit, puis la dimension change et le portail se ferme', () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => setTimeout(() => f(0), 16));
    try {
      const r = monter();
      ouvrir();
      fireEvent.click(screen.getAllByRole('radio').find(x => x.getAttribute('data-ambiance') === 'nexus')!);
      fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le Nexus' }));
      expect(document.querySelector('.pd-entree')).not.toBeNull();
      expect(r.onAmbiance).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(800); });
      expect(r.onAmbiance).toHaveBeenCalledWith('nexus');
      expect(screen.queryByRole('dialog')).toBeNull();
    } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
  });

  it('sur la dimension actuelle, « Rester dans… » ferme sans rejouer d’effet', () => {
    const r = monter({ ambiance: 'sakura' });
    ouvrir();
    fireEvent.click(screen.getByRole('button', { name: 'Rester dans Sakura' }));
    expect(r.onAmbiance).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('garde la pause, le son, le papier clair et les présentations ; le son n’est jamais touché par un changement de décor', () => {
    const r = monter({ pause: true });
    ouvrir();
    fireEvent.click(screen.getByRole('switch', { name: /Décor en pause/ }));
    expect(r.onPause).toHaveBeenCalledWith(false);
    fireEvent.click(screen.getByRole('switch', { name: /Papier clair/ }));
    expect(r.onSombre).toHaveBeenCalledWith(false);
    fireEvent.click(screen.getAllByRole('radio').find(x => x.getAttribute('data-ambiance') === 'nexus')!);
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le Nexus' }));
    expect(r.onSon).not.toHaveBeenCalled();
    ouvrir();
    fireEvent.click(screen.getByRole('switch', { name: /Sons du studio/ }));
    expect(r.onSon).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Lecture simplifiée' }));
    expect(r.onPresentation).toHaveBeenCalledWith('lecture');
    expect(screen.getByRole('link', { name: /Cosmos du 18 octobre/ }).getAttribute('href')).toBe('historique-20261018.html');
    const reglages = screen.getByRole('button', { name: 'Réglages' });
    expect(reglages.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(reglages);
    expect(reglages.getAttribute('aria-expanded')).toBe('true');
  });

  it('hors présentation immersive, n’affiche ni dimensions ni pause, mais garde présentation et son', () => {
    monter({ immersif: false, presentation: 'lecture' });
    ouvrir();
    expect(screen.getByRole('dialog', { name: 'Ambiance' })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: /Nuit/ })).toBeNull();
    expect(screen.queryByRole('switch', { name: /Décor en pause/ })).toBeNull();
    expect(screen.getByRole('switch', { name: /Sons du studio/ })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Actuelle · immersion' })).toBeTruthy();
  });

  it('confine le focus : Tab sur le dernier élément revient au premier', () => {
    monter();
    ouvrir();
    const dialogue = screen.getByRole('dialog');
    const liste = [...dialogue.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, [tabindex]:not([tabindex="-1"])')];
    liste[liste.length - 1]!.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(liste[0]);
  });

  it('Bureau : la bascule de pause est cachée sans toucher au réglage gardé', () => {
    const r = monter({ ambiance: 'bureau', pause: true, pauseApplicable: false });
    ouvrir();
    expect(screen.queryByRole('switch', { name: /Décor en pause/ })).toBeNull();
    expect(r.onPause).not.toHaveBeenCalled();
  });
});
