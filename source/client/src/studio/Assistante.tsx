/**
 * Kami dans la chambre (tiroir « Kami », et le panneau flottant sur toutes les pages quand la chambre est ouverte) :
 * la Planète Kami change le site avec Joanna.
 *
 * Elle écrit ou dicte ; le moteur local (shared/assistant-chambre.ts) comprend les demandes nettes, le
 * raisonnement avancé (planete/api.php?a=chambre) les autres quand une clé Anthropic est réglée. Chaque
 * changement s'affiche en avant / après : les changements sans risque (palette, palette sur mesure, teinte du
 * Nexus, affichage, commissions) sont posés tout de suite, les textes attendent « Appliquer ». Tout s'annule.
 * Ce que les réglages ne couvrent pas devient une évolution du code, confiée à Claude Code (Pouvoirs.tsx).
 * La conversation est gardée le temps de la session de l'onglet ; « Nouvelle discussion » repart de zéro.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  TIROIRS_ASSISTANTE, comprendreChambre, contexteAssistante, decrire, estDirect, inverse, nettoyerOperations, pageDuChangement,
  resumeOperations, sansEffet, suggestions, versPatch,
  type Champ, type Comprehension, type Description, type Operation, type PatchSite, type TiroirCible,
} from '../../../shared/assistant-chambre';
import { profil } from '../../../shared/profil-joanna';
import { typo } from '../../../shared/texte-fr';
import { modeAvanceDisponible, resumeProfil } from '../components/planete-avancee';
import { IconeMicro, MESSAGES_DICTEE, ajouterSegment, useDictee } from './BoiteIdees';
import { PALETTES, type Contenu, type ReponseAssistante } from './api';
import { CarteImage, type BulleImage, PropositionEvolution, SuiviEvolution, messageErreur, useEvolutions } from './Pouvoirs';
import { paletteDepuisTexte } from '../../../shared/palette-perso';
import { TEINTES_NEXUS } from '../nexus';
import { appliquerPalettePerso } from '../palette';
import { useStudio, type Patch } from './Studio';
import './assistante.css';

type Humeur = 'ecoute' | 'reflechit' | 'contente' | 'surprise';
type EtatCarte = 'propose' | 'applique' | 'annule' | 'ecarte';

interface Bulle {
  id: string;
  de: 'toi' | 'kami';
  texte: string;
  heure: string;
  avance?: boolean;
  ops?: Operation[];
  etat?: EtatCarte;
  /** Ce qui remet tout comme avant (pris au moment d'appliquer). */
  avant?: PatchSite;
  /** L'avant et l'après tels qu'ils étaient au moment d'appliquer. */
  vues?: Description[];
  quand?: string;
  edition?: boolean;
  tiroir?: TiroirCible;
  lien?: string;
  ecrire?: boolean;
  idee?: string;
  ideeEnvoyee?: boolean;
  choix?: string[];
  /** Une évolution du code proposée (consigne pour Claude Code), puis lancée (ref) ou écartée. */
  evo?: { consigne: string; ref?: string; ecartee?: boolean; erreur?: string };
  img?: BulleImage;
  /** Ce que Kami vient de retenir, ou d'oublier. */
  retenu?: string;
  oublie?: boolean;
}

const FIL = 'kami-chambre-assistante-v1';
const MAX_BULLES = 60;
function lireFil(): Bulle[] {
  try {
    const j: unknown = JSON.parse(sessionStorage.getItem(FIL) ?? '[]');
    return Array.isArray(j) ? j.filter((b): b is Bulle => Boolean(b) && typeof b.id === 'string' && typeof b.texte === 'string' && (b.de === 'toi' || b.de === 'kami')) : [];
  } catch { return []; }
}
function ecrireFil(f: Bulle[]) {
  try { if (f.length) sessionStorage.setItem(FIL, JSON.stringify(f.slice(-MAX_BULLES))); else sessionStorage.removeItem(FIL); } catch { /* le fil reste en mémoire */ }
}
const heureCourte = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
/** Le nom du site dans le bonjour, sauf quand c'est « Kami » : Kami ne se salue pas elle-même. */
const nomSalut = (nom: string) => (nom.trim() && nom.trim().toLowerCase() !== 'kami' ? ` ${nom.trim()}` : '');
const nouvelId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const enPatch = (p: PatchSite) => p as unknown as Patch;

const OUVRIR: Record<TiroirCible, string> = {
  mur: 'Aller au mur', idees: 'Ouvrir la boîte à idées', mots: 'Ouvrir Mes mots', dessin: 'Ouvrir la table à dessin',
  ambiance: 'Ouvrir L’ambiance', commissions: 'Ouvrir Commissions', carnet: 'Ouvrir le carnet', cle: 'Ouvrir La clé', comptes: 'Ouvrir Mes comptes emploi',
};
/** Champs dont Joanna peut retoucher le texte proposé avant de l'appliquer, avec leur longueur maximale. */
const RETOUCHABLES: Partial<Record<Champ, number>> = {
  'site.nom': 60, 'site.accroche': 160, 'site.bio': 3000, 'site.dispo': 200, texte: 400,
  'commissions.places': 60, 'commissions.intro': 800, 'commissions.conditions': 1500,
};

// ─── La petite planète ───────────────────────────────────────────────────────
function Planete({ humeur }: { humeur: Humeur }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg className={`assistante-planete est-${humeur}`} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}c`} cx="36%" cy="30%" r="76%">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".2" style={{ stopColor: 'var(--pal-warm)' }} />
          <stop offset=".68" style={{ stopColor: 'var(--pal-hot)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pal-violet)' }} />
        </radialGradient>
        <linearGradient id={`${id}a`} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: 'var(--pal-cool)', stopOpacity: 0.15 }} />
          <stop offset=".5" style={{ stopColor: 'var(--pal-cool-lt)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pal-cool)', stopOpacity: 0.15 }} />
        </linearGradient>
      </defs>
      <g className="ap-flotte">
        <path d="M8 64a52 14 0 0 1 104 0" transform="rotate(-14 60 62)" fill="none" stroke={`url(#${id}a)`} strokeWidth="5" strokeLinecap="round" opacity=".65" />
        <circle cx="60" cy="60" r="34" fill={`url(#${id}c)`} />
        <circle cx="45" cy="42" r="4" fill="#fff" opacity=".28" />
        <circle cx="76" cy="78" r="2.4" fill="#000" opacity=".08" />
        <g className="ap-yeux">
          <ellipse cx="48" cy="60" rx="3.6" ry="4.8" fill="#2b1236" />
          <ellipse cx="72" cy="60" rx="3.6" ry="4.8" fill="#2b1236" />
          <circle cx="46.8" cy="58.2" r="1.3" fill="#fff" />
          <circle cx="70.8" cy="58.2" r="1.3" fill="#fff" />
        </g>
        <path className="ap-yeux-heureux" d="M44 61.5q4-5 8 0M68 61.5q4-5 8 0" fill="none" stroke="#2b1236" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="40.5" cy="69" rx="5" ry="3" fill="#ff8fb5" opacity=".55" />
        <ellipse cx="79.5" cy="69" rx="5" ry="3" fill="#ff8fb5" opacity=".55" />
        <path className="ap-bouche ap-sourire" d="M55 69q5 4.5 10 0" fill="none" stroke="#2b1236" strokeWidth="2.2" strokeLinecap="round" />
        <path className="ap-bouche ap-grand-sourire" d="M53.5 67.5q6.5 8.5 13 0z" fill="#2b1236" />
        <ellipse className="ap-bouche ap-o" cx="60" cy="70.5" rx="2.6" ry="3.2" fill="#2b1236" />
        <path d="M8 64a52 14 0 0 0 104 0" transform="rotate(-14 60 62)" fill="none" stroke={`url(#${id}a)`} strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className="ap-pensees">
        <circle cx="97" cy="30" r="3" /><circle cx="105" cy="21" r="4" /><circle cx="114" cy="10" r="5" />
      </g>
    </svg>
  );
}

function Puces({ couleurs }: { couleurs: readonly string[] }) {
  return <span className="retouche-puces" aria-hidden="true">{couleurs.map((c, i) => <i key={`${c}-${i}`} style={{ background: c }} />)}</span>;
}
/** Les pastilles d'une palette : une des six lumières, ou la palette sur mesure du contenu. */
const pucesPalette = (id: string, c: Contenu): readonly string[] =>
  id === 'perso' && c.theme.perso ? [c.theme.perso.cool, c.theme.perso.hot, c.theme.perso.warm, c.theme.perso.violet] : PALETTES.find(x => x.id === id)?.puces ?? [];
/** Avant / après en pastilles, pour les changements de couleur (palette, palette sur mesure, teinte du Nexus). */
function pucesChangement(o: Operation, idAvant: string, nexusAvant: string, c: Contenu): [readonly string[], readonly string[]] | null {
  if (o.champ === 'theme.palette') return [pucesPalette(idAvant, c), pucesPalette(o.valeur, c)];
  if (o.champ === 'theme.couleurs') { const p = paletteDepuisTexte(o.valeur, o.note); return p ? [pucesPalette(idAvant, c), [p.cool, p.hot, p.warm, p.violet]] : null; }
  if (o.champ === 'theme.nexus') return [TEINTES_NEXUS.find(t => t.id === nexusAvant)?.puces ?? [], TEINTES_NEXUS.find(t => t.id === o.valeur)?.puces ?? []];
  return null;
}
const CHAMPS_APERCU: readonly Champ[] = ['theme.palette', 'theme.couleurs'];

// ─── La carte de changement : un calque posé sur le texte d'origine ─────────
function Retouche({ b, contenu, apercu, onAppliquer, onAnnuler, onEcarter, onApercu, onEdition, onValeur }: {
  b: Bulle; contenu: Contenu; apercu: boolean;
  onAppliquer: () => void; onAnnuler: () => void; onEcarter: () => void; onApercu: () => void; onEdition: () => void; onValeur: (i: number, v: string) => void;
}) {
  const ops = b.ops ?? [];
  const vues = b.etat !== 'propose' && b.vues?.length === ops.length ? b.vues : ops.map(o => decrire(o, contenu));
  const retouchable = ops.some(o => RETOUCHABLES[o.champ] !== undefined);
  const palette = ops.some(o => CHAMPS_APERCU.includes(o.champ));
  const idAvant = b.etat === 'propose' ? contenu.theme.palette : (b.avant?.theme?.palette ?? contenu.theme.palette);
  const nexusAvant = b.etat === 'propose' ? contenu.theme.nexus : (b.avant?.theme?.nexus ?? contenu.theme.nexus);
  const invalide = ops.some(o => o.champ === 'site.nom' && !o.valeur.trim());
  return (
    <div className={`retouche est-${b.etat}`}>
      <ul className="retouche-liste">
        {ops.map((o, i) => {
          const v = vues[i]!;
          const max = RETOUCHABLES[o.champ];
          const puces = pucesChangement(o, idAvant, nexusAvant, contenu);
          return (
            <li key={`${o.champ}-${o.cle}`} className="retouche-ligne">
              <span className="retouche-champ">{v.libelle}</span>
              {puces ? (
                <span className="retouche-palette">
                  <span><Puces couleurs={puces[0]} /><del><span className="sr-only">Avant : </span>{v.avant}</del></span>
                  <span className="retouche-fleche" aria-hidden="true">→</span>
                  <span><Puces couleurs={puces[1]} /><ins><span className="sr-only">Après : </span>{v.apres}</ins></span>
                </span>
              ) : (
                <span className={`retouche-calque${v.long ? ' est-long' : ''}`}>
                  <del className={v.avantVide ? 'est-vide' : undefined}><span className="sr-only">Avant : </span>{v.avantVide ? 'vide' : v.avant}</del>
                  {b.edition && b.etat === 'propose' && max !== undefined ? (
                    <textarea
                      aria-label={`Nouveau texte : ${v.libelle}`} value={o.valeur} maxLength={max}
                      rows={Math.min(10, Math.max(2, Math.ceil(o.valeur.length / 52) + o.valeur.split('\n').length - 1))}
                      onChange={e => onValeur(i, e.target.value)}
                    />
                  ) : (
                    <ins className={v.apresVide ? 'est-vide' : undefined}><span className="sr-only">Après : </span>{v.apresVide ? (o.champ.startsWith('lien.') ? 'lien retiré' : o.champ === 'tarif.retirer' ? 'formule retirée' : 'vide') : v.apres}</ins>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {b.etat === 'propose' && (
        <div className="retouche-actions">
          <button type="button" className="btn primary" onClick={onAppliquer} disabled={invalide}>Appliquer</button>
          {retouchable && <button type="button" className="btn" aria-pressed={Boolean(b.edition)} onClick={onEdition}>{b.edition ? 'Fini de retoucher' : 'Retoucher'}</button>}
          {palette && <button type="button" className="btn" aria-pressed={apercu} onClick={onApercu}>{apercu ? 'Arrêter l’aperçu' : 'Aperçu sur la page'}</button>}
          <button type="button" className="btn discret" onClick={onEcarter}>Pas ça</button>
        </div>
      )}
      {b.etat === 'applique' && (
        <p className="retouche-statut">
          <span>Appliqué à {b.quand}. Le site public a changé.</span>
          <button type="button" className="lien-bouton" onClick={onAnnuler}>Annuler ce changement</button>
          <a href={pageDuChangement(ops)}>Voir sur le site</a>
        </p>
      )}
      {b.etat === 'annule' && <p className="retouche-statut">Annulé : tout est revenu comme avant.</p>}
      {b.etat === 'ecarte' && <p className="retouche-statut">Écarté : rien n’a changé.</p>}
    </div>
  );
}

// ─── Le tiroir ───────────────────────────────────────────────────────────────
/** Le titre d'une évolution : la première phrase de la consigne (90 caractères au plus). */
const titreEvolution = (consigne: string) => { const p = consigne.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s/)[0] ?? ''; return p.length > 90 ? `${p.slice(0, 89)}…` : p; };

export default function TiroirAssistante({ ouvrirTiroir, demandeInitiale, flottante = false }: {
  ouvrirTiroir: (t: TiroirCible) => void;
  /** Une demande à envoyer tout de suite (venue de la planète de l'accueil, par exemple). */
  demandeInitiale?: { texte: string; n: number } | null;
  /** Dans le panneau flottant : plus compact, sans le grand en-tête. */
  flottante?: boolean;
}) {
  const { contenu, patcher, envoyerIdee, setEdition, assistante } = useStudio();
  const evos = useEvolutions();
  const [lancement, setLancement] = useState<string | null>(null);
  const [fil, setFil] = useState<Bulle[]>(lireFil);
  const [brouillon, setBrouillon] = useState('');
  const [pense, setPense] = useState(false);
  const [avance, setAvance] = useState<boolean | null>(null);
  const [humeur, setHumeur] = useState<Humeur>('ecoute');
  const [apercu, setApercu] = useState<string | null>(null);
  const contenuRef = useRef(contenu);
  contenuRef.current = contenu;
  const filRef = useRef(fil);
  filRef.current = fil;
  const champ = useRef<HTMLTextAreaElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  const controleur = useRef<AbortController | null>(null);
  const paletteAvant = useRef<string | null>(null);
  const minuteurHumeur = useRef<number | undefined>(undefined);
  const idChamp = useId();
  const dictee = useDictee(seg => setBrouillon(t => ajouterSegment(t, seg)));

  useEffect(() => { ecrireFil(fil); }, [fil]);
  useEffect(() => {
    const ctrl = new AbortController();
    void modeAvanceDisponible(ctrl.signal).then(ok => { if (!ctrl.signal.aborted) setAvance(ok); });
    return () => ctrl.abort();
  }, []);
  // Nouvelle bulle : la conversation défile jusqu'à elle (dans sa propre zone sur grand écran, avec la page sur téléphone).
  const monte = useRef(false);
  useEffect(() => {
    const l = liste.current;
    if (!l) return;
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const zone = getComputedStyle(l).overflowY;
    if (zone === 'auto' || zone === 'scroll') l.scrollTo({ top: l.scrollHeight, behavior: monte.current && doux ? 'smooth' : 'auto' });
    else if (monte.current) {
      // Le bas de la nouvelle bulle (ses boutons) au-dessus de la saisie ; une très longue bulle se lit depuis son début.
      const dernier = l.lastElementChild as HTMLElement | null;
      if (dernier) dernier.scrollIntoView({ block: dernier.getBoundingClientRect().height > window.innerHeight - 300 ? 'start' : 'end', behavior: doux ? 'smooth' : 'auto' });
    }
    monte.current = true;
  }, [fil.length, pense]);
  // En quittant le tiroir : la question en cours s'arrête et l'aperçu de palette rend la vraie palette.
  useEffect(() => () => {
    controleur.current?.abort();
    controleur.current = null;
    window.clearTimeout(minuteurHumeur.current);
    if (paletteAvant.current !== null) rendrePalette();
  }, []);
  useEffect(() => {
    const t = champ.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = `${Math.min(t.scrollHeight, 168)}px`;
  }, [brouillon]);

  const humer = (h: Humeur) => {
    window.clearTimeout(minuteurHumeur.current);
    setHumeur(h);
    if (h === 'contente' || h === 'surprise') minuteurHumeur.current = window.setTimeout(() => setHumeur('ecoute'), 2600);
  };
  const ajouter = (b: Omit<Bulle, 'id' | 'heure'>) => setFil(f => [...f, { ...b, id: nouvelId(), heure: heureCourte() }].slice(-MAX_BULLES));
  const maj = (id: string, p: Partial<Bulle>) => setFil(f => f.map(b => (b.id === id ? { ...b, ...p } : b)));

  /** Rend la vraie palette après un aperçu (lumière prête à l'emploi, ou couleurs sur mesure). */
  function rendrePalette() {
    const c = contenuRef.current;
    if (paletteAvant.current !== null) document.documentElement.dataset.palette = paletteAvant.current;
    appliquerPalettePerso(paletteAvant.current === 'perso' && c.theme.perso ? c.theme.perso : null, document.documentElement.dataset.theme === 'light');
  }
  const arreterApercu = () => {
    if (paletteAvant.current !== null) rendrePalette();
    paletteAvant.current = null;
    setApercu(null);
  };
  const basculerApercu = (b: Bulle) => {
    const op = b.ops?.find(o => CHAMPS_APERCU.includes(o.champ));
    if (!op) return;
    if (apercu === b.id) { arreterApercu(); return; }
    if (paletteAvant.current === null) paletteAvant.current = document.documentElement.dataset.palette ?? contenuRef.current.theme.palette;
    const perso = op.champ === 'theme.couleurs' ? paletteDepuisTexte(op.valeur, op.note) : null;
    document.documentElement.dataset.palette = perso ? 'perso' : op.valeur;
    appliquerPalettePerso(perso, document.documentElement.dataset.theme === 'light');
    setApercu(b.id);
  };

  /** Pose les changements qui changent encore quelque chose, et garde de quoi les annuler. */
  const poser = (ops: Operation[]) => {
    const c = contenuRef.current;
    const propres = ops.map(o => (RETOUCHABLES[o.champ] !== undefined ? { ...o, valeur: o.champ === 'site.bio' || o.champ.startsWith('commissions.') ? o.valeur.trim() : o.valeur.replace(/\s+/g, ' ').trim() } : o));
    const utiles = propres.filter(o => !sansEffet(o, c));
    const vues = propres.map(o => decrire(o, c));
    const avant = inverse(utiles, c);
    if (utiles.length) patcher(enPatch(versPatch(utiles, c)), true);
    if (paletteAvant.current !== null && utiles.some(o => CHAMPS_APERCU.includes(o.champ))) { paletteAvant.current = null; setApercu(null); }
    return { ops: propres, etat: 'applique' as const, avant, vues, quand: heureCourte(), edition: false };
  };

  const appliquer = (b: Bulle) => {
    if (!b.ops?.length) return;
    if (apercu === b.id) arreterApercu();
    maj(b.id, poser(b.ops));
    humer('contente');
  };
  const annuler = (b: Bulle) => {
    if (b.etat !== 'applique' || !b.avant) return;
    if (Object.keys(b.avant).length) patcher(enPatch(b.avant), true);
    maj(b.id, { etat: 'annule' });
  };
  const ecarter = (b: Bulle) => {
    if (apercu === b.id) arreterApercu();
    maj(b.id, { etat: 'ecarte', edition: false });
  };
  const annulerDernier = () => {
    const dernier = [...filRef.current].reverse().find(b => b.etat === 'applique' && b.avant);
    if (!dernier) { ajouter({ de: 'kami', texte: 'Rien à annuler pour l’instant.' }); return; }
    annuler(dernier);
    ajouter({ de: 'kami', texte: typo(`C’est annulé (${resumeOperations(dernier.ops ?? [])}) : tout est revenu comme avant.`) });
    humer('contente');
  };

  const deposer = async (b: Bulle, texte = b.idee) => {
    if (!texte) return;
    if (await envoyerIdee(texte, 'clavier')) { maj(b.id, { ideeEnvoyee: true, ...(b.evo ? { evo: { ...b.evo, ecartee: true } } : {}) }); humer('contente'); }
    else ajouter({ de: 'kami', texte: 'L’idée n’est pas partie (connexion ?). Réessaie dans un instant.' });
  };

  // ─── Les évolutions du code ───
  /** « Le faire en profondeur » : une demande que les réglages ne couvrent pas devient une évolution à relire. */
  const enProfondeur = (b: Bulle) => { if (b.idee) maj(b.id, { evo: { consigne: b.idee } }); };
  const lancerEvo = async (b: Bulle) => {
    if (!b.evo || lancement) return;
    setLancement(b.id);
    const r = await evos.lancer(b.evo.consigne.trim(), titreEvolution(b.evo.consigne));
    setLancement(null);
    if (r.ok) { maj(b.id, { evo: { ...b.evo, ref: r.evolution.ref } }); humer('contente'); }
    else maj(b.id, { evo: { ...b.evo, erreur: messageErreur(r as { err: string }) } });
  };
  const annulerEvo = async (ref: string) => {
    const r = await evos.annuler(ref);
    if (!r.ok) ajouter({ de: 'kami', texte: messageErreur(r as { err: string }) });
    else humer('contente');
  };

  /** Les seize derniers échanges : Kami se souvient de toute la discussion en cours (« construis celle que je t’ai dite »). */
  const historique = () => {
    const f = filRef.current;
    const r: Array<{ demande: string; reponse: string; changements: string }> = [];
    for (let i = 0; i + 1 < f.length; i++) {
      const a = f[i]!, b = f[i + 1]!;
      if (a.de !== 'toi' || b.de !== 'kami') continue;
      const etat = b.etat === 'applique' ? 'appliqué' : b.etat === 'annule' ? 'annulé' : b.etat === 'ecarte' ? 'écarté' : 'proposé';
      r.push({ demande: a.texte, reponse: b.texte, changements: b.ops?.length ? `${resumeOperations(b.ops)} (${etat})` : '' });
    }
    return r.slice(-16);
  };

  const repondreLocal = (c: Comprehension, prefixe = '') => {
    const base: Omit<Bulle, 'id' | 'heure'> = {
      de: 'kami', texte: typo(prefixe + c.texte),
      ...(c.choix ? { choix: c.choix } : {}), ...(c.tiroir ? { tiroir: c.tiroir } : {}), ...(c.idee ? { idee: c.idee } : {}),
      ...(c.lien ? { lien: c.lien } : {}), ...(c.genre === 'edition' ? { ecrire: true } : {}),
    };
    if (c.genre === 'modification' && c.operations.length) {
      ajouter(estDirect(c.operations) ? { ...base, ...poser(c.operations) } : { ...base, ops: c.operations, etat: 'propose' });
      humer('contente');
      return;
    }
    ajouter(base);
    humer(c.genre === 'inconnu' || c.genre === 'idee' ? 'surprise' : c.genre === 'merci' || c.genre === 'salut' ? 'contente' : 'ecoute');
  };

  const repondreAvance = (r: ReponseAssistante) => {
    const c = contenuRef.current;
    const ops = nettoyerOperations(r.operations, c).filter(o => !sansEffet(o, c));
    const tiroir = TIROIRS_ASSISTANTE.find(t => t === r.tiroir);
    const base: Omit<Bulle, 'id' | 'heure'> = {
      de: 'kami', texte: typo(r.reponse), avance: true,
      ...(tiroir ? { tiroir } : {}), ...(r.sujet === 'idee' && r.idee ? { idee: r.idee } : {}),
      ...(r.retenu ? { retenu: r.retenu } : {}), ...(r.oublie ? { oublie: true } : {}),
    };
    if (r.image && r.image.trim().length >= 8) {
      ajouter({ ...base, img: { description: r.image.trim(), format: '16:9' } });
      humer('surprise');
      return;
    }
    if (r.sujet === 'evolution' && r.evolution) {
      ajouter({ ...base, evo: { consigne: r.evolution } });
      humer('surprise');
      return;
    }
    if (ops.length) {
      ajouter(estDirect(ops) ? { ...base, ...poser(ops) } : { ...base, ops, etat: 'propose' });
      humer('contente');
    } else {
      ajouter(base);
      humer(r.sujet === 'idee' ? 'surprise' : 'ecoute');
    }
  };

  const envoyer = async (brut: string) => {
    const texte = brut.trim();
    if (!texte || pense) return;
    dictee.arreter();
    setBrouillon('');
    const passe = historique();
    ajouter({ de: 'toi', texte });
    const c = contenuRef.current;
    const local = comprendreChambre(texte, c);
    if (local.genre === 'annuler') { annulerDernier(); return; }
    // Avec le raisonnement avancé, tout ce qui n'est pas un ordre net (conversation, question, conseil) part vers Claude.
    const conversation = ['salut', 'merci', 'aide', 'question', 'inconnu', 'idee', 'composer'].includes(local.genre);
    if ((local.confiance === 'basse' || conversation) && avance) {
      setPense(true);
      humer('reflechit');
      const ctrl = new AbortController();
      controleur.current = ctrl;
      const delai = window.setTimeout(() => ctrl.abort(), 95_000);
      const r = await assistante({
        message: texte, historique: passe, profil: resumeProfil(profil),
        contenu: contexteAssistante(c, { oeuvres: c.mur.length, publiques: c.mur.filter(m => m.public).length }),
      }, ctrl.signal);
      window.clearTimeout(delai);
      if (controleur.current !== ctrl) return; // « Nouvelle discussion » entre-temps
      controleur.current = null;
      setPense(false);
      if (r.ok) { repondreAvance(r); return; }
      if (r.err === 'cle') {
        ajouter({ de: 'kami', texte: 'La porte s’est refermée sur le serveur : verrouille la chambre, puis rouvre-la avec ta clé.' });
        humer('surprise');
        return;
      }
      repondreLocal(local, 'Le raisonnement avancé ne répond pas pour l’instant ; je réponds avec mon moteur local. ');
      return;
    }
    repondreLocal(local);
  };

  const dejaDemande = useRef(-1);
  useEffect(() => {
    if (!demandeInitiale || demandeInitiale.n === dejaDemande.current || avance === null || pense) return;
    dejaDemande.current = demandeInitiale.n;
    void envoyer(demandeInitiale.texte);
  }, [demandeInitiale, avance, pense]);

  const nouvelleDiscussion = () => {
    controleur.current?.abort();
    controleur.current = null;
    setPense(false);
    arreterApercu();
    dictee.arreter();
    setFil([]);
    setBrouillon('');
    humer('ecoute');
    champ.current?.focus();
  };

  const touche = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void envoyer(brouillon); }
    if (e.key === 'Escape' && dictee.ecoute) dictee.arreter();
  };

  const heure = new Date().getHours();
  const depart = [...suggestions(contenu), ...(avance ? ['Invente-moi une palette rien qu’à moi'] : [])];
  const dernierKami = [...fil].reverse().find(b => b.de === 'kami')?.id;

  return (
    <div className={`tiroir assistante${fil.length ? ' est-commencee' : ''}${flottante ? ' est-flottante' : ''}`}>
      <header className="assistante-tete">
        <Planete humeur={pense ? 'reflechit' : humeur} />
        <div className="assistante-titre">
          <h2>Kami</h2>
          {!flottante && <p className="assistante-intro">Dis-moi ce que tu veux changer sur ton site : couleurs, mots, mise en page, nouvelles fonctions. Je te montre chaque changement avant de le poser, et tout s’annule.</p>}
          <p className={`assistante-moteur${avance ? ' est-avance' : ''}`}>
            {avance === null ? 'Je me prépare…' : avance
              ? (evos.github?.actif ? 'Raisonnement avancé et accès au code : je change tout le site avec toi.' : 'Raisonnement avancé actif : je comprends les demandes libres et j’écris pour toi.')
              : <>Moteur local : je comprends les demandes nettes. <button type="button" className="lien-bouton" onClick={() => ouvrirTiroir('cle')}>Activer le raisonnement avancé</button></>}
          </p>
        </div>
        <button type="button" className="assistante-nouvelle" onClick={nouvelleDiscussion}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="nouvelle-texte">Nouvelle discussion</span>
        </button>
      </header>

      <ol className="assistante-fil" ref={liste} aria-live="polite" aria-label="Conversation avec Kami">
        <li className="bulle de-kami est-accueil">
          <span className="sr-only">Kami : </span>
          <p className="bulle-texte">{typo(`${heure >= 18 || heure < 5 ? 'Bonsoir' : 'Bonjour'}${nomSalut(contenu.site.nom)}. Que veux-tu changer sur ton site ? Ta palette, tes mots, tes liens, tes commissions…`)}</p>
          {!fil.length && (
            <div className="bulle-choix">
              {depart.map(c => <button key={c} type="button" onClick={() => void envoyer(c)} disabled={pense}>{c}</button>)}
            </div>
          )}
        </li>
        {fil.map(b => (
          <li key={b.id} className={`bulle de-${b.de}`}>
            <span className="sr-only">{b.de === 'toi' ? 'Toi : ' : 'Kami : '}</span>
            <p className="bulle-texte">{b.texte}</p>
            {b.ops && b.etat && (
              <Retouche
                b={b} contenu={contenu} apercu={apercu === b.id}
                onAppliquer={() => appliquer(b)} onAnnuler={() => annuler(b)} onEcarter={() => ecarter(b)}
                onApercu={() => basculerApercu(b)} onEdition={() => maj(b.id, { edition: !b.edition })}
                onValeur={(i, v) => maj(b.id, { ops: b.ops!.map((o, j) => (j === i ? { ...o, valeur: v } : o)) })}
              />
            )}
            {b.evo && (b.evo.ref ? (() => {
              const e = evos.liste.find(x => x.ref === b.evo!.ref);
              return e ? <SuiviEvolution e={e} onAnnuler={ref => void annulerEvo(ref)} /> : <p className="bulle-note">Évolution envoyée à GitHub…</p>;
            })() : b.evo.ecartee ? (
              <p className="bulle-note">{b.ideeEnvoyee ? 'C’est dans la boîte à idées.' : 'Écartée : rien n’a été lancé.'}</p>
            ) : (
              <PropositionEvolution
                consigne={b.evo.consigne} github={evos.github} occupe={lancement === b.id} erreur={b.evo.erreur ?? ''}
                onConsigne={v => maj(b.id, { evo: { ...b.evo!, consigne: v, erreur: '' } })}
                onLancer={() => void lancerEvo(b)} onIdee={() => void deposer(b, b.evo!.consigne)}
                onEcarter={() => maj(b.id, { evo: { ...b.evo!, ecartee: true } })} onRegler={() => ouvrirTiroir('cle')}
              />
            ))}
            {b.img && <CarteImage img={b.img} onChange={i => maj(b.id, { img: i })} onRegler={() => ouvrirTiroir('cle')} />}
            {(b.retenu || b.oublie) && <p className="bulle-note bulle-memoire">{b.retenu ? `Retenu : « ${b.retenu} »` : 'Souvenir effacé.'}</p>}
            {(b.tiroir || b.lien || b.ecrire || (b.idee && !b.evo)) && (
              <div className="bulle-actions">
                {b.tiroir && <button type="button" className="btn" onClick={() => ouvrirTiroir(b.tiroir!)}>{OUVRIR[b.tiroir]}</button>}
                {b.lien && <a className="btn" href={b.lien}>{b.lien === '#atelier' ? 'Voir mon atelier' : 'Voir mon site'}</a>}
                {b.ecrire && <button type="button" className="btn" onClick={() => { setEdition(true); location.hash = 'today'; }}>Écrire sur le site</button>}
                {b.idee && !b.evo && evos.github?.actif && !b.ideeEnvoyee && <button type="button" className="btn primary" onClick={() => enProfondeur(b)}>Le faire en profondeur</button>}
                {b.idee && !b.evo && (b.ideeEnvoyee
                  ? <span className="bulle-note">C’est dans la boîte à idées.</span>
                  : <button type="button" className="btn" onClick={() => void deposer(b)}>Mettre dans la boîte à idées</button>)}
              </div>
            )}
            {b.choix && b.id === dernierKami && (
              <div className="bulle-choix">
                {b.choix.map(c => <button key={c} type="button" onClick={() => void envoyer(c)} disabled={pense}>{c}</button>)}
              </div>
            )}
            <span className="bulle-meta">
              <time>{b.heure}</time>
              {b.avance && <span className="bulle-avance">Raisonnement avancé</span>}
            </span>
          </li>
        ))}
        {pense && (
          <li className="bulle de-kami est-pense">
            <span className="pense-points" aria-hidden="true"><i /><i /><i /></span>
            Je réfléchis…
          </li>
        )}
      </ol>

      <form className="assistante-saisie" onSubmit={e => { e.preventDefault(); void envoyer(brouillon); }}>
        <button
          type="button" className={`micro${dictee.ecoute ? ' est-ecoute' : ''}${dictee.parle ? ' est-parle' : ''}`}
          onClick={dictee.ecoute ? dictee.arreter : dictee.demarrer} disabled={!dictee.disponible}
          aria-pressed={dictee.ecoute} aria-label={dictee.ecoute ? 'Arrêter la dictée' : 'Dicter ta demande'}
        >
          <span className="micro-onde" aria-hidden="true" /><span className="micro-onde deux" aria-hidden="true" />
          <IconeMicro />
        </button>
        <label className="sr-only" htmlFor={idChamp}>Ta demande</label>
        <textarea
          id={idChamp} ref={champ} rows={1} value={brouillon} maxLength={1500} enterKeyHint="send"
          placeholder={dictee.ecoute ? 'Je t’écoute…' : 'Écris ou dicte ta demande…'}
          onChange={e => setBrouillon(e.target.value)} onKeyDown={touche}
        />
        <button type="submit" className="btn primary" disabled={!brouillon.trim() || pense}>Envoyer</button>
      </form>
      {dictee.provisoire && <p className="assistante-provisoire" aria-hidden="true">{dictee.provisoire}</p>}
      {dictee.erreur && <p className="message mauvais" role="alert">{MESSAGES_DICTEE[dictee.erreur]}</p>}
    </div>
  );
}
