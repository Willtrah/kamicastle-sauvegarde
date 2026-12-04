// Crée le fichier de clé de la chambre de Kami (empreinte seulement, jamais la clé).
//
//   node scripts/chambre-cle.mjs "ma phrase secrète"        → tmp/cle.json
//   node scripts/chambre-cle.mjs "ma phrase" --bac          → tmp/cle_test.json (bac d'essai)
//   node scripts/chambre-cle.mjs --generer                  → invente une phrase et l'affiche
//
// Le fichier produit se dépose sur le serveur dans /kami_prive/ (hors du site public).
// La normalisation doit rester identique à normaliser_cle() dans client/public/chambre/api.php.
import { pbkdf2Sync, randomBytes, randomInt } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const MOTS = ['lune', 'ambre', 'sentier', 'hibou', 'cerise', 'brume', 'lanterne', 'etoile', 'renard', 'sapin', 'velours', 'orage',
  'plume', 'cristal', 'aurore', 'ruisseau', 'tourelle', 'lierre', 'mirage', 'safran', 'cendre', 'opale', 'nuage', 'braise',
  'violette', 'marais', 'sirene', 'ardoise', 'zephyr', 'pivoine', 'cormoran', 'glycine', 'tempete', 'sablier', 'houx', 'fougere',
  'comete', 'galet', 'jasmin', 'falaise', 'myrtille', 'orchidee', 'chouette', 'mousse', 'rivage', 'lavande', 'phare', 'blizzard'];

export function normaliser(s) {
  const t = { à: 'a', â: 'a', ä: 'a', ç: 'c', é: 'e', è: 'e', ê: 'e', ë: 'e', î: 'i', ï: 'i', ô: 'o', ö: 'o', ù: 'u', û: 'u', ü: 'u', ÿ: 'y', œ: 'oe', æ: 'ae' };
  return s.trim().toLowerCase().replace(/[àâäçéèêëîïôöùûüÿœæ]/g, (c) => t[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const args = process.argv.slice(2);
const bac = args.includes('--bac');
let phrase = args.find((a) => !a.startsWith('--'));
if (args.includes('--generer')) {
  phrase = Array.from({ length: 4 }, () => MOTS[randomInt(MOTS.length)]).join('-') + '-' + String(randomInt(10, 100));
  console.log('Phrase inventée : ' + phrase);
}
if (!phrase || normaliser(phrase).length < 8) {
  console.error('Donne une phrase d’au moins 8 caractères, ou utilise --generer.');
  process.exit(1);
}
const sel = randomBytes(16);
const tours = 200000;
const hash = pbkdf2Sync(normaliser(phrase), sel, tours, 32, 'sha256').toString('hex');
mkdirSync('tmp', { recursive: true });
const sortie = bac ? 'tmp/cle_test.json' : 'tmp/cle.json';
writeFileSync(sortie, JSON.stringify({ sel: sel.toString('hex'), tours, hash, maj: new Date().toISOString() }, null, 2));
console.log('Écrit : ' + sortie);
