/**
 * Mode avancé de la Planète Kami : la question part vers planete/api.php, qui demande à Claude de raisonner
 * sur les annonces. La clé Anthropic reste sur le serveur ; la page n'envoie que la question, le fil de la
 * conversation, un résumé des annonces affichées et le profil (sans e-mail ni lien).
 * Toute erreur renvoie null : la planète répond alors avec son moteur local.
 */
import type { OffreAnalysee } from '../../../shared/types';
import { estARemplir, type Profil } from '../../../shared/profil';
import { normaliserCle } from '../studio/api';

export interface ChoixAvance { id: string; raison: string }
/** sujet « site » : Joanna (connectée) demande un changement du site ; la planète le confie à Kami (panneau de la chambre). */
export interface ReponseAvancee { sujet: 'annonces' | 'autre' | 'site'; reponse: string; exact: boolean; annonces: ChoixAvance[]; retenu: string }
export interface Echange { question: string; reponse: string; annonces: string[] }

const url = (action: string) => new URL(`planete/api.php?a=${action}`, document.baseURI).toString();

/** Le serveur a-t-il une clé réglée ? (En développement, le PHP n'est pas exécuté : la réponse n'est pas du JSON, donc non.) */
export async function modeAvanceDisponible(signal?: AbortSignal): Promise<boolean> {
  try {
    const r = await fetch(url('etat'), { cache: 'no-store', ...(signal ? { signal } : {}) });
    if (!r.ok) return false;
    const j = (await r.json()) as { ok?: boolean; avance?: boolean };
    return j.ok === true && j.avance === true;
  } catch {
    return false;
  }
}

const net = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

/** Ce que la planète transmet de chaque annonce : de quoi raisonner, pas plus. */
export function compacter(offres: readonly OffreAnalysee[]) {
  return offres.slice(0, 120).map(o => ({
    id: o.id,
    titre: net(o.titre.replace(/^\[EXEMPLE\] /, ''), 160),
    studio: net(o.entreprise, 120),
    lieu: [o.lieu.ville, o.lieu.pays].filter(Boolean).join(', '),
    teletravail: o.teletravail,
    contrat: o.contrat,
    date: (o.datePublication ?? o.dateCollecte).slice(0, 10),
    score: o.analyse.score,
    specialites: o.analyse.specialites,
    forts: o.analyse.pointsForts.slice(0, 6).map(x => net(x, 90)),
    manques: o.analyse.manques.slice(0, 6).map(m => net(m.message, 90)),
    texte: net(o.description, 1400),
  }));
}

/** Le profil, tel que le CV le décrit : spécialités, logiciels, productions, langues, préférences. Aucune coordonnée, rien de deviné. */
export function resumeProfil(p: Profil): string {
  const rempli = (l: readonly string[]) => l.filter(x => !estARemplir(x));
  const spe = Object.values(p.specialites)
    .map(s => `${s.libelle}${estARemplir(s.niveau) ? '' : ` (${s.niveau})`} : ${rempli([...s.competences, ...s.logiciels]).slice(0, 16).join(', ')}`)
    .join(' | ');
  const productions = [...new Set(Object.values(p.specialites).flatMap(s => s.productions.map(x => x.titre)))];
  const pref = p.preferences;
  const ligne = (nom: string, l: readonly string[]) => (l.length ? `${nom} : ${l.join(', ')}` : '');
  return net([
    rempli([p.identite.titre_cv]).join(''),
    spe,
    ligne('Productions', productions),
    ligne('Autres logiciels', rempli(p.logiciels_generaux)),
    ligne('Langues', p.langues.filter(l => !estARemplir(l.langue)).map(l => `${l.langue}${estARemplir(l.niveau) ? '' : ` (${l.niveau})`}`)),
    ligne('Lieux souhaités', rempli([...pref.villes_prioritaires, ...pref.pays])),
    ligne('Mobilité', rempli([pref.mobilite])),
    ligne('Télétravail', rempli([pref.teletravail])),
    ligne('Contrats', rempli(pref.contrats)),
  ].filter(Boolean).join('. '), 1500);
}

/** `cle` : la clé de la chambre quand Joanna l'a ouverte sur cet appareil (la planète la reconnaît alors). */
export async function demanderAvance(
  corps: { question: string; historique: Echange[]; offres: ReturnType<typeof compacter>; profil: string },
  signal: AbortSignal,
  cle?: string,
): Promise<ReponseAvancee | null> {
  try {
    const r = await fetch(url('demander'), {
      method: 'POST', cache: 'no-store', signal,
      headers: { 'Content-Type': 'application/json', ...(cle ? { 'X-Kami-Cle': normaliserCle(cle) } : {}) },
      body: JSON.stringify(corps),
    });
    const j = (await r.json()) as Partial<ReponseAvancee> & { ok?: boolean };
    if (!r.ok || j.ok !== true || typeof j.reponse !== 'string' || !Array.isArray(j.annonces)) return null;
    return {
      sujet: j.sujet === 'autre' || j.sujet === 'site' ? j.sujet : 'annonces',
      reponse: j.reponse,
      retenu: typeof j.retenu === 'string' ? j.retenu : '',
      exact: j.exact !== false,
      annonces: j.annonces.filter((a): a is ChoixAvance => Boolean(a) && typeof a.id === 'string' && typeof a.raison === 'string'),
    };
  } catch {
    return null;
  }
}

/** Commentaires de la planète écrits par Claude, gardés pour la session de l'onglet (même lot d'annonces). */
const COMMENTAIRES = 'kami-planete-commentaires-v1';
const cleLot = (offres: readonly { id: string }[]) => offres.map(o => o.id).sort().join('|');
export function commentairesEnSession(offres: readonly { id: string }[]): Map<string, string> | null {
  try {
    const j = JSON.parse(sessionStorage.getItem(COMMENTAIRES) ?? 'null') as { lot?: string; textes?: Record<string, string> } | null;
    if (j?.lot === cleLot(offres) && j.textes) return new Map(Object.entries(j.textes).filter(([, t]) => typeof t === 'string'));
  } catch { /* rien en session */ }
  return null;
}
export async function commenterAvance(
  corps: { offres: ReturnType<typeof compacter>; profil: string },
  signal: AbortSignal,
): Promise<Map<string, string> | null> {
  try {
    const r = await fetch(url('commenter'), {
      method: 'POST', cache: 'no-store', signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
    });
    const j = (await r.json()) as { ok?: boolean; commentaires?: Record<string, unknown> };
    if (!r.ok || j.ok !== true || !j.commentaires) return null;
    const textes = Object.fromEntries(Object.entries(j.commentaires).filter((e): e is [string, string] => typeof e[1] === 'string'));
    try { sessionStorage.setItem(COMMENTAIRES, JSON.stringify({ lot: cleLot(corps.offres), textes })); } catch { /* en mémoire seulement */ }
    return new Map(Object.entries(textes));
  } catch {
    return null;
  }
}
