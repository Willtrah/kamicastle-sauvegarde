import test from 'node:test';
import assert from 'node:assert/strict';
import { simuler, sonder } from './moteur-genesis-v.mjs';
import { creerFait, lireFait, profiler } from './passerelle.mjs';

test('échec, indice de DK, succès et relecture du patron historique', () => {
  assert.equal(creerFait(simuler, 0, 185), null);
  const cap = sonder(0, 185);
  const fait = creerFait(simuler, cap.angle, cap.force);
  assert.ok(fait);
  assert.deepEqual(lireFait(JSON.stringify(fait), simuler), fait);
  const vol = simuler(fait.angle, fait.force);
  const profil = profiler(vol.points);
  assert.equal(profil.length, 6);
  assert.deepEqual(profil[0], vol.points[0]);
  assert.ok(Math.hypot(profil.at(-1).x-vol.points.at(-1).x, profil.at(-1).y-vol.points.at(-1).y) < 1e-8);
  assert.deepEqual(profiler(simuler(fait.angle, fait.force).points), profil);
});
test('les entrées inconnues, hors limites et les faux succès sont refusés', () => {
  const f = creerFait(simuler, 6, 185);
  assert.equal(lireFait(null, simuler), null);
  for (const variante of [{version:2}, {cle:'autre'}, {angle:0}, {force:999}, {angle:'6'}])
    assert.throws(() => lireFait(JSON.stringify({...f,...variante}), simuler));
  assert.throws(() => lireFait(' '.repeat(513), simuler));
});
test('le découpage par longueur conserve des pas égaux sur une ligne irrégulièrement échantillonnée', () => {
  assert.deepEqual(profiler([{x:0,y:0},{x:1,y:0},{x:10,y:0}], 2), [{x:0,y:0},{x:5,y:0},{x:10,y:0}]);
});
