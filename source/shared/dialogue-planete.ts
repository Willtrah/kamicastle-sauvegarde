/**
 * Dialogue avec la Planète Kami.
 * On écrit (ou on dit) ce qu'on cherche — « du layout à Paris en CDI », « pas de 3D, plutôt en télétravail » —
 * et la planète classe les vraies offres de la plus proche à la moins proche, en disant ce qui correspond et ce qui manque.
 * Tout est local et déterministe : aucune requête réseau, aucune IA distante. Le vocabulaire est celui du moteur de score.
 */
import { contient, contientUn, normaliser, retirer } from '../collector/scoring/normaliser';
import { COMPETENCES, FAUX_AMIS, LANGUES, LOGICIELS, MOTS_JUNIOR, MOTS_SENIOR, MOTS_SPECIALITE, PAYS, VILLES } from '../collector/scoring/vocabulaire';
import { LIBELLE_CONTRAT, type Contrat, type OffreAnalysee, type Specialite } from './types';

export type TypeCritere =
  | 'specialite' | 'metier' | 'logiciel' | 'secteur' | 'lieu' | 'contrat' | 'distance' | 'niveau' | 'langue' | 'recence' | 'profil' | 'mot';

export interface Critere {
  type: TypeCritere;
  /** Identifiant stable, pour fusionner une demande avec la précédente. */
  cle: string;
  /** Ce qu'on affiche (« cut-out », « Paris », « CDI »). */
  libelle: string;
  /** « sans 3D », « pas à Paris » : on écarte les offres qui correspondent. */
  negatif: boolean;
  poids: number;
  motifs?: string[];
  specialite?: Specialite;
  contrat?: Contrat;
  pays?: string[];
  villes?: string[];
  teletravail?: 'distance' | 'total' | 'hybride' | 'sur_site';
  /** « storyboard ou animation 2D » : les critères d'un même groupe se lisent comme un « ou ». */
  groupe?: string;
}

export interface Demande {
  texte: string;
  criteres: Critere[];
  /** « montre-moi tout » : on revient à toutes les offres. */
  tout: boolean;
}

export interface Resultat<T extends OffreAnalysee = OffreAnalysee> {
  offre: T;
  /** Part des critères satisfaits, pondérée (0 à 1). */
  part: number;
  trouves: Critere[];
  manques: Critere[];
}

export interface Recherche<T extends OffreAnalysee = OffreAnalysee> {
  demande: Demande;
  /** Offres qui cochent tous les critères. */
  complets: Resultat<T>[];
  /** Si aucune ne coche tout : les plus proches. */
  proches: Resultat<T>[];
  /** Mots de la demande introuvables dans les annonces. */
  inconnus: string[];
  total: number;
}

type Gabarit = Omit<Critere, 'negatif'>;
interface Declencheur { mots: string[]; prefixe: boolean; gabarit: Gabarit }

const POIDS: Record<TypeCritere, number> = {
  specialite: 4, metier: 3.5, logiciel: 2.5, secteur: 1.5, lieu: 2.5, contrat: 2, distance: 2.5, niveau: 1.5, langue: 1.5, recence: 1.5, profil: 2, mot: 2,
};
/** Critères qui classent sans écarter (« les plus récentes », « pour mon profil »). */
const CLASSEMENT = new Set<TypeCritere>(['recence', 'profil']);
const PAYS_FRANCE = ['FR', 'RE', 'GP', 'MQ', 'GF', 'YT', 'PF', 'NC', 'PM', 'BL', 'MF', 'WF'];
const PAYS_OUTREMER = ['RE', 'GP', 'MQ', 'GF', 'YT', 'PF', 'NC', 'PM', 'BL', 'MF', 'WF'];

const NEGATIONS = new Set(['pas', 'sans', 'hors', 'sauf', 'non', 'aucun', 'aucune', 'jamais', 'ni', 'excepte', 'evite', 'eviter', 'without', 'not', 'no', 'except']);
const MOTS_VIDES = new Set((
  'je j veux voudrais voudrai aimerais aimerai cherche cherches recherche recherches chercher trouve trouver trouves trouvez montre montres montrer ' +
  'moi me m mon ma mes toi te t tu ton ta tes un une des du de d la le les l a au aux en et ou avec pour dans sur par qui que qu quoi quelque ' +
  'chose choses truc trucs comme ceci cela ca ce cet cette ces c offre offres annonce annonces poste postes job jobs emploi emplois travail ' +
  'boulot boulots plutot plus moins tres bien bon bonne si il elle ils elles y est sont soit etre avoir ai as peux peut pourrais possible svp stp ' +
  'merci bonjour salut coucou hello kami planete faire fais donne donnes dis propose proposes aussi seulement uniquement surtout vraiment genre type ' +
  'style niveau ville villes pays region domaine metier metiers quel quelle quels quelles est ce ya il y a the an in at for with of and or i want ' +
  'looking find please some any something like this that cherchant interesse interessee interesses envie besoin faut fallait aller aime aimer adore ' +
  'peu beaucoup trop assez encore deja alors donc puis car mais sinon juste chez vers entre sous apres avant pendant depuis quand comment combien ' +
  'oui ok daccord voila voici tout toute studio studios entreprise entreprises societe boite agence celle celles celui ceux ci lesquelles lesquels ' +
  'laquelle lequel mieux voir vois affiche afficher montrer proposer veut voudrait plait please trouver ' +
  'te parmi'
).split(' '));
const CONTINUATION = new Set(['et', 'plutot', 'mais', 'sinon', 'seulement', 'uniquement', 'avec', 'sans', 'pas', 'aussi', 'en', 'a', 'au', 'aux', 'dans', 'juste', 'surtout', 'ou', 'que', 'hors', 'sauf', 'parmi']);
/** Mots qui relient deux possibilités (« storyboard ou animation 2D »). */
const OU = new Set(['ou', 'or', 'voire', 'sinon']);
const RECOMMENCER = ['nouvelle recherche', 'autre chose', 'recommence', 'recommencer', 'oublie', 'efface tout', 'on recommence'];
const TOUT = ['tout', 'toutes', 'tous', 'tout voir', 'tout afficher', 'toutes les offres', 'tout montrer', 'reinitialise', 'reinitialiser', 'annule', 'annuler', 'efface'];
const PRINCIPAUX = new Set<TypeCritere>(['specialite', 'metier', 'logiciel', 'secteur', 'mot']);
const EXCLUSIFS = new Set<TypeCritere>(['lieu', 'contrat', 'distance', 'niveau']);

const LIBELLE_SPE: Record<Specialite, string> = { cut_out_2d: 'cut-out', layout_posing: 'layout / posing', video_mapping: 'vidéo mapping' };
const EN_PLUS_SPE: Record<Specialite, string[]> = {
  cut_out_2d: ['cut out', 'cutout', 'decoupe', 'decoupage', 'papier decoupe', 'papier', 'papiers', 'marionnette', 'marionnettes', 'puppet', 'puppets', 'pantin', 'pantins'],
  layout_posing: ['layout', 'lay out', 'posing', 'pose', 'poses', 'poseur', 'poseuse', 'layouteur', 'layouteuse', 'chara layout', 'character layout'],
  video_mapping: ['mapping', 'videomapping', 'video mapping', 'projection', 'projections', 'projection mapping', 'immersif', 'immersive', 'immersifs', 'immersives', 'scenographie', 'vj', 'vjing'],
};

let declencheurs: Declencheur[] | null = null;

function ajouter(liste: Declencheur[], motifs: string[], gabarit: Gabarit) {
  for (const brut of motifs) {
    const prefixe = brut.endsWith('*');
    const mots = normaliser(prefixe ? brut.slice(0, -1) : brut).split(' ').filter(Boolean);
    if (mots.length) liste.push({ mots, prefixe, gabarit });
  }
}

function construire(): Declencheur[] {
  const l: Declencheur[] = [];
  // Spécialités de Joanna (d'abord : elles gagnent à longueur égale).
  for (const s of Object.keys(MOTS_SPECIALITE) as Specialite[]) {
    const m = MOTS_SPECIALITE[s];
    ajouter(l, [...m.coeur, ...EN_PLUS_SPE[s]], { type: 'specialite', cle: `specialite:${s}`, libelle: LIBELLE_SPE[s], poids: POIDS.specialite, specialite: s, motifs: m.coeur });
  }
  // Métiers et savoir-faire.
  const metier = (cle: string, libelle: string, declencheurs: string[], motifs: string[]) =>
    ajouter(l, declencheurs, { type: 'metier', cle: `metier:${cle}`, libelle, poids: POIDS.metier, motifs });
  metier('animation-2d', 'animation 2D', ['animation 2d', '2d animation', 'animateur 2d', 'animatrice 2d', 'animateur trice 2d', '2d animator', '2d animators', 'anim 2d', 'dessin anime', 'dessins animes'],
    ['animateur 2d', 'animatrice 2d', '2d animator', '2d animators', 'animation 2d', '2d animation', '2d anim*']);
  metier('animation', 'animation', ['animation', 'animations', 'animateur', 'animatrice', 'animateurs', 'animatrices', 'animator', 'animators', 'anim', 'animer'], ['animat*', 'anim']);
  metier('2d', '2D', ['2d'], ['2d']);
  metier('3d', '3D', ['3d'], ['3d']);
  metier('decors', 'décors', ['decor', 'decors', 'background', 'backgrounds', 'bg', 'environnement', 'environnements', 'environment', 'environments'],
    ['background*', 'decor', 'decors', 'decorateur', 'decoratrice', 'environment*', 'environnement*', 'bg']);
  metier('personnages', 'personnages', ['personnage', 'personnages', 'character', 'characters', 'chara', 'perso', 'persos'], ['character*', 'personnage*', 'chara', 'perso', 'persos']);
  metier('illustration', 'illustration', ['illustration', 'illustrations', 'illustrateur', 'illustratrice', 'illustrator', 'dessin', 'dessins', 'dessinateur', 'dessinatrice', 'dessiner'],
    ['illustrat*', 'dessin*', 'drawing*']);
  metier('graphisme', 'graphisme', ['graphiste', 'graphistes', 'graphisme', 'graphic designer', 'graphic design', 'design graphique'], ['graphi*', 'graphic*']);
  metier('direction-artistique', 'direction artistique', ['direction artistique', 'directeur artistique', 'directrice artistique', 'art director', 'art direction', 'production designer', 'production design'],
    ['art direct*', 'production design*', 'direction artistique', 'directeur artistique', 'directrice artistique']);
  metier('motion', 'motion design', ['motion', 'motion design', 'motion designer', 'motion graphics'], ['motion*']);
  for (const c of COMPETENCES) metier(normaliser(c.libelle).replace(/ /g, '-'), c.libelle, c.motifs, c.motifs);
  // Logiciels.
  for (const g of LOGICIELS) ajouter(l, [...g.motifs, g.nom], { type: 'logiciel', cle: `logiciel:${normaliser(g.nom)}`, libelle: g.nom, poids: POIDS.logiciel, motifs: g.motifs });
  // Secteurs.
  const secteur = (cle: string, libelle: string, declencheurs: string[], motifs: string[]) =>
    ajouter(l, declencheurs, { type: 'secteur', cle: `secteur:${cle}`, libelle, poids: POIDS.secteur, motifs });
  secteur('jeu', 'jeu vidéo', ['jeu video', 'jeux video', 'jeu', 'jeux', 'game', 'games', 'gaming', 'video game', 'video games', 'gamedev'], ['game', 'games', 'gaming', 'jeu', 'jeux', 'gamedev', 'videogame*']);
  secteur('serie', 'série', ['serie', 'series', 'serie animee', 'series animees', 'serie tv', 'tv', 'television'], ['serie', 'series', 'tv', 'television', 'episod*']);
  secteur('film', 'long-métrage', ['film', 'films', 'long metrage', 'longs metrages', 'cinema', 'feature', 'feature film'], ['film', 'films', 'feature*', 'long metrage*', 'cinema']);
  secteur('pub', 'publicité', ['pub', 'pubs', 'publicite', 'publicites', 'publicitaire', 'commercial', 'commercials', 'advertising', 'marque', 'marques'], ['commercial*', 'advertis*', 'publicit*', 'brand*']);
  secteur('clip', 'clip', ['clip', 'clips', 'clip musical', 'music video'], ['clip', 'clips', 'music video*']);
  secteur('spectacle', 'spectacle', ['spectacle', 'spectacles', 'evenementiel', 'evenement', 'evenements', 'festival', 'festivals', 'concert', 'concerts', 'scene'], ['spectacle*', 'event*', 'evenement*', 'festival*', 'concert*']);
  // Lieux : villes, outre-mer, pays, Europe.
  const lieu = (cle: string, libelle: string, declencheurs: string[], pays: string[], villes?: string[]) =>
    ajouter(l, declencheurs, { type: 'lieu', cle: `lieu:${cle}`, libelle, poids: POIDS.lieu, pays, ...(villes ? { villes } : {}) });
  for (const v of VILLES) { const vm = v.motifs.map(normaliser); lieu(`ville:${normaliser(v.ville)}`, v.ville, [...v.motifs, v.ville], [v.code], [...vm, normaliser(v.ville)]); }
  for (const [ville, code, motifs] of [
    ['Valence', 'FR', ['valence']], ['Valencia', 'ES', ['valencia']], ['Las Palmas', 'ES', ['las palmas', 'las palmas de gran canaria', 'gran canaria']],
    ['Tenerife', 'ES', ['tenerife', 'santa cruz de tenerife']], ['Bilbao', 'ES', ['bilbao']], ['Séville', 'ES', ['seville', 'sevilla']], ['Malaga', 'ES', ['malaga']],
    ['Montréal', 'CA', ['montreal']], ['Saint-Denis (La Réunion)', 'RE', ['saint denis de la reunion']],
  ] as Array<[string, string, string[]]>) lieu(`ville:${normaliser(ville)}`, ville, motifs, [code], motifs.map(normaliser));
  for (const [nom, code, motifs] of [
    ['La Réunion', 'RE', ['reunion', 'la reunion', 'ile de la reunion']], ['Guadeloupe', 'GP', ['guadeloupe']], ['Martinique', 'MQ', ['martinique']],
    ['Guyane', 'GF', ['guyane']], ['Mayotte', 'YT', ['mayotte']], ['Polynésie', 'PF', ['polynesie', 'tahiti']], ['Nouvelle-Calédonie', 'NC', ['nouvelle caledonie', 'noumea']],
  ] as Array<[string, string, string[]]>) lieu(`pays:${code}`, nom, motifs, [code]);
  lieu('outre-mer', 'outre-mer', ['outre mer', 'outremer', 'dom', 'dom tom', 'drom', 'territoires d outre mer'], PAYS_OUTREMER);
  for (const [code, p] of Object.entries(PAYS)) lieu(`pays:${code}`, p.nom, [...p.motifs, p.nom], code === 'FR' ? PAYS_FRANCE : [code]);
  lieu('europe', 'Europe', ['europe', 'europeen', 'europeenne', 'union europeenne'], [...Object.keys(PAYS), ...PAYS_OUTREMER]);
  // Télétravail.
  const dist = (t: 'distance' | 'total' | 'hybride' | 'sur_site', libelle: string, declencheurs: string[]) =>
    ajouter(l, declencheurs, { type: 'distance', cle: `distance:${t}`, libelle, poids: POIDS.distance, teletravail: t });
  dist('distance', 'télétravail', ['teletravail', 'tele travail', 'remote', 'a distance', 'distanciel', 'de chez moi', 'depuis chez moi', 'de la maison', 'home office', 'travail a domicile', 'domicile', 'anywhere']);
  dist('total', 'full remote', ['full remote', 'fully remote', 'teletravail complet', 'teletravail total', 'teletravail a 100', '100 teletravail', '100 remote', 'entierement a distance', 'totalement a distance', 'que du teletravail', 'tout a distance']);
  dist('hybride', 'hybride', ['hybride', 'hybrid', 'teletravail partiel', 'quelques jours de teletravail']);
  dist('sur_site', 'sur place', ['sur site', 'sur place', 'presentiel', 'au studio', 'on site', 'onsite']);
  // Contrats.
  const contrat = (c: Contrat, declencheurs: string[]) =>
    ajouter(l, declencheurs, { type: 'contrat', cle: `contrat:${c}`, libelle: c === 'CDDU' ? 'intermittent' : LIBELLE_CONTRAT[c], poids: POIDS.contrat, contrat: c, motifs: declencheurs });
  contrat('CDI', ['cdi', 'permanent', 'duree indeterminee', 'contrat long']);
  contrat('CDD', ['cdd', 'duree determinee', 'fixed term', 'temporaire', 'contrat court']);
  contrat('CDDU', ['cddu', 'intermittent', 'intermittente', 'intermittents', 'intermittentes', 'intermittence']);
  contrat('Freelance', ['freelance', 'free lance', 'freelancer', 'independant', 'independante', 'independants', 'auto entrepreneur', 'auto entrepreneuse', 'micro entreprise', 'prestataire', 'contractor']);
  contrat('Stage', ['stage', 'stages', 'stagiaire', 'stagiaires', 'internship', 'intern', 'interns']);
  contrat('Alternance', ['alternance', 'alternant', 'alternante', 'apprentissage', 'apprenti', 'apprentie', 'apprenticeship', 'contrat pro', 'contrat de professionnalisation']);
  // Niveau.
  const niveau = (cle: string, libelle: string, declencheurs: string[], motifs: string[]) =>
    ajouter(l, declencheurs, { type: 'niveau', cle: `niveau:${cle}`, libelle, poids: POIDS.niveau, motifs });
  niveau('junior', 'junior', [...MOTS_JUNIOR, 'debut', 'sans experience', 'sortie d ecole', 'jeune'], [...MOTS_JUNIOR, 'entry level', 'graduate*']);
  niveau('lead', 'lead / supervision', ['lead', 'chef', 'cheffe', 'superviseur', 'superviseuse', 'supervisor', 'supervision', 'responsable', 'head of'], ['lead', 'supervis*', 'head of', 'chef', 'responsable', 'director']);
  niveau('senior', 'confirmé', MOTS_SENIOR.filter(m => !['lead', 'superviseur', 'superviseuse', 'supervisor', 'chef d equipe', 'head of'].includes(m)), ['senior', 'confirme*', 'experimente*', 'expert*']);
  // Langues.
  for (const g of LANGUES) ajouter(l, g.motifs, { type: 'langue', cle: `langue:${g.langue}`, libelle: g.langue, poids: POIDS.langue, motifs: g.motifs });
  // Nouveautés et profil.
  ajouter(l, ['nouvelle', 'nouvelles', 'nouveau', 'nouveaux', 'nouveaute', 'nouveautes', 'recent', 'recente', 'recents', 'recentes', 'derniere', 'dernieres', 'dernier', 'derniers', 'aujourd hui', 'du jour', 'cette semaine', 'fraiche', 'fraiches', 'fraichement'],
    { type: 'recence', cle: 'recence', libelle: 'nouvelles', poids: POIDS.recence });
  ajouter(l, ['pour moi', 'qui me correspond', 'qui me correspondent', 'me correspond', 'me correspondent', 'mon profil', 'mon cv', 'mes competences', 'le mieux', 'les mieux', 'la meilleure', 'les meilleures', 'le meilleur', 'les meilleurs', 'meilleur score', 'meilleure correspondance', 'pertinente', 'pertinentes', 'pertinent', 'pertinents', 'qui me va', 'qui me vont', 'adaptee', 'adaptees', 'ideale', 'ideal', 'parfaite', 'parfait'],
    { type: 'profil', cle: 'profil', libelle: 'ton profil', poids: POIDS.profil });
  // Les plus longs d'abord (« toon boom storyboard pro » avant « storyboard », « video mapping » avant « mapping »).
  return l.sort((a, b) => b.mots.length - a.mots.length || b.mots.join(' ').length - a.mots.join(' ').length);
}

function correspondA(mots: string[], i: number, d: Declencheur): boolean {
  if (i + d.mots.length > mots.length) return false;
  for (let j = 0; j < d.mots.length; j++) {
    const m = mots[i + j]!, p = d.mots[j]!;
    if (d.prefixe && j === d.mots.length - 1 ? !m.startsWith(p) : m !== p) return false;
  }
  return true;
}

interface Analyse { criteres: Critere[]; libres: string[]; tout: boolean; recommencer: boolean; mots: string[] }

function analyserTexte(texte: string): Analyse {
  const dec = (declencheurs ??= construire());
  const n = normaliser(texte);
  const mots = n.split(' ').filter(Boolean);
  const pris = new Array<boolean>(mots.length).fill(false);
  const criteres: Critere[] = [];
  const recommencer = RECOMMENCER.some(r => contient(n, r));
  let finPrecedent = -1, groupes = 0;
  for (let i = 0; i < mots.length; i++) {
    if (pris[i]) continue;
    const d = dec.find(x => correspondA(mots, i, x) && !pris.slice(i, i + x.mots.length).some(Boolean));
    if (!d) continue;
    for (let j = i; j < i + d.mots.length; j++) pris[j] = true;
    // Négation : « pas de », « sans », « hors »… dans les trois mots qui précèdent (en sautant les petits mots).
    let negatif = false;
    for (let k = i - 1, vus = 0; k >= 0 && vus < 3; k--) {
      const m = mots[k]!;
      if (NEGATIONS.has(m)) { negatif = true; break; }
      if (pris[k]) break;
      if (!MOTS_VIDES.has(m)) vus++;
    }
    const c: Critere = { ...d.gabarit, negatif };
    // Seuls « ou » et des petits mots entre ce critère et le précédent : les deux vont ensemble.
    const entre = finPrecedent >= 0 ? mots.slice(finPrecedent, i) : [];
    const precedent = criteres[criteres.length - 1];
    if (precedent && entre.some(m => OU.has(m)) && entre.every(m => OU.has(m) || MOTS_VIDES.has(m))) {
      precedent.groupe ??= `ou:${n}:${groupes++}`;
      c.groupe = precedent.groupe;
    }
    const deja = criteres.findIndex(x => x.cle === c.cle);
    if (deja >= 0) criteres[deja] = c; else criteres.push(c);
    i += d.mots.length - 1;
    finPrecedent = i + 1;
  }
  const tout = TOUT.some(t => contient(n, t)) && criteres.length === 0;
  const libres: string[] = [];
  mots.forEach((m, i) => {
    if (pris[i] || MOTS_VIDES.has(m) || NEGATIONS.has(m) || m.length < 3 || /^\d+$/.test(m)) return;
    if (RECOMMENCER.some(r => r.split(' ').includes(m)) || TOUT.includes(m)) return;
    libres.push(m);
  });
  return { criteres, libres, tout, recommencer, mots };
}

/** Comprend une demande, en tenant compte de la précédente quand on la précise (« et en CDI », « plutôt à Lyon »). */
export function comprendre(texte: string, precedente: Demande | null = null): Demande {
  const a = analyserTexte(texte);
  const libres: Critere[] = a.libres.map(m => ({ type: 'mot', cle: `mot:${m}`, libelle: m, negatif: false, poids: POIDS.mot, motifs: [m] }));
  const nouveaux = [...a.criteres, ...libres];
  if (a.tout) return { texte, criteres: [], tout: true };
  const base = precedente && !precedente.tout && !a.recommencer ? precedente.criteres : [];
  const suite = base.length > 0 && (
    CONTINUATION.has(a.mots[0] ?? '') ||
    (!nouveaux.some(c => PRINCIPAUX.has(c.type)) && nouveaux.some(c => !CLASSEMENT.has(c.type)) && base.some(c => PRINCIPAUX.has(c.type)))
  );
  if (!suite) return { texte, criteres: nouveaux, tout: false };
  let fusion = base.filter(c => !nouveaux.some(x => x.cle === c.cle));
  for (const c of nouveaux) if (!c.negatif && EXCLUSIFS.has(c.type)) fusion = fusion.filter(x => x.negatif || x.type !== c.type);
  return { texte: `${precedente?.texte ?? ''} · ${texte}`, criteres: [...fusion, ...nouveaux], tout: false };
}

// ─── Correspondance avec les offres ───────────────────────────────────────────────────────────

interface Textes { titre: string; desc: string; ent: string; ville: string; pays: string; metier: Textes | null }
const cacheTextes = new WeakMap<object, Textes>();
/** « UV mapping » n'est pas du vidéo mapping (mêmes faux amis que le moteur de score). */
const sansFauxAmis = (t: string) => FAUX_AMIS.reduce((x, f) => retirer(x, f), t);
/** Pour les métiers, « Storyboard Pro » est un logiciel, pas un poste de storyboard. */
const LOGICIELS_PIEGES = ['toon boom storyboard pro', 'storyboard pro', 'storyboardpro'];
const sansLogicielsPieges = (t: string) => LOGICIELS_PIEGES.reduce((x, f) => retirer(x, f), t);
function textes(o: OffreAnalysee): Textes {
  let t = cacheTextes.get(o);
  if (!t) {
    const base: Textes = { titre: sansFauxAmis(normaliser(o.titre)), desc: sansFauxAmis(normaliser(o.description)), ent: normaliser(o.entreprise), ville: normaliser(o.lieu.ville ?? ''), pays: normaliser(o.lieu.pays ?? ''), metier: null };
    base.metier = { ...base, titre: sansLogicielsPieges(base.titre), desc: sansLogicielsPieges(base.desc), metier: null };
    t = base;
    cacheTextes.set(o, t);
  }
  return t;
}

function dans(t: Textes, motifs: readonly string[], titre = 1, desc = 0.6, ent = 0.5): number {
  if (contientUn(t.titre, motifs)) return titre;
  if (contientUn(t.desc, motifs)) return desc;
  if (contientUn(t.ent, motifs)) return ent;
  return 0;
}

/** Valeur (0 à 1) d'un critère pour une offre. */
export function valeur(c: Critere, o: OffreAnalysee, maintenant = Date.now()): number {
  const t = textes(o);
  switch (c.type) {
    case 'specialite': {
      if (c.specialite && o.analyse.specialites.includes(c.specialite)) return 1;
      const m = c.specialite ? MOTS_SPECIALITE[c.specialite] : null;
      if (!m) return 0;
      return Math.max(dans(t, m.coeur, 1, 0.8, 0.5), dans(t, m.voisins, 0.35, 0.25, 0.2));
    }
    case 'metier': {
      let v = dans(t.metier ?? t, c.motifs ?? [], 1, 0.6, 0.5);
      if (c.cle === 'metier:animation-2d' && o.analyse.specialites.includes('cut_out_2d')) v = Math.max(v, 0.8);
      return v;
    }
    case 'logiciel': return dans(t, c.motifs ?? [], 1, 1, 0.5);
    case 'secteur': return dans(t, c.motifs ?? [], 1, 0.7, 0.7);
    case 'niveau': return dans(t, c.motifs ?? [], 1, 0.5, 0);
    case 'langue': return dans(t, c.motifs ?? [], 1, 1, 0);
    case 'lieu': {
      const villes = c.villes ?? [];
      if (villes.length && t.ville && villes.some(v => contient(t.ville, v) || contient(v, t.ville))) return 1;
      const code = o.lieu.codePays;
      if (!villes.length) {
        if (code && c.pays?.includes(code)) return 1;
        if (!code && c.pays?.some(p => PAYS[p] && contientUn(t.pays, PAYS[p]!.motifs))) return 1;
      }
      if (villes.length && (contientUn(t.titre, villes) || contientUn(t.desc, villes))) return 0.6;
      if (o.teletravail === 'total') return 0.5;
      if (villes.length && code && c.pays?.includes(code)) return 0.3;
      return 0;
    }
    case 'distance': {
      const tt = o.teletravail;
      const ecrit = contientUn(`${t.titre} ${t.desc}`, ['remote', 'teletravail', 'a distance']) !== null;
      if (c.teletravail === 'distance') return tt === 'total' ? 1 : tt === 'hybride' ? 0.8 : ecrit ? 0.6 : tt === 'inconnu' ? 0.1 : 0;
      if (c.teletravail === 'total') return tt === 'total' ? 1 : tt === 'hybride' ? 0.4 : ecrit ? 0.3 : 0;
      if (c.teletravail === 'hybride') return tt === 'hybride' ? 1 : tt === 'total' ? 0.7 : tt === 'inconnu' ? 0.2 : 0;
      return tt === 'sur_site' ? 1 : tt === 'hybride' ? 0.5 : tt === 'inconnu' ? 0.4 : 0;
    }
    case 'contrat': {
      if (c.contrat && o.contrat === c.contrat) return 1;
      if (contientUn(`${t.titre} ${t.desc}`, c.motifs ?? [])) return 0.7;
      return o.contrat === 'Inconnu' ? 0.25 : 0;
    }
    case 'recence': {
      const jours = (maintenant - new Date(o.dateCollecte).getTime()) / 86400000;
      return jours <= 2 ? 1 : jours <= 7 ? 0.7 : jours <= 30 ? 0.4 : 0.1;
    }
    case 'profil': return Math.max(0, Math.min(1, o.analyse.score / 100));
    case 'mot': {
      const w = c.motifs?.[0] ?? '';
      const variantes = w.endsWith('s') && w.length > 4 ? [w, w.slice(0, -1)] : [w, `${w}s`];
      if (contientUn(t.ent, variantes)) return 1;
      if (contientUn(t.titre, variantes)) return 0.8;
      if (contientUn(t.desc, variantes)) return 0.4;
      if (contientUn(t.ville, variantes) || contientUn(t.pays, variantes)) return 0.8;
      return 0;
    }
  }
}

/** Classe les offres pour une demande : celles qui cochent tout, sinon les plus proches. */
export function chercher<T extends OffreAnalysee>(offres: T[], demande: Demande, maintenant = Date.now()): Recherche<T> {
  const total = offres.length;
  if (demande.tout) return { demande, complets: [], proches: [], inconnus: [], total };
  // Un mot introuvable dans toutes les annonces n'empêche pas de répondre : on le signale.
  const inconnus: string[] = [];
  const criteres = demande.criteres.filter(c => {
    if (c.type !== 'mot') return true;
    if (offres.some(o => valeur(c, o, maintenant) > 0)) return true;
    inconnus.push(c.libelle);
    return false;
  });
  const d: Demande = { ...demande, criteres };
  if (!criteres.length) return { demande: d, complets: [], proches: [], inconnus, total };
  // « Roubaix ou Lille », « CDD ou intermittent » : un même type exclusif se lit comme un « ou ».
  const groupes = new Map<string, Critere[]>();
  for (const c of criteres) {
    if (c.negatif) continue;
    const cle = c.groupe ?? (EXCLUSIFS.has(c.type) ? `type:${c.type}` : c.cle);
    groupes.set(cle, [...(groupes.get(cle) ?? []), c]);
  }
  const negatifs = criteres.filter(c => c.negatif);
  const res: Resultat<T>[] = [];
  for (const o of offres) {
    if (negatifs.some(c => valeur(c, o, maintenant) >= 0.6)) continue;
    let points = 0, max = 0;
    const trouves: Critere[] = [], manques: Critere[] = [];
    for (const g of groupes.values()) {
      const vals = g.map(c => valeur(c, o, maintenant));
      const v = Math.max(...vals), poids = Math.max(...g.map(c => c.poids));
      max += poids; points += poids * v;
      if (v >= 0.5) g.forEach((c, i) => {
        if (vals[i]! < 0.5) return;
        // Une offre en télétravail complet convient où qu'on habite : on le dit plutôt que d'écrire « Paris ».
        trouves.push(c.type === 'lieu' && vals[i] === 0.5 && o.teletravail === 'total' ? { ...c, libelle: `${c.libelle} : à distance` } : c);
      });
      else if (!g.every(c => CLASSEMENT.has(c.type))) manques.push(...g);
    }
    res.push({ offre: o, part: max > 0 ? points / max : 1, trouves, manques });
  }
  res.sort((a, b) => b.part - a.part || b.offre.analyse.score - a.offre.analyse.score || b.offre.dateCollecte.localeCompare(a.offre.dateCollecte));
  const complets = res.filter(r => r.manques.length === 0);
  const proches = complets.length ? [] : res.filter(r => r.part > 0.15).slice(0, 3);
  return { demande: d, complets, proches, inconnus, total };
}

/** « cut-out, Roubaix ou Lille, sans 3D » */
export function resume(d: Demande): string {
  const morceaux: string[] = [];
  const vus = new Set<string>();
  for (const c of d.criteres) {
    if (c.negatif) { morceaux.push(`sans ${c.libelle}`); continue; }
    const cle = c.groupe ?? (EXCLUSIFS.has(c.type) ? `type:${c.type}` : c.cle);
    if (vus.has(cle)) continue;
    vus.add(cle);
    morceaux.push(d.criteres.filter(x => !x.negatif && (x.groupe ?? (EXCLUSIFS.has(x.type) ? `type:${x.type}` : x.cle)) === cle).map(x => x.libelle).join(' ou '));
  }
  return morceaux.join(', ');
}

/**
 * Ce que répond la planète : phrases courtes et factuelles.
 * `detail` ajoute l'offre en tête (pour la réponse dite à voix haute ; à l'écran, la carte la montre déjà).
 */
export function reponse(r: Recherche, detail = false): string {
  const { demande: d, complets, proches, inconnus, total } = r;
  const absents = inconnus.length ? ` « ${inconnus.join(', ')} » : introuvable dans les annonces.` : '';
  if (d.tout) return `Voici toutes les offres (${total}).`;
  if (!d.criteres.length) {
    return inconnus.length
      ? `« ${inconnus.join(', ')} » : introuvable dans les ${total} annonces. Essaie un métier, une ville, un logiciel ou un contrat.`
      : 'Je n’ai pas compris. Essaie un métier (cut-out, layout, storyboard), une ville, un logiciel ou un contrat.';
  }
  const premier = (complets[0] ?? proches[0])?.offre;
  const ou = premier ? [premier.lieu.ville, premier.lieu.pays].filter(Boolean)[0] : null;
  const chez = premier ? `${premier.entreprise}${ou ? `, ${ou}` : ''}${premier.teletravail === 'total' ? ', à distance' : ''}` : '';
  const enTete = detail && premier ? ` En tête : ${chez}.` : '';
  // Seulement « les plus récentes » ou « pour mon profil » : c'est un classement.
  if (d.criteres.every(c => CLASSEMENT.has(c.type)) && premier) {
    if (d.criteres.some(c => c.type === 'profil')) return `Les offres classées pour ton profil.${detail ? ` En tête : ${chez}, ${premier.analyse.score} %.` : ''}${absents}`;
    return `Les offres, des plus récentes aux plus anciennes.${enTete}${absents}`;
  }
  const q = resume(d);
  if (complets.length) return `${complets.length} annonce${complets.length > 1 ? 's' : ''} pour « ${q} ».${enTete}${absents}`;
  if (proches.length) return `Rien ne coche tout pour « ${q} ». Voici ${proches.length > 1 ? `les ${proches.length} plus proches` : 'la plus proche'}.${enTete}${absents}`;
  return `Rien pour « ${q} » parmi les ${total} annonces. Essaie un autre mot.${absents}`;
}
