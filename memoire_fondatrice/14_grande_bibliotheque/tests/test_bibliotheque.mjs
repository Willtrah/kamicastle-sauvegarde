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
import {
  clampDt,
  wrapAngularDistance,
  stepSpringOrbit,
  projectOrbitPlanet,
  generateRadialShards,
  computeShardDispersion,
  createInkSpine,
  stepInkSpine,
  sampleBloomParticle,
  computePaperFoldState,
  estimateInfinityRamMB,
  estimateCascadeCost,
} from '../ouvrages/02_atlas_threejs_intelligences/atlas-engine.mjs';
import { validateLibraryIntegrity, searchTechniques, loadBook } from '../gate_of_babylon.mjs';
import { readBookmark, writeBookmark, clearBookmark } from '../ouvrages/01_liquid_glass/liseuse.mjs';
import { readAtlasBookmark, writeAtlasBookmark, clearAtlasBookmark } from '../ouvrages/02_atlas_threejs_intelligences/liseuse.mjs';
import { readForgeBookmark, writeForgeBookmark, clearForgeBookmark } from '../ouvrages/03_forge_3d_vfx_cinematique/liseuse.mjs';
import {
  hash2D,
  fbm2D,
  terrainHeight2D,
  deriveNormalFromHeight,
  deriveRoughnessFromHeight,
  retimeFrame24To120,
  flipbookCellUV,
  stepNyoiboExtension,
  resolveCircleAabb,
  spotlightAttenuation,
  stepBreathStamina,
  sampleHorrorWalkBob,
  validateGlbContainerHeader,
} from '../ouvrages/03_forge_3d_vfx_cinematique/forge3d-engine.mjs';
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

// 2. Intégrité Gate of Babylon (Ouvrages 01 + 02 + 03)
const integrity = validateLibraryIntegrity();
assert.equal(integrity.ok, true, 'Intégrité index : ' + integrity.errors.join('; '));
assert.equal(integrity.ouvrages, 3, 'Ouvrages 01, 02 et 03 enregistrés');
assert.ok(searchTechniques('snell').length >= 1);
assert.ok(searchTechniques('orbitwell').length >= 1);
assert.ok(searchTechniques('vgpu').length >= 1);
assert.ok(searchTechniques('britannia').length >= 1);
assert.ok(searchTechniques('nyoibo').length >= 1);
assert.ok(searchTechniques('kiwi').length >= 1);
const book = loadBook('01-liquid-glass');
assert.equal(book.chapitres.length, 6);
const book02 = loadBook('02-atlas-3d-et-intelligences');
assert.equal(book02.chapitres.length, 5);
assert.ok(book02.sources.length >= 9);
const book03 = loadBook('03-forge-3d-vfx-cinematique');
assert.equal(book03.chapitres.length, 5);
assert.ok(book03.sources.length >= 8);

// 3. Reprise checkpoint marque-page (Ouvrage 01 + Ouvrage 02)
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

assert.equal(writeAtlasBookmark({ page: 3, demo: 'origami', tab: 'vault' }, fakeStorage), true);
const r2 = readAtlasBookmark(fakeStorage);
assert.equal(r2.page, 3);
assert.equal(r2.demo, 'origami');
assert.equal(r2.tab, 'vault');
clearAtlasBookmark(fakeStorage);
assert.equal(readAtlasBookmark(fakeStorage).demo, 'orbit');

assert.equal(writeForgeBookmark({ page: 4, demo: 'nyoibo', tab: 'vault' }, fakeStorage), true);
const r3 = readForgeBookmark(fakeStorage);
assert.equal(r3.page, 4);
assert.equal(r3.demo, 'nyoibo');
assert.equal(r3.tab, 'vault');
clearForgeBookmark(fakeStorage);
assert.equal(readForgeBookmark(fakeStorage).demo, 'terrain');

// 4. Mathématiques pures Ouvrage #02 (atlas-engine.mjs)
assert.equal(clampDt(0), 1 / 60);
assert.equal(clampDt(0.5), 0.05);
assert.equal(wrapAngularDistance(4, 0, 5), -1);
assert.equal(wrapAngularDistance(0, 4, 5), 1);

let orbit = { pos: 0, vel: 0, target: 1, activeIndex: 0, punch: 0, shake: 0, ptX: 0, ptY: 0, pointerTargetX: 0.4, pointerTargetY: -0.2 };
for (let i = 0; i < 60; i++) orbit = stepSpringOrbit(orbit, 1 / 60, 5);
assert.ok(Math.abs(orbit.pos - 1) < 0.05, 'ressort Orbitwell converge vers la cible');
assert.ok(Math.abs(Math.hypot(orbit.light.x, orbit.light.y, orbit.light.z) - 1) < 1e-6, 'vecteur lumière unitaire');
const projFg = projectOrbitPlanet(0, 5, 0.42);
const projBg = projectOrbitPlanet(2.5, 5, 0.42);
assert.ok(projFg.scale > projBg.scale, 'planète avant-plan plus grande que planète arrière');

const shards = generateRadialShards(16, 440, 210, 7);
assert.equal(shards.length, 16, '16 éclats générés');
const disp = computeShardDispersion(shards[0], 0, 0, 1);
assert.ok(Number.isFinite(disp.tx) && Number.isFinite(disp.rotDeg));

const spine = createInkSpine(22, 11, 100, 100);
assert.equal(spine.length, 22);
const moved = stepInkSpine(spine, 180, 140, 0.5, 11);
const segDist = Math.hypot(moved[1].x - moved[0].x, moved[1].y - moved[0].y);
assert.ok(Math.abs(segDist - 11) < 1e-5, 'distance fixe préservée entre vertèbres');

const gal = sampleBloomParticle(10, 320, 0, 0);
const lot = sampleBloomParticle(10, 320, 0, 1);
assert.notEqual(gal.x.toFixed(3), lot.x.toFixed(3));

const flat = computePaperFoldState(0);
const plane = computePaperFoldState(1);
assert.ok(plane.wingSpread < flat.wingSpread && plane.pitchRad < 0, 'pliage réduit envergure et relève assiette');

const inf = estimateInfinityRamMB(75000, 0.1);
assert.ok(inf.ramReductionRatio > 9, 'hibernation réduit la RAM de >9x');
const cas = estimateCascadeCost(10000);
assert.ok(cas.savingsFactor > 15, 'cascade décisionnelle économise >15x vs frontière');

// 5. Pipeline incrémental 105 & Complétude Sélection 99 + 44 Dépôts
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

const man99 = JSON.parse(fs.readFileSync(path.join(BIBLIO_DIR, 'corpus_selection_99/manifeste_99_selection.json'), 'utf8'));
assert.equal(man99.videos.length, 99, '99 vidéos inventoriées');
assert.equal(man99.statistiques.doublons_exact_sha256, 11);
assert.equal(man99.statistiques.inedits_uniques, 88);
const r44 = JSON.parse(fs.readFileSync(path.join(BIBLIO_DIR, 'corpus_selection_99/repos_verifies_github.json'), 'utf8'));
assert.equal(r44.depots.length, 44, '44 dépôts vérifiés API GitHub');

// 6. Mathématiques pures Ouvrage #03 (forge3d-engine.mjs)
const h01 = hash2D(12, -5, 7319);
assert.equal(h01, hash2D(12, -5, 7319), 'hash2D déterministe');
assert.ok(h01 >= 0 && h01 <= 1);
const fb = fbm2D(3.5, -1.2, 5, 1.1, 7319);
assert.ok(Number.isFinite(fb) && fb >= -1 && fb <= 1);
const th = terrainHeight2D(0, 0, 7319);
assert.ok(Number.isFinite(th));

const nrmFlat = deriveNormalFromHeight(0.5, 0.5, 0.5, 0.5, 8.0);
assert.equal(nrmFlat.nz, 1);
assert.deepEqual(nrmFlat.rgb, [128, 128, 255]);
const nrmSlope = deriveNormalFromHeight(0.2, 0.6, 0.5, 0.5, 8.0);
assert.ok(nrmSlope.nx < -0.5, 'normale Sobel penche côté pente');
assert.ok(Math.abs(deriveRoughnessFromHeight(0.5) - 0.82) < 1e-9);

assert.equal(retimeFrame24To120(1, 24, 120), 1);
assert.equal(retimeFrame24To120(5, 24, 120), 21);
const uv5 = flipbookCellUV(5, 4, 4);
assert.deepEqual(uv5, { index: 5, col: 1, row: 1, u0: 0.25, v0: 0.25, u1: 0.5, v1: 0.5 });

const nyoibo0 = stepNyoiboExtension({ currentTopExt: 0, currentBotExt: 0, targetTopExt: 5, targetBotExt: 1 }, 0.1);
assert.ok(nyoibo0.currentTopExt > 0 && nyoibo0.capsuleHeight > 1.45);
assert.equal(nyoibo0.capsuleCenterY, (nyoibo0.currentTopExt - nyoibo0.currentBotExt) * 0.5);

const aabbHit = resolveCircleAabb(0.1, 0, 0.4, { minX: -1, maxX: 0, minZ: -1, maxZ: 1 });
assert.equal(aabbHit.collided, true);
assert.ok(aabbHit.x >= 0.3999, 'collision AABB repousse hors du mur');
const attCenter = spotlightAttenuation(4, 0, 1, 0, 24, Math.PI / 7.5);
const attBehind = spotlightAttenuation(-4, 0, 1, 0, 24, Math.PI / 7.5);
assert.ok(attCenter > 0.5 && attBehind === 0);

const exhausted = stepBreathStamina({ breath: 0.01, cooldown: 0 }, 0.05, true);
assert.equal(exhausted.breath, 0);
assert.equal(exhausted.exhausted, true);

const bob = sampleHorrorWalkBob(0.25);
assert.ok(Number.isFinite(bob.torsoPitchDeg) && Number.isFinite(bob.headScanYawDeg));

const glbBytes = new Uint8Array(24);
const glbView = new DataView(glbBytes.buffer);
glbBytes.set([0x67, 0x6c, 0x54, 0x46], 0); // glTF
glbView.setUint32(4, 2, true);
glbView.setUint32(8, 24, true);
glbView.setUint32(12, 4, true);
glbBytes.set([0x4a, 0x53, 0x4f, 0x4e], 16); // JSON
assert.equal(validateGlbContainerHeader(glbBytes).ok, true);
assert.equal(validateGlbContainerHeader(new Uint8Array(8)).ok, false);

// 7. HTML autonome sans URL CDN externe (Ouvrages 01, 02 & 03)
const standalone1 = fs.readFileSync(path.join(BIBLIO_DIR, 'ouvrages/01_liquid_glass/Ouvrage_01_Liquid_Glass.html'), 'utf8');
assert.ok(!/https?:\/\/cdn/i.test(standalone1), 'Aucune dépendance CDN externe dans Ouvrage 01');
const standalone2 = fs.readFileSync(path.join(BIBLIO_DIR, 'ouvrages/02_atlas_threejs_intelligences/Ouvrage_02_Atlas_3D_Intelligences.html'), 'utf8');
assert.ok(!/https?:\/\/cdn/i.test(standalone2), 'Aucune dépendance CDN externe dans Ouvrage 02');
const standalone3 = fs.readFileSync(path.join(BIBLIO_DIR, 'ouvrages/03_forge_3d_vfx_cinematique/Ouvrage_03_Forge_3D_VFX_Cinematique.html'), 'utf8');
assert.ok(!/https?:\/\/cdn/i.test(standalone3), 'Aucune dépendance CDN externe dans Ouvrage 03');
assert.ok(fs.existsSync(path.resolve(BIBLIO_DIR, '../16_heritage_forge_3d_frere/README.md')), 'Secteur 16 présent');

console.log('ALL_BIBLIOTHEQUE_UNIT_TESTS_OK', {
  integrity,
  pipeline_unique: Object.values(cp.by_shelf).reduce((a, b) => a + b.length, 0),
  pipeline_duplicates: cp.duplicates.length,
  selection_99: man99.statistiques,
  verified_repos: r44.depots.length,
});
