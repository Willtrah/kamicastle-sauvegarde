/**
 * Repères de salaire (enquête du 4 novembre 2026) : ce qu'un employeur doit au moins payer en France, et quelques
 * constats sourcés du marché de l'animation. Chaque montant vient d'un texte officiel ou d'une étude citée ; rien
 * n'est estimé ici. Les minima servent à situer une annonce française (« 12 % au-dessus du minimum ») ; les constats
 * du marché ne sont jamais comparés ligne à ligne, ils donnent seulement un ordre de grandeur.
 *
 * À mettre à jour à chaque nouvel avenant salaires de la convention de l'animation, et à chaque revalorisation du SMIC.
 */
import type { Contrat, Specialite } from './types';
import { PAR_AN, type PeriodeSalaire, type SalaireDetecte } from './salaires';

export type UniteRepere = PeriodeSalaire;

export interface Repere {
  id: string;
  /** Intitulé complet, tel que le texte officiel le nomme. */
  libelle: string;
  /** Pour une phrase : « 12 % au-dessus du minimum conventionnel d'animateur ». */
  court: string;
  /** Montants bruts connus, par unité (CDDU : jour de 7 h et semaine de 35 h ; CDI ou CDD : mois de 35 h). */
  valeurs: Partial<Record<UniteRepere, number>>;
  /** Le montant affiché en premier et son unité. */
  montant: number;
  unite: UniteRepere;
  /** Équivalent annuel brut indicatif (pour le trait sur les barres). */
  annuel: number;
  /** false : montant sans cotisations (gratification de stage), affiché sans « brut ». */
  brut?: boolean;
  source: string;
  url: string;
  date: string;
  note?: string;
}

export const libelleUnite = (u: UniteRepere): string =>
  u === 'an' ? 'par an' : u === 'mois' ? 'par mois' : u === 'semaine' ? 'par semaine' : u === 'jour' ? 'par jour' : 'de l’heure';

// ─── Convention collective de la production de films d'animation (IDCC 2412) ─────────────────────────────
// Avenant n° 21 du 30 juillet 2026 (négociation annuelle 2026) : +2 % pour les catégories VI à III B, +1,8 % pour
// III A à I, en vigueur le 1er octobre 2026 dans les studios adhérents d'AnimFrance ou du SPI (extension à toute la
// branche demandée, pas encore publiée en novembre 2026). Pour les autres studios, la grille de l'avenant n° 19
// (1er juillet 2024, étendu le 6 décembre 2024) reste due, environ 2 % plus bas, et jamais moins que le SMIC.
// Montants relevés dans le PDF de l'avenant publié par AnimFrance, vérifiés ligne à ligne : grille 2024 × 1,02 ou × 1,018.
const SOURCE_ANIMATION = {
  source: 'avenant n° 21 de la convention de l’animation (IDCC 2412), grilles AnimFrance',
  url: 'https://www.animfrance.fr/storage/wsm_medias/avenantn021-naopfa2026corrvdef-grilles52100.pdf',
  date: 'en vigueur depuis le 1er octobre 2026 dans les studios adhérents d’AnimFrance ou du SPI',
};

const euros = (n: number) => n.toFixed(2).replace('.', ',');
function fonction(id: string, libelle: string, court: string, jour: number, semaine: number, mois: number): Repere {
  return {
    id, libelle, court, valeurs: { jour, semaine, mois, heure: Math.round(semaine / 35 * 100) / 100 }, montant: semaine, unite: 'semaine', annuel: Math.round(mois * 12),
    ...SOURCE_ANIMATION,
    note: `En CDD d’usage (intermittent), ${euros(semaine)} € la semaine de 35 h et ${euros(jour)} € la journée de 7 h ; en CDI ou CDD, ${euros(mois)} € par mois.`,
  };
}

const ANIMATION = {
  animateur: fonction('ccn-animateur', 'Animateur confirmé (catégorie III B)', 'minimum conventionnel d’animateur', 135.22, 676.12, 2473.69),
  assistantAnimateur: fonction('ccn-assistant-animateur', 'Assistant animateur (catégorie IV)', 'minimum conventionnel d’assistant animateur', 111.24, 556.21, 2048.21),
  chefAnimateur: fonction('ccn-chef-animateur', 'Animateur, position chef (catégorie II)', 'minimum conventionnel de chef animateur', 159.02, 795.09, 2925.35),
  intervalliste: fonction('ccn-intervalliste', 'Intervalliste (catégorie V)', 'minimum conventionnel d’intervalliste', 96.78, 483.89, 1904.36),
  layout: fonction('ccn-layout', 'Dessinateur lay out confirmé (catégorie III B), qui assure aussi le posing des personnages', 'minimum conventionnel de dessinateur layout', 123.30, 616.52, 2251.16),
  chefLayout: fonction('ccn-chef-layout', 'Dessinateur lay out, position chef (catégorie II)', 'minimum conventionnel de chef layout', 149.78, 748.88, 2764.95),
  storyboard: fonction('ccn-storyboard', 'Story-boarder confirmé (catégorie II)', 'minimum conventionnel de storyboarder', 159.02, 795.09, 2936.66),
  chefStoryboard: fonction('ccn-chef-storyboard', 'Story-boarder, position chef (catégorie I)', 'minimum conventionnel de chef storyboarder', 176.36, 881.82, 3244.08),
  decor: fonction('ccn-decor', 'Décorateur confirmé (catégorie III B)', 'minimum conventionnel de décorateur', 116.14, 580.72, 2133.72),
  compositing: fonction('ccn-compositing', 'Infographiste compositing confirmé (catégorie III B)', 'minimum conventionnel de compositing', 118.58, 592.88, 1946.22),
  rigging: fonction('ccn-rigging', 'Infographiste rigging / set up confirmé (catégorie III B)', 'minimum conventionnel de rigging', 130.45, 652.27, 2251.16),
};

// ─── Vidéo de spectacle et d'événement (IDCC 3252, annexe II) ───────────────────────────────────────────
// Avenant n° 7 du 1er juin 2026, étendu par arrêté du 24 août 2026 (JORF du 4 septembre 2026), en vigueur le
// 1er octobre 2026 pour tous les employeurs de la branche (prestataires de la création et de l'événement). Aucun
// intitulé « mapping » ni « régisseur vidéo » dans la grille : la fonction la plus proche est donnée comme repère.
const SOURCE_VIDEO = {
  source: 'avenant n° 7 de la convention de la création et de l’événement (IDCC 3252)',
  url: 'https://www.festivalscine.com/wp-content/uploads/2026/09/Avenant-n%C2%B07-CCN-ESCE-3252-NAO-2026.pdf',
  date: 'en vigueur depuis le 1er octobre 2026',
};
function technicien(id: string, libelle: string, court: string, heure: number, mois: number): Repere {
  return {
    id, libelle, court, valeurs: { heure, jour: Math.round(heure * 7 * 100) / 100, semaine: Math.round(heure * 35 * 100) / 100, mois }, montant: mois, unite: 'mois', annuel: Math.round(mois * 12),
    ...SOURCE_VIDEO, note: `En CDD d’usage, ${euros(heure)} € de l’heure.`,
  };
}
const VIDEO = {
  technicienVideo: technicien('esce-technicien-video', 'Technicien vidéo spectacle vivant (niveau 3), le plus proche du vidéo mapping', 'minimum conventionnel de technicien vidéo', 13.93, 2032),
  mediaServeur: technicien('esce-media-serveur', 'Technicien média serveur (niveau 4)', 'minimum conventionnel de technicien média serveur', 15.39, 2245),
};

// ─── SMIC et gratification de stage ─────────────────────────────────────────────────────────────────────
// SMIC : arrêté du 22 mai 2026 (JORF du 24 mai 2026), revalorisation de 2,41 % au 1er juin 2026.
const SMIC_HORAIRE = 12.31;
const SMIC_MENSUEL = 1867.02;
// Gratification : 15 % du plafond horaire de la Sécurité sociale (30 € en 2026), due au-delà de deux mois de stage.
const GRATIFICATION_HORAIRE = 4.5;

const smic: Repere = {
  id: 'smic', libelle: 'SMIC, pour un temps plein de 35 h', court: 'SMIC',
  valeurs: { heure: SMIC_HORAIRE, jour: Math.round(SMIC_HORAIRE * 7 * 100) / 100, semaine: Math.round(SMIC_HORAIRE * 35 * 100) / 100, mois: SMIC_MENSUEL, an: Math.round(SMIC_MENSUEL * 12) },
  montant: SMIC_MENSUEL, unite: 'mois', annuel: Math.round(SMIC_MENSUEL * 12),
  source: 'service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A18916', date: 'depuis le 1er juin 2026',
  note: `Soit ${euros(SMIC_HORAIRE)} € de l’heure.`,
};

const stage: Repere = {
  id: 'stage', libelle: 'Gratification minimale d’un stage de plus de deux mois', court: 'minimum légal de gratification de stage',
  valeurs: { heure: GRATIFICATION_HORAIRE, mois: 693 },
  montant: GRATIFICATION_HORAIRE, unite: 'heure', annuel: 693 * 12, brut: false,
  source: 'entreprendre.service-public.gouv.fr', url: 'https://entreprendre.service-public.gouv.fr/actualites/A18709', date: 'depuis le 1er janvier 2026',
  note: 'Environ 693 € pour un mois de 154 heures.',
};

export const REPERES_FRANCE = {
  intro: 'Les minimums qu’un employeur doit respecter en France. Dans l’animation, la grille du 1er octobre 2026 s’applique dans les studios adhérents d’AnimFrance ou du SPI ; les autres doivent au moins la grille de juillet 2024 (environ 2 % de moins), et jamais moins que le SMIC. Un salaire d’annonce plus bas mérite une question avant de candidater.',
  smic, stage,
  animation: Object.values(ANIMATION),
  video: Object.values(VIDEO),
  get tous(): Repere[] { return [smic, stage, ...Object.values(ANIMATION), ...Object.values(VIDEO)]; },
};

/**
 * Le minimum officiel qui s'applique le plus probablement à une annonce française, d'après son intitulé : la fonction de
 * la convention de l'animation quand l'intitulé la nomme, la gratification pour un stage, le SMIC sinon. Rien pour
 * l'alternance (minimum selon l'âge) ni pour un freelance (pas de salaire minimum).
 */
export function repereDuPoste(titre: string, contrat: Contrat | string, specialites: readonly Specialite[] = []): Repere | null {
  if (contrat === 'Alternance' || contrat === 'Freelance' || /\b(alternance|apprenti|apprentissage|freelance|indépendant)\b/i.test(titre)) return null;
  if (contrat === 'Stage' || /\b(stage|stagiaire|internship|intern)\b/i.test(titre)) return Number.isFinite(stage.montant) ? stage : null;
  const t = titre.toLowerCase();
  const animation = specialites.includes('cut_out_2d') || /\b(2d|animation|animé|anim\b|cut.?out|harmony|toon boom|série|film)/i.test(t);
  let r: Repere | null = null;
  if (/(chef|lead|superviseur|supervisor|head of).{0,12}story ?-?board/.test(t)) r = ANIMATION.chefStoryboard;
  else if (/story ?-?board/.test(t)) r = ANIMATION.storyboard;
  else if (/(chef|lead|superviseur|supervisor|head of).{0,20}lay ?-?out/.test(t)) r = ANIMATION.chefLayout;
  else if (/lay ?-?out|posing|\bposeu[rs]e?\b|pose artist/.test(t)) r = ANIMATION.layout;
  else if (/(chef|lead|superviseur|supervisor|head of|directeur|director).{0,16}animat/.test(t) && animation) r = ANIMATION.chefAnimateur;
  else if (/intervall|inbetween|in-between/.test(t)) r = ANIMATION.intervalliste;
  else if (/(assistant|assistante).{0,6}animat|animation assistant/.test(t)) r = ANIMATION.assistantAnimateur;
  else if (/\banimat(eur|rice|eurs|rices|or|ors)\b/.test(t) && animation) r = ANIMATION.animateur;
  else if (/d[ée]corat|background (artist|painter|designer)|\bdécor\b/.test(t)) r = ANIMATION.decor;
  else if (/compositing|compositeu[rs]|compositor/.test(t)) r = ANIMATION.compositing;
  else if (/\brig(ging|ger)?\b|set ?-?up 2d/.test(t)) r = ANIMATION.rigging;
  else if (/m[ée]dia ?serveur|media server/.test(t)) r = VIDEO.mediaServeur;
  else if (/mapping|vid[ée]o ?projection|r[ée]gi(e|sseu[rs]e?) vid[ée]o|technicien(ne)? vid[ée]o|video technician/.test(t)) r = VIDEO.technicienVideo;
  return r ?? (Number.isFinite(smic.montant) ? smic : null);
}

/**
 * Le même repère, exprimé dans la période de l'annonce, pour comparer comme à comme : un taux journalier avec le minimum
 * journalier (CDDU), un salaire mensuel avec le minimum mensuel, un salaire annuel avec douze mois.
 */
export function repereDansPeriode(r: Repere, periode: PeriodeSalaire): number | null {
  const v = r.valeurs;
  if (v[periode] !== undefined) return v[periode]!;
  if (periode === 'an' && v.mois !== undefined) return v.mois * 12;
  if (periode === 'heure' && v.semaine !== undefined) return v.semaine / 35;
  if (periode === 'jour' && v.semaine !== undefined) return v.semaine / 5;
  if (periode === 'semaine' && v.heure !== undefined) return v.heure * 35;
  if (periode === 'mois' && v.an !== undefined) return v.an / 12;
  return v.mois !== undefined ? v.mois * 12 / PAR_AN[periode] : null;
}

/** Écart d'un salaire en euros à un repère, dans la période de l'annonce (milieu de fourchette), en pour cent arrondi. */
export function ecartAuRepere(s: Pick<SalaireDetecte, 'min' | 'max' | 'periode' | 'devise'>, r: Repere): number | null {
  if (s.devise !== 'EUR') return null;
  const ref = repereDansPeriode(r, s.periode);
  if (!ref || !Number.isFinite(ref)) return null;
  return Math.round(((s.min + s.max) / 2 / ref - 1) * 100);
}

/** Constats du marché (moyennes ou médianes observées, ou minima syndicaux étrangers) : un ordre de grandeur, jamais un minimum français. */
export interface Constat { id: string; pays: string; libelle: string; valeur: string; source: string; url: string; date: string }
export const CONSTATS_MARCHE: Constat[] = [
  { id: 'audiens-2023', pays: 'France', libelle: 'Salaire annuel brut moyen des permanents de la production de films d’animation (équivalent temps plein)',
    valeur: '27\u00a0000 € pour un non-cadre, 77\u00a0000 € pour un cadre ; 23\u00a0300 € pour un non-cadre de 20 à 29 ans',
    source: 'Audiens, « L’emploi dans la production de films d’animation »', url: 'https://www.audiens.org/files/live/sites/siteAudiens/files/03_documents/groupe/Etudes/Etude-Films-animation-2024.pdf', date: 'données 2023, publiées en novembre 2024' },
  { id: 'bectu-2025', pays: 'Royaume-Uni', libelle: 'Médianes animation et VFX (salariés), de 1-3 ans à 10 ans d’expérience et plus',
    valeur: '35\u00a0000 £, 50\u00a0000 £, 59\u00a0200 £, 74\u00a0200 £ par an ; en freelance, 230 £ à 360 £ par jour',
    source: 'Bectu Animation & VFX Branch, « Rate Card 2025 »', url: 'https://union.bectu.org.uk/resource/animation-and-vfx-branch-ratecard-2025.html', date: 'publiée le 27 juin 2025' },
  { id: 'shedrewthat-2024', pays: 'Royaume-Uni', libelle: 'Médianes déclarées par métier : animateur, storyboarder, layout, character designer',
    valeur: '37\u00a0000 £, 34\u00a0750 £, 28\u00a0600 £, 44\u00a0000 £ par an ; 240 £ par jour pour un animateur',
    source: 'She Drew That, « Salary Report 2024 »', url: 'https://skwigly.co.uk/wp-content/uploads/2024/12/She_Drew_That-Salary_Report_2024.pdf', date: 'enquête de septembre-octobre 2024, 493 réponses' },
  { id: 'tag-2026', pays: 'États-Unis', libelle: 'Minima syndicaux The Animation Guild (studios signataires, surtout à Los Angeles), taux plein : animator, layout, background, model designer ; story',
    valeur: '2\u00a0597,60 $ et 2\u00a0622,00 $ par semaine de 40 h',
    source: 'The Animation Guild, Local 839, « Wage Scales 2024-2027 »', url: 'https://animationguild.org/wp-content/uploads/2025/01/2024-27-Local-839-The-Animation-Guild-Wage-Rates_2025-01-02.pdf', date: 'du 2 août 2026 au 31 juillet 2027' },
];
