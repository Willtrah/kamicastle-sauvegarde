// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Salaires } from './Salaires';
import type { OffreAnalysee } from '../../../shared/types';

afterEach(cleanup);

const offre = (id: string, titre: string, description: string, specialites: string[] = ['cut_out_2d'], origine = 'reelle'): OffreAnalysee => ({
  id, origine, titre, entreprise: `Studio ${id}`, lieu: { ville: 'Paris', pays: 'France', codePays: 'FR' },
  teletravail: 'sur_site', contrat: 'CDI', dureeLibelle: null, experienceLibelle: null,
  datePublication: '2026-11-01', dateCollecte: '2026-11-02T08:00:00Z', description,
  urlOrigine: 'https://exemple.test/annonce', sources: [{ sourceId: 's', nom: 'Source', url: 'https://exemple.test/', vuLe: '2026-11-02' }],
  contacts: [], contactsNote: null,
  analyse: { score: 50, poseCle: false, framesSur24: 12, specialites, specialitePrincipale: specialites[0] ?? null, criteres: [], pointsForts: [], manques: [], plafond: null },
} as unknown as OffreAnalysee);

const offres = [
  offre('jour', 'Animator, 2D', 'Salaire : 150 à 160 € brut/jour, selon expérience'),
  offre('livres', 'Junior 2D Animator', 'Pay: £540 - £600 p/w (£28,080 - £31,200 per annum)'),
  offre('heure', 'Illustrator', 'Pay: $50.00 per hour', []),
  offre('profil', 'Character Designer', 'Rémunération selon profil.'),
  offre('rien', 'Storyboarder', 'Une belle équipe.'),
  offre('exemple', '[EXEMPLE] Animatrice', 'Salaire : 90 000 € brut par an', ['cut_out_2d'], 'exemple'),
];
const plat = (s: string | null | undefined) => (s ?? '').replace(/[  ]/g, ' ');
const ordre = (racine: HTMLElement) => [...racine.querySelectorAll('.salaire-titre')].map(e => e.textContent);

describe('Salaires', () => {
  it('classe les salaires publiés du plus élevé au moins élevé, puis l’inverse, sans les exemples', () => {
    const { container } = render(<Salaires offres={offres} />);
    expect(ordre(container)).toEqual(['Illustrator', 'Junior 2D Animator', 'Animator, 2D']);
    fireEvent.click(screen.getByRole('button', { name: 'Moins élevé d’abord' }));
    expect(ordre(container)).toEqual(['Animator, 2D', 'Junior 2D Animator', 'Illustrator']);
  });

  it('montre le montant de l’annonce, son équivalent annuel et sa phrase d’origine', () => {
    const { container } = render(<Salaires offres={offres} />);
    const ligne = [...container.querySelectorAll('.salaire')].find(li => li.textContent?.includes('Junior 2D Animator'))!;
    expect(plat(ligne.textContent)).toContain('28 080 à 31 200 £ par an');
    expect(plat(ligne.textContent)).toContain('soit environ 33 700 à 37 400 € par an');
    expect(ligne.querySelector('blockquote')?.textContent).toContain('£28,080 - £31,200 per annum');
    expect(ligne.querySelector('a')?.getAttribute('href')).toBe('#offre/livres');
  });

  it('liste les salaires non indiqués avec ce que l’annonce en dit', () => {
    render(<Salaires offres={offres} />);
    const sans = screen.getByRole('region', { name: /Salaires non indiqués/ });
    expect(within(sans).getByRole('link', { name: 'Character Designer' })).toBeTruthy();
    expect(within(sans).getByText('Selon profil ou expérience')).toBeTruthy();
    expect(within(sans).getByRole('link', { name: 'Storyboarder' })).toBeTruthy();
    expect(within(sans).queryByText(/Animatrice/)).toBeNull();
  });

  it('se limite aux spécialités de Joanna sur demande', () => {
    const { container } = render(<Salaires offres={offres} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mes spécialités' }));
    expect(ordre(container)).toEqual(['Junior 2D Animator', 'Animator, 2D']);
  });
});
