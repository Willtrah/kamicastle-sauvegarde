import type { Profil } from './profil';
import type { OffreAnalysee, Specialite } from './types';

export const TONS_LETTRE = ['naturel', 'direct', 'creatif'] as const;
export type TonLettre = (typeof TONS_LETTRE)[number];
export const LIBELLE_TON: Record<TonLettre, string> = { naturel: 'Naturel', direct: 'Direct', creatif: 'Créatif' };

export interface LettreProposee {
  texte: string;
  /** Faits issus du YAML, affichés hors de la lettre pour permettre sa relecture. */
  preuves: string[];
  specialite: Specialite;
  logicielsCommuns: string[];
}

export const compterMots = (texte: string): number => texte.trim().match(/\S+/g)?.length ?? 0;
export const nettoyerTitre = (titre: string): string => titre.replace(/^\[EXEMPLE\]\s*/i, '').replace(/\s+/g, ' ').trim();
const normaliser = (texte: string): string => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const court = (texte: string, max: number): string => {
  const mots = texte.trim().split(/\s+/);
  return mots.length > max ? `${mots.slice(0, max).join(' ')}…` : mots.join(' ');
};
const aliasLogiciels: Record<string, string[]> = {
  'toon boom harmony': ['toon boom harmony', 'toonboom harmony', 'harmony'],
  'after effects': ['after effects', 'aftereffects'],
  'tvpaint': ['tvpaint', 'tv paint'],
};

/** Les phrases sont des reformulations de faits, jamais une reprise des pointsForts du score. */
const competencesRedigees: Record<Specialite, { cle: string; texte: string }[]> = {
  cut_out_2d: [
    { cle: 'acting', texte: 'l’acting' },
    { cle: 'lip-sync', texte: 'le lip-sync' },
    { cle: 'rigging 2D et clean puppet', texte: 'le rigging 2D et le clean puppet' },
    { cle: 'animation d’action', texte: 'l’animation d’action' },
    { cle: 'body mechanics', texte: 'la mécanique du corps' },
  ],
  layout_posing: [
    { cle: 'mise en scène', texte: 'la mise en scène' },
    { cle: 'key posing de scènes d’action et d’acting réalistes', texte: 'les poses d’action et d’acting' },
    { cle: 'gros plans détaillés', texte: 'les gros plans détaillés' },
    { cle: 'dessin et utilisation des puppets', texte: 'le dessin et l’utilisation de puppets' },
  ],
  video_mapping: [
    { cle: 'animation 2D pour vidéo mapping', texte: 'l’animation 2D pour le vidéo mapping' },
    { cle: 'motion design', texte: 'le motion design' },
    { cle: 'beat-sync', texte: 'la synchronisation au rythme' },
    { cle: 'développement visuel', texte: 'le développement visuel' },
  ],
};

/**
 * Moteur local déterministe. L'annonce sert à choisir parmi les faits du CV ; elle
 * ne peut ajouter une compétence, une ancienneté, une langue ou une disponibilité.
 * Garder les preuves à côté du texte, pas dans le message destiné au studio.
 */
export function construireLettre(offre: OffreAnalysee, profil: Profil, ton: TonLettre = 'naturel'): LettreProposee {
  const specialite = offre.analyse.specialitePrincipale ?? offre.analyse.specialites[0] ?? 'cut_out_2d';
  const parcours = profil.specialites[specialite];
  const annonce = ` ${normaliser(`${offre.titre} ${offre.description}`)} `;
  const competences = competencesRedigees[specialite]
    .filter(c => parcours.competences.some(attestee => normaliser(attestee) === normaliser(c.cle)))
    .map((c, index) => ({ ...c, index, demandee: annonce.includes(normaliser(c.cle)) }))
    .sort((a, b) => Number(b.demandee) - Number(a.demandee) || a.index - b.index)
    .slice(0, 2);
  const logicielsCommuns = [...new Set([...parcours.logiciels, ...profil.logiciels_generaux])]
    .filter(nom => (aliasLogiciels[normaliser(nom)] ?? [normaliser(nom)]).some(alias => annonce.includes(` ${alias} `)))
    .slice(0, 2);
  const production = parcours.productions[0];
  const preuves: string[] = [];
  const phrases: string[] = [];
  if (competences.length) {
    phrases.push(`Mon travail comprend ${competences.map(c => c.texte).join(' et ')}.`);
    preuves.push(...competences.map(c => c.cle));
  }
  if (production) {
    // « Mon parcours comprend » reste juste pour une production encore en cours.
    phrases.push(`Mon parcours comprend notamment « ${court(production.titre, 8)} ».`);
    preuves.push(`${production.titre} — ${production.studio} (${production.periode})`);
  }
  if (logicielsCommuns.length) {
    phrases.push(`Je travaille avec ${logicielsCommuns.join(' et ')}, ${logicielsCommuns.length > 1 ? 'cités' : 'cité'} dans votre annonce.`);
    preuves.push(...logicielsCommuns);
  }
  const titre = court(nettoyerTitre(offre.titre), 12);
  const entreprise = court(offre.entreprise.replace(/\s+/g, ' '), 6);
  const ouverture: Record<TonLettre, string> = {
    naturel: `Je vous écris pour le poste de « ${titre} » chez ${entreprise}.`,
    direct: `Je vous propose ma candidature au poste de « ${titre} » chez ${entreprise}.`,
    creatif: `J’aimerais rejoindre ${entreprise} pour le poste de « ${titre} » et apporter mon regard à votre production.`,
  };
  const fin: Record<TonLettre, string> = {
    naturel: 'Je serais ravie de vous montrer mon travail et d’en apprendre davantage sur votre production. Si mon profil vous intéresse, je suis partante pour un échange.',
    direct: 'Je peux vous présenter mon travail lors d’un échange pour voir comment mon expérience pourrait répondre à vos besoins. Je serais ravie d’en savoir plus sur le poste.',
    creatif: 'Je serais ravie de vous présenter mon travail, de découvrir votre projet et d’échanger sur la place que je pourrais y prendre. Au plaisir de faire connaissance.',
  };
  const composer = () => ['Bonjour,', '', ouverture[ton], '', phrases.join(' '), '', fin[ton], '', 'Bonne journée,', profil.identite.prenom_nom].join('\n');
  // Un titre d'annonce anormalement long ne doit pas transformer le brouillon en pavé.
  // Retirer un exemple plutôt que couper une phrase au milieu.
  let texte = composer();
  if (compterMots(texte) > 110 && production) {
    const index = phrases.findIndex(phrase => phrase.startsWith('Mon parcours comprend'));
    if (index !== -1) phrases.splice(index, 1);
    texte = composer();
  }
  return { texte, preuves, specialite, logicielsCommuns };
}
