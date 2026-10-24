/**
 * L'assistante de la chambre.
 *
 * Joanna écrit (ou dicte) ce qu'elle veut changer sur son site ; ce module traduit la demande en
 * « opérations » que le site sait appliquer : palette (prête à l'emploi ou sur mesure), teinte du Nexus,
 * mode d'affichage, nom, accroche, présentation, disponibilité, liens, textes du site, commissions et formules. Il ne touche à rien lui-même : la chambre
 * montre le changement (avant, après), Joanna l'applique, et peut toujours l'annuler.
 *
 * Le moteur local, sans réseau, comprend les demandes nettes. Les autres partent vers le raisonnement
 * avancé (planete/api.php?a=chambre) quand il est réglé ; ses opérations repassent par nettoyerOperations()
 * avant d'être montrées. Ni l'un ni l'autre n'invente de contenu sur Joanna.
 */

import { CLES_PERSO, paletteDepuisTexte, paletteEnTexte, type PalettePerso } from './palette-perso';
import { DECORS, estDecor, nomDecor } from './decors';

// ─── Ce que l'assistante sait changer ────────────────────────────────────────

export const CHAMPS = [
  'site.nom', 'site.accroche', 'site.bio', 'site.dispo',
  'lien.instagram', 'lien.linkedin', 'lien.email', 'lien.reel', 'lien.portfolio',
  'theme.palette', 'theme.mode', 'theme.nexus', 'theme.couleurs', 'theme.fond', 'texte',
  'commissions.ouvert', 'commissions.places', 'commissions.intro', 'commissions.conditions',
  'tarif', 'tarif.retirer',
] as const;
export type Champ = (typeof CHAMPS)[number];

/**
 * Un changement. `cle` désigne un texte du site ou une formule ; `note` est la précision d'une formule, ou le nom
 * d'une palette sur mesure (theme.couleurs, dont la valeur est « #principale #vive #douce #appoint »).
 */
export interface Operation { champ: Champ; cle: string; valeur: string; note: string }

export const CLES_LIENS = ['instagram', 'linkedin', 'email', 'reel', 'portfolio'] as const;
export type CleLien = (typeof CLES_LIENS)[number];
export interface Tarif { id: string; titre: string; prix: string; note: string }

/** Ce que l'assistante lit du contenu (même forme que le contenu de la chambre). */
export interface EtatSite {
  site: { nom: string; accroche: string; bio: string; dispo: string; liens: Record<CleLien, string> };
  theme: { palette: string; mode: '' | 'dark' | 'light'; nexus?: TeinteNexus; perso?: PalettePerso | null; fond?: FondSite };
  textes: Record<string, string>;
  commissions: { ouvert: boolean; intro: string; conditions: string; places: string; tarifs: Tarif[] };
}
export type TeinteNexus = 'rouge' | 'bleu';
/** Le décor derrière tout le site : le ciel étoilé d'origine, ou une prairie (herbe, arbres) dessinée en vectoriel. */
/** L'identifiant d'un décor de shared/decors.ts (« ciel » d'origine, « prairie »… et ceux qu'on ajoutera). */
export type FondSite = string;
const fondDe = (etat: EtatSite): FondSite => (estDecor(etat.theme.fond) ? etat.theme.fond : 'ciel');
export const NOMS_NEXUS: Record<TeinteNexus, string> = { rouge: 'Nexus rouge', bleu: 'Nexus bleu (d’origine)' };
const teinteDe = (etat: EtatSite): TeinteNexus => (etat.theme.nexus === 'bleu' ? 'bleu' : 'rouge');

/** Modifications au format de la chambre (Studio.tsx → patcher, chambre/api.php → appliquer_site). */
export interface PatchSite {
  site?: { nom?: string; accroche?: string; bio?: string; dispo?: string; liens?: Partial<Record<CleLien, string>> };
  theme?: { palette?: string; mode?: '' | 'dark' | 'light'; nexus?: TeinteNexus; perso?: PalettePerso | null; fond?: FondSite };
  textes?: Record<string, string | null>;
  commissions?: { ouvert?: boolean; intro?: string; conditions?: string; places?: string; tarifs?: Tarif[] };
}

export const TIROIRS_ASSISTANTE = ['mur', 'idees', 'mots', 'dessin', 'ambiance', 'commissions', 'carnet', 'cle', 'comptes'] as const;
export type TiroirCible = (typeof TIROIRS_ASSISTANTE)[number];

/** Les six lumières du site. `noms` suffisent seuls ; `mots` ne comptent qu'à côté de « palette », « couleurs »… */
export const PALETTES_ASSISTANTE = [
  { id: 'nuit', nom: 'Nuit étoilée', noms: ['nuit etoilee'], mots: ['nuit', 'etoile', 'etoilee', 'ciel', 'cosmos', 'bleu', 'origine'] },
  { id: 'sakura', nom: 'Sakura', noms: ['sakura'], mots: ['rose', 'cerisier', 'petale', 'porcelaine', 'pastel'] },
  { id: 'elfique', nom: 'Forêt elfique', noms: ['foret elfique', 'elfique'], mots: ['foret', 'vert', 'verte', 'mousse', 'lierre', 'nature', 'elfe'] },
  { id: 'braise', nom: 'Braise', noms: ['braise'], mots: ['feu', 'forge', 'orange', 'lanterne', 'flamme', 'chaud', 'chaude'] },
  { id: 'aurore', nom: 'Aurore', noms: ['aurore', 'aurore boreale'], mots: ['boreale', 'boreal', 'turquoise', 'magenta', 'violet', 'violette'] },
  { id: 'argent', nom: 'Lune d’argent', noms: ['lune argent'], mots: ['argent', 'argente', 'argentee', 'lune', 'lunaire', 'sobre', 'gris', 'grise', 'epure', 'minimal', 'minimaliste'] },
] as const;
export const nomPalette = (id: string, etat?: EtatSite) => (id === 'perso' ? (etat?.theme.perso?.nom ? `sur mesure « ${etat.theme.perso.nom} »` : 'sur mesure') : PALETTES_ASSISTANTE.find(p => p.id === id)?.nom ?? id);

export const NOMS_MODES: Record<'' | 'dark' | 'light', string> = { '': 'Selon l’appareil du visiteur', dark: 'Salle noire', light: 'Papier clair' };

/** Les textes du site que Joanna peut réécrire (composant Ed). Un test vérifie qu'ils existent bien dans les pages. */
export interface TexteSite { cle: string; nom: string; defaut: string; page: 'accueil' | 'atelier'; mots: string[] }
export const TEXTES_SITE: TexteSite[] = [
  { cle: 'hero.titre', nom: 'le grand titre de l’accueil', defaut: 'Opportunités du jour', page: 'accueil', mots: ['grand titre', 'titre accueil', 'titre page accueil', 'titre principal'] },
  { cle: 'hero.kicker', nom: 'la ligne au-dessus du grand titre', defaut: 'Animation 2D · Layout Posing · Vidéo Mapping', page: 'accueil', mots: ['ligne dessus titre', 'ligne dessus grand titre', 'surtitre', 'sur titre'] },
  { cle: 'topbar.titre', nom: 'le titre de la barre du haut', defaut: 'Observatoire Studio', page: 'accueil', mots: ['barre haut', 'titre en haut', 'titre haut', 'bandeau haut', 'titre barre'] },
  { cle: 'stories.kicker', nom: 'le titre des univers créatifs', defaut: '✦ UNIVERS CRÉATIFS, SPÉCIALITÉS & AFFINITÉS', page: 'accueil', mots: ['titre univers', 'univers creatif'] },
  { cle: 'stories.signature', nom: 'la ligne des productions, sous les univers', defaut: 'Wakfu · Tyler Cross · Bestiale · La Quête d’Ewilan', page: 'accueil', mots: ['ligne production', 'liste production', 'signature univers'] },
  { cle: 'footer.ligne1', nom: 'la première ligne du pied de page', defaut: 'Observatoire Animation 2D, Layout Posing & Vidéo Mapping — Joanna Albert', page: 'accueil', mots: ['pied page', 'premiere ligne pied page', 'bas page', 'footer'] },
  { cle: 'footer.ligne2', nom: 'la deuxième ligne du pied de page', defaut: 'Cadence 24 ips · France & Europe', page: 'accueil', mots: ['deuxieme ligne pied page', 'seconde ligne pied page', 'derniere ligne pied page'] },
  { cle: 'atelier.kicker', nom: 'la petite ligne au-dessus de ton nom, dans l’atelier', defaut: 'L’atelier de', page: 'atelier', mots: ['ligne dessus nom', 'petite ligne atelier', 'surtitre atelier'] },
  { cle: 'atelier.apropos.titre', nom: 'le titre « À propos » de l’atelier', defaut: 'À propos', page: 'atelier', mots: ['titre a propos', 'titre presentation'] },
  { cle: 'atelier.apropos.vide', nom: 'le texte affiché quand ta présentation est vide', defaut: 'Kami n’a pas encore écrit sa présentation.', page: 'atelier', mots: ['presentation vide', 'a propos vide'] },
  { cle: 'atelier.vide.titre', nom: 'le titre du mur vide', defaut: 'Les premières pièces arrivent', page: 'atelier', mots: ['titre mur vide'] },
  { cle: 'atelier.vide.texte', nom: 'le texte du mur vide', defaut: 'Dessins, cosplays, essais d’animation : ce mur se remplit au rythme de Kami.', page: 'atelier', mots: ['texte mur vide', 'mur vide'] },
];
const TEXTE_PAR_CLE = new Map(TEXTES_SITE.map(t => [t.cle, t]));

/** Longueurs maximales : les mêmes que chambre/api.php (appliquer_site). */
const MAX: Record<Exclude<Champ, 'theme.palette' | 'theme.mode' | 'theme.nexus' | 'theme.couleurs' | 'theme.fond' | 'commissions.ouvert' | 'tarif.retirer'>, number> = {
  'site.nom': 60, 'site.accroche': 160, 'site.bio': 3000, 'site.dispo': 200,
  'lien.instagram': 300, 'lien.linkedin': 300, 'lien.email': 160, 'lien.reel': 300, 'lien.portfolio': 300,
  texte: 400, 'commissions.places': 60, 'commissions.intro': 800, 'commissions.conditions': 1500, tarif: 30,
};
const MULTILIGNE = new Set<Champ>(['site.bio', 'commissions.intro', 'commissions.conditions']);
/** Changements sans risque, posés tout de suite (toujours annulables) ; les autres attendent « Appliquer ». */
const DIRECTS = new Set<Champ>(['theme.palette', 'theme.mode', 'theme.nexus', 'theme.couleurs', 'theme.fond', 'commissions.ouvert']);
export const estDirect = (ops: readonly Operation[]) => ops.length > 0 && ops.every(o => DIRECTS.has(o.champ));

// ─── Lire une phrase française ───────────────────────────────────────────────

interface Jeton { mot: string; forme: string; vide: boolean; debut: number; fin: number }
interface Segment { texte: string; debut: number; fin: number }

const VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'un', 'une', 'au', 'aux', 'dans', 'et', 'qu', 'que', 'ce', 'cet', 'cette']);
/** Pluriel ramené au singulier, des deux côtés de la comparaison. */
const forme = (m: string) => (m.length > 3 && /[sx]$/.test(m) ? m.slice(0, -1) : m);

/** Phrase sans accents ni ponctuation, et pour chaque lettre sa place dans la phrase d'origine. */
function indexer(s: string): { n: string; pos: number[] } {
  let n = '';
  const pos: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    let d = c === 'œ' || c === 'Œ' ? 'oe' : c === 'æ' || c === 'Æ' ? 'ae' : c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    if (!/^[a-z0-9]+$/.test(d)) d = ' ';
    for (const x of d) { n += x; pos.push(i); }
  }
  return { n, pos };
}

function jetons(n: string): Jeton[] {
  const r: Jeton[] = [];
  for (const m of n.matchAll(/[a-z0-9]+/g)) r.push({ mot: m[0], forme: forme(m[0]), vide: VIDES.has(m[0]), debut: m.index, fin: m.index + m[0].length });
  return r;
}

export function normaliser(s: string): string {
  return jetons(indexer(s).n).map(j => j.mot).join(' ');
}

/** Une faute au plus : lettre en trop, en moins, changée, ou deux lettres voisines inversées. */
function uneFaute(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
const egal = (t: string, k: string) => t === k || (k.length >= 5 && t.length >= 4 && t[0] === k[0] && uneFaute(t, k));

/** Cherche une expression (mots sans articles) dans la phrase, en sautant les petits mots et en tolérant une faute par mot. */
function trouver(js: readonly Jeton[], expr: string): { debut: number; fin: number; taille: number } | null {
  const mots = expr.split(' ').filter(m => m && !VIDES.has(m)).map(forme);
  if (!mots.length) return null;
  for (let i = 0; i < js.length; i++) {
    if (js[i]!.vide) continue;
    let k = 0, j = i, dernier = i;
    while (j < js.length && k < mots.length) {
      const t = js[j]!;
      if (egal(t.forme, mots[k]!)) { k++; dernier = j; j++; continue; }
      if (t.vide && k > 0) { j++; continue; }
      break;
    }
    if (k === mots.length) return { debut: js[i]!.debut, fin: js[dernier]!.fin, taille: mots.length };
  }
  return null;
}
const contient = (js: readonly Jeton[], exprs: readonly string[]) => exprs.some(e => trouver(js, e) !== null);

/** Textes entre guillemets (« », “ ” ou " "), dans l'ordre. */
function guillemets(s: string): Segment[] {
  const r: Segment[] = [];
  for (const m of s.matchAll(/«\s*([^«»]+?)\s*»|“([^”]+)”|"([^"]+)"/g)) {
    const t = (m[1] ?? m[2] ?? m[3] ?? '').trim();
    if (t) r.push({ texte: t, debut: m.index, fin: m.index + m[0].length });
  }
  return r;
}

const RE_COURRIEL = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
const RE_ADRESSE = /\b(?:https?:\/\/|www\.)[^\s<>«»"“”]+|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|fr|art|net|org|io|be|ch|eu|me|tv|studio|app|dev|co|ca)(?:\/[^\s<>«»"“”]*)?/gi;

function segments(s: string, re: RegExp, exclus: readonly Segment[] = []): Segment[] {
  const r: Segment[] = [];
  for (const m of s.matchAll(re)) {
    const debut = m.index, texte = m[0].replace(/[.,;:!?)»]+$/, '');
    if (exclus.some(e => debut < e.fin && debut + texte.length > e.debut)) continue;
    r.push({ texte, debut, fin: debut + texte.length });
  }
  return r;
}

function masquer(s: string, zones: readonly Segment[]): string {
  let r = s;
  for (const z of zones) r = r.slice(0, z.debut) + ' '.repeat(z.fin - z.debut) + r.slice(z.fin);
  return r;
}

/** Adresse web propre (https ajouté s'il manque), ou '' si ce n'en est pas une. */
export function adresseWeb(v: string): string {
  const t = v.trim();
  if (!t) return '';
  const avec = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(avec);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') ? avec : '';
  } catch { return ''; }
}
export const courrielValide = (v: string) => /^[^\s@<>«»"]+@[^\s@<>«»"]+\.[a-z]{2,}$/i.test(v.trim());

const premiereMajuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const net = (s: string, multiligne = false) =>
  (multiligne ? s.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ')).trim();

// ─── Ce que Joanna veut ──────────────────────────────────────────────────────

export type Genre = 'modification' | 'choix' | 'tiroir' | 'voir' | 'edition' | 'annuler' | 'idee' | 'composer' | 'question' | 'salut' | 'merci' | 'aide' | 'inconnu';
export interface Comprehension {
  genre: Genre;
  /** haute : le moteur local suffit. basse : mieux vaut demander au raisonnement avancé s'il est là. */
  confiance: 'haute' | 'basse';
  texte: string;
  operations: Operation[];
  tiroir?: TiroirCible;
  /** Phrase prête pour la boîte à idées (demande que le site ne sait pas faire). */
  idee?: string;
  /** Suggestions à toucher : chaque phrase est renvoyée telle quelle à l'assistante. */
  choix?: string[];
  /** Pour « voir » : la page où regarder. */
  lien?: string;
}

interface Cible { champ: Champ; cle: string; nom: string; mots: readonly string[] }
const CIBLES: Cible[] = [
  { champ: 'site.nom', cle: '', nom: 'ton nom d’artiste', mots: ['nom artiste', 'nom scene', 'pseudo', 'nom', 'nom affiche'] },
  { champ: 'site.accroche', cle: '', nom: 'ta phrase d’accroche', mots: ['phrase accroche', 'accroche', 'slogan', 'tagline', 'sous titre'] },
  { champ: 'site.bio', cle: '', nom: 'ta présentation', mots: ['biographie', 'bio', 'presentation', 'texte presentation', 'a propos', 'qui je suis'] },
  { champ: 'site.dispo', cle: '', nom: 'ta disponibilité', mots: ['disponibilite', 'dispo'] },
  { champ: 'commissions.intro', cle: '', nom: 'le mot d’accueil des commissions', mots: ['mot accueil', 'intro commission', 'introduction commission', 'texte commission', 'accueil commission'] },
  { champ: 'commissions.conditions', cle: '', nom: 'tes conditions de commande', mots: ['condition', 'avant commander', 'cgv', 'delai'] },
  ...TEXTES_SITE.map(t => ({ champ: 'texte' as const, cle: t.cle, nom: t.nom, mots: t.mots })),
];

const MOTS_LIENS: Array<[CleLien, string[]]> = [
  ['instagram', ['instagram', 'insta']], ['linkedin', ['linkedin', 'linked in']],
  ['email', ['email', 'mail', 'courriel', 'adresse mail', 'adresse email']],
  ['reel', ['showreel', 'reel', 'bande demo', 'demo reel', 'demoreel', 'video demo']],
  ['portfolio', ['portfolio', 'book', 'site perso', 'artstation', 'behance']],
];
const NOM_LIEN: Record<CleLien, string> = { instagram: 'ton lien Instagram', linkedin: 'ton lien LinkedIn', email: 'ton adresse e-mail', reel: 'ton showreel', portfolio: 'ton portfolio' };

const RE_RETIRER = /\b(retire|retirer|retires|supprime|supprimer|supprimes|enleve|enlever|enleves|efface|effacer|effaces|vire|virer|vide|vider|plus de)\b/;
const RE_ORIGINE = /\b(d origine|par defaut|comme au debut|texte de base|version de base|initial|original|originale)\b/;
const RE_COMPOSER = /\b(ecris|ecrire|ecrit|redige|rediger|reecris|reecrire|reformule|reformuler|ameliore|ameliorer|corrige|corriger|traduis|traduire|invente|inventer|propose|proposer|trouve|trouver|raccourcis|raccourcir|allonge|allonger|rends|rendre|peaufine|peaufiner|embellis|embellir|resume|resumer|adapte|adapter|aide moi|inspire|inspirer|idee de|idees de)\b/;
const RE_MODIFICATEUR = /^(en )?(anglais|francais|espagnol|allemand|italien|japonais|majuscule|majuscules|minuscule|minuscules|court|courte|long|longue|pro|professionnel|professionnelle|fun|drole|simple|sobre|mieux|pareil|autre chose|different|differente)$|^(plus|moins|un peu|qu|que|quelque chose|une autre|un autre|la meme|le meme|la rendre|le rendre|faire)\b/;
/** « mets mon nom en rose » : la couleur et la taille des textes ne se règlent pas (la palette décide). */
const RE_STYLE = /^(en )?(gras|italique|souligne|couleur|rouge|bleu|vert|verte|rose|jaune|violet|violette|orange|noir|noire|blanc|blanche|dore|doree|gros|grosse|petit|petite|plus gros|plus grosse|plus petit|plus petite|plus grand|plus grande|clignotant|anime|animee)$/;
const RE_ANNULER = /^(annule|annuler|annules|defais|defaire|undo|ctrl z|reviens en arriere|retour en arriere|non annule|oups annule)( (ca|ce changement|le changement|le dernier changement|la derniere modif|la derniere modification|ma derniere modif|ma derniere modification|tout|stp|s il te plait))*$|\b(remets?|remettre|reviens|revenir) comme (avant|c etait)\b|\b(reviens|retour) en arriere\b/;
/** Les noms de couleurs (pour reconnaître une palette sur mesure : « vert sapin et or »). « or » seulement après « et », « d », « en », « l ». */
const RE_COULEURS = /\b(rouge|bleu|vert|jaune|orange|violet|rose|noir|blanc|gris|dore|dorure|argent|turquoise|cyan|magenta|bordeaux|corail|peche|saumon|lavande|menthe|emeraude|sapin|ocre|sable|beige|marron|brun|chocolat|cuivre|bronze|indigo|marine|azur|lilas|prune|framboise|cerise|citron|olive|kaki|fuchsia|creme|ivoire|anthracite|carmin|ecarlate|vermillon|safran|moutarde|pistache|jade|celadon|ambre|miel|caramel|aubergine|mauve|pastel|fluo|neon)\w*|\b(?:et|d|en|l) (or)\b/g;
const RE_SUR_MESURE = /\b(sur mesure|personnalise\w*|mes (propres )?couleurs|nouvelle palette|(cree|creer|compose|composer|invente|inventer|fabrique|fabriquer|fais|faire|fait)( moi)? (une |ma |la )?(palette|ambiance) (a moi|perso|unique|rien qu a moi|avec|en|de|du|qui))/;
const RE_STRUCTURE = /\b(page|pages|rubrique|rubriques|section|sections|onglet|onglets|menu|police|polices|typographie|font|musique|sons|bruitage|animations?|bouton|boutons|deplace|deplacer|logo|favicon|boutique|shop|blog|newsletter|formulaire|compteur|widget|curseur|fond d ecran|image de fond|video de fond|galerie|carrousel|slider|mise en page|disposition|traduction|version anglaise|nouvelle fonction|fonctionnalite)\b/;

function heureSalut(h: number) { return h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour'; }

/** Valeur écrite après le champ : « mon accroche : … », « change mon nom en … », « … par … ». */
function valeurApres(brut: string, finOrig: number): string | null {
  const reste = brut.slice(finOrig);
  const m = reste.match(/^[\s,]*(?:(?:[:=→]|->|=>)\s*|(?:en|par|pour|devient|deviendra|sera|soit|c['’]est|est maintenant|est désormais|est desormais)\s+)([\s\S]+)$/i);
  if (!m) return null;
  return m[1]!.trim().replace(/^[«“"']\s*|\s*[»”"']$/g, '').trim() || null;
}

const PRIX = /(\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?\b|eur\b)/i;
const prixPropre = (m: RegExpMatchArray) => `${m[1]!.replace('.', ',')} €`;
const memeTitre = (a: string, b: string) => { const x = normaliser(a), y = normaliser(b); return x === y || (x.length >= 3 && (y.includes(x) || x.includes(y))); };
const indexTarif = (tarifs: readonly Tarif[], titre: string) => tarifs.findIndex(t => memeTitre(t.titre, titre));

/**
 * Comprend une demande de Joanna sur son site. Sans réseau ; jamais d'invention.
 * `heure` sert seulement à dire bonjour ou bonsoir.
 */
export function comprendreChambre(message: string, etat: EtatSite, heure = new Date().getHours()): Comprehension {
  const brut = message.trim();
  const vide: Comprehension = { genre: 'inconnu', confiance: 'haute', texte: '', operations: [] };
  if (!brut) return vide;

  const cites = guillemets(brut);
  const courriels = segments(brut, RE_COURRIEL, cites);
  const adresses = segments(brut, RE_ADRESSE, [...cites, ...courriels]);
  const pseudos = [...brut.matchAll(/(^|[\s(])@([a-z0-9._]{2,30})(?=$|[\s),.!?])/gi)]
    .map(m => ({ texte: m[2]!, debut: m.index + m[1]!.length, fin: m.index + m[0].length }))
    .filter(p => !courriels.some(c => p.debut >= c.debut && p.debut < c.fin));
  const masque = masquer(brut, [...cites, ...courriels, ...adresses, ...pseudos]);
  const { n, pos } = indexer(masque);
  let js = jetons(n);
  const phrase = (l: readonly Jeton[]) => l.map(j => j.mot).join(' ');
  const nc = phrase(js);

  if (RE_ANNULER.test(nc)) return { ...vide, genre: 'annuler' };

  const ops: Operation[] = [];
  const ajouter = (op: Omit<Operation, 'note'> & { note?: string }) => {
    if (!ops.some(o => o.champ === op.champ && o.cle === op.cle)) ops.push({ note: '', ...op });
  };
  let composer = false;
  let style = false;
  let question: { texte: string; choix?: string[]; sur?: boolean } | null = null;
  /** Champ nommé sans valeur : on montre le texte actuel, mais seulement si rien d'autre n'est demandé. */
  let questionChamp: string | null = null;
  let questionSure = false;
  /** À partir de cette place (dans la phrase d'origine), tout est la valeur d'un champ : ni lien ni place à y chercher. */
  let zoneValeur = Infinity;

  // 1. Un texte du site : le champ nommé, puis la valeur (entre guillemets ou après « : », « en », « par »…).
  //    Deux citations dont la première est un texte actuel du site : « ancien » → « nouveau ».
  let cible: { c: Cible; fin: number; taille: number; debut: number } | null = null;
  if (cites.length >= 2) {
    const ancien = normaliser(cites[0]!.texte);
    const trouve = CIBLES.find(c => {
      const actuel = c.champ === 'texte' ? (etat.textes[c.cle] ?? TEXTE_PAR_CLE.get(c.cle)?.defaut ?? '') : valeurChamp(etat, c.champ);
      const defaut = c.champ === 'texte' ? TEXTE_PAR_CLE.get(c.cle)?.defaut ?? '' : '';
      return ancien.length >= 3 && (normaliser(actuel) === ancien || normaliser(defaut) === ancien);
    });
    if (trouve) cible = { c: trouve, fin: brut.length, taille: 99, debut: 0 };
  }
  if (!cible) {
    for (const c of CIBLES) {
      for (const mot of c.mots) {
        const t = trouver(js, mot);
        if (t && (!cible || t.taille > cible.taille || (t.taille === cible.taille && t.debut < cible.debut))) cible = { c, fin: t.fin, taille: t.taille, debut: t.debut };
      }
    }
  }
  const dispoParlee = brut.match(/^\s*(?:je suis|je serai|je serais)\s+(?:de nouveau\s+)?(disponible|dispo)\b\s*([^\n]*)$/i);
  if (dispoParlee && !cible) {
    const suite = dispoParlee[2]!.trim().replace(/[.!]+$/, '');
    ajouter({ champ: 'site.dispo', cle: '', valeur: net(`Disponible${suite ? ` ${suite}` : ''}`) });
    js = [];
  } else if (cible) {
    const { c } = cible;
    const finOrig = cible.taille === 99 ? brut.length : pos[cible.fin - 1]! + 1;
    const valeurCitee = cites.length ? cites[cites.length - 1]!.texte : null;
    const apres = valeurCitee === null ? valeurApres(brut, finOrig) : null;
    const brute = valeurCitee ?? apres;
    const sansGuillemets = js.filter(j => j.debut < (apres !== null ? cible!.fin : Infinity));
    const ncAvant = phrase(sansGuillemets);
    if (apres !== null) zoneValeur = finOrig;
    if (brute !== null && RE_STYLE.test(normaliser(brute))) {
      style = true;
      js = sansGuillemets;
    } else if (brute !== null && !RE_MODIFICATEUR.test(normaliser(brute))) {
      const multiligne = MULTILIGNE.has(c.champ);
      let valeur = net(brute, multiligne);
      if (!multiligne && /^[^.]*\.$/.test(valeur)) valeur = valeur.slice(0, -1);
      const max = MAX[c.champ as keyof typeof MAX] ?? 400;
      if (valeur.length > max) question = { texte: `C’est trop long pour ${c.nom} : ${valeur.length} caractères pour ${max} au plus. Raccourcis-le, ou demande-moi de le faire.` };
      else if (c.champ === 'site.nom' && !valeur) question = { texte: 'Ton nom d’artiste ne peut pas rester vide.' };
      else ajouter({ champ: c.champ, cle: c.cle, valeur });
      // Ce qui suit le champ est sa valeur : on n'y cherche pas d'autre demande.
      js = sansGuillemets;
    } else if (brute !== null || RE_COMPOSER.test(ncAvant)) {
      composer = true;
      js = sansGuillemets;
    } else if (RE_RETIRER.test(ncAvant) || (c.champ === 'texte' && RE_ORIGINE.test(ncAvant))) {
      if (c.champ === 'site.nom') question = { texte: 'Ton nom d’artiste ne peut pas rester vide. Dis-moi plutôt le nouveau.' };
      else ajouter({ champ: c.champ, cle: c.cle, valeur: '' });
    } else {
      const actuel = c.champ === 'texte' ? (etat.textes[c.cle] ?? TEXTE_PAR_CLE.get(c.cle)?.defaut ?? '') : valeurChamp(etat, c.champ);
      questionChamp = actuel
        ? `${premiereMajuscule(c.nom)}, en ce moment : « ${actuel.length > 220 ? `${actuel.slice(0, 219)}…` : actuel} ». Écris le nouveau texte entre guillemets, ou demande-moi de le réécrire.`
        : `${premiereMajuscule(c.nom)} est vide pour l’instant. Écris le texte entre guillemets, ou demande-moi de l’écrire.`;
      // Une vraie question (« c’est quoi ma dispo ? ») : la réponse est sûre. Sinon, le raisonnement avancé comprendra mieux.
      questionSure = /\?\s*$/.test(brut) || /\b(quel|quelle|c est quoi|montre|rappelle|lis|dis moi)\b/.test(normaliser(brut));
    }
  }
  const nr = phrase(js);

  // 2. Liens : adresses, courriels, @pseudo Instagram ; retrait d'un lien nommé.
  const lienNomme = MOTS_LIENS.find(([, mots]) => contient(js, mots))?.[0] ?? null;
  const horsValeur = <T extends Segment>(l: T[]) => l.filter(x => x.debut < zoneValeur);
  for (const c of horsValeur(courriels)) ajouter({ champ: 'lien.email', cle: '', valeur: c.texte });
  const adressesLibres = horsValeur(adresses);
  for (const a of adressesLibres) {
    const url = adresseWeb(a.texte);
    if (!url) continue;
    const hote = url.toLowerCase();
    const parHote: CleLien = /instagram\.com|instagr\.am/.test(hote) ? 'instagram' : /linkedin\.com/.test(hote) ? 'linkedin' : /youtube\.com|youtu\.be|vimeo\.com/.test(hote) ? 'reel' : 'portfolio';
    const k = adressesLibres.length === 1 && lienNomme && lienNomme !== 'email' ? lienNomme : parHote;
    ajouter({ champ: `lien.${k}`, cle: '', valeur: url });
  }
  const pseudosLibres = horsValeur(pseudos);
  if (pseudosLibres.length && (lienNomme === 'instagram' || !lienNomme)) ajouter({ champ: 'lien.instagram', cle: '', valeur: `https://www.instagram.com/${pseudosLibres[0]!.texte}/` });
  if (lienNomme && !courriels.length && !adresses.length && !pseudos.length && RE_RETIRER.test(nr)) ajouter({ champ: `lien.${lienNomme}`, cle: '', valeur: '' });

  // 3. Commissions : ouvrir, fermer, places, formules.
  const parleCommissions = contient(js, ['commission', 'commande']);
  if (parleCommissions && /\?\s*$/.test(brut) && /\b(sont|est)( elles?| ils?)? (ouvert|ouverte|ouvertes|ferme|fermee|fermees)\b|\bou en sont\b/.test(nr)) {
    return {
      ...vide, genre: 'question', tiroir: 'commissions',
      texte: `Tes commissions sont ${etat.commissions.ouvert ? 'ouvertes' : 'fermées'}${etat.commissions.places ? ` (${etat.commissions.places})` : ''}.`,
      choix: [etat.commissions.ouvert ? 'Ferme mes commissions' : 'Ouvre mes commissions'],
    };
  }
  if (parleCommissions) {
    const iOuvre = nr.search(/\b(r?ouvr\w*|ouverte?s?|active\w*|lance\w*|reprend\w*|je prends)\b/);
    const iFerme = nr.search(/\b(ferm\w*|desactiv\w*|stoppe?\w*|arret\w*|suspend\w*|annul\w*|pause|plus de commandes?|plus de commissions?|complete?s?|ne prends plus)\b/);
    if (iOuvre >= 0 || iFerme >= 0) {
      const ouvre = iFerme < 0 || (iOuvre >= 0 && iOuvre < iFerme);
      ajouter({ champ: 'commissions.ouvert', cle: '', valeur: ouvre ? 'oui' : 'non' });
    }
  }
  const places = masque.match(/(\d{1,3})\s*(?:places?|slots?|créneaux|creneaux|créneau|creneau)\b[^.!?\n]{0,50}/i);
  if (places && places.index! < zoneValeur && !ops.some(o => o.champ === 'commissions.places')) ajouter({ champ: 'commissions.places', cle: '', valeur: net(places[0]).slice(0, 60) });

  const parleFormule = contient(js, ['formule', 'tarif', 'prestation', 'prix']);
  if (parleFormule) {
    const prix = masque.match(PRIX);
    const titreCite = cites[0]?.texte;
    const titreLibre = masque.match(/(?:formule|tarif|prestation)s?\s*(?:[:«]\s*)?([^\d«»"“”:=,—–(]+?)\s*(?:»\s*)?(?:à partir de|à|a|pour|:|=|,|—|–|-|\(|$|)\s*(?=\d|$)/i)?.[1]?.trim();
    const titre = (titreCite ?? titreLibre ?? '').replace(/^(?:de|du|des|la|le|les|l['’])\s*/i, '').trim();
    if (RE_RETIRER.test(nr)) {
      const i = titre ? indexTarif(etat.commissions.tarifs, titre) : -1;
      if (i >= 0) ajouter({ champ: 'tarif.retirer', cle: etat.commissions.tarifs[i]!.titre, valeur: '' });
      else question = { texte: etat.commissions.tarifs.length ? `Je ne trouve pas cette formule. Les tiennes : ${etat.commissions.tarifs.map(t => `« ${t.titre} »`).join(', ')}.` : 'Tu n’as encore aucune formule.' };
    } else if (prix && titre && titre.length <= 80 && !/^\d/.test(titre)) {
      const i = indexTarif(etat.commissions.tarifs, titre);
      ajouter({ champ: 'tarif', cle: i >= 0 ? etat.commissions.tarifs[i]!.titre : premiereMajuscule(titre), valeur: prixPropre(prix) });
    } else if (!ops.length && !question) {
      question = { texte: 'Donne-moi le nom de la formule et son prix, par exemple : ajoute une formule « Chibi » à 25 €.' };
    }
  }

  // 4. La teinte du Nexus : « mets le Nexus en rouge », « remets le Nexus bleu d’origine ».
  const parleNexus = contient(js, ['nexus']);
  if (parleNexus) {
    const veut: TeinteNexus | null = /\b(rouge\w*|braise|carmin|ecarlate|vermillon|sang|incandescent\w*|lave|feu)\b/.test(nr) ? 'rouge'
      : /\b(bleu\w*|cyan|electrique|origine|comme avant|ancien\w*|initial\w*)\b/.test(nr) ? 'bleu' : null;
    if (veut) ajouter({ champ: 'theme.nexus', cle: '', valeur: veut });
    else if (!ops.length && !cible) {
      const actuelle = teinteDe(etat);
      const autre = actuelle === 'rouge' ? 'Remets le Nexus bleu' : 'Passe le Nexus en rouge';
      if (/\b(active\w*|allume\w*|ouvre|ouvrir|lance\w*|eteins|eteindre|ferme\w*|desactive\w*|coupe\w*|demarre\w*)\b/.test(nr)) {
        return { ...vide, genre: 'question', texte: `Le mode Nexus s’allume et s’éteint avec l’interrupteur « Mode Nexus » en haut de l’accueil, ou depuis l’hologramme : c’est à chaque visiteur de le choisir. Moi, je règle sa teinte pour tout le site ; en ce moment, il est ${actuelle}.`, choix: [autre] };
      }
      return { ...vide, genre: 'choix', tiroir: 'ambiance', texte: `Le Nexus est ${actuelle} en ce moment. Je le passe en ${actuelle === 'rouge' ? 'bleu' : 'rouge'} ?`, choix: [autre] };
    }
  }

  // 4 bis. Le décor derrière le site. Un décor déjà prêt, nommé (« remets le ciel étoilé », « décor prairie ») : posé
  //    tout de suite. Une description (« un fond HD avec de l'herbe et des arbres ») : un décor sur mesure, que le
  //    raisonnement avancé fait fabriquer par Claude Code (évolution), au niveau du reste du site.
  const parleFond = /\b(fond\w*|decor\w*|arriere ?plan|paysage|scene)\b/.test(nr) && !/\bfond (sombre|noir|clair|blanc)\b/.test(nr);
  const nomme = DECORS.find(d => d.id !== 'ciel' && new RegExp(`\\b${d.id}\\b`).test(nr));
  const fondVeut: FondSite | null = parleFond && /\b(ciel|etoile\w*|cosmos|origine|comme avant|par defaut|initial\w*)\b/.test(nr) ? 'ciel'
    : parleFond && nomme && !/\b(hd|photo\w*|realiste|sur mesure|nouveau|nouvelle|cree\w*|creer|invente\w*)\b/.test(nr) ? nomme.id : null;
  if (fondVeut) ajouter({ champ: 'theme.fond', cle: '', valeur: fondVeut });
  else if (parleFond && !ops.length && !cible && !/\b(mode|sombre|clair)\b/.test(nr)) {
    return {
      ...vide, genre: 'composer', confiance: 'basse', tiroir: 'ambiance',
      texte: `Un décor sur mesure se fabrique : avec le raisonnement avancé, je le fais dessiner par Claude Code, au même niveau que le reste du site. Décors déjà prêts : ${DECORS.map(d => d.nom).join(', ')} (tiroir L’ambiance).`,
    };
  }

  // 5. Mode d'affichage.
  const mode = /\b(mode (sombre|noir|nuit|dark|obscur)|salle noire|dark mode|theme (sombre|noir)|fond (sombre|noir))\b/.test(nr) ? 'dark'
    : /\b(mode (clair|blanc|jour|light|lumineux)|papier clair|light mode|theme clair|fond (clair|blanc))\b/.test(nr) ? 'light'
      : /\b(mode (auto|automatique|par defaut|systeme)|selon (l )?(appareil|visiteur|navigateur|telephone))\b/.test(nr) ? 'auto' : null;
  if (mode) ajouter({ champ: 'theme.mode', cle: '', valeur: mode === 'auto' ? '' : mode });

  // 6. Palette : un nom suffit (« sakura ») ; une couleur seulement à côté de « palette », « couleurs », « ambiance »…
  //    Plusieurs couleurs nommées, ou « sur mesure » : une palette à composer (raisonnement avancé, ou tiroir L’ambiance).
  const contexte = contient(js, ['palette', 'couleur', 'ambiance', 'theme', 'teinte', 'lumiere', 'look', 'style', 'deco']);
  // « mets du rose » : une phrase courte avec un verbe d'action vaut une demande de couleur.
  const ordreCourt = js.filter(j => !j.vide).length <= 4 && /\b(mets?|mettre|passe|passer|change|veux|voudrais|essaie|essayer|prends|choisis|fais)\b/.test(nr);
  if (!mode && !style && !parleNexus && !fondVeut) {
    const candidates = PALETTES_ASSISTANTE.filter(p => contient(js, p.noms) || ((contexte || ordreCourt) && contient(js, p.mots)));
    const couleurs = new Set([...nr.matchAll(RE_COULEURS)].map(m => (m[1] ?? m[2])!));
    const nommee = PALETTES_ASSISTANTE.some(p => contient(js, p.noms));
    if (!ops.length && !cible && !nommee && (RE_SUR_MESURE.test(nr) || ((contexte || ordreCourt) && couleurs.size >= 2))) {
      return {
        ...vide, genre: 'composer', confiance: 'basse', tiroir: 'ambiance',
        texte: 'Une palette sur mesure se compose avec le raisonnement avancé (tiroir La clé). Tu peux aussi choisir tes quatre couleurs toi-même dans L’ambiance, ou prendre une lumière proche.',
        ...(candidates.length ? { choix: candidates.slice(0, 3).map(p => `Passe en palette ${p.nom}`) } : {}),
      };
    }
    if (candidates.length === 1) ajouter({ champ: 'theme.palette', cle: '', valeur: candidates[0]!.id });
    else if (candidates.length > 1) question = { texte: 'Laquelle de ces lumières ?', choix: candidates.map(p => `Passe en palette ${p.nom}`) };
    else if (contexte && !ops.length && !cible) {
      if (/\b(quel|quelle|laquelle|c est quoi)\b/.test(nr)) question = { texte: `Ta palette en ce moment : ${nomPalette(etat.theme.palette, etat)}.`, sur: true };
      else return {
        ...vide, genre: 'choix', tiroir: 'ambiance', texte: `Six lumières possibles, ou une palette sur mesure ; tu es en ${nomPalette(etat.theme.palette, etat)}. Laquelle veux-tu ?`,
        choix: PALETTES_ASSISTANTE.filter(p => p.id !== etat.theme.palette).map(p => `Passe en palette ${p.nom}`),
      };
    }
  }

  if (ops.length) {
    const utiles = ops.filter(o => !sansEffet(o, etat));
    if (!utiles.length) return { ...vide, genre: 'question', texte: dejaFait(ops[0]!, etat) };
    return {
      ...vide, genre: 'modification', operations: utiles,
      texte: estDirect(utiles) ? utiles.map(confirmation).join(' ')
        : utiles.length === 1 ? `Voici le changement pour ${nomOperation(utiles[0]!)}. Vérifie, puis applique.` : `Voici les ${utiles.length} changements. Vérifie, puis applique.`,
    };
  }
  if (style) {
    return {
      ...vide, genre: 'idee', confiance: 'basse', idee: net(brut, true),
      texte: 'La couleur et la taille des textes ne se règlent pas d’ici : c’est la palette qui décide des couleurs. Je mets l’idée dans la boîte ?',
    };
  }
  if (composer) {
    return {
      ...vide, genre: 'composer', confiance: 'basse',
      texte: 'Pour écrire ou réécrire à ta place, il me faut le raisonnement avancé (tiroir La clé). Sinon, donne-moi le texte exact entre guillemets et je le pose.',
    };
  }
  if (question) return { ...vide, genre: 'question', confiance: question.choix || question.sur ? 'haute' : 'basse', texte: question.texte, ...(question.choix ? { choix: question.choix } : {}) };

  // Une idée dite comme telle : « j’ai une idée : … ».
  const idee = brut.match(/^\s*(?:j['’]ai (?:une|un) (?:idée|idee|envie)|(?:une )?idée|idee|suggestion)\s*[:,—–-]?\s*([\s\S]{3,})$/i);
  if (idee) return { ...vide, genre: 'idee', idee: net(idee[1]!, true), texte: 'Je la mets dans la boîte à idées ?' };

  // 7. Aller ailleurs : un tiroir de la chambre, l'atelier, l'écriture directe sur le site.
  if (/\b(ajoute\w*|poste\w*|publie\w*|epingle\w*|mettre|mets|met|televerse\w*|upload\w*|importe\w*|charge\w*)\b.*\b(oeuvres?|dessins?|images?|photos?|videos?|gifs?|illustrations?|cosplays?|creations?|travaux|fanarts?)\b/.test(nr) || /\b(mon|le) mur\b/.test(nr)) {
    return { ...vide, genre: 'tiroir', tiroir: 'mur', texte: 'Tes œuvres s’épinglent dans Le mur : dépose les fichiers dans le cadre, ils apparaissent aussitôt sur ton atelier.' };
  }
  if (/\b(dessiner|table lumineuse|croquis|esquisse|griffonner)\b/.test(nr)) return { ...vide, genre: 'tiroir', tiroir: 'dessin', texte: 'La table à dessin est dans le tiroir Dessiner.' };
  if (/\b(carnet|pense bete|liste de choses|aide memoire)\b/.test(nr)) return { ...vide, genre: 'tiroir', tiroir: 'carnet', texte: 'Ton carnet t’attend : seule toi le vois.' };
  if (/\b(cle|mot de passe|verrou|verrouille\w*|serrure|cadenas)\b/.test(nr)) return { ...vide, genre: 'tiroir', tiroir: 'cle', texte: 'La clé de ta chambre se change dans le tiroir La clé. Le raisonnement avancé s’y règle aussi.' };
  if (/\b(boite a idees?|mes idees)\b/.test(nr)) return { ...vide, genre: 'tiroir', tiroir: 'idees', texte: 'Voici la boîte à idées.' };
  if (/\b(ecrire|modifier|changer|editer|retoucher) (directement|en direct|sur le site|sur la page)\b|\b(mode|crayon) (edition|ecriture)\b/.test(nr)) {
    return { ...vide, genre: 'edition', texte: 'Je passe le site en écriture : touche un texte pour le réécrire, Entrée pour valider.' };
  }
  if (/\b(voir|montre\w*|affiche\w*|ouvre|ouvrir|regarder)\b.*\b(atelier|site|vitrine)\b/.test(nr)) {
    return { ...vide, genre: 'voir', lien: /\batelier\b/.test(nr) ? '#atelier' : '#today', texte: /\batelier\b/.test(nr) ? 'Ton atelier, tel que tout le monde le voit.' : 'Ton site, tel que tout le monde le voit.' };
  }
  if (contient(js, ['commission']) && !ops.length) return { ...vide, genre: 'tiroir', tiroir: 'commissions', texte: `Tes commissions sont ${etat.commissions.ouvert ? 'ouvertes' : 'fermées'}. Je peux les ${etat.commissions.ouvert ? 'fermer' : 'ouvrir'}, changer tes places ou tes formules.`, choix: [etat.commissions.ouvert ? 'Ferme mes commissions' : 'Ouvre mes commissions'] };

  if (questionChamp) return { ...vide, genre: 'question', confiance: questionSure ? 'haute' : 'basse', texte: questionChamp };

  // 8. Ce que le site ne sait pas faire : une idée pour la boîte.
  if (/\btitre\b/.test(nr)) {
    return { ...vide, genre: 'question', confiance: 'basse', texte: 'Quel titre ?', choix: ['Le grand titre de l’accueil', 'Le titre de la barre du haut', 'Le titre « À propos »'].map(t => `Change ${t.charAt(0).toLowerCase()}${t.slice(1)}`) };
  }
  if (RE_STRUCTURE.test(nr)) {
    return {
      ...vide, genre: 'idee', confiance: 'basse', idee: net(brut, true),
      texte: 'Ça touche à la structure du site : je ne peux pas le changer d’ici. Je le mets dans la boîte à idées ?',
    };
  }

  // 9. Les petites phrases.
  const salut = /\b(bonjour|bonsoir|salut|coucou|hello|hey|hello)\b/.test(nc);
  if (/\b(que|quoi|qu est ce que) (tu )?(peux|sais|sait|peut)( tu)?( faire| changer| modifier)?\b|\btu (sais|peux) faire quoi\b|\baide\b|\bhelp\b|\bcomment (ca|tu) marche\b|\bcomment ca fonctionne\b/.test(nc)) {
    return {
      ...vide, genre: 'aide',
      texte: 'Je change ta palette (ou je t’en compose une sur mesure), la teinte du Nexus, le décor, l’affichage, ton nom, ton accroche, ta présentation, ta disponibilité, tes liens, les textes du site, tes commissions et tes formules. Tu vois chaque changement avant qu’il soit posé, et tu peux l’annuler.',
      choix: suggestions(etat),
    };
  }
  if (/\b(qui es tu|t es qui|tu es qui|c est quoi ton nom|comment tu t appelles)\b/.test(nc)) {
    return { ...vide, genre: 'aide', texte: 'Je suis la Planète Kami. Ici, je change ton site avec toi : couleurs, mots, liens, commissions.', choix: suggestions(etat) };
  }
  if (/\b(merci|top|parfait|super|genial|nickel|cool|trop bien|j adore)\b/.test(nc)) return { ...vide, genre: 'merci', texte: 'De rien. Autre chose à changer ?' };
  if (salut) return { ...vide, genre: 'salut', texte: `${heureSalut(heure)} ${etat.site.nom || 'Kami'}. Que veux-tu changer sur ton site ?`, choix: suggestions(etat) };

  return {
    ...vide, genre: 'inconnu', confiance: 'basse', idee: net(brut, true),
    texte: 'Je n’ai pas compris quoi changer. Voici ce que je sais faire ; sinon, je peux mettre ta demande dans la boîte à idées.',
    choix: suggestions(etat),
  };
}

/** Trois idées de départ, tirées de l'état réel du site. */
export function suggestions(etat: EtatSite): string[] {
  const autre = PALETTES_ASSISTANTE.find(p => p.id !== etat.theme.palette && p.id !== 'nuit') ?? PALETTES_ASSISTANTE[1];
  return [`Passe en palette ${autre.nom}`, etat.commissions.ouvert ? 'Ferme mes commissions' : 'Ouvre mes commissions', 'Que peux-tu changer ?'];
}

// ─── Montrer et appliquer ────────────────────────────────────────────────────

function valeurChamp(etat: EtatSite, champ: Champ): string {
  switch (champ) {
    case 'site.nom': return etat.site.nom;
    case 'site.accroche': return etat.site.accroche;
    case 'site.bio': return etat.site.bio;
    case 'site.dispo': return etat.site.dispo;
    case 'commissions.places': return etat.commissions.places;
    case 'commissions.intro': return etat.commissions.intro;
    case 'commissions.conditions': return etat.commissions.conditions;
    default: return champ.startsWith('lien.') ? etat.site.liens[champ.slice(5) as CleLien] : '';
  }
}

/** Le changement ne change rien (déjà ouvert, même palette, même texte…). */
export function sansEffet(op: Operation, etat: EtatSite): boolean {
  switch (op.champ) {
    case 'theme.palette': return etat.theme.palette === op.valeur;
    case 'theme.mode': return etat.theme.mode === op.valeur;
    case 'theme.nexus': return teinteDe(etat) === op.valeur;
    case 'theme.fond': return fondDe(etat) === op.valeur;
    case 'theme.couleurs': {
      const p = etat.theme.perso;
      return etat.theme.palette === 'perso' && Boolean(p) && paletteEnTexte(p!) === op.valeur && (!op.note || p!.nom === op.note);
    }
    case 'commissions.ouvert': return etat.commissions.ouvert === (op.valeur === 'oui');
    case 'texte': return (etat.textes[op.cle] ?? '') === op.valeur;
    case 'tarif': { const t = etat.commissions.tarifs[indexTarif(etat.commissions.tarifs, op.cle)]; return Boolean(t) && t!.prix === op.valeur && (!op.note || t!.note === op.note); }
    case 'tarif.retirer': return indexTarif(etat.commissions.tarifs, op.cle) < 0;
    default: return valeurChamp(etat, op.champ) === op.valeur;
  }
}

function dejaFait(op: Operation, etat: EtatSite): string {
  if (op.champ === 'theme.palette') return `Tu es déjà en palette ${nomPalette(op.valeur, etat)}.`;
  if (op.champ === 'theme.nexus') return `Le Nexus est déjà ${op.valeur}.`;
  if (op.champ === 'theme.fond') return `Le décor est déjà : ${nomDecor(op.valeur)}.`;
  if (op.champ === 'theme.couleurs') return 'Ta palette sur mesure a déjà ces couleurs.';
  if (op.champ === 'theme.mode') return `C’est déjà le réglage : ${NOMS_MODES[etat.theme.mode].toLowerCase()}.`;
  if (op.champ === 'commissions.ouvert') return `Tes commissions sont déjà ${etat.commissions.ouvert ? 'ouvertes' : 'fermées'}.`;
  if (op.champ === 'tarif.retirer') return `La formule « ${op.cle} » n’existe pas.`;
  const nom = premiereMajuscule(nomOperation(op));
  if (op.champ === 'texte' && !op.valeur) return `${nom} est déjà le texte d’origine.`;
  if (!op.valeur) return `${nom} est déjà vide.`;
  return `${nom} est déjà « ${op.valeur.length > 120 ? `${op.valeur.slice(0, 119)}…` : op.valeur} ».`;
}

/** Le nom d'un changement dans une phrase (« ta phrase d’accroche »). */
export function nomOperation(op: Operation): string {
  if (op.champ === 'texte') return TEXTE_PAR_CLE.get(op.cle)?.nom ?? 'ce texte';
  if (op.champ.startsWith('lien.')) return NOM_LIEN[op.champ.slice(5) as CleLien];
  if (op.champ === 'tarif' || op.champ === 'tarif.retirer') return `la formule « ${op.cle} »`;
  return ({
    'site.nom': 'ton nom d’artiste', 'site.accroche': 'ta phrase d’accroche', 'site.bio': 'ta présentation', 'site.dispo': 'ta disponibilité',
    'theme.palette': 'la palette', 'theme.mode': 'l’affichage à la première visite', 'theme.nexus': 'la teinte du Nexus', 'theme.couleurs': 'ta palette sur mesure', 'theme.fond': 'le décor du site', 'commissions.ouvert': 'tes commissions',
    'commissions.places': 'tes places de commission', 'commissions.intro': 'le mot d’accueil des commissions', 'commissions.conditions': 'tes conditions de commande',
  } as Partial<Record<Champ, string>>)[op.champ] ?? 'ce réglage';
}

/** Ce que dit l'assistante quand un changement sans risque vient d'être posé. */
export function confirmation(op: Operation): string {
  if (op.champ === 'theme.palette') return `Palette ${nomPalette(op.valeur)} posée : tout le site a changé de lumière.`;
  if (op.champ === 'theme.nexus') return `Nexus ${op.valeur} : allume le mode Nexus pour le voir, tout le site prend sa teinte.`;
  if (op.champ === 'theme.fond') return op.valeur === 'ciel' ? 'Ciel étoilé remis derrière tout le site.' : `Décor « ${nomDecor(op.valeur)} » posé derrière tout le site.`;
  if (op.champ === 'theme.couleurs') return `Palette « ${op.note || 'Sur mesure'} » posée : tout le site a pris tes couleurs, ajustées pour rester lisibles.`;
  if (op.champ === 'theme.mode') return `À la première visite, ton site s’ouvrira ${op.valeur === 'dark' ? 'en salle noire' : op.valeur === 'light' ? 'sur papier clair' : 'selon l’appareil du visiteur'}.`;
  if (op.champ === 'commissions.ouvert') return op.valeur === 'oui' ? 'Commissions ouvertes : le voyant s’allume sur ton atelier.' : 'Commissions fermées : le voyant s’éteint sur ton atelier.';
  return `${premiereMajuscule(nomOperation(op))} : c’est posé.`;
}

export interface Description { libelle: string; avant: string; apres: string; avantVide: boolean; apresVide: boolean; long: boolean }

/** Avant, après : ce que la carte de changement affiche. */
export function decrire(op: Operation, etat: EtatSite): Description {
  const libelle = premiereMajuscule(nomOperation(op));
  const d = (avant: string, apres: string, long = false): Description => ({ libelle, avant, apres, avantVide: !avant, apresVide: !apres, long });
  switch (op.champ) {
    case 'theme.palette': return d(nomPalette(etat.theme.palette, etat), nomPalette(op.valeur, etat));
    case 'theme.nexus': return d(NOMS_NEXUS[teinteDe(etat)], NOMS_NEXUS[op.valeur === 'bleu' ? 'bleu' : 'rouge']);
    case 'theme.fond': return d(nomDecor(fondDe(etat)), nomDecor(op.valeur));
    case 'theme.couleurs': return d(nomPalette(etat.theme.palette, etat), `Sur mesure « ${op.note || 'Sur mesure'} »`);
    case 'theme.mode': return d(NOMS_MODES[etat.theme.mode], NOMS_MODES[(op.valeur === 'dark' || op.valeur === 'light' ? op.valeur : '')]);
    case 'commissions.ouvert': return d(etat.commissions.ouvert ? 'Ouvertes' : 'Fermées', op.valeur === 'oui' ? 'Ouvertes' : 'Fermées');
    case 'texte': {
      const t = TEXTE_PAR_CLE.get(op.cle);
      return d(etat.textes[op.cle] ?? t?.defaut ?? '', op.valeur || (t ? `${t.defaut} (texte d’origine)` : ''));
    }
    case 'tarif': {
      const ancien = etat.commissions.tarifs[indexTarif(etat.commissions.tarifs, op.cle)];
      return d(ancien ? [ancien.prix, ancien.note].filter(Boolean).join(', ') : '', [op.valeur, op.note].filter(Boolean).join(', '));
    }
    case 'tarif.retirer': {
      const ancien = etat.commissions.tarifs[indexTarif(etat.commissions.tarifs, op.cle)];
      return d(ancien ? [ancien.prix, ancien.note].filter(Boolean).join(', ') || ancien.titre : op.cle, '');
    }
    default: return d(valeurChamp(etat, op.champ), op.valeur, MULTILIGNE.has(op.champ));
  }
}

const nouvelId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');

/** Les opérations au format de la chambre. Les formules sont recalculées à partir de la liste actuelle. */
export function versPatch(ops: readonly Operation[], etat: EtatSite, id: () => string = nouvelId): PatchSite {
  const p: PatchSite = {};
  let tarifs: Tarif[] | null = null;
  for (const op of ops) {
    const c = op.champ;
    if (c === 'site.nom' || c === 'site.accroche' || c === 'site.bio' || c === 'site.dispo') (p.site ??= {})[c.slice(5) as 'nom'] = op.valeur;
    else if (c.startsWith('lien.')) { const s = (p.site ??= {}); const liens = { ...s.liens }; liens[c.slice(5) as CleLien] = op.valeur; s.liens = liens; }
    else if (c === 'theme.palette') (p.theme ??= {}).palette = op.valeur;
    else if (c === 'theme.mode') (p.theme ??= {}).mode = op.valeur === 'dark' || op.valeur === 'light' ? op.valeur : '';
    else if (c === 'theme.nexus') (p.theme ??= {}).nexus = op.valeur === 'bleu' ? 'bleu' : 'rouge';
    else if (c === 'theme.fond') (p.theme ??= {}).fond = estDecor(op.valeur) ? op.valeur : 'ciel';
    else if (c === 'theme.couleurs') {
      const perso = paletteDepuisTexte(op.valeur, op.note);
      if (perso) Object.assign((p.theme ??= {}), { perso, palette: 'perso' });
    }
    else if (c === 'texte') (p.textes ??= {})[op.cle] = op.valeur === '' ? null : op.valeur;
    else if (c === 'commissions.ouvert') (p.commissions ??= {}).ouvert = op.valeur === 'oui';
    else if (c === 'commissions.places') (p.commissions ??= {}).places = op.valeur;
    else if (c === 'commissions.intro') (p.commissions ??= {}).intro = op.valeur;
    else if (c === 'commissions.conditions') (p.commissions ??= {}).conditions = op.valeur;
    else if (c === 'tarif' || c === 'tarif.retirer') {
      tarifs ??= etat.commissions.tarifs.map(t => ({ ...t }));
      const i = indexTarif(tarifs, op.cle);
      if (c === 'tarif.retirer') { if (i >= 0) tarifs.splice(i, 1); }
      else if (i >= 0) tarifs[i] = { ...tarifs[i]!, prix: op.valeur || tarifs[i]!.prix, note: op.note || tarifs[i]!.note };
      else if (tarifs.length < 20) tarifs.push({ id: id(), titre: op.cle, prix: op.valeur, note: op.note });
    }
  }
  if (tarifs) (p.commissions ??= {}).tarifs = tarifs;
  return p;
}

/** Le patch qui remet tout comme avant (pour « Annuler ce changement »). */
export function inverse(ops: readonly Operation[], etat: EtatSite): PatchSite {
  const p: PatchSite = {};
  for (const op of ops) {
    const c = op.champ;
    if (c === 'site.nom' || c === 'site.accroche' || c === 'site.bio' || c === 'site.dispo') (p.site ??= {})[c.slice(5) as 'nom'] = etat.site[c.slice(5) as 'nom'];
    else if (c.startsWith('lien.')) { const k = c.slice(5) as CleLien; const s = (p.site ??= {}); const liens = { ...s.liens }; liens[k] = etat.site.liens[k]; s.liens = liens; }
    else if (c === 'theme.palette') (p.theme ??= {}).palette = etat.theme.palette;
    else if (c === 'theme.mode') (p.theme ??= {}).mode = etat.theme.mode;
    else if (c === 'theme.nexus') (p.theme ??= {}).nexus = teinteDe(etat);
    else if (c === 'theme.fond') (p.theme ??= {}).fond = fondDe(etat);
    else if (c === 'theme.couleurs') Object.assign((p.theme ??= {}), { perso: etat.theme.perso ?? null, palette: etat.theme.palette });
    else if (c === 'texte') (p.textes ??= {})[op.cle] = etat.textes[op.cle] ?? null;
    else if (c === 'commissions.ouvert') (p.commissions ??= {}).ouvert = etat.commissions.ouvert;
    else if (c === 'commissions.places' || c === 'commissions.intro' || c === 'commissions.conditions') (p.commissions ??= {})[c.slice(12) as 'places'] = etat.commissions[c.slice(12) as 'places'];
    else if (c === 'tarif' || c === 'tarif.retirer') (p.commissions ??= {}).tarifs = etat.commissions.tarifs.map(t => ({ ...t }));
  }
  return p;
}

/** Où regarder le résultat sur le site. */
export function pageDuChangement(ops: readonly Operation[]): '#atelier' | '#today' {
  const op = ops[0];
  if (!op) return '#atelier';
  if (op.champ === 'texte') return TEXTE_PAR_CLE.get(op.cle)?.page === 'accueil' ? '#today' : '#atelier';
  return op.champ.startsWith('theme.') ? '#today' : '#atelier';
}

/** Résumé d'une ligne pour le fil de la conversation (« palette Sakura, ta phrase d’accroche »). */
export function resumeOperations(ops: readonly Operation[]): string {
  return ops.map(o => (o.champ === 'theme.palette' ? `palette ${nomPalette(o.valeur)}` : o.champ === 'theme.nexus' ? `Nexus ${o.valeur}` : o.champ === 'theme.fond' ? `décor ${nomDecor(o.valeur)}` : o.champ === 'theme.couleurs' ? `palette « ${o.note || 'Sur mesure'} »`
    : o.champ === 'commissions.ouvert' ? (o.valeur === 'oui' ? 'commissions ouvertes' : 'commissions fermées') : nomOperation(o))).join(', ');
}

/**
 * Opérations reçues du raisonnement avancé (ou de n'importe où) : seules passent celles que le site sait
 * faire, avec des valeurs propres. Une par champ ; dix au plus.
 */
export function nettoyerOperations(brut: unknown, etat: EtatSite): Operation[] {
  const r: Operation[] = [];
  if (!Array.isArray(brut)) return r;
  for (const x of brut.slice(0, 40)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const champ = CHAMPS.find(c => c === o.champ);
    if (!champ) continue;
    const chaine = (v: unknown) => (typeof v === 'string' ? v : '');
    let cle = net(chaine(o.cle)).slice(0, 80);
    let valeur = chaine(o.valeur);
    let note = champ === 'tarif' ? net(chaine(o.note)).slice(0, 160) : '';
    if (champ === 'theme.palette') { if (!PALETTES_ASSISTANTE.some(p => p.id === valeur)) continue; }
    else if (champ === 'theme.nexus') { valeur = valeur.trim().toLowerCase(); if (valeur !== 'rouge' && valeur !== 'bleu') continue; }
    else if (champ === 'theme.fond') { valeur = valeur.trim().toLowerCase(); if (!estDecor(valeur)) continue; }
    else if (champ === 'theme.couleurs') {
      const perso = paletteDepuisTexte(valeur, net(chaine(o.note)));
      if (!perso) continue;
      valeur = paletteEnTexte(perso);
      note = perso.nom;
    }
    else if (champ === 'theme.mode') {
      if (valeur !== 'dark' && valeur !== 'light' && valeur !== '' && valeur !== 'auto') continue;
      if (valeur === 'auto') valeur = '';
    }
    else if (champ === 'commissions.ouvert') valeur = /^(oui|true|1|ouvert|ouvertes?)$/i.test(valeur.trim()) ? 'oui' : 'non';
    else if (champ === 'lien.email') { valeur = valeur.trim(); if (valeur && !courrielValide(valeur)) continue; }
    else if (champ.startsWith('lien.')) { const v = adresseWeb(valeur); if (valeur.trim() && !v) continue; valeur = v; }
    else if (champ === 'texte') { if (!TEXTE_PAR_CLE.has(cle)) continue; valeur = net(valeur).slice(0, MAX.texte); }
    else if (champ === 'tarif.retirer') { const i = indexTarif(etat.commissions.tarifs, cle); if (i < 0) continue; cle = etat.commissions.tarifs[i]!.titre; valeur = ''; }
    else if (champ === 'tarif') { if (!cle) continue; valeur = net(valeur).slice(0, MAX.tarif); }
    else valeur = net(valeur, MULTILIGNE.has(champ)).slice(0, MAX[champ as keyof typeof MAX]);
    if (champ === 'site.nom' && !valeur) continue;
    if (champ !== 'texte' && champ !== 'tarif' && champ !== 'tarif.retirer') cle = '';
    if (r.some(e => e.champ === champ && e.cle === cle)) continue;
    r.push({ champ, cle, valeur, note });
    if (r.length >= 10) break;
  }
  return r;
}

/** Ce que la chambre envoie au raisonnement avancé : le contenu public actuel, sans les œuvres elles-mêmes. */
export function contexteAssistante(etat: EtatSite, mur: { oeuvres: number; publiques: number }) {
  return {
    site: { nom: etat.site.nom, accroche: etat.site.accroche, bio: etat.site.bio, dispo: etat.site.dispo, liens: { ...etat.site.liens } },
    theme: {
      palette: etat.theme.palette, mode: etat.theme.mode || 'auto', nexus: teinteDe(etat), fond: fondDe(etat),
      decors: DECORS.map(d => ({ id: d.id, nom: d.nom, mot: d.mot })),
      ...(etat.theme.perso ? { surMesure: { nom: etat.theme.perso.nom, couleurs: CLES_PERSO.map(k => etat.theme.perso![k]).join(' ') } } : {}),
    },
    textes: TEXTES_SITE.map(t => ({ cle: t.cle, ou: t.nom, origine: t.defaut, actuel: etat.textes[t.cle] ?? '' })),
    commissions: {
      ouvert: etat.commissions.ouvert, places: etat.commissions.places, intro: etat.commissions.intro, conditions: etat.commissions.conditions,
      tarifs: etat.commissions.tarifs.map(t => ({ titre: t.titre, prix: t.prix, note: t.note })),
    },
    mur,
  };
}
