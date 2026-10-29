// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
  it('s’ouvre en dialogue nommé, met le focus sur le décor choisi, se ferme avec Échap et rend le focus au bouton', () => {
    monter({ ambiance: 'glace' });
    const declencheur = screen.getByRole('button', { name: 'Ambiance' });
    declencheur.focus(); ouvrir();
    const dialogue = screen.getByRole('dialog', { name: 'Ambiance' });
    expect(dialogue.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement?.getAttribute('data-ambiance')).toBe('glace');
    expect(declencheur.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(declencheur);
  });

  it('propose cinq décors exclusifs, Bureau compris ; un choix appelle onAmbiance, les flèches passent au suivant', () => {
    const r = monter();
    ouvrir();
    const radios = screen.getAllByRole('radio').filter(x => x.hasAttribute('data-ambiance'));
    expect(radios.map(x => x.getAttribute('data-ambiance'))).toEqual(['nuit', 'nexus', 'glace', 'sakura', 'bureau']);
    expect(radios.filter(x => x.getAttribute('aria-checked') === 'true')).toHaveLength(1);
    fireEvent.click(screen.getByRole('radio', { name: /Sakura/ }));
    expect(r.onAmbiance).toHaveBeenCalledWith('sakura');
    fireEvent.keyDown(radios[0]!, { key: 'ArrowRight' });
    expect(r.onAmbiance).toHaveBeenLastCalledWith('nexus');
    fireEvent.keyDown(radios[0]!, { key: 'ArrowLeft' });
    expect(r.onAmbiance).toHaveBeenLastCalledWith('bureau');
  });

  it('garde la pause, le son, le papier clair et les présentations ; le son n’est jamais touché par un changement de décor', () => {
    const r = monter();
    ouvrir();
    fireEvent.click(screen.getByRole('switch', { name: /Décor en pause/ }));
    expect(r.onPause).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('switch', { name: /Papier clair/ }));
    expect(r.onSombre).toHaveBeenCalledWith(false);
    fireEvent.click(screen.getByRole('radio', { name: /Nexus/ }));
    expect(r.onSon).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('switch', { name: /Sons du studio/ }));
    expect(r.onSon).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Lecture simplifiée' }));
    expect(r.onPresentation).toHaveBeenCalledWith('lecture');
    expect(screen.getByRole('link', { name: /Cosmos du 18 octobre/ }).getAttribute('href')).toBe('historique-20261018.html');
  });

  it('hors présentation immersive, n’affiche ni décors ni pause, mais garde présentation et son', () => {
    monter({ immersif: false, presentation: 'lecture' });
    ouvrir();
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
