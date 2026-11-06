/**
 * Salaires publiés dans les annonces (demande du propriétaire, 4 novembre 2026 : voir les salaires proposés
 * par les studios, les classer du plus élevé au moins élevé, et voir la liste des salaires non indiqués).
 *
 * Rien n'est deviné. Un salaire n'est retenu que s'il est écrit dans l'annonce : soit dans son texte (un montant
 * avec sa devise, dans une phrase qui parle de rémunération, et une période écrite ou évidente), soit dans le
 * champ « salaire » que le site d'annonces remplit pour l'employeur (`salairePublie`, lu par la veille). Les
 * chiffres d'affaires, budgets, primes, levées de fonds, montants en millions et salaires « estimés » par une
 * plateforme sont écartés.
 *
 * Pour comparer des annonces écrites à l'heure, au jour ou en livres, le classement utilise un équivalent
 * annuel indicatif en euros : 12 mois, 52 semaines, 218 jours ou 1 607 heures par an (repères français), et les
 * taux de référence de la BCE datés ci-dessous. Le montant affiché reste toujours celui de l'annonce.
 */
export type PeriodeSalaire = 'an' | 'mois' | 'semaine' | 'jour' | 'heure';
export type DeviseSalaire = 'EUR' | 'GBP' | 'USD' | 'CAD' | 'CHF' | 'PLN' | 'SEK' | 'DKK' | 'NOK' | 'AUD' | 'JPY' | 'CZK' | 'HUF';

/** 1 euro = x devise : taux de référence de la BCE publiés le 3 novembre 2026. */
export const TAUX_EUR: Record<DeviseSalaire, number> = {
  EUR: 1, USD: 1.1179, GBP: 0.8336, CAD: 1.5623, CHF: 0.9166, PLN: 4.419, SEK: 10.9515, DKK: 7.4735, NOK: 10.3185, AUD: 1.6007, JPY: 176.95,
  CZK: 24.33, HUF: 392.6,
};
export const DATE_TAUX = '3 novembre 2026';
export const PAR_AN: Record<PeriodeSalaire, number> = { an: 1, mois: 12, semaine: 52, jour: 218, heure: 1607 };

export const LIBELLE_PERIODE: Record<PeriodeSalaire, string> = {
  an: 'par an', mois: 'par mois', semaine: 'par semaine', jour: 'par jour', heure: 'de l’heure',
};

const SYMBOLE: Record<DeviseSalaire, string> = {
  EUR: '€', GBP: '£', USD: '$', CAD: '$ CA', CHF: 'CHF', PLN: 'zł', SEK: 'kr', DKK: 'kr', NOK: 'kr', AUD: '$ AU', JPY: '¥', CZK: 'Kč', HUF: 'Ft',
};

export interface SalaireDetecte {
  /** Montants de l'annonce, dans sa devise et sa période. */
  min: number;
  max: number;
  devise: DeviseSalaire;
  periode: PeriodeSalaire;
  /** true : brut écrit ; false : net écrit ; null : non précisé. */
  brut: boolean | null;
  /** La phrase de l'annonce d'où vient le montant (abrégée), ou le libellé du champ salaire. */
  extrait: string;
  /** Plusieurs fourchettes dans l'annonce (selon la ville, le niveau…) : réunies en une seule. */
  plusieurs: boolean;
  /** Équivalent annuel indicatif en euros, arrondi à la centaine. */
  annuelMin: number;
  annuelMax: number;
  /** D'où vient le montant : le texte de l'annonce, ou le champ salaire rempli sur le site d'annonces. */
  origine: 'texte' | 'champ';
  /** Pour un champ : le site qui le fournit (« Himalayas », « Greenhouse »…). */
  champ: string | null;
  /** « à partir de » (min) ou « jusqu'à » (max) écrit devant un montant seul. */
  borne: 'min' | 'max' | null;
}

// Bornes plausibles par période, en euros (au-delà : coquille, budget ou montant hors salaire).
const BORNES: Record<PeriodeSalaire, [number, number]> = {
  an: [8000, 450000], mois: [350, 40000], semaine: [100, 9000], jour: [40, 3000], heure: [4, 500],
};
const PRIORITE: PeriodeSalaire[] = ['an', 'mois', 'jour', 'semaine', 'heure'];

const DEVISE_AVANT = String.raw`(US\$|CA\$|C\$|AU\$|A\$|\$|€|£|¥|\b(?:CHF|EUR|GBP|USD|CAD|PLN|SEK|DKK|NOK|AUD|JPY|CZK|HUF)\b)`;
const NOMBRE = String.raw`(\d{1,3}(?:[ .,']\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)`;
const DEVISE_APRES = String.raw`(€|euros?\b|£|\$|zł|Kč|\b(?:EUR|GBP|USD|CHF|CAD|PLN|SEK|DKK|NOK|kr|AUD|JPY|CZK|HUF|Ft)\b)`;
const MONTANT = new RegExp(`${DEVISE_AVANT}?\\s?${NOMBRE}(?:\\s?(k|K|mille)(?![a-zA-Zàâéèêëîïôûü]))?(?:[.,]-{1,2})?(?:\\s?${DEVISE_APRES})?`, 'g');
// Ce qui relie deux montants d'une fourchette, en français, anglais, allemand, néerlandais, espagnol, italien, polonais, suédois.
const LIEN_FOURCHETTE = /^\s*(?:-|à|a|au|to|et|and|jusqu'?à|up to|bis|tot|hasta|y|fino a|e|do|till|och)\s*$/i;
const MILLIONS = /^\s?(?:m\b|M\b|mn\b|millions?|milliards?|billions?|bn\b|b\b|B\b|T\b|trillions?|mio\b|Mio\b|mln\b)/;
const QUALIF_MIN = /(?:^|[\s(:,])(?:à partir de|a partir de|dès|from|starting (?:at|from)|minimum|min\.?|au moins|at least|ab|vanaf|desde|da|od|från)\s*:?\s*$/i;
const QUALIF_MAX = /(?:^|[\s(:,])(?:jusqu'?à|up to|max(?:imum)?\.?|maxi|bis zu|hasta|fino a|tot|do)\s*:?\s*$/i;

const CONTEXTE = new RegExp([
  'salaire', 'salary', 'salaries', String.raw`\bpay\b`, 'paid', 'rémunér', 'remuner', 'compensation', 'hiring range', 'pay range', 'base pay', 'wage',
  String.raw`\brate\b`, 'tarif', String.raw`\btjm\b`, 'gratification', 'indemnit', 'stipend', 'honoraires', 'cachet', String.raw`\bfee\b`, 'brut', 'gross',
  String.raw`\bnet\b`, 'per annum', String.raw`par an\b`, 'k€',
  // Autres langues des annonces européennes.
  'salaris', String.raw`\bloon\b`, 'vergoeding', 'gehalt', 'vergütung', 'verguetung', String.raw`\blohn\b`, 'salario', 'retribuci', 'sueldo', 'stipendio',
  'retribuzion', 'compenso', 'wynagrodzen', 'pensja', String.raw`\blön\b`, 'ersättning', 'mzda', 'fizetés',
].join('|'), 'i');
// Montants qui ne sont pas un salaire : selon le mot qui les précède (« prime de », « budget de »…) ou qui les suit
// (« … de chiffre d'affaires », « … ARR »). « + bonus » après un salaire ne l'écarte pas. Les salaires « estimés »
// par une plateforme (médiane du marché, estimation) ne sont pas ceux de l'annonce.
const EXCLUSION_AVANT = /(chiffre d'affaires|revenue|\barr\b|budget|ad spend|assets|levée|raised|funding|valuation|valoris|\bprime\b|bonus|cooptation|referral|rembours|ticket|swile|mutuelle|investi|subvention|\bprix\b|\bprice\b|abonnement|carte cadeau|gift|frais|umsatz|omzet|facturaci|fatturato|market range|market rate|job median|median salary|average salary|salaire moyen|salaire médian|salary estimate|estimated salary|estimated job|estimated compensation|salaire estimé|similar jobs|vergelijkbare vacatures|offres similaires|per task)/i;
const EXCLUSION_APRES = /^[^.]{0,30}?(chiffre d'affaires|revenue|\barr\b|budget|ad spend|assets|levée|raised|funding|valuation|de ventes|of sales|investi|job post|umsatz|omzet)/i;

const PERIODES: [PeriodeSalaire, RegExp][] = [
  ['an', /(per annum|per year|a year|\/ ?year|\/ ?yr|yearly|annual(?:ly)?|\bp\.? ?a\.?(?![a-z])|par an\b|\/ ?an\b|annuel|\bpa\b|per jaar|jaarlijks|pro jahr|im jahr|jährlich|jahresgehalt|jahresbrutto|\/ ?jahr|al año|por año|\banual(?:es)?\b|all'anno|\bannu[oa]\b|annuale|rocznie|na rok|per år|årslön|\/ ?år\b)/i],
  ['mois', /(per month|a month|\/ ?month|\/ ?mo\b|monthly|par mois|\/ ?mois|mensuel|per maand|maandelijks|\/ ?maand|pro monat|im monat|monatlich|\/ ?monat|monatsgehalt|al mes\b|por mes\b|mensual|al mese|mensile|mensili|miesięcznie|na miesiąc|\/ ?mies|per månad|i månaden|månadslön|\/ ?mån\b)/i],
  ['semaine', /(per week|a week|\/ ?week|\/ ?wk|p\/w|\bpw\b|weekly|par semaine|\/ ?semaine|hebdomadaire|pro woche|wöchentlich|por semana|semanal|a settimana|settimanale|tygodniowo|per vecka)/i],
  ['jour', /(per day|a day|\/ ?day|daily|day rate|par jour|\/ ?jour|\/ ?j\b|journali|\btjm\b|per dag\b|pro tag|tagessatz|täglich|por día|al día|\bdiario\b|al giorno|giornalier|dziennie|za dzień)/i],
  ['heure', /(per hour|an hour|\/ ?hour|\/ ?hr\b|\/ ?h\b|hourly|de l'heure|par heure|\/ ?heure|horaire|per uur|\/ ?uur|pro stunde|stundenlohn|\/ ?std\b|por hora|la hora|all'ora|za godzinę|na godzinę|per timme|timlön|\/ ?tim\b)/i],
];

function normaliser(t: string): string {
  return t
    .replace(/[\u00a0\u202f\u2009\u2007]/g, ' ')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u2018\u2019\u02bc]/g, "'");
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

const CODES: Record<string, DeviseSalaire> = {
  EUR: 'EUR', GBP: 'GBP', USD: 'USD', CAD: 'CAD', CHF: 'CHF', PLN: 'PLN', SEK: 'SEK', DKK: 'DKK', NOK: 'NOK', AUD: 'AUD', JPY: 'JPY', CZK: 'CZK', HUF: 'HUF',
};

function devise(code: string | undefined): DeviseSalaire | null {
  if (!code) return null;
  const c = code.toLowerCase();
  if (c === '€' || c.startsWith('euro')) return 'EUR';
  if (c === '£') return 'GBP';
  if (c === 'us$' || c === '$') return 'USD';
  if (c === 'ca$' || c === 'c$') return 'CAD';
  if (c === 'au$' || c === 'a$') return 'AUD';
  if (c === 'zł') return 'PLN';
  if (c === 'kr') return 'SEK';
  if (c === '¥') return 'JPY';
  if (c === 'kč') return 'CZK';
  if (c === 'ft') return 'HUF';
  return CODES[code.toUpperCase()] ?? null;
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

/** La période la plus proche du montant : écrite juste après (48 caractères), ou avant (40 caractères, un peu moins forte). */
function periodeProche(segment: string, debut: number, fin: number): PeriodeSalaire | null {
  const apres = segment.slice(fin, fin + 48);
  const avant = segment.slice(Math.max(0, debut - 40), debut);
  let meilleure: { p: PeriodeSalaire; d: number } | null = null;
  for (const [p, re] of PERIODES) {
    const a = apres.match(re);
    if (a && a.index !== undefined && (!meilleure || a.index < meilleure.d)) meilleure = { p, d: a.index };
    // Avant le montant, c'est la dernière occurrence qui est la plus proche.
    let derniere = -1;
    for (const x of avant.matchAll(new RegExp(re.source, 'gi'))) derniere = x.index ?? derniere;
    if (derniere >= 0) {
      const d = avant.length - derniere + 20;
      if (!meilleure || d < meilleure.d) meilleure = { p, d };
    }
  }
  return meilleure?.p ?? null;
}

interface Candidat {
  min: number; max: number; devise: DeviseSalaire; periode: PeriodeSalaire; brut: boolean | null; extrait: string; fort: boolean;
  fourchette: boolean; borne: 'min' | 'max' | null; ordre: number;
}

function candidats(segment: string, pays: string | null, ordreSegment: number): Candidat[] {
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
    // Brut ou net : dans la même phrase, jusqu'à « Jahres-Bruttogehalt zum Start (bei Vollzeit): zwischen 33.000 ».
    const local = segment.slice(Math.max(0, debut - 60), Math.min(segment.length, fin + 30));
    if (EXCLUSION_AVANT.test(segment.slice(Math.max(0, debut - 60), debut)) || EXCLUSION_APRES.test(segment.slice(fin, fin + 40))) continue;
    let periode = periodeProche(segment, debut, fin);
    const enEuros = vMax / TAUX_EUR[dev];
    if (!periode) {
      if (a.k || b?.k || enEuros >= 12000) periode = 'an';
      else if (enEuros >= 900 && /(brut|net|salaire|rémunér)/i.test(segment) && (dev === 'EUR' || dev === 'CHF')) periode = 'mois';
      else continue;
    }
    const [bas, haut] = BORNES[periode];
    if (vMin / TAUX_EUR[dev] < bas || enEuros > haut) continue;
    const brut = /brut|gross|\blord[oiae]\b/i.test(local) ? true : /\bnet(?:to|o)?\b/i.test(local) ? false : null;
    const fort = /(salaire|salary|\bpay\b|rémunér|remuner|compensation|hiring range|pay range|wage|gratification|\btjm\b|day rate|gehalt|vergütung|salaris|salario|stipendio|wynagrodzen|lön|vergoeding)/i.test(segment);
    const devant = segment.slice(Math.max(0, debut - 30), debut);
    const borne = b ? null : QUALIF_MAX.test(devant) ? 'max' : QUALIF_MIN.test(devant) ? 'min' : null;
    res.push({ min: vMin, max: vMax, devise: dev, periode, brut, extrait: abreger(segment, debut, fin), fort, fourchette: Boolean(b) && vMax > vMin, borne, ordre: ordreSegment * 1000 + i });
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

function annualiser(min: number, max: number, dev: DeviseSalaire, periode: PeriodeSalaire) {
  const facteur = PAR_AN[periode] / TAUX_EUR[dev];
  return { annuelMin: arrondi(min * facteur), annuelMax: arrondi(max * facteur) };
}

/** Le salaire écrit dans le texte d'une annonce, ou null s'il n'y en a pas (ou s'il n'est pas sûr). */
export function detecterSalaire(texte: string, pays: string | null = null): SalaireDetecte | null {
  const tous = segments(texte).flatMap((seg, n) => candidats(seg, pays, n));
  if (!tous.length) return null;
  const forts = tous.some(c => c.fort) ? tous.filter(c => c.fort) : tous;
  const groupes = new Map<string, Candidat[]>();
  for (const c of forts) {
    const cle = `${c.devise}|${c.periode}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), c]);
  }
  const groupe = [...groupes.values()].sort((g1, g2) => PRIORITE.indexOf(g1[0]!.periode) - PRIORITE.indexOf(g2[0]!.periode))[0]!;
  // Plusieurs fourchettes (selon la ville, le niveau…) : réunies. Des montants seuls (« 50 000 £ dont 19 000 £ de
  // pourboires ») ne font pas une fourchette : seul le premier, celui que l'annonce met en avant, est retenu.
  const fourchettes = groupe.filter(c => c.fourchette);
  const choisis = fourchettes.length ? fourchettes : [groupe.slice().sort((x, y) => x.ordre - y.ordre)[0]!];
  const premier = choisis[0]!;
  const min = Math.min(...choisis.map(c => c.min)), max = Math.max(...choisis.map(c => c.max));
  const brut = choisis.some(c => c.brut === true) ? true : choisis.some(c => c.brut === false) ? false : null;
  return {
    min, max, devise: premier.devise, periode: premier.periode, brut, extrait: premier.extrait,
    plusieurs: new Set(choisis.map(c => `${c.min}-${c.max}`)).size > 1,
    ...annualiser(min, max, premier.devise, premier.periode),
    origine: 'texte', champ: null, borne: choisis.length === 1 ? premier.borne : null,
  };
}

/**
 * Le champ salaire qu'un site d'annonces remplit pour l'employeur (lu par la veille : `salairePublie`).
 * Forme attendue : { min, max, devise (code ISO), periode, texte, source, brut } ; tout est vérifié ici, rien n'est
 * complété au hasard : sans devise, ou avec une période inconnue et un montant ambigu, le champ est ignoré.
 */
export function salaireDepuisChamp(champ: unknown, pays: string | null = null): SalaireDetecte | null {
  if (!champ || typeof champ !== 'object') return null;
  const x = champ as Record<string, unknown>;
  const source = typeof x.source === 'string' && x.source.trim() ? x.source.trim().slice(0, 60) : null;
  const texte = typeof x.texte === 'string' && x.texte.trim() ? x.texte.trim().slice(0, 400) : null;
  const nombre = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0 ? v
    : typeof v === 'string' && /^\d+(?:[.,]\d+)?$/.test(v.trim()) ? Number(v.trim().replace(',', '.')) : null;
  let min = nombre(x.min), max = nombre(x.max);
  if (min === null && max === null) {
    // Un libellé seul (« £30,000 - £35,000 per annum », « 70K-80K ») : lu comme une phrase de l'annonce.
    if (!texte) return null;
    const s = detecterSalaire(CONTEXTE.test(texte) ? texte : `Salary: ${texte}`, pays);
    return s ? { ...s, origine: 'champ', champ: source, extrait: texte } : null;
  }
  const dev = typeof x.devise === 'string' ? devise(x.devise.trim()) : null;
  if (!dev) return null;
  if (min === null) min = max!;
  if (max === null) max = min;
  if (min > max) [min, max] = [max, min];
  let periode = typeof x.periode === 'string' && x.periode in PAR_AN ? x.periode as PeriodeSalaire : null;
  const enEuros = max / TAUX_EUR[dev];
  if (!periode) {
    // Sans période écrite, seuls les ordres de grandeur sans ambiguïté sont lus : un salaire annuel ou un taux horaire.
    if (enEuros >= 12000) periode = 'an';
    else if (enEuros <= 120 && min / TAUX_EUR[dev] >= 4) periode = 'heure';
    else return null;
  }
  const [bas, haut] = BORNES[periode];
  if (min / TAUX_EUR[dev] < bas || enEuros > haut) return null;
  return {
    min, max, devise: dev, periode, brut: typeof x.brut === 'boolean' ? x.brut : null, extrait: texte ?? '', plusieurs: false,
    ...annualiser(min, max, dev, periode), origine: 'champ', champ: source, borne: null,
  };
}

/** Pour un salaire non chiffré : ce que dit l'annonce, en quelques mots (ou null si elle n'en dit rien). */
export function noteSalaire(texte: string): string | null {
  const t = normaliser(texte);
  if (/(no compensation|unpaid|bénévol|non rémunéré|pas de rémunération|sans rémunération)/i.test(t)) return 'Non rémunéré ou partage des revenus';
  if (/(gratification (?:de stage|légale|minimale)|gratification selon (?:la loi|la réglementation))/i.test(t)) return 'Gratification de stage légale';
  if (/(convention collective|grille (?:salariale|conventionnelle|des salaires)|selon (?:la )?grille|minima conventionnels|collective agreement|tarifvertrag|\bccn\b)/i.test(t)) return 'Selon la convention collective';
  if (/(à négocier|négociable|negotiable|negotiated|to be discussed|à définir|rate is yours to quote|quote your rate|per shot rate|flat rate)/i.test(t)) return 'À négocier ou à proposer';
  if (/(selon (?:le |votre |ton )?(?:profil|expérience)|en fonction (?:du profil|de (?:l'|votre |ton )expérience)|based on (?:your )?(?:profile|experience)|depending on experience|depends on experience|\bDOE\b|commensurate with experience|vary depending on experience|according to experience)/i.test(t)) return 'Selon profil ou expérience';
  if (/((?:rémunération|salaire|salary|compensation|remuneration|package)\s+(?:attracti|compétiti|competitive|motivant)|competitive (?:salary|pay|remuneration|compensation|rate)|high-end market salary|attractive (?:salary|package|pay))/i.test(t)) return 'Annoncé attractif, sans montant';
  return null;
}

export interface OffreTexte { id: string; titre: string; description: string; lieu?: { pays: string | null }; salairePublie?: unknown }
const memoire = new Map<string, { cle: string; salaire: SalaireDetecte | null; note: string | null }>();
/** Au-delà, un montant est presque toujours une erreur de lecture ou de période. */
export const SALAIRE_ANNUEL_MAX = 300000;
function lire(o: OffreTexte) {
  const champ = o.salairePublie ?? null;
  const cle = `${o.titre.length}:${o.description.length}:${o.description.slice(0, 40)}:${champ ? JSON.stringify(champ).slice(0, 160) : ''}`;
  const deja = memoire.get(o.id);
  if (deja && deja.cle === cle) return deja;
  const texte = `${o.titre}\n${o.description}`;
  const pays = o.lieu?.pays ?? null;
  const c = champ && typeof champ === 'object' ? champ as { source?: unknown; texte?: unknown } : null;
  // Phrases relevées par la veille dans le texte complet (avant que la description soit raccourcie).
  const phrases = c?.source === 'texte' && typeof c.texte === 'string' ? c.texte : '';
  // L'annonce elle-même d'abord (ses phrases complètes, puis la description), le champ du site d'annonces ensuite :
  // un montant écrit garde sa période d'origine, qu'un champ ramène parfois à l'année.
  const brut = (phrases ? detecterSalaire(phrases, pays) : null) ?? detecterSalaire(texte, pays) ?? (phrases ? null : salaireDepuisChamp(champ, pays));
  // Montant invraisemblable (plus de 300 000 € par an, par exemple « £300 » lu comme un tarif horaire) : écarté plutôt que deviné.
  const salaire = brut && brut.annuelMin > SALAIRE_ANNUEL_MAX ? null : brut;
  const res = { cle, salaire, note: salaire ? null : noteSalaire(`${texte}\n${typeof c?.texte === 'string' ? c.texte : ''}`) };
  memoire.set(o.id, res);
  return res;
}
/** Salaire d'une offre (calculé une fois par annonce). */
export function salaireDeOffre(o: OffreTexte): SalaireDetecte | null { return lire(o).salaire; }
/** Ce que l'annonce dit de la rémunération quand elle ne la chiffre pas. */
export function noteSalaireDeOffre(o: OffreTexte): string | null { return lire(o).note; }

const nombreFr = (n: number, decimales: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: decimales, minimumFractionDigits: decimales }).format(n);

function montant(n: number, d: DeviseSalaire, periode: PeriodeSalaire): string {
  const decimales = periode === 'heure' && !Number.isInteger(n) ? 2 : 0;
  return `${nombreFr(n, decimales)}\u00a0${SYMBOLE[d]}`;
}

/** « 28 080 à 31 200 £ brut par an » : le salaire tel que l'annonce l'écrit, en typographie française. */
export function formaterSalaire(s: Pick<SalaireDetecte, 'min' | 'max' | 'devise' | 'periode' | 'brut'> & { borne?: SalaireDetecte['borne'] }): string {
  const decimales = s.periode === 'heure' && (!Number.isInteger(s.min) || !Number.isInteger(s.max)) ? 2 : 0;
  const valeurs = s.min === s.max
    ? `${s.borne === 'min' ? 'à partir de ' : s.borne === 'max' ? 'jusqu’à ' : ''}${montant(s.min, s.devise, s.periode)}`
    : `${nombreFr(s.min, decimales)} à ${nombreFr(s.max, decimales)}\u00a0${SYMBOLE[s.devise]}`;
  const nature = s.brut === true ? ' brut' : s.brut === false ? ' net' : '';
  return `${valeurs}${nature} ${LIBELLE_PERIODE[s.periode]}`;
}

/** « environ 33 700 à 37 400 € par an » : l'équivalent annuel indicatif en euros. */
export function formaterEquivalent(s: Pick<SalaireDetecte, 'annuelMin' | 'annuelMax'>): string {
  const v = s.annuelMin === s.annuelMax ? `${nombreFr(s.annuelMin, 0)}\u00a0€` : `${nombreFr(s.annuelMin, 0)} à ${nombreFr(s.annuelMax, 0)}\u00a0€`;
  return `environ ${v} par an`;
}

/** « 35 000 € » (ou « 11,88 € » pour un taux horaire) : un montant en euros, pour les repères et les statistiques. */
export const formaterEuros = (n: number) => n >= 10000 || Number.isInteger(n) ? `${nombreFr(Math.round(n), 0)}\u00a0€` : `${nombreFr(n, 2)}\u00a0€`;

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

/** Tri « Salaire » d'une liste d'offres : celles qui publient un salaire (du plus élevé au moins élevé, ou l'inverse),
 *  puis les autres dans l'ordre `ensuite`. */
export function trierParSalaire<T extends OffreTexte>(offres: readonly T[], ensuite: (a: T, b: T) => number, croissant = false): T[] {
  const avec: { o: T; s: SalaireDetecte }[] = [];
  const sans: T[] = [];
  for (const o of offres) {
    const s = salaireDeOffre(o);
    if (s) avec.push({ o, s }); else sans.push(o);
  }
  avec.sort((a, b) => (croissant ? -1 : 1) * comparerSalaires(a.s, b.s) || ensuite(a.o, b.o));
  return [...avec.map(x => x.o), ...sans.sort(ensuite)];
}

/** Seuils du filtre « Salaire » (équivalent annuel en euros). */
export const SEUILS_SALAIRE = [20000, 25000, 30000, 35000, 40000, 50000, 60000] as const;

/** Filtre « Salaire » : '' (tous), 'publie' (salaire publié seulement) ou un seuil annuel en euros. */
export function passeFiltreSalaire(o: OffreTexte, filtre: string): boolean {
  if (!filtre) return true;
  const s = salaireDeOffre(o);
  if (!s) return false;
  const seuil = Number(filtre);
  return filtre === 'publie' || !Number.isFinite(seuil) || s.annuelMax >= seuil;
}

/** Valeur médiane d'une liste de nombres (null si elle est vide). */
export function mediane(valeurs: readonly number[]): number | null {
  if (!valeurs.length) return null;
  const v = [...valeurs].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m]! : (v[m - 1]! + v[m]!) / 2;
}

/** Milieu de fourchette annuel en euros : la valeur utilisée pour les médianes. */
export const milieuAnnuel = (s: Pick<SalaireDetecte, 'annuelMin' | 'annuelMax'>) => (s.annuelMin + s.annuelMax) / 2;
