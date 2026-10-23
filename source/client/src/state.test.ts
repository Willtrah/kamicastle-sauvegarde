import { expect, it } from 'vitest';
import { lireEtat, ecrireEtat, etatVide, avecStatut } from './state';
import { preparerImport } from '../../shared/import-manuel';
it('état persistant et changement de statut sans envoi', () => {
  let contenu = ''; const storage = { getItem: () => contenu || null, setItem: (_:string, s:string) => { contenu = s; } };
  ecrireEtat(storage, avecStatut(etatVide(), 'id-test', 'postule')); expect(lireEtat(storage).etat.statuts['id-test']).toBe('postule');
});
it('préserve le stockage corrompu et propage un quota dépassé', () => {
  expect(lireEtat({ getItem: () => '{cassé' }).erreur).not.toBeNull();
  expect(() => ecrireEtat({ setItem: () => { throw new Error('quota'); } }, etatVide())).toThrow('quota');
});
it('import local : aucun contact deviné, HTTP(S), publication inconnue', () => {
  const o = preparerImport({ titre:'Animatrice cut-out', entreprise:'Studio', url:'https://studio.invalid/jobs/1', texte:'Poste animation cut-out avec Harmony à Paris. CDD, pas de télétravail.' }, '2026-10-07T10:00:00Z');
  expect(o.origine).toBe('import_manuel'); expect(o.contacts).toEqual([]); expect(o.teletravail).toBe('sur_site'); expect(o.datePublication).toBeNull(); expect(o.lieu.ville).toBe('Paris');
  expect(() => preparerImport({ titre:'Test', entreprise:'', url:'javascript:alert(1)', texte:'Texte annoncé'.repeat(4) }, '2026-10-07')).toThrow();
});
