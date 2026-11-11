// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { ChateauPapier } from './ChateauPapier';

describe('ChateauPapier', () => {
  afterEach(() => {
    cleanup();
  });

  it('affiche le titre, la table d’animation et les 5 portes du château', () => {
    render(<ChateauPapier />);

    expect(screen.getByText('Le Château de Papier')).toBeDefined();
    expect(screen.getByText(/Pop-up d’animation cut-out sur table lumineuse/)).toBeDefined();

    // Vérifier les 5 portes dans la navigation
    expect(screen.getByText('Le Pont-Levis (Veille)')).toBeDefined();
    expect(screen.getByText('L’Atelier d’Animation')).toBeDefined();
    expect(screen.getByText('Le Mur des Œuvres')).toBeDefined();
    expect(screen.getByText('L’Observatoire des Salaires')).toBeDefined();
    expect(screen.getByText('Le Donjon Secret')).toBeDefined();
  });

  it('change la porte active au survol d’une carte', () => {
    render(<ChateauPapier />);

    const carteAtelier = screen.getByText('L’Atelier d’Animation').closest('a');
    expect(carteAtelier).toBeDefined();

    fireEvent.mouseEnter(carteAtelier!);
    expect(carteAtelier?.classList.contains('active')).toBe(true);

    const carteSalaires = screen.getByText('L’Observatoire des Salaires').closest('a');
    fireEvent.mouseEnter(carteSalaires!);
    expect(carteSalaires?.classList.contains('active')).toBe(true);
  });
});
