import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import type { Plugin } from 'vite';
import { profilSchema } from './shared/profil';

/** Même profil validé que le front, sans coordonnées ni préférences personnelles. */
export function profilLettresPlugin(): Plugin {
  return {
    name: 'kami-profil-lettres',
    generateBundle() {
      const p = profilSchema.parse(parse(readFileSync(path.resolve(import.meta.dirname, 'profil/joanna_profil.yaml'), 'utf8')));
      this.emitFile({ type: 'asset', fileName: 'data/profil-lettres.json', source: JSON.stringify({
        identite: { prenom_nom: p.identite.prenom_nom, titre_cv: p.identite.titre_cv },
        specialites: p.specialites, logiciels_generaux: p.logiciels_generaux,
        formations: p.formations, langues: p.langues,
      }) });
    },
  };
}
