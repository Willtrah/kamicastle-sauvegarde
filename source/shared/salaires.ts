/**
 * Salaires publiés dans les annonces (demande du propriétaire, 4 novembre 2026 : voir les salaires proposés
 * par les studios, les classer du plus élevé au moins élevé, et voir la liste des salaires non indiqués).
 *
 * Rien n'est deviné. Un salaire n'est retenu que s'il est écrit dans l'annonce : un montant avec sa devise,
 * dans une phrase qui parle de rémunération, et une période écrite (an, mois, semaine, jour, heure) ou
 * évidente (montant annuel en milliers). Les chiffres d'affaires, budgets, primes, levées de fonds et montants
 * en millions sont écartés.
 *
 * Pour comparer des annonces écrites à l'heure, au jour ou en livres, le classement utilise un équivalent
 * annuel indicatif en euros : 12 mois, 52 semaines, 218 jours ou 1 607 heures par an (repères français), et les
 * taux de référence de la BCE datés ci-dessous. Le montant affiché reste toujours celui de l'annonce.
 */
export type PeriodeSalaire = 'an' | 'mois' | 'semaine' | 'jour' | 'heure';
export type DeviseSalaire = 'EUR' | 'GBP' | 'USD' | 'CAD' | 'CHF' | 'PLN' | 'SEK' | 'DKK' | 'NOK' | 'AUD' | 'JPY';

/** 1 euro = x devise : taux de référence de la BCE publiés le 3 novembre 2026. */
export const TAUX_EUR: Record<DeviseSalaire, number> = {
  EUR: 1, USD: 1.1179, GBP: 0.8336, CAD: 1.5623, CHF: 0.9166, PLN: 4.419, SEK: 10.9515, DKK: 7.4735, NOK: 10.3185, AUD: 1.6007, JPY: 176.95,
};
export const DATE_TAUX = '3 novembre 2026';
export const PAR_AN: Record<PeriodeSalaire, number> = { an: 1, mois: 12, semaine: 52, jour: 218, heure: 1607 };

export const LIBELLE_PERIODE: Record<PeriodeSalaire, string> = {
  an: 'par an', mois: 'par mois', semaine: 'par semaine', jour: 'par jour', heure: 'de l’heure',
};

const SYMBOLE: Record<DeviseSalaire, string> = {
  EUR: '€', GBP: '£', USD: '$', CAD: '$ CA', CHF: 'CHF', PLN: 'zł', SEK: 'kr', DKK: 'kr', NOK: 'kr', AUD: '$ AU', JPY: '¥',
};

export interface SalaireDetecte {
  /** Montants de l'annonce, dans sa devise et sa période. */
  min: number;
  max: number;
  devise: DeviseSalaire;
  periode: PeriodeSalaire;
  /** true : brut écrit ; false : net écrit ; null : non précisé. */
  brut: boolean | null;
  /** La phrase de l'annonce d'où vient le montant (abrégée). */
  extrait: string;
  /** Plusieurs fourchettes dans l'annonce (selon la ville, le niveau…) : réunies en une seule. */
  plusieurs: boolean;
  /** Équivalent annuel indicatif en euros, arrondi à la centaine. */
  annuelMin: number;
  annuelMax: number;
}

// Bornes plausibles par période, en euros (au-delà : coquille, budget ou montant hors salaire).
const BORNES: Record<PeriodeSalaire, [number, number]> = {
  an: [8000, 450000], mois: [350, 40000], semaine: [100, 9000], jour: [40, 3000], heure: [4, 500],
};
const PRIORITE: PeriodeSalaire[] = ['an', 'mois', 'jour', 'semaine', 'heure'];

const DEVISE_AVANT = String.raw`(US\$|CA\$|C\$|AU\$|A\$|\$|€|£|¥|\b(?:CHF|EUR|GBP|USD|CAD|PLN|SEK|DKK|NOK|AUD|JPY)\b)`;
const NOMBRE = String.raw`(\d{1,3}(?:[ .,']\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)`;
const DEVISE_APRES = String.raw`(€|euros?\b|£|\$|zł|\b(?:EUR|GBP|USD|CHF|CAD|PLN|SEK|DKK|NOK|kr|AUD|JPY)\b)`;
const MONTANT = new RegExp(`${DEVISE_AVANT}?\\s?${NOMBRE}(?:\\s?(k|K|mille)(?![a-zA-Zàâéèêëîïôûü]))?(?:\\s?${DEVISE_APRES})?`, 'g');
const LIEN_FOURCHETTE = /^\s*(?:-|à|a|au|to|et|and|jusqu'?à|up to)\s*$/i;
const MILLIONS = /^\s?(?:m\b|M\b|mn\b|millions?|milliards?|billions?|bn\b|b\b|B\b|T\b|trillions?)/;

const CONTEXTE = /(salaire|salary|salaries|\bpay\b|paid|rémunér|remuner|compensation|hiring range|pay range|base pay|wage|\brate\b|tarif|\btjm\b|gratification|indemnit|stipend|honoraires|cachet|\bfee\b|brut|gross|\bnet\b|per annum|par an\b|k€)/i;
// Montants qui ne sont pas un salaire : selon le mot qui les précède (« prime de », « budget de »…) ou qui les suit
// (« … de chiffre d'affaires », « … ARR »). « + bonus » après un salaire ne l'écarte pas.
const EXCLUSION_AVANT = /(chiffre d'affaires|revenue|\barr\b|budget|ad spend|assets|levée|raised|funding|valuation|valoris|\bprime\b|bonus|cooptation|referral|rembours|ticket|swile|mutuelle|investi|subvention|\bprix\b|\bprice\b|abonnement|carte cadeau|gift|frais)/i;
const EXCLUSION_APRES = /^[^.]{0,30}?(chiffre d'affaires|revenue|\barr\b|budget|ad spend|assets|levée|raised|funding|valuation|de ventes|of sales|investi)/i;

const PERIODES: [PeriodeSalaire, RegExp][] = [
  ['an', /(per annum|per year|a year|\/ ?year|\/ ?yr|yearly|annual(?:ly)?|\bp\.? ?a\.?(?![a-z])|par an\b|\/ ?an\b|annuel|\bpa\b)/i],
  ['mois', /(per month|a month|\/ ?month|\/ ?mo\b|monthly|par mois|\/ ?mois|mensuel)/i],
  ['semaine', /(per week|a week|\/ ?week|\/ ?wk|p\/w|\bpw\b|weekly|par semaine|\/ ?semaine|hebdomadaire)/i],
  ['jour', /(per day|a day|\/ ?day|daily|day rate|par jour|\/ ?jour|\/ ?j\b|journali|\btjm\b)/i],
  ['heure', /(per hour|an hour|\/ ?hour|\/ ?hr\b|\/ ?h\b|hourly|de l'heure|par heure|\/ ?heure|horaire)/i],
];

function normaliser(t: string): string {
  return t
    .replace(/[    ]/g, ' ')
    .replace(/[‐-―−]/g, '-')
    .replace(/[‘’ʼ]/g, "'");
}

function lireNombre(brut: string): number {
  let s = brut.replace(/[ ']/g, '');
  const point = s.lastIndexOf('.'), virgule = s.lastIndexOf(',');
  if (point >= 0 && virgule >= 0) {
    const decimal = point > virgule ? '.' : ',';
    s = s.split(decimal === '.' ? ',' : '.').join('');
    s = s.replace(decimal, '.');
  } else if (virgule >= 0) {
    s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (point >= 0) {
    s = /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s;
  }
  return Number(s);
}

function devise(code: string | undefined): DeviseSalaire | null {
  if (!code) return null;
  const c = code.toLowerCase();
  if (c === '€' || c.startsWith('euro') || c === 'eur') return 'EUR';
  if (c === '£' || c === 'gbp') return 'GBP';
  if (c === 'us$' || c === '$' || c === 'usd') return 'USD';
  if (c === 'ca$' || c === 'c$' || c === 'cad') return 'CAD';
  if (c === 'au$' || c === 'a$' || c === 'aud') return 'AUD';
  if (c === 'chf') return 'CHF';
  if (c === 'zł' || c === 'pln') return 'PLN';
  if (c === 'sek') return 'SEK';
  if (c === 'dkk') return 'DKK';
  if (c === 'nok') return 'NOK';
  if (c === 'kr') return 'SEK';
  if (c === '¥' || c === 'jpy') return 'JPY';
  return null;
}

interface Jeton { debut: number; fin: number; valeur: number; devise: DeviseSalaire | null; k: boolean; dollarNu: boolean }

function jetons(segment: string): Jeton[] {
  const res: Jeton[] = [];
  MONTANT.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = MONTANT.exec(segment))) {
    const fin = m.index + m[0].length;
    if (MILLIONS.test(segment.slice(fin, fin + 12))) continue;
    let valeur = lireNombre(m[2]!);
    if (!Number.isFinite(valeur)) continue;
    const k = Boolean(m[3]);
    if (k) valeur *= 1000;
    res.push({ debut: m.index, fin, valeur, devise: devise(m[1]) ?? devise(m[4]?.trim()), k, dollarNu: m[1] === '$' || m[4] === '$' });
  }
  return res;
}

function periodeProche(segment: string, debut: number, fin: number): PeriodeSalaire | null {
  const apres = segment.slice(fin, fin + 48);
  const avant = segment.slice(Math.max(0, debut - 40), debut);
  let meilleure: { p: PeriodeSalaire; d: number } | null = null;
  for (const [p, re] of PERIODES) {
    const a = apres.match(re);
    if (a && a.index !== undefined && (!meilleure || a.index < meilleure.d)) meilleure = { p, d: a.index };
    const b = avant.match(re);
    if (b && b.index !== undefined) {
      const d = avant.length - b.index + 20; // une période écrite avant compte, mais moins qu'après
      if (!meilleure || d < meilleure.d) meilleure = { p, d };
    }
  }
  return meilleure?.p ?? null;
}

interface Candidat { min: number; max: number; devise: DeviseSalaire; periode: PeriodeSalaire; brut: boolean | null; extrait: string; fort: boolean }

function candidats(segment: string, pays: string | null): Candidat[] {
  if (!CONTEXTE.test(segment) && !PERIODES.some(([, re]) => re.test(segment))) return [];
  const liste = jetons(segment);
  const res: Candidat[] = [];
  for (let i = 0; i < liste.length; i++) {
    const a = liste[i]!;
    let b: Jeton | null = null;
    const suivant = liste[i + 1];
    if (suivant && LIEN_FOURCHETTE.test(segment.slice(a.fin, suivant.debut))) { b = suivant; i++; }
    let dev = a.devise ?? b?.devise ?? null;
    if (!dev) continue;
    // « $ » seul dans une annonce canadienne ou australienne : le dollar du pays.
    if (dev === 'USD' && (a.dollarNu || b?.dollarNu) && pays) {
      if (/canada/i.test(pays)) dev = 'CAD';
      else if (/australi/i.test(pays)) dev = 'AUD';
    }
    // « 40-50k€ » : le premier nombre hérite des milliers du second.
    let vMin = a.valeur, vMax = b ? b.valeur : a.valeur;
    if (b && b.k && !a.k && vMin < 1000) vMin *= 1000;
    if (vMin > vMax) [vMin, vMax] = [vMax, vMin];
    const debut = a.debut, fin = (b ?? a).fin;
    const local = segment.slice(Math.max(0, debut - 36), Math.min(segment.length, fin + 30));
    if (EXCLUSION_AVANT.test(segment.slice(Math.max(0, debut - 36), debut)) || EXCLUSION_APRES.test(segment.slice(fin, fin + 40))) continue;
    let periode = periodeProche(segment, debut, fin);
    const enEuros = vMax / TAUX_EUR[dev];
    if (!periode) {
      if (a.k || b?.k || enEuros >= 12000) periode = 'an';
      else if (enEuros >= 900 && /(brut|net|salaire|rémunér)/i.test(segment) && (dev === 'EUR' || dev === 'CHF')) periode = 'mois';
      else continue;
    }
    const [bas, haut] = BORNES[periode];
    if (vMin / TAUX_EUR[dev] < bas || enEuros > haut) continue;
    const brut = /brut|gross/i.test(local) ? true : /\bnet\b/i.test(local) ? false : null;
    const fort = /(salaire|salary|\bpay\b|rémunér|remuner|compensation|hiring range|pay range|wage|gratification|\btjm\b|day rate)/i.test(segment);
    res.push({ min: vMin, max: vMax, devise: dev, periode, brut, extrait: abreger(segment, debut, fin), fort });
  }
  return res;
}

function abreger(segment: string, debut: number, fin: number): string {
  const s = segment.trim();
  if (s.length <= 220) return s;
  const a = Math.max(0, debut - 90), b = Math.min(segment.length, fin + 90);
  return `${a > 0 ? '…' : ''}${segment.slice(a, b).trim()}${b < segment.length ? '…' : ''}`;
}

function segments(texte: string): string[] {
  return normaliser(texte)
    .split(/\n+|•|;|\|(?=\s)|\s-\s(?=[A-ZÀ-Ý][a-zà-ÿ])|(?<=[.!?])\s+(?=[A-ZÀ-Ý])/)
    .map(s => s.trim())
    .filter(s => s.length > 2);
}

const arrondi = (n: number) => Math.round(n / 100) * 100;

/** Le salaire écrit dans le texte d'une annonce, ou null s'il n'y en a pas (ou s'il n'est pas sûr). */
export function detecterSalaire(texte: string, pays: string | null = null): SalaireDetecte | null {
  const tous = segments(texte).flatMap(seg => candidats(seg, pays));
  if (!tous.length) return null;
  const forts = tous.some(c => c.fort) ? tous.filter(c => c.fort) : tous;
  // Même devise et même période : les fourchettes (selon la ville, le niveau…) sont réunies.
  const groupes = new Map<string, Candidat[]>();
  for (const c of forts) {
    const cle = `${c.devise}|${c.periode}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), c]);
  }
  const choisi = [...groupes.values()].sort((g1, g2) => PRIORITE.indexOf(g1[0]!.periode) - PRIORITE.indexOf(g2[0]!.periode))[0]!;
  const premier = choisi[0]!;
  const min = Math.min(...choisi.map(c => c.min)), max = Math.max(...choisi.map(c => c.max));
  const facteur = PAR_AN[premier.periode] / TAUX_EUR[premier.devise];
  const brut = choisi.some(c => c.brut === true) ? true : choisi.some(c => c.brut === false) ? false : null;
  return {
    min, max, devise: premier.devise, periode: premier.periode, brut, extrait: premier.extrait,
    plusieurs: new Set(choisi.map(c => `${c.min}-${c.max}`)).size > 1,
    annuelMin: arrondi(min * facteur), annuelMax: arrondi(max * facteur),
  };
}

/** Pour un salaire non chiffré : ce que dit l'annonce, en quelques mots (ou null si elle n'en dit rien). */
export function noteSalaire(texte: string): string | null {
  const t = normaliser(texte);
  if (/(no compensation|unpaid|bénévol|non rémunéré|pas de rémunération|sans rémunération)/i.test(t)) return 'Non rémunéré ou partage des revenus';
  if (/(gratification (?:de stage|légale|minimale)|gratification selon (?:la loi|la réglementation))/i.test(t)) return 'Gratification de stage légale';
  if (/(à négocier|négociable|negotiable|negotiated|to be discussed|à définir|rate is yours to quote|quote your rate|per shot rate|flat rate)/i.test(t)) return 'À négocier ou à proposer';
  if (/(selon (?:le |votre |ton )?(?:profil|expérience)|en fonction (?:du profil|de (?:l'|votre |ton )expérience)|based on (?:your )?(?:profile|experience)|depending on experience|depends on experience|\bDOE\b|commensurate with experience|vary depending on experience|according to experience)/i.test(t)) return 'Selon profil ou expérience';
  if (/((?:rémunération|salaire|salary|compensation|remuneration|package)\s+(?:attracti|compétiti|competitive|motivant)|competitive (?:salary|pay|remuneration|compensation|rate)|high-end market salary|attractive (?:salary|package|pay))/i.test(t)) return 'Annoncé attractif, sans montant';
  return null;
}

export interface OffreTexte { id: string; titre: string; description: string; lieu?: { pays: string | null } }
const memoire = new Map<string, { cle: string; salaire: SalaireDetecte | null; note: string | null }>();
function lire(o: OffreTexte) {
  const cle = `${o.titre.length}:${o.description.length}:${o.description.slice(0, 40)}`;
  const deja = memoire.get(o.id);
  if (deja && deja.cle === cle) return deja;
  const texte = `${o.titre}\n${o.description}`;
  const salaire = detecterSalaire(texte, o.lieu?.pays ?? null);
  const res = { cle, salaire, note: salaire ? null : noteSalaire(texte) };
  memoire.set(o.id, res);
  return res;
}
/** Salaire d'une offre (calculé une fois par annonce). */
export function salaireDeOffre(o: OffreTexte): SalaireDetecte | null { return lire(o).salaire; }
/** Ce que l'annonce dit de la rémunération quand elle ne la chiffre pas. */
export function noteSalaireDeOffre(o: OffreTexte): string | null { return lire(o).note; }

const nombre = (n: number, decimales: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: decimales, minimumFractionDigits: decimales }).format(n);

function montant(n: number, d: DeviseSalaire, periode: PeriodeSalaire): string {
  const decimales = periode === 'heure' && !Number.isInteger(n) ? 2 : 0;
  return `${nombre(n, decimales)} ${SYMBOLE[d]}`;
}

/** « 28 080 à 31 200 £ brut par an » : le salaire tel que l'annonce l'écrit, en typographie française. */
export function formaterSalaire(s: Pick<SalaireDetecte, 'min' | 'max' | 'devise' | 'periode' | 'brut'>): string {
  const decimales = s.periode === 'heure' && (!Number.isInteger(s.min) || !Number.isInteger(s.max)) ? 2 : 0;
  const valeurs = s.min === s.max
    ? montant(s.min, s.devise, s.periode)
    : `${nombre(s.min, decimales)} à ${nombre(s.max, decimales)} ${SYMBOLE[s.devise]}`;
  const nature = s.brut === true ? ' brut' : s.brut === false ? ' net' : '';
  return `${valeurs}${nature} ${LIBELLE_PERIODE[s.periode]}`;
}

/** « environ 33 700 à 37 400 € par an » : l'équivalent annuel indicatif en euros. */
export function formaterEquivalent(s: Pick<SalaireDetecte, 'annuelMin' | 'annuelMax'>): string {
  const v = s.annuelMin === s.annuelMax ? `${nombre(s.annuelMin, 0)} €` : `${nombre(s.annuelMin, 0)} à ${nombre(s.annuelMax, 0)} €`;
  return `environ ${v} par an`;
}

/** Ordre « du plus élevé au moins élevé » : le haut de fourchette annuel, puis le bas de fourchette. */
export function comparerSalaires(a: SalaireDetecte, b: SalaireDetecte): number {
  return b.annuelMax - a.annuelMax || b.annuelMin - a.annuelMin;
}

/** Rangs d'une liste déjà classée du plus élevé au moins élevé ; deux salaires égaux partagent leur rang (1, 2, 2, 4). */
export function rangsSalaires(classes: readonly SalaireDetecte[]): number[] {
  const rangs: number[] = [];
  classes.forEach((s, i) => {
    const avant = classes[i - 1];
    rangs.push(avant && comparerSalaires(avant, s) === 0 ? rangs[i - 1]! : i + 1);
  });
  return rangs;
}

/** Tri « Salaire » d'une liste d'offres : celles qui publient un salaire, du plus élevé au moins élevé, puis les autres dans l'ordre `ensuite`. */
export function trierParSalaire<T extends OffreTexte>(offres: readonly T[], ensuite: (a: T, b: T) => number): T[] {
  const avec: { o: T; s: SalaireDetecte }[] = [];
  const sans: T[] = [];
  for (const o of offres) {
    const s = salaireDeOffre(o);
    if (s) avec.push({ o, s }); else sans.push(o);
  }
  avec.sort((a, b) => comparerSalaires(a.s, b.s) || ensuite(a.o, b.o));
  return [...avec.map(x => x.o), ...sans.sort(ensuite)];
}
