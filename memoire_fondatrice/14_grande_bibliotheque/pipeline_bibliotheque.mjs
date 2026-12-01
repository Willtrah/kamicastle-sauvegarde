#!/usr/bin/env node
/**
 * Pipeline incrémental & reprise sur checkpoint — Grande Bibliothèque (Mission 002).
 * Démontre sur le manifeste réel des 105 vidéos (Secteur 07) le traitement par lots bornés,
 * le dédoublonnage (SHA-256 / titre normalisé), le classement thématique par rayonnage
 * et l'idempotence en cas d'interruption/quota. Zéro appel réseau, zéro coût API.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const SHELF_RULES = [
  { shelf: 'matieres_lumiere', kw: ['glass', 'verre', 'refract', 'shader', 'glsl', 'liquid', 'bloom', 'light', 'lumiere', 'water'] },
  { shelf: 'animation_24ips', kw: ['sakuga', '24', 'smear', 'animation', 'frame', 'dopesheet', 'acting', 'fps'] },
  { shelf: 'geometrie_pliage', kw: ['3d', 'three.js', 'voronoi', 'blender', 'origami', 'mesh', 'ascii', 'parallax', 'geom'] },
  { shelf: 'interactions', kw: ['sidebar', 'menu', 'hover', 'scroll', 'cursor', 'teleport', 'countdown', 'ui'] },
  { shelf: 'intelligences', kw: ['agent', 'claude', 'deepmind', 'multi-agent', 'ai', 'llm', 'mcp'] },
];

export function normalizeTitle(filename = '') {
  return filename
    .toLowerCase()
    .replace(/\.(mp4|mov|webm)$/i, '')
    .replace(/\(\d+\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function classifyShelf(item) {
  const hay = `${item.filename || ''} ${(item.technologies_detectees || []).join(' ')} ${item.category || ''}`.toLowerCase();
  for (const r of SHELF_RULES) {
    if (r.kw.some((k) => hay.includes(k))) return r.shelf;
  }
  return 'interactions';
}

export function runIncrementalBatch(items, state = null, { batchSize = 15 } = {}) {
  const cp = state ? structuredClone(state) : {
    schema: 1,
    cursor: 0,
    batches_completed: 0,
    seen_sha256: {},
    seen_titles: {},
    duplicates: [],
    by_shelf: {},
  };

  if (cp.cursor >= items.length) {
    return { checkpoint: cp, processedNow: 0, done: true };
  }

  const end = Math.min(items.length, cp.cursor + batchSize);
  let processedNow = 0;

  for (let i = cp.cursor; i < end; i++) {
    const it = items[i];
    const sha = it.sha256 || '';
    const normT = normalizeTitle(it.filename || it.id || '');
    const shelf = classifyShelf(it);

    if (sha && cp.seen_sha256[sha]) {
      cp.duplicates.push({ id: it.id, duplicate_of: cp.seen_sha256[sha], reason: 'sha256' });
    } else if (normT && cp.seen_titles[normT]) {
      cp.duplicates.push({ id: it.id, duplicate_of: cp.seen_titles[normT], reason: 'normalized_title' });
    } else {
      if (sha) cp.seen_sha256[sha] = it.id;
      if (normT) cp.seen_titles[normT] = it.id;
      cp.by_shelf[shelf] = cp.by_shelf[shelf] || [];
      cp.by_shelf[shelf].push(it.id);
    }
    processedNow++;
  }

  cp.cursor = end;
  cp.batches_completed += 1;
  return { checkpoint: cp, processedNow, done: cp.cursor >= items.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifestPath = path.resolve(HERE, '../07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json');
  const items = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  let cp = null;
  while (true) {
    const step = runIncrementalBatch(items, cp, { batchSize: 25 });
    cp = step.checkpoint;
    if (step.done) break;
  }
  const counts = Object.fromEntries(Object.entries(cp.by_shelf).map(([k, v]) => [k, v.length]));
  console.log(JSON.stringify({
    total_input: items.length,
    batches_completed: cp.batches_completed,
    unique_indexed: Object.values(counts).reduce((a, b) => a + b, 0),
    duplicates_found: cp.duplicates.length,
    sample_duplicates: cp.duplicates.slice(0, 5),
    by_shelf_counts: counts,
  }, null, 2));
}
