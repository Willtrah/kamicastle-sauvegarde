import { describe, expect, it } from 'vitest';
import { A0, IDS, NIVEAUX, REPOS, absDepuisLocal, articulations, cibleDe, ecart, imagesScene, justesse, local, points, tourner } from './rig';

describe('Pose clé : le pantin', () => {
  it('tourner une pièce entraîne ses enfants sans changer leurs angles locaux (les pièces restent attachées)', () => {
    const A = tourner(REPOS, 'brasD', REPOS.brasD + 40);
    expect(A.brasD).toBeCloseTo(REPOS.brasD + 40);
    expect(local('avbrasD', A)).toBeCloseTo(local('avbrasD', REPOS));
    expect(A.tete).toBe(REPOS.tete);
    const P0 = articulations(REPOS), P1 = articulations(A);
    expect(P1.brasD).toEqual(P0.brasD);
    expect(P1.avbrasD).not.toEqual(P0.avbrasD);
  });

  it('angles locaux et absolus se convertissent sans perte', () => {
    const A = tourner(tourner(REPOS, 'torse', 160), 'tibiaG', -30);
    const L = Object.fromEntries(IDS.map(id => [id, local(id, A)])) as typeof A;
    const B = absDepuisLocal(L);
    for (const id of IDS) expect(B[id]).toBeCloseTo(A[id]);
  });

  it('écart, justesse et points', () => {
    expect(ecart(170, -170)).toBeCloseTo(20);
    expect(justesse(REPOS, REPOS)).toBe(1);
    expect(points(79, 1, true)).toBe(79);
    expect(points(90, 5, false)).toBe(120);
    expect(points(90, 30, true)).toBe(110);
  });

  it('la première pose apprend avec trois pièces seulement, les autres restent au repos', () => {
    const pose = NIVEAUX[0]!.poses[0]!;
    expect(NIVEAUX[0]!.apprendre).toBe(true);
    expect(pose.mobiles).toEqual(['brasD', 'avbrasD', 'tete']);
    for (const id of IDS) if (!pose.mobiles!.includes(id)) expect(pose.a[id]).toBe(A0[id]);
    expect(cibleDe(pose)).toEqual(pose.a);
  });

  it('la scène compte 8 images par intervalle, du repos au repos', () => {
    const imgs = imagesScene([tourner(REPOS, 'brasD', 120)]);
    expect(imgs).toHaveLength(16);
    expect(imgs[0]!.brasD).toBeCloseTo(REPOS.brasD);
  });
});
