/**
 * Les commentaires de la Planète Kami : quand on fait tourner le manège, elle dit un mot sur l'annonce de devant.
 * Sa personnalité : curieuse, espiègle, mais factuelle. Elle ne dit que ce que l'annonce et le score disent
 * (univers repéré dans le texte, lieu, contrat, score, point fort, point à vérifier) : rien d'inventé.
 * Tout est local ; en mode avancé, des commentaires écrits par Claude peuvent prendre le relais.
 */
import { contient, normaliser } from '../collector/scoring/normaliser';
import { THEMES, type Theme } from './themes-planete';
import { casseTitre, dansLieu } from './texte-fr';
import { LIBELLE_CONTRAT, type OffreAnalysee, type Specialite } from './types';

const SPECIALITE_DITE: Record<Specialite, string> = { cut_out_2d: 'cut-out 2D', layout_posing: 'layout / posing', video_mapping: 'vidéo mapping' };

/** Ce que la planète dit de chaque univers repéré (« : » puis les indices lus dans l'annonce). */
const PHRASE_THEME: Record<string, string> = {
  'medieval-fantasy': 'Ambiance médiévale et fantasy',
  'japon-manga': 'Une touche manga',
  jeunesse: 'Pour le jeune public',
  humour: 'Il y a de l’humour là-dedans',
  adulte: 'Plutôt pour un public adulte',
  'sombre-horreur': 'Ambiance sombre',
  'science-fiction': 'Cap sur la science-fiction',
  'nature-animaux': 'Côté nature',
  musique: 'Ça parle musique',
  'histoire-patrimoine': 'Un pied dans l’histoire',
  educatif: 'Du contenu qui explique',
  'jeu-casual': 'Des jeux mobiles',
  sport: 'Ça parle sport',
  poetique: 'Une veine poétique',
  mignon: 'Du mignon en vue',
  aventure: 'Parfum d’aventure',
  'immersif-vr': 'Côté immersif',
  'style-dessine': 'Côté style',
};

interface Textes { titre: string; desc: string; ent: string }
const cache = new WeakMap<object, Textes>();
function textes(o: OffreAnalysee): Textes {
  let t = cache.get(o);
  if (!t) { t = { titre: normaliser(o.titre), desc: normaliser(o.description), ent: normaliser(o.entreprise) }; cache.set(o, t); }
  return t;
}

/** L'univers le plus marqué d'une annonce, avec les indices réellement lus (au moins 0,8 de force). */
export function themeDominant(o: OffreAnalysee): { theme: Theme; indices: string[]; force: number } | null {
  const t = textes(o);
  let meilleur: { theme: Theme; indices: string[]; force: number } | null = null;
  for (const th of THEMES) {
    // Un indice par libellé (« sword » et « épée » font un seul « épées »), au plus fort.
    const vus = new Map<string, { libelle: string; v: number }>();
    for (const ind of th.indices) {
      const f = contient(t.titre, ind.motif) ? 1 : contient(t.desc, ind.motif) ? 0.8 : contient(t.ent, ind.motif) ? 0.6 : 0;
      if (!f) continue;
      const k = normaliser(ind.libelle).replace(/s$/, '');
      if ((vus.get(k)?.v ?? 0) < ind.poids * f) vus.set(k, { libelle: ind.libelle, v: ind.poids * f });
    }
    const tri = [...vus.values()].sort((a, b) => b.v - a.v);
    const force = tri.reduce((s, x) => s + x.v, 0);
    if (force >= 0.8 && (!meilleur || force > meilleur.force)) meilleur = { theme: th, force, indices: tri.map(x => x.libelle) };
  }
  return meilleur;
}

const propre = (s: string) => s.replace(/^\[EXEMPLE\]\s*/i, '').replace(/\s*\(fictif\)/gi, '').replace(/\s+/g, ' ').trim();
const couper = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, '')}…`);

export interface ContexteCommentaire {
  /** Arrivée depuis la dernière visite. */
  neuve?: boolean;
  /** Fait varier la tournure d'une visite à l'autre. */
  variante?: number;
  /** Seuil des poses clés (score). */
  seuil?: number;
}

/** Un ou deux petits mots de la planète sur une annonce (150 caractères environ). */
export function commenter(o: OffreAnalysee, c: ContexteCommentaire = {}): string {
  const v = Math.abs(Math.trunc(c.variante ?? 0));
  const seuil = c.seuil ?? 70;
  const studio = couper(propre(o.entreprise), 34);
  const poste = couper(casseTitre(propre(o.titre)), 46);
  const ou = dansLieu(o.lieu, o.teletravail);
  const ouvertures = [
    `Tiens, ${studio}${ou ? ` ${ou}` : ''} cherche : ${poste}.`,
    `Escale chez ${studio}${ou ? `, ${ou}` : ''} : ${poste}.`,
    `Oh, ${studio}${ou ? ` ${ou}` : ''} : ${poste}.`,
    `Hop, île suivante : ${studio}${ou ? `, ${ou}` : ''}. Poste : ${poste}.`,
    `Regarde : ${studio}${ou ? `, ${ou}` : ''}, pour ${poste}.`,
  ];
  const a = o.analyse;
  const details: string[] = [];
  if (c.neuve) details.push('Elle vient d’arriver.');
  if (a.score >= seuil) details.push(`${a.score} % : une pose clé.`);
  const th = themeDominant(o);
  if (th) {
    const phrase = PHRASE_THEME[th.theme.cle] ?? th.theme.libelle;
    const dans = normaliser(phrase);
    const indices = th.indices.filter(i => !dans.includes(normaliser(i).replace(/s$/, ''))).slice(0, 2);
    details.push(indices.length ? `${phrase} : ${indices.join(', ')}.` : `${phrase}.`);
  }
  if (o.teletravail === 'total') details.push('Faisable entièrement à distance.');
  const manque = a.manques[0];
  if (manque) details.push(`Point à vérifier : l’annonce demande « ${manque.terme} ».`);
  if (a.specialitePrincipale) details.push(`Ta spécialité ${SPECIALITE_DITE[a.specialitePrincipale]} y est demandée.`);
  if (o.contrat !== 'Inconnu') details.push(`Contrat : ${LIBELLE_CONTRAT[o.contrat]}.`);
  details.push(`Score : ${a.score} %.`);
  // Les deux détails les plus parlants, à tour de rôle.
  const detail = details[v % Math.min(2, details.length)] ?? '';
  return `${ouvertures[v % ouvertures.length]} ${detail}`.trim();
}
