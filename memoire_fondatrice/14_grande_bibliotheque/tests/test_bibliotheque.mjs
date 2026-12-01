import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  sdRoundBox,
  roundBoxSurfaceNormal,
  refract3D,
  fresnelSchlick,
  dispersionEtas,
} from '../ouvrages/01_liquid_glass/glass-engine.mjs';
import { validateLibraryIntegrity, searchTechniques, loadBook } from '../gate_of_babylon.mjs';
import { readBookmark, writeBookmark, clearBookmark } from '../ouvrages/01_liquid_glass/liseuse.mjs';
import { runIncrementalBatch } from '../pipeline_bibliotheque.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BIBLIO_DIR = path.resolve(HERE, '..');

// 1. Mathématiques optiques pures (glass-engine.mjs)
assert.ok(sdRoundBox(0, 0, 100, 50, 20) < 0, 'centre du rectangle est intérieur');
assert.ok(sdRoundBox(120, 0, 100, 50, 20) > 0, 'point lointain est extérieur');

const centerNorm = roundBoxSurfaceNormal(0, 0, 100, 60, 20, 20, 1);
assert.equal(centerNorm.inside, true);
assert.equal(centerNorm.nx, 0);
assert.equal(centerNorm.ny, 0);
assert.equal(centerNorm.nz, 1, 'centre plat sans déformation');

const bevelNorm = roundBoxSurfaceNormal(96, 0, 100, 60, 20, 20, 1);
assert.equal(bevelNorm.inside, true);
assert.ok(bevelNorm.nx > 0.2, 'normale inclinée sur le biseau droit');

const refr = refract3D(0, 0, -1, bevelNorm.nx, bevelNorm.ny, bevelNorm.nz, 1 / 1.52);
assert.equal(refr.tir, false);
assert.ok(Math.abs(Math.hypot(refr.rx, refr.ry, refr.rz) - 1) < 1e-6, 'rayon réfracté unitaire');

const tir = refract3D(0.95, 0, -0.3122, 0, 0, 1, 1.8);
assert.equal(tir.tir, true, 'réflexion totale interne détectée pour angle rasant');

assert.ok(fresnelSchlick(0, 0.04) === 1, 'Fresnel = 1 en incidence rasante');
assert.ok(Math.abs(fresnelSchlick(1, 0.04) - 0.04) < 1e-9, 'Fresnel = F0 en incidence normale');

const etas = dispersionEtas(1.52, 0.5);
assert.ok(etas.r > etas.g && etas.g > etas.b, 'dispersion RGB ordonnée (eta = 1/n)');

// 2. Intégrité Gate of Babylon
const integrity = validateLibraryIntegrity();
assert.equal(integrity.ok, true, 'Intégrité index : ' + integrity.errors.join('; '));
assert.ok(searchTechniques('snell').length >= 1);
const book = loadBook('01-liquid-glass');
assert.equal(book.chapitres.length, 6);

// 3. Reprise checkpoint marque-page (y compris stockage refusé)
assert.equal(readBookmark(null).savedOk, false);
assert.equal(writeBookmark({ page: 3, mode: 'reader', level: 2 }, null), false);
const mem = new Map();
const fakeStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
  removeItem: (k) => mem.delete(k),
};
assert.equal(writeBookmark({ page: 4, mode: 'reader', level: 2 }, fakeStorage), true);
const r = readBookmark(fakeStorage);
assert.equal(r.page, 4);
assert.equal(r.level, 2);
clearBookmark(fakeStorage);
assert.equal(readBookmark(fakeStorage).page, 0);

// 4. Pipeline incrémental sur le manifeste réel des 105 vidéos
const manifest105Path = path.resolve(BIBLIO_DIR, '../07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json');
const manifest105 = JSON.parse(fs.readFileSync(manifest105Path, 'utf8'));
const b1 = runIncrementalBatch(manifest105, null, { batchSize: 30 });
assert.equal(b1.done, false);
let cp = b1.checkpoint;
while (true) {
  const step = runIncrementalBatch(manifest105, cp, { batchSize: 30 });
  cp = step.checkpoint;
  if (step.done) break;
}
assert.equal(cp.cursor, manifest105.length);
assert.ok(cp.duplicates.some((d) => d.id === 'res_003' || d.id === 'res_002'), 'doublon res_002/res_003 détecté automatiquement');
const idemp = runIncrementalBatch(manifest105, cp, { batchSize: 30 });
assert.equal(idemp.processedNow, 0);
assert.equal(idemp.done, true);

// 5. HTML autonome sans URL externe
const standalone = fs.readFileSync(path.join(BIBLIO_DIR, 'ouvrages/01_liquid_glass/Ouvrage_01_Liquid_Glass.html'), 'utf8');
assert.ok(!/https?:\/\/cdn/i.test(standalone), 'Aucune dépendance CDN externe dans le HTML autonome');

console.log('ALL_BIBLIOTHEQUE_UNIT_TESTS_OK', {
  integrity,
  pipeline_unique: Object.values(cp.by_shelf).reduce((a, b) => a + b.length, 0),
  pipeline_duplicates: cp.duplicates.length,
});
