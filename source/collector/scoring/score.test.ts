import { describe, expect, it } from 'vitest';
import { profil } from '../../shared/profil-joanna';
import { exemples } from '../../shared/exemples';
import { analyserOffre } from './score';
import { detecterContrat, detecterTeletravail, extraireContacts } from './extraire';

describe('score explicable fondé sur le CV', () => {
  it.each(exemples.offres)('$titre : déterministe, borné et expliqué', o => {
    const a = analyserOffre(o, profil);
    expect(a).toEqual(analyserOffre(o, profil));
    expect(a.score).toBeGreaterThanOrEqual(0); expect(a.score).toBeLessThanOrEqual(100);
    expect(a.criteres.map(c => c.max)).toEqual([40, 25, 15, 10, 10]);
    expect(a.criteres.every(c => c.notes.length && c.points >= 0 && c.points <= c.max)).toBe(true);
    if (!a.plafond) expect(a.score).toBe(a.criteres.reduce((s, c) => s + c.points, 0));
    expect(a.framesSur24).toBe(Math.round(a.score / 100 * 24));
  });
  it('ne prête aucun logiciel de mapping au profil', () => {
    const a = analyserOffre(exemples.offres[2]!, profil);
    expect(a.manques.map(m => m.terme)).toEqual(expect.arrayContaining(['MadMapper', 'Resolume', 'calage de vidéoprojecteurs']));
    expect(a.pointsForts).not.toContain('MadMapper');
  });
  it('ne prétend pas avoir Storyboard Pro parce que Harmony est connu', () => {
    expect(analyserOffre(exemples.offres[5]!, profil).manques.map(m => m.terme)).toContain('Toon Boom Storyboard Pro');
  });
  it('UV mapping ne transforme pas une offre 3D en mapping vidéo', () => {
    const a = analyserOffre(exemples.offres[11]!, profil);
    expect(a.specialites).not.toContain('video_mapping'); expect(a.score).toBeLessThanOrEqual(25);
  });
  it('un métreur poseur du bâtiment n’est pas un poseur d’animation', () => {
    const batiment = analyserOffre({ ...exemples.offres[0]!, titre: 'Métreur Poseur futur Chef d’équipe H/F (67)',
      description: 'Métreur Poseur futur Chef d’équipe de Menuiseries en Rénovation. Installer les produits : fenêtres, volets, portes de garage.' }, profil);
    expect(batiment.specialites).not.toContain('layout_posing'); expect(batiment.poseCle).toBe(false);
    const animation = analyserOffre({ ...exemples.offres[0]!, titre: 'Poseur / Poseuse (H/F)', description: 'Poses de personnages pour une série 2D.' }, profil);
    expect(animation.specialites).toContain('layout_posing');
  });
  it('un layout de circuits intégrés n’est pas un layout d’animation', () => {
    const puce = analyserOffre({ ...exemples.offres[0]!, titre: 'Senior IC Layout Lead — Floorplan to Tape-out',
      description: 'Lead analog IC layout for power management chips, DRC and LVS clean.' }, profil);
    expect(puce.specialites).not.toContain('layout_posing'); expect(puce.poseCle).toBe(false);
    const animation = analyserOffre({ ...exemples.offres[0]!, titre: 'Layout Artist', description: 'Character layout for a 2D animated series.' }, profil);
    expect(animation.specialites).toContain('layout_posing');
  });
  it('ne déduit pas de niveau courant ni de durée future', () => {
    const a = analyserOffre(exemples.offres[5]!, profil);
    expect(a.manques.some(m => m.categorie === 'experience')).toBe(true);
    const b = analyserOffre({ ...exemples.offres[0]!, description: 'Animation cut-out, français courant requis.' }, profil);
    expect(b.criteres.find(c => c.cle === 'langues')!.points).toBe(5);
    expect(profil.specialites.cut_out_2d.mois_experience_estimes).toBeNull();
  });
  it('pondération configurable et plafond mot exclu', () => {
    const p = structuredClone(profil); p.score.poids.logiciels = 50;
    const a = analyserOffre(exemples.offres[0]!, p);
    expect(a.score).toBe(Math.round(a.criteres.reduce((s,c) => s+c.points, 0) / 125 * 100));
    p.preferences.exclure_mots = ['cut-out']; expect(analyserOffre(exemples.offres[0]!, p).score).toBeLessThanOrEqual(10);
  });
});
describe('extraction conservative', () => {
  it('Stage et absence de télétravail', () => { expect(detecterContrat('Stage')).toBe('Stage'); expect(detecterTeletravail('Pas de télétravail')).toBe('sur_site'); });
  it('aucun contact deviné et uniquement les valeurs du texte', () => {
    expect(extraireContacts('Studio sans contact')).toEqual([]);
    expect(extraireContacts('Contact : test@example.invalid, 01 23 45 67 89')).toEqual([
      { type: 'email', valeur: 'test@example.invalid' }, { type: 'telephone', valeur: '01 23 45 67 89' },
    ]);
  });
});
