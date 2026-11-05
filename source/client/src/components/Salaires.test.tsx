// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { RepereOffre, Salaires } from './Salaires';
import type { OffreAnalysee } from '../../../shared/types';

afterEach(cleanup);

type Lieu = { ville: string; pays: string; codePays: string };
const PARIS: Lieu = { ville: 'Paris', pays: 'France', codePays: 'FR' };
const LONDRES: Lieu = { ville: 'London', pays: 'Royaume-Uni', codePays: 'GB' };
const LOS_ANGELES: Lieu = { ville: 'Los Angeles', pays: 'États-Unis', codePays: 'US' };

const offre = (id: string, titre: string, description: string, specialites: string[] = ['cut_out_2d'], origine = 'reelle', lieu: Lieu = PARIS, plus: Record<string, unknown> = {}): OffreAnalysee => ({
  id, origine, titre, entreprise: `Studio ${id}`, lieu,
  teletravail: 'sur_site', contrat: 'CDI', dureeLibelle: null, experienceLibelle: null,
  datePublication: '2026-11-01', dateCollecte: '2026-11-02T08:00:00Z', description,
  urlOrigine: 'https://exemple.test/annonce', sources: [{ sourceId: 's', nom: 'Source', url: 'https://exemple.test/', vuLe: '2026-11-02' }],
  contacts: [], contactsNote: null,
  analyse: { score: 50, poseCle: false, framesSur24: 12, specialites, specialitePrincipale: specialites[0] ?? null, criteres: [], pointsForts: [], manques: [], plafond: null },
  ...plus,
} as unknown as OffreAnalysee);

const offres = [
  offre('jour', 'Animator, 2D', 'Salaire : 150 à 160 € brut/jour, selon expérience'),
  offre('livres', 'Junior 2D Animator', 'Pay: £540 - £600 p/w (£28,080 - £31,200 per annum)', ['cut_out_2d'], 'reelle', LONDRES),
  offre('heure', 'Illustrator', 'Pay: $50.00 per hour', [], 'reelle', LOS_ANGELES),
  offre('profil', 'Character Designer', 'Rémunération selon profil.'),
  offre('rien', 'Storyboarder', 'Une belle équipe.'),
  offre('exemple', '[EXEMPLE] Animatrice', 'Salaire : 90 000 € brut par an', ['cut_out_2d'], 'exemple'),
];
const plat = (s: string | null | undefined) => (s ?? '').replace(/[  ]/g, ' ');
const ordre = (racine: HTMLElement) => [...racine.querySelectorAll('.salaire-titre')].map(e => e.textContent);
const ligneDe = (racine: HTMLElement, titre: string) => [...racine.querySelectorAll('.salaire')].find(li => li.querySelector('.salaire-titre')?.textContent === titre)!;
const chiffre = (terme: string) => plat(screen.getByText(terme, { selector: 'dt' }).nextElementSibling?.textContent);

describe('Salaires', () => {
  it('classe les salaires publiés du plus élevé au moins élevé, puis l’inverse, sans les exemples', () => {
    const { container } = render(<Salaires offres={offres} />);
    expect(ordre(container)).toEqual(['Illustrator', 'Junior 2D Animator', 'Animator, 2D']);
    fireEvent.click(screen.getByRole('button', { name: 'Moins élevé d’abord' }));
    expect(ordre(container)).toEqual(['Animator, 2D', 'Junior 2D Animator', 'Illustrator']);
  });

  it('résume en chiffres clés : combien publient un salaire, la médiane, le plus élevé, le SMIC faute de médiane française', () => {
    render(<Salaires offres={offres} />);
    expect(chiffre('Salaires publiés')).toBe('3 sur 5');
    expect(chiffre('Salaire médian')).toMatch(/^\d\d \d{3} € par an$/);
    expect(chiffre('Le plus élevé')).toMatch(/^\d\d \d{3} € par an$/);
    // Une seule annonce française chiffrée : pas de médiane, le SMIC sert de repère.
    expect(screen.queryByText('Médiane en France')).toBeNull();
    expect(chiffre('SMIC en France')).toBe('22 404 € brut par an');
  });

  it('donne la médiane française à partir de trois salaires', () => {
    const lyon = offre('lyon', 'Layout Artist', 'Salaire : 2 300 € brut par mois');
    const nantes = offre('nantes', 'Storyboarder confirmé', 'Salaire : 36 000 € brut par an');
    render(<Salaires offres={[...offres, lyon, nantes]} />);
    expect(chiffre('Salaires publiés')).toBe('5 sur 7');
    // 150 à 160 € par jour : 32 700 à 34 900 € par an (équivalents arrondis à la centaine), milieu 33 800 €, entre 27 600 et 36 000 €.
    expect(chiffre('Médiane en France')).toBe('33 800 € par an');
  });

  it('montre le montant de l’annonce, son équivalent annuel et sa phrase d’origine', () => {
    const { container } = render(<Salaires offres={offres} />);
    const ligne = ligneDe(container, 'Junior 2D Animator');
    expect(plat(ligne.textContent)).toContain('28 080 à 31 200 £ par an');
    expect(plat(ligne.textContent)).toContain('soit environ 33 700 à 37 400 € par an');
    expect(ligne.querySelector('summary')?.textContent).toBe('Phrase de l’annonce');
    expect(ligne.querySelector('blockquote')?.textContent).toContain('£28,080 - £31,200 per annum');
    expect(ligne.querySelector('a')?.getAttribute('href')).toBe('#offre/livres');
  });

  it('situe un salaire français par rapport au minimum de la convention de l’animation, pas un salaire étranger', () => {
    const { container } = render(<Salaires offres={offres} />);
    expect(plat(ligneDe(container, 'Animator, 2D').querySelector('.salaire-repere-texte')?.textContent)).toBe('15 % au-dessus du minimum conventionnel d’animateur');
    expect(ligneDe(container, 'Junior 2D Animator').querySelector('.salaire-repere-texte')).toBeNull();
  });

  it('lit le champ salaire rempli sur le site d’annonces, et dit d’où vient le montant', () => {
    const champ = offre('ashby', '2D Rigger', 'Rejoins notre équipe de rigging.', ['cut_out_2d'], 'reelle', LONDRES,
      { salairePublie: { min: 45000, max: 60000, devise: 'EUR', periode: 'an', texte: null, source: 'Ashby' } });
    const { container } = render(<Salaires offres={[...offres, champ]} />);
    expect(ordre(container)).toEqual(['Illustrator', '2D Rigger', 'Junior 2D Animator', 'Animator, 2D']);
    const ligne = ligneDe(container, '2D Rigger');
    expect(plat(ligne.querySelector('.salaire-montant')?.textContent)).toBe('45 000 à 60 000 € par an');
    expect(ligne.querySelector('summary')?.textContent).toBe('Champ salaire d’Ashby');
    expect(ligne.querySelector('.salaire-champ-note')).toBeTruthy();
  });

  it('nomme la fiche de l’annonce quand le montant vient de ses données, et le situe par rapport au minimum mensuel', () => {
    const fiche = offre('fiche', 'Layout Artist', 'Studio à Lyon.', ['cut_out_2d'], 'reelle', PARIS,
      { salairePublie: { min: 2300, max: 2300, devise: 'EUR', periode: 'mois', texte: null, source: 'fiche de l’annonce' } });
    const { container } = render(<Salaires offres={[fiche]} />);
    const ligne = ligneDe(container, 'Layout Artist');
    expect(ligne.querySelector('summary')?.textContent).toBe('Champ salaire de la fiche de l’annonce');
    expect(plat(ligne.querySelector('.salaire-repere-texte')?.textContent)).toBe('2 % au-dessus du minimum conventionnel de dessinateur layout');
  });

  it('liste les salaires non indiqués avec ce que l’annonce en dit et le minimum officiel du poste', () => {
    render(<Salaires offres={offres} />);
    const sans = screen.getByRole('region', { name: /Salaires non indiqués/ });
    expect(within(sans).getByRole('link', { name: 'Character Designer' })).toBeTruthy();
    expect(within(sans).getByText('Selon profil ou expérience')).toBeTruthy();
    const story = within(sans).getByRole('link', { name: 'Storyboarder' }).closest('li')!;
    expect(plat(story.querySelector('.salaires-note-repere')?.textContent)).toBe('Minimum conventionnel de storyboarder : 795,09 € brut par semaine');
    expect(within(sans).queryByText(/Animatrice/)).toBeNull();
  });

  it('se limite aux spécialités de Joanna sur demande', () => {
    const { container } = render(<Salaires offres={offres} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mes spécialités' }));
    expect(ordre(container)).toEqual(['Junior 2D Animator', 'Animator, 2D']);
  });

  it('filtre par lieu : France, Europe ou partout', () => {
    const { container } = render(<Salaires offres={offres} />);
    fireEvent.click(screen.getByRole('button', { name: 'France' }));
    expect(ordre(container)).toEqual(['Animator, 2D']);
    fireEvent.click(screen.getByRole('button', { name: 'Europe' }));
    expect(ordre(container)).toEqual(['Junior 2D Animator', 'Animator, 2D']);
    fireEvent.click(screen.getByRole('button', { name: 'Partout' }));
    expect(ordre(container)).toEqual(['Illustrator', 'Junior 2D Animator', 'Animator, 2D']);
  });

  it('ajoute les annonces passées sur demande, marquées à revérifier et hors des chiffres clés', () => {
    const archives = [offre('ancienne', 'Animateur 2D', 'Salaire : 2 400 € brut par mois')];
    const { container } = render(<Salaires offres={offres} archives={archives} />);
    expect(ordre(container)).not.toContain('Animateur 2D');
    fireEvent.click(screen.getByLabelText(/Ajouter les annonces passées/));
    expect(ordre(container)).toEqual(['Illustrator', 'Junior 2D Animator', 'Animator, 2D', 'Animateur 2D']);
    expect(ligneDe(container, 'Animateur 2D').textContent).toContain('Annonce passée, à revérifier');
    expect(chiffre('Salaires publiés')).toBe('3 sur 5');
  });

  it('donne les repères officiels avec leur source', () => {
    render(<Salaires offres={offres} />);
    const reperes = screen.getByRole('region', { name: 'Repères officiels en France' });
    const smic = within(reperes).getByText('SMIC, pour un temps plein de 35 h').closest('li')!;
    expect(plat(smic.textContent)).toContain('1 867,02 € brut par mois');
    expect(within(smic).getByRole('link', { name: 'service-public.gouv.fr' }).getAttribute('href')).toContain('service-public.gouv.fr');
    const stage = within(reperes).getByText('Gratification minimale d’un stage de plus de deux mois').closest('li')!;
    expect(plat(stage.textContent)).toContain('4,50 € de l’heure');
    expect(stage.textContent).not.toContain('brut');
  });
});

describe('RepereOffre', () => {
  it('situe le salaire d’une annonce française par rapport à son minimum officiel', () => {
    const { container } = render(<RepereOffre offre={offres[0]!} />);
    expect(plat(container.textContent)).toBe('15 % au-dessus du minimum conventionnel d’animateur (135,22 € brut par jour). Voir les repères');
    expect(screen.getByRole('link', { name: 'Voir les repères' }).getAttribute('href')).toBe('#salaires');
  });

  it('donne le minimum quand l’annonce ne chiffre rien, la gratification pour un stage, et se tait hors de France', () => {
    const { container, rerender } = render(<RepereOffre offre={offres[4]!} />);
    expect(plat(container.textContent)).toContain('Repère : minimum conventionnel de storyboarder, 795,09 € brut par semaine.');
    rerender(<RepereOffre offre={offre('stage', 'Stagiaire animation 2D', 'Stage de six mois.', ['cut_out_2d'], 'reelle', PARIS, { contrat: 'Stage' })} />);
    expect(plat(container.textContent)).toContain('Repère : minimum légal de gratification de stage, 4,50 € de l’heure.');
    rerender(<RepereOffre offre={offres[1]!} />);
    expect(container.textContent).toBe('');
  });
});
