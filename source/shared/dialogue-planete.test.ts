import { expect, it } from 'vitest';
import { exemples } from './exemples';
import { analyserOffre } from '../collector/scoring/score';
import { profil } from './profil-joanna';
import { chercher, comprendre, reponse, resume, type Resultat } from './dialogue-planete';

// Fixtures fictives des tests (jamais affichées sur le site).
const offres = exemples.offres.map(o => ({ ...o, analyse: analyserOffre(o, profil) }));
const ids = (r: Resultat[]) => r.map(x => x.offre.id);

it('comprend un métier, une ville et un contrat', () => {
  const d = comprendre('Je veux du cut-out à Paris en CDI');
  expect(d.criteres.map(c => c.cle)).toEqual(['specialite:cut_out_2d', 'lieu:ville:paris', 'contrat:CDI']);
  expect(resume(d)).toBe('cut-out, Paris, CDI');
});

it('repère les négations sans les étendre au reste de la phrase', () => {
  const d = comprendre('pas de 3D, plutôt de la 2D à Lyon');
  expect(d.criteres.find(c => c.cle === 'metier:3d')?.negatif).toBe(true);
  expect(d.criteres.find(c => c.cle === 'metier:2d')?.negatif).toBe(false);
  expect(d.criteres.some(c => c.cle === 'lieu:ville:lyon' && !c.negatif)).toBe(true);
});

it('précise la demande précédente, ou repart de zéro', () => {
  const a = comprendre('du layout à Paris');
  const b = comprendre('et plutôt en Belgique', a);
  expect(b.criteres.map(c => c.cle)).toEqual(['specialite:layout_posing', 'lieu:pays:BE']);
  const c = comprendre('cut-out', b);
  expect(c.criteres.map(x => x.cle)).toEqual(['specialite:cut_out_2d']);
  const d = comprendre('en télétravail', c);
  expect(d.criteres.map(x => x.cle)).toEqual(['specialite:cut_out_2d', 'distance:distance']);
});

it('« montre-moi tout » revient à toutes les offres', () => {
  expect(comprendre('montre-moi tout').tout).toBe(true);
  expect(reponse(chercher(offres, comprendre('montre-moi tout')))).toBe('Voici toutes les offres (12).');
});

it('met en premier l’offre qui coche tout', () => {
  const r = chercher(offres, comprendre('layout à Paris en CDI'));
  expect(ids(r.complets)).toEqual(['exemple-6']);
  expect(reponse(r)).toBe('1 annonce pour « layout / posing, Paris, CDI ».');
  expect(reponse(r, true)).toContain('En tête : Studio Cadre (fictif), Paris.');
});

it('vidéo mapping en télétravail : l’offre à distance', () => {
  const r = chercher(offres, comprendre('vidéo mapping en télétravail'));
  expect(ids(r.complets)).toEqual(['exemple-7']);
});

it('écarte ce qui est refusé', () => {
  const r = chercher(offres, comprendre('animation sans 3D'));
  expect(ids(r.complets)).not.toContain('exemple-12');
  expect(r.complets.length).toBeGreaterThan(3);
});

it('propose les plus proches quand rien ne coche tout', () => {
  const r = chercher(offres, comprendre('vidéo mapping à Bruxelles en CDI'));
  expect(r.complets).toHaveLength(0);
  expect(r.proches.length).toBeGreaterThan(0);
  expect(reponse(r)).toContain('plus proches');
  expect(r.proches[0]!.manques.length).toBeGreaterThan(0);
});

it('signale un mot introuvable sans bloquer la réponse', () => {
  const r = chercher(offres, comprendre('cut-out zorglub'));
  expect(r.inconnus).toEqual(['zorglub']);
  expect(r.complets.length).toBeGreaterThan(0);
  expect(reponse(r)).toContain('« zorglub »');
});

it('dit quand elle n’a pas compris', () => {
  expect(reponse(chercher(offres, comprendre('je veux')))).toContain('pas compris');
});

it('trouve un logiciel, et l’anglais aussi', () => {
  expect(ids(chercher(offres, comprendre('avec Moho')).complets)).toEqual(['exemple-8']);
  const r = chercher(offres, comprendre('remote 2D animator'));
  expect(ids(r.complets)).toEqual(expect.arrayContaining(['exemple-7', 'exemple-4']));
  expect(ids(chercher(offres, comprendre('2D animator full remote')).complets)).toEqual(['exemple-7']);
});

it('« ce qui me correspond le mieux » suit le score du profil', () => {
  const r = chercher(offres, comprendre('qu’est-ce qui me correspond le mieux ?'));
  const meilleur = [...offres].sort((a, b) => b.analyse.score - a.analyse.score)[0]!;
  expect((r.complets[0] ?? r.proches[0])?.offre.id).toBe(meilleur.id);
});

it('« Roubaix ou Lille » se lit comme un « ou »', () => {
  const d = comprendre('Je cherche du layout posing en CDD à Roubaix ou Lille');
  expect(resume(d)).toBe('layout / posing, CDD, Roubaix ou Lille');
  expect(ids(chercher(offres, d).complets)).toEqual(['exemple-2']);
});

it('ne confond ni « UV mapping » ni « Storyboard Pro » avec un métier', () => {
  expect(ids(chercher(offres, comprendre('vidéo mapping en CDI')).proches)).not.toContain('exemple-12');
  expect(ids(chercher(offres, comprendre('un poste de storyboard')).complets)).not.toContain('exemple-6');
});

it('« storyboard ou layout » : l’un ou l’autre', () => {
  const d = comprendre('storyboard ou layout, sans 3D');
  const [a, b] = d.criteres;
  expect(a?.groupe).toBeDefined();
  expect(a?.groupe).toBe(b?.groupe);
  expect(resume(d)).toBe('storyboard ou layout / posing, sans 3D');
  expect(ids(chercher(offres, d).complets)).toEqual(expect.arrayContaining(['exemple-2', 'exemple-6', 'exemple-9']));
});

it('une question de classement repart de zéro, sauf « parmi celles-ci »', () => {
  const avant = comprendre('du cut-out');
  expect(comprendre('qu’est-ce qui me correspond le mieux ?', avant).criteres.map(c => c.cle)).toEqual(['profil']);
  expect(comprendre('parmi celles-ci, lesquelles me correspondent le mieux ?', avant).criteres.map(c => c.cle)).toEqual(['specialite:cut_out_2d', 'profil']);
});

it('une offre en télétravail complet convient « à distance »', () => {
  const r = chercher(offres, comprendre('animation à Paris'));
  const distance = r.complets.find(x => x.offre.id === 'exemple-7');
  expect(distance?.trouves.map(c => c.libelle)).toContain('Paris : à distance');
});
