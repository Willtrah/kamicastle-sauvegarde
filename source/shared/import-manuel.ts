import { offreSchema, urlPubliqueSchema, type Offre } from './types';
import { detecterContrat, detecterTeletravail, detecterLieu, extraireContacts } from '../collector/scoring/extraire';
import { identifiantOffre, urlCanonique, signatureOffre } from './offres';
export interface ImportSaisie { titre: string; entreprise: string; url: string; texte: string; }
export function preparerImport(s: ImportSaisie, date: string): Offre {
  const url = urlPubliqueSchema.parse(s.url.trim());
  if (s.texte.trim().length < 30) throw new Error('Collez au moins 30 caractères de l’annonce. Un lien seul ne permet pas une analyse fiable.');
  if (s.titre.trim().length < 4) throw new Error('Indiquez un intitulé de poste.');
  const texte = s.texte.trim();
  const base = { titre: s.titre.trim(), entreprise: s.entreprise.trim() || 'Entreprise non précisée', lieu: detecterLieu(texte) };
  return offreSchema.parse({ ...base, id: identifiantOffre(`${urlCanonique(url)}|${signatureOffre(base)}`), origine: 'import_manuel', teletravail: detecterTeletravail(texte), contrat: detecterContrat(texte), datePublication: null, dateCollecte: date, description: texte, urlOrigine: url,
    sources: [{ sourceId: 'manuel', nom: 'Import manuel (non vérifié)', url, vuLe: date }], contacts: extraireContacts(texte, url), contactsNote: 'Extraits du texte collé ; comparez avec l’annonce d’origine. Date de publication non vérifiée.' });
}
