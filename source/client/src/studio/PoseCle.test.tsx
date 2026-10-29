// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import PoseCle from './PoseCle';
import { Partie, type EtatPartie } from './pose-cle/partie';
import { ecart, IDS } from './pose-cle/rig';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); document.body.replaceChildren(); vi.useRealTimers(); });

function partie() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  document.body.appendChild(svg);
  const etats: EtatPartie[] = [];
  const p = new Partie({ svg, media: '/m/', onEtat: e => etats.push(e), sonActif: () => false, mouvementReduit: () => true, hasard: () => .5, stockage: null });
  const dernier = () => etats[etats.length - 1]!;
  const piece = (id: string) => svg.querySelector<SVGElement>(`.pc-piece[data-id="${id}"]`)!;
  return { p, svg, dernier, piece };
}

describe('Pose clé : une partie', () => {
  it('commence par la pose d’apprentissage : trois pièces au clavier, les autres fixes', () => {
    const { p, dernier, piece } = partie();
    expect(dernier().nomNiveau).toBe('Premiers pas');
    expect(piece('brasD').getAttribute('tabindex')).toBe('0');
    expect(piece('brasG').getAttribute('tabindex')).toBe('-1');
    expect(piece('brasG').getAttribute('aria-disabled')).toBe('true');
    const avant = Number(piece('brasD').getAttribute('aria-valuenow'));
    fireEvent.keyDown(piece('brasD'), { key: 'ArrowRight' });
    expect(Number(piece('brasD').getAttribute('aria-valuenow'))).toBe(avant + 5);
    const fixe = piece('brasG').getAttribute('aria-valuenow');
    fireEvent.keyDown(piece('brasG'), { key: 'ArrowRight' });
    expect(piece('brasG').getAttribute('aria-valuenow')).toBe(fixe);
    expect(piece('brasD').getAttribute('aria-valuetext')).toMatch(/^bras gauche : -?\d+ degrés, (juste|écart \d+ degrés)$/);
    p.detruire();
  });

  it('la scène garde la pose réellement faite, avec son écart', () => {
    const { p, dernier } = partie();
    p.niveauSuivant();
    const cible = p.cibleCourante();
    // Vingt degrés d'écart sur la tête : la pose reste retenue (plus de 80 %), mais elle n'est plus la cible.
    p.poserSurCible({ tete: 20 });
    p.valider(false);
    expect(dernier().bandeau).toBe('Pose retenue');
    expect(dernier().scorePose).toBeGreaterThanOrEqual(80);
    const faite = p.posesFaites()[0]!;
    expect(ecart(faite.tete, cible.tete)).toBeCloseTo(20);
    for (const id of IDS) if (id !== 'tete') expect(faite[id]).toBeCloseTo(cible[id]);
    p.detruire();
  });

  it('Recommencer pendant l’affichage du score annule toute suite en attente', () => {
    const { p, dernier } = partie();
    p.poserSurCible(); p.valider(true);
    expect(dernier().bandeau).toBe('Pose clé !');
    p.recommencer();
    act(() => { vi.advanceTimersByTime(3000); });
    expect(dernier().fin).toBeNull();
    expect(dernier().etape).toBe(0);
    expect(dernier().bandeau).toBeNull();
    p.detruire();
  });

  it('la première pose réussie termine l’apprentissage avec un bilan', () => {
    const { p, dernier } = partie();
    p.poserSurCible(); p.valider(true);
    act(() => { vi.advanceTimersByTime(1400); });
    expect(dernier().fin?.bilan).toMatch(/ta pose/);
    p.detruire();
  });

  it('détruire retire le dessin et toutes les minuteries', () => {
    const { p, svg } = partie();
    p.poserSurCible(); p.valider(true);
    p.detruire();
    expect(svg.childElementCount).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Pose clé : apprentissage et reprises', () => {
  it('valider sans bouger ne réussit pas l’apprentissage ; aligner les trois pièces le réussit', () => {
    const { p, dernier } = partie();
    p.valider(false);
    expect(dernier().scorePose).toBeLessThan(80);
    expect(dernier().bandeau).toBe('Pas encore juste');
    expect(dernier().nbPieces).toBe(3);
    act(() => { vi.advanceTimersByTime(1200); });
    p.poserSurCible(); p.valider(true);
    act(() => { vi.advanceTimersByTime(1400); });
    expect(dernier().fin).not.toBeNull();
    p.detruire();
  });

  it('le mouvement réduit activé pendant la scène l’arrête sur la dernière pose', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); document.body.appendChild(svg);
    let reduit = false;
    const p = new Partie({ svg, media: '/m/', onEtat: () => {}, sonActif: () => false, mouvementReduit: () => reduit, hasard: () => .5, stockage: null });
    p.poserSurCible(); p.valider(true);
    act(() => { vi.advanceTimersByTime(1300 + 3 * 1000 / 12); });
    reduit = true;
    act(() => { vi.advanceTimersByTime(1000 / 12); });
    expect(vi.getTimerCount()).toBe(1); // seule l'horloge d'affichage du temps reste
    p.detruire();
  });
});

describe('PoseCle (composant)', () => {
  it('affiche le jeu, ses dix pièces réglables et ses commandes', () => {
    render(<PoseCle />);
    expect(screen.getByRole('heading', { name: 'Pose clé' })).toBeTruthy();
    expect(screen.getAllByRole('slider')).toHaveLength(10);
    expect(screen.getByRole('button', { name: 'Valider la pose' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Recommencer' })).toBeTruthy();
    // Pas de fantôme fugitif pendant l'apprentissage.
    expect(screen.queryByRole('button', { name: /Fantôme fugitif/ })).toBeNull();
  });
});
