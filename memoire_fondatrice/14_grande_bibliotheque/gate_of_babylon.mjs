#!/usr/bin/env node
/**
 * Gate of Babylon — Interface d'interrogation & vérification de la Grande Bibliothèque (Mission 002).
 * Exploitable en module ESM par la scène 3D/liseuse ou en CLI par toutes les intelligences.
 *
 * Usage CLI :
 *   node gate_of_babylon.mjs check
 *   node gate_of_babylon.mjs search <mot-clé>
 *   node gate_of_babylon.mjs book <id>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const INDEX_PATH = path.join(HERE, 'bibliotheque_index.json');

export function loadLibraryIndex(indexPath = INDEX_PATH) {
  return JSON.parse(fs.readFileSync(indexPath, 'utf8'));
}

export function searchTechniques(query = '', { qualification = null } = {}, index = loadLibraryIndex()) {
  const q = query.trim().toLowerCase();
  const terms = q ? q.split(/\s+/) : [];
  return index.gate_of_babylon_techniques.filter((t) => {
    if (qualification && t.qualification !== qualification) return false;
    const hay = `${t.id} ${t.concept} ${t.source_provenance} ${(t.contraintes || []).join(' ')}`.toLowerCase();
    return terms.every((w) => hay.includes(w));
  });
}

export function loadBook(bookId, index = loadLibraryIndex()) {
  const entry = index.ouvrages.find((o) => o.id === bookId);
  if (!entry) throw new Error(`Ouvrage introuvable : ${bookId}`);
  const bookPath = path.resolve(HERE, entry.fichiers.donnees);
  return JSON.parse(fs.readFileSync(bookPath, 'utf8'));
}

export function validateLibraryIntegrity(index = loadLibraryIndex()) {
  const errors = [];
  const shelfIds = new Set(index.rayonnages.map((r) => r.id));
  const counts = Object.fromEntries(index.rayonnages.map((r) => [r.id, 0]));

  for (const ov of index.ouvrages) {
    if (!shelfIds.has(ov.rayonnage)) errors.push(`Rayonnage inconnu pour ${ov.id}: ${ov.rayonnage}`);
    else counts[ov.rayonnage]++;
    for (const [k, rel] of Object.entries(ov.fichiers || {})) {
      const full = path.resolve(HERE, rel);
      if (!fs.existsSync(full)) errors.push(`Fichier manquant (${ov.id}.${k}): ${rel}`);
    }
    const book = loadBook(ov.id, index);
    for (const field of ['id', 'version', 'titre', 'rayonnage', 'statut_ouvrage', 'droits', 'sources', 'chapitres']) {
      if (!book[field]) errors.push(`Champ requis absent dans ${ov.id}: ${field}`);
    }
    if (book.id !== ov.id) errors.push(`Incohérence id ${book.id} != ${ov.id}`);
  }

  for (const r of index.rayonnages) {
    if (r.nb_ouvrages !== counts[r.id]) {
      errors.push(`Compteur rayonnage ${r.id} incohérent: déclaré ${r.nb_ouvrages}, réel ${counts[r.id]}`);
    }
  }

  const bookIds = new Set(index.ouvrages.map((o) => o.id));
  for (const t of index.gate_of_babylon_techniques) {
    if (!bookIds.has(t.ouvrage_id)) errors.push(`Technique ${t.id} pointe vers ouvrage inconnu ${t.ouvrage_id}`);
    if (!['verifie', 'observe', 'hypothese', 'doublon'].includes(t.qualification)) {
      errors.push(`Qualification invalide sur ${t.id}: ${t.qualification}`);
    }
  }
  return { ok: errors.length === 0, errors, ouvrages: index.ouvrages.length, techniques: index.gate_of_babylon_techniques.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, arg] = process.argv.slice(2);
  const idx = loadLibraryIndex();
  if (cmd === 'check') {
    const res = validateLibraryIntegrity(idx);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'search') {
    console.log(JSON.stringify(searchTechniques(arg || '', {}, idx), null, 2));
  } else if (cmd === 'book') {
    console.log(JSON.stringify(loadBook(arg || '01-liquid-glass', idx), null, 2));
  } else {
    console.log('Usage: node gate_of_babylon.mjs [check | search <terme> | book <id>]');
  }
}
