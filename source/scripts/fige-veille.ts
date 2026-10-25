/**
 * Fige la veille : copie le dernier état vérifié du serveur dans les fichiers de secours du site
 * (client/public/data/offres.json et sources_status.json). Ces fichiers ne servent que si le serveur
 * de veille ne répond pas : le site affiche alors les annonces vérifiées lors de la dernière mise en ligne.
 *
 * Usage : npx tsx scripts/fige-veille.ts [adresse-du-site]
 */
import { writeFileSync } from 'node:fs';
import { offresFichierSchema, sourcesFichierSchema } from '../shared/types';

const base = (process.argv[2] ?? 'https://kamicastle.art').replace(/\/$/, '');
const r = await fetch(`${base}/veille/veille.php?a=etat`, { headers: { 'Cache-Control': 'no-cache' } });
if (!r.ok) throw new Error(`La veille ne répond pas (${r.status}).`);
const j = (await r.json()) as { ok?: boolean; vide?: boolean; maj?: string; offres?: unknown; sources?: unknown };
if (!j.ok || j.vide) throw new Error('La veille n’a encore rien lu : lancez une relecture d’abord.');

const offres = offresFichierSchema.parse(j.offres);
const sources = sourcesFichierSchema.parse(j.sources);
writeFileSync(new URL('../client/public/data/offres.json', import.meta.url), JSON.stringify(offres, null, 2) + '\n');
writeFileSync(new URL('../client/public/data/sources_status.json', import.meta.url), JSON.stringify(sources, null, 2) + '\n');
console.log(`Veille figée : ${offres.offres.length} annonce(s) vérifiée(s), lues le ${j.maj}.`);
