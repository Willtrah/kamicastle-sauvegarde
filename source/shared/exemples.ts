import { offresFichierSchema, type OffreEntree } from './types';

// Fixtures fixes, studios fictifs, aucun contact et aucune annonce actuelle.
const date = '2026-10-07T00:00:00.000Z';
const cas = [
  ['Animatrice 2D cut-out', 'Atelier Papier', 'Angoulême', 'France', 'FR', 'CDDU', 'sur_site', 'Animation cut-out sous Toon Boom Harmony. Acting, lip-sync, body mechanics, respect du modèle en série TV.'],
  ['Chara layout posing artist', 'Studio Ligne bleue', 'Roubaix', 'France', 'FR', 'CDD', 'hybride', 'Layout posing, mise en scène et key posing de scènes d’action sous Toon Boom Harmony.'],
  ['Technicienne vidéo mapping', 'Projection Atelier', 'Lille', 'France', 'FR', 'CDDU', 'sur_site', 'Vidéo mapping sous MadMapper et Resolume. Calage de vidéoprojecteurs, edge blending et réseau NDI.'],
  ['2D cut-out animator', 'Paper Frame', 'Bruxelles', 'Belgique', 'BE', 'CDD', 'hybride', 'We are looking for a cut-out animator with Harmony and acting experience. English fluent required.'],
  ['Animatrice cut-out Blender', 'Atelier Contour', 'Nantes', 'France', 'FR', 'CDD', 'sur_site', 'Animation cut-out avec Blender, animation de props, rigs et puppets de foule.'],
  ['Layout posing senior', 'Studio Cadre', 'Paris', 'France', 'FR', 'CDI', 'sur_site', 'Chara layout posing et Toon Boom Harmony. Au moins 5 ans d’expérience. Storyboard Pro demandé.'],
  ['Animation pour vidéo mapping', 'Lumière dessinée', 'Lyon', 'France', 'FR', 'Freelance', 'total', 'Animation 2D pour vidéo mapping, motion design, After Effects et beat-sync.'],
  ['Animatrice 2D cut-out Moho', 'Studio Articulé', 'Montpellier', 'France', 'FR', 'CDD', 'sur_site', 'Animation cut-out sous Moho, acting et lip-sync.'],
  ['Character layout artist', 'Pencil Studio', 'Dublin', 'Irlande', 'IE', 'CDD', 'hybride', 'We need a character layout and posing artist with Harmony, staging and key poses. English required.'],
  ['Régisseuse vidéo mapping', 'Scène projetée', 'Strasbourg', 'France', 'FR', 'CDDU', 'sur_site', 'Vidéo mapping et régie vidéo. Millumin, TouchDesigner, DMX, travail en hauteur, permis B.'],
  ['Animatrice 2D cut-out — stage', 'Atelier Découpage', 'Annecy', 'France', 'FR', 'Stage', 'sur_site', 'Stage d’animation cut-out avec Toon Boom Harmony. Junior accepté, clean et colorisation.'],
  ['Animatrice 3D', 'Volume Studio', 'Berlin', 'Allemagne', 'DE', 'CDI', 'sur_site', 'Animation 3D, Maya, modélisation et UV mapping. Allemand courant requis.'],
] as const;

export const exemples = offresFichierSchema.parse({
  version: 1, origine: 'exemple', genereLe: date,
  offres: cas.map((c, i): OffreEntree => ({
    id: `exemple-${i + 1}`, origine: 'exemple', titre: `[EXEMPLE] ${c[0]}`, entreprise: `${c[1]} (fictif)`,
    lieu: { ville: c[2], pays: c[3], codePays: c[4] }, contrat: c[5], teletravail: c[6],
    description: c[7], datePublication: null, dateCollecte: date,
    urlOrigine: `https://example.invalid/offre/${i + 1}`,
    sources: [{ sourceId: 'exemples', nom: 'Démonstration fictive', url: `https://example.invalid/offre/${i + 1}`, vuLe: date }],
    contacts: [], contactsNote: 'Exemple fictif : aucun contact ni annonce réelle.',
  })),
});
