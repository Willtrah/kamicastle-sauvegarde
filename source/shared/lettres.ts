import type { Profil } from './profil';
import type { OffreAnalysee, Specialite } from './types';

export const TONS_LETTRE = ['naturel', 'direct', 'creatif'] as const;
export type TonLettre = (typeof TONS_LETTRE)[number];
export const LIBELLE_TON: Record<TonLettre, string> = { naturel: 'Naturel', direct: 'Direct', creatif: 'Créatif' };

export interface ConsignesLettre {
  /** Ce que Joanna souhaite voir figurer ou mettre en avant dans sa lettre. */
  inclure?: string;
  /** Ce que Joanna ne veut pas voir apparaître (mots, logiciels, productions, tournures). */
  eviter?: string;
  /** Instruction libre dictée ou écrite directement à Super Kami. */
  demandeLibre?: string;
}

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
 * Découpe une consigne orale ou écrite adressée librement à Super Kami
 * en éléments à mettre en avant (`inclure`) et éléments à écarter (`eviter`).
 */
export function analyserDemandeLettre(demandeLibre: string): { inclure: string; eviter: string } {
  const brut = demandeLibre.replace(/\s+/g, ' ').trim();
  if (!brut) return { inclure: '', eviter: '' };
  const morceaux = brut.split(/(?:[.!?;]|\bmais\b|\bpar contre\b|\btoutefois\b|\ben revanche\b)/i).map(s => s.trim()).filter(Boolean);
  const inclure: string[] = [];
  const eviter: string[] = [];
  const reNegatif = /\b(?:ne\s+(?:parle|mentionne|cite|mets?|veux)\s+pas(?:\s+de|\s+voir)?|sans\s+(?:parler\s+de|mentionner|citer)?|evite(?:r)?|retire(?:r)?|enleve(?:r)?|pas\s+de|surtout\s+pas(?:\s+de)?)\b\s*(.+)$/i;
  const rePositif = /^(?:mets?\s+en\s+avant|parle(?:-moi)?\s+de|mentionne|cite|ajoute|insiste\s+sur|je\s+veux(?:\s+voir)?|dis\s+que)\s+(.+)$/i;
  for (const m of morceaux) {
    const mSans = m.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const neg = mSans.match(reNegatif);
    if (neg && neg[1]) {
      const idx = mSans.toLowerCase().indexOf(neg[1].toLowerCase());
      eviter.push((idx >= 0 ? m.slice(idx) : neg[1]).replace(/^[,\s:]+|[,\s.]+$/g, ''));
      const avant = idx > 0 ? m.slice(0, idx).replace(/\b(?:et|mais|sans|ne|pas|evite|retire).*$/i, '').trim() : '';
      if (avant) {
        const posAvant = avant.match(rePositif);
        inclure.push((posAvant?.[1] ?? avant).replace(/^[,\s:]+|[,\s.]+$/g, ''));
      }
      continue;
    }
    const pos = m.match(rePositif);
    inclure.push((pos?.[1] ?? m).replace(/^[,\s:]+|[,\s.]+$/g, ''));
  }
  return { inclure: inclure.filter(Boolean).join(', '), eviter: eviter.filter(Boolean).join(', ') };
}

/**
 * Moteur local déterministe. L'annonce sert à choisir parmi les faits du CV ; elle
 * ne peut ajouter une compétence, une ancienneté, une langue ou une disponibilité.
 * Garder les preuves à côté du texte, pas dans le message destiné au studio.
 */
export function construireLettre(
  offre: OffreAnalysee,
  profil: Profil,
  ton: TonLettre = 'naturel',
  consignes?: ConsignesLettre,
): LettreProposee {
  const analyseLibre = consignes?.demandeLibre ? analyserDemandeLettre(consignes.demandeLibre) : { inclure: '', eviter: '' };
  const texteInclure = [consignes?.inclure?.trim(), analyseLibre.inclure].filter(Boolean).join(', ');
  const texteEviter = [consignes?.eviter?.trim(), analyseLibre.eviter].filter(Boolean).join(', ');
  const normInclure = normaliser(texteInclure);
  const termesEvites = texteEviter
    .split(/[,;\n]+|\b(?:et|ni)\b/i)
    .map(t => normaliser(t).replace(/^(?:de |du |des |d )/, ''))
    .filter(t => t.length >= 2);
  const estEvite = (...candidats: string[]): boolean => {
    if (!termesEvites.length) return false;
    const joint = ` ${candidats.map(normaliser).join(' ')} `;
    return termesEvites.some(terme => joint.includes(` ${terme} `) || joint.includes(terme));
  };

  const specialite = offre.analyse.specialitePrincipale ?? offre.analyse.specialites[0] ?? 'cut_out_2d';
  const parcours = profil.specialites[specialite];
  const annonce = ` ${normaliser(`${offre.titre} ${offre.description}`)} ${normInclure} `;
  const competences = competencesRedigees[specialite]
    .filter(c => parcours.competences.some(attestee => normaliser(attestee) === normaliser(c.cle)))
    .filter(c => !estEvite(c.cle, c.texte))
    .map((c, index) => ({
      ...c,
      index,
      prioritaire: Boolean(normInclure && (normInclure.includes(normaliser(c.cle)) || normInclure.includes(normaliser(c.texte)))),
      demandee: annonce.includes(normaliser(c.cle)),
    }))
    .sort((a, b) => Number(b.prioritaire) - Number(a.prioritaire) || Number(b.demandee) - Number(a.demandee) || a.index - b.index)
    .slice(0, 2);
  const tousLogiciels = [...new Set([...parcours.logiciels, ...profil.logiciels_generaux])];
  const logicielsCommuns = tousLogiciels
    .filter(nom => !estEvite(nom, ...(aliasLogiciels[normaliser(nom)] ?? [])))
    .filter(nom => (aliasLogiciels[normaliser(nom)] ?? [normaliser(nom)]).some(alias => annonce.includes(` ${alias} `)))
    .slice(0, 2);
  const toutesProductions = parcours.productions.filter(p => !estEvite(p.titre, p.studio, 'production', 'parcours'));
  const productionChoisie = toutesProductions.find(p => normInclure && (normInclure.includes(normaliser(p.titre)) || normInclure.includes(normaliser(p.studio)))) ?? toutesProductions[0];
  const preuves: string[] = [];
  const phrases: string[] = [];
  if (competences.length) {
    phrases.push(`Mon travail comprend ${competences.map(c => c.texte).join(' et ')}.`);
    preuves.push(...competences.map(c => c.cle));
  }
  if (productionChoisie) {
    // « Mon parcours comprend » reste juste pour une production encore en cours.
    phrases.push(`Mon parcours comprend notamment « ${court(productionChoisie.titre, 8)} ».`);
    preuves.push(`${productionChoisie.titre} — ${productionChoisie.studio} (${productionChoisie.periode})`);
  }
  if (logicielsCommuns.length) {
    const dansOffre = ` ${normaliser(`${offre.titre} ${offre.description}`)} `;
    const citesDansOffre = logicielsCommuns.every(nom => (aliasLogiciels[normaliser(nom)] ?? [normaliser(nom)]).some(alias => dansOffre.includes(` ${alias} `)));
    phrases.push(
      citesDansOffre
        ? `Je travaille avec ${logicielsCommuns.join(' et ')}, ${logicielsCommuns.length > 1 ? 'cités' : 'cité'} dans votre annonce.`
        : `Au quotidien, je travaille notamment sur ${logicielsCommuns.join(' et ')}.`,
    );
    preuves.push(...logicielsCommuns);
  }
  if (texteEviter) {
    preuves.push(`Écarté à ta demande : ${court(texteEviter, 10)}`);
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
  if (compterMots(texte) > 110 && productionChoisie) {
    const index = phrases.findIndex(phrase => phrase.startsWith('Mon parcours comprend'));
    if (index !== -1) phrases.splice(index, 1);
    texte = composer();
  }
  return { texte, preuves, specialite, logicielsCommuns };
}
