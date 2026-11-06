// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BoutonPostuler } from './BoutonPostuler';
import type { OffreAnalysee } from '../../../shared/types';

afterEach(cleanup);

const offre = (plus: Record<string, unknown> = {}): OffreAnalysee => ({
  id: 'kami-test', origine: 'reelle', titre: 'Animatrice 2D', entreprise: 'Studio', lieu: { ville: 'Paris', pays: 'France', codePays: 'FR' },
  teletravail: 'sur_site', contrat: 'CDI', dureeLibelle: null, experienceLibelle: null,
  datePublication: '2026-11-01', dateCollecte: '2026-11-02T08:00:00Z', description: 'Texte',
  urlOrigine: 'https://studio.test/annonce', sources: [], contacts: [], contactsNote: null,
  analyse: { score: 50, poseCle: false, framesSur24: 12, specialites: [], specialitePrincipale: null, criteres: [], pointsForts: [], manques: [], plafond: null },
  ...plus,
} as unknown as OffreAnalysee);

describe('BoutonPostuler', () => {
  it('ouvre les possibilités immédiates sans rien envoyer, et ouvre la lettre sur demande', () => {
    const onLettre = vi.fn();
    render(<BoutonPostuler offre={offre()} onLettre={onLettre} onGarder={() => {}} />);
    const bouton = screen.getByRole('button', { name: /Postuler/ });
    expect(bouton.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(bouton);
    expect(bouton.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('link', { name: /Candidature officielle/ }).getAttribute('href')).toBe('https://studio.test/annonce');
    expect(screen.getByRole('button', { name: /Copier le lien/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Garder pour plus tard/ })).toBeTruthy();
    // Aucun contact publié : aucune adresse proposée.
    expect(screen.queryByText(/Écrire au contact publié/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Avec ma lettre/ }));
    expect(onLettre).toHaveBeenCalledOnce();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('propose seulement l’e-mail publié, et signale un lien de plateforme non contrôlé', () => {
    render(<BoutonPostuler offre={offre({ urlOrigine: 'https://www.linkedin.com/jobs/view/1', contacts: [{ type: 'email', valeur: 'jobs@studio.test' }] })} onLettre={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Postuler/ }));
    expect(screen.getByRole('link', { name: /Écrire au contact publié/ }).getAttribute('href')).toMatch(/^mailto:jobs@studio\.test\?subject=/);
    expect(screen.getByText(/non contrôlée par la veille/)).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('ne propose pas de lien pour une offre d’exemple', () => {
    render(<BoutonPostuler offre={offre({ origine: 'exemple' })} onLettre={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Postuler/ }));
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button', { name: /Avec ma lettre/ })).toBeTruthy();
  });
});
