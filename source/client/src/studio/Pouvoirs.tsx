/**
 * Les pouvoirs de Kami quand la chambre est ouverte :
 * - sa mémoire : ce que Joanna lui confie (« souviens-toi que… »), gardé en privé sur le serveur ;
 * - les évolutions du code : ce que les réglages ne couvrent pas (mise en page, rubrique, police, fonction…),
 *   confié à Claude Code sur GitHub. Chaque évolution est vérifiée (types, tests, construction), publiée seule,
 *   et s'annule d'un geste. Le jeton GitHub reste sur le serveur, jamais réaffiché.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  EVOLUTION_FINIE, annulerEvolution, lancerEvolution, lireMemoire, listerEvolutions, oublierSouvenir, reglerGithub,
  type EtatGithub, type Evolution, type Souvenir,
} from './api';
import { useStudio } from './Studio';

export const NOMS_ETATS: Record<Evolution['etat'], string> = {
  envoyee: 'Envoyée à GitHub', en_cours: 'Claude Code y travaille', publiee: 'Publiée', echec: 'Échouée', sans_changement: 'Rien à changer',
  refusee: 'Refusée par Claude Code', annulation: 'Annulation en cours', annulee: 'Annulée', perdue: 'Pas lancée',
};

const ERREURS: Record<string, string> = {
  jeton_format: 'Ce n’est pas un jeton GitHub : il commence par « github_pat_ » (ou « ghp_ »).',
  github_absent: 'Il faut d’abord donner à Kami l’accès GitHub (tiroir La clé).',
  github_refuse: 'GitHub refuse de lancer l’évolution : le jeton doit avoir « Actions : Read and write » sur le dépôt du site.',
  github_injoignable: 'GitHub ne répond pas pour l’instant. Réessaie dans un moment.',
  occupe: 'Une évolution est déjà en cours : attends qu’elle finisse.',
  plafond_evolutions: 'Quatre évolutions aujourd’hui : c’est le plafond du jour.',
  pas_annulable: 'Cette évolution ne peut plus être annulée d’ici.',
  cle: 'La porte s’est refermée : rouvre la chambre avec ta clé.',
  patience: 'Trop d’essais d’affilée : réessaie dans quelques minutes.',
  vide: 'La consigne est vide.',
  ecriture: 'Le serveur n’a pas pu enregistrer. Réessaie.',
};
export const messageErreur = (r: { err: string; message?: string }) =>
  (r.err === 'jeton_refuse' && r.message ? r.message : ERREURS[r.err] ?? 'Le serveur ne répond pas. Réessaie dans un moment.');

const heure = (iso: string) => (iso ? new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const dollars = (n: number | null) => (n === null ? '' : `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`);

// ─── Les évolutions : suivies tant qu'une est en cours ───────────────────────
export function useEvolutions(actif = true) {
  const { avecCle, admin } = useStudio();
  const [liste, setListe] = useState<Evolution[]>([]);
  const [github, setGithub] = useState<EtatGithub | null>(null);
  const charger = useCallback(async () => {
    const r = await avecCle(c => listerEvolutions(c));
    if (r.ok) { setListe(r.evolutions); setGithub(r.github); }
    return r;
  }, [avecCle]);
  useEffect(() => { if (actif && admin) void charger(); }, [actif, admin, charger]);
  const enCours = liste.some(e => !EVOLUTION_FINIE.includes(e.etat));
  useEffect(() => {
    if (!actif || !enCours) return;
    const t = window.setInterval(() => { if (!document.hidden) void charger(); }, 15_000);
    return () => window.clearInterval(t);
  }, [actif, enCours, charger]);
  const garder = (e: Evolution) => setListe(l => [e, ...l.filter(x => x.ref !== e.ref)]);
  const lancer = useCallback(async (demande: string, titre: string) => {
    const r = await avecCle(c => lancerEvolution(c, demande, titre));
    if (r.ok) garder(r.evolution);
    return r;
  }, [avecCle]);
  const annuler = useCallback(async (ref: string) => {
    const r = await avecCle(c => annulerEvolution(c, ref));
    if (r.ok) garder(r.evolution);
    return r;
  }, [avecCle]);
  return { liste, github, charger, lancer, annuler, setGithub };
}

/** Ce que dit une évolution de son état, en une phrase. */
function phraseEtat(e: Evolution): string {
  switch (e.etat) {
    case 'envoyee': return 'GitHub l’a reçue : Claude Code va s’y mettre.';
    case 'en_cours': return 'Claude Code change le code, puis tout est vérifié avant la mise en ligne. Tu peux fermer la chambre : ça continue.';
    case 'publiee': return `Publiée${e.maj ? ` le ${heure(e.maj)}` : ''}. Le site en ligne a changé.`;
    case 'echec': return 'Rien n’a été publié : le site est resté tel quel.';
    case 'sans_changement': return 'Claude Code n’a rien eu à changer.';
    case 'refusee': return 'Claude Code n’a pas fait ce changement : rien n’a été publié.';
    case 'annulation': return 'Annulation en cours : le site revient comme avant, puis il est republié.';
    case 'annulee': return 'Annulée : le site est revenu comme avant.';
    case 'perdue': return 'GitHub n’a pas lancé l’évolution.';
  }
}

/** Le suivi d'une évolution lancée (dans la conversation ou dans la liste). */
export function SuiviEvolution({ e, onAnnuler }: { e: Evolution; onAnnuler?: (ref: string) => void }) {
  const [confirmer, setConfirmer] = useState(false);
  const enCours = !EVOLUTION_FINIE.includes(e.etat);
  return (
    <div className={`evolution est-${e.etat}`}>
      <p className="evolution-etat">
        {enCours && <span className="pense-points" aria-hidden="true"><i /><i /><i /></span>}
        <strong>{NOMS_ETATS[e.etat]}</strong>
        <span>{phraseEtat(e)}</span>
      </p>
      {e.resume && <p className="evolution-resume">{e.resume}</p>}
      {e.erreur && <p className="evolution-erreur">{e.erreur}</p>}
      {(e.fichiers.length > 0 || e.cout !== null) && (
        <p className="evolution-meta">
          {e.fichiers.length > 0 && <span>{e.fichiers.length} fichier{e.fichiers.length > 1 ? 's' : ''} changé{e.fichiers.length > 1 ? 's' : ''}</span>}
          {e.cout !== null && <span>Coût : {dollars(e.cout)}</span>}
        </p>
      )}
      <div className="evolution-actions">
        {e.etat === 'publiee' && <a className="btn" href="#today">Voir le site</a>}
        {e.etat === 'publiee' && onAnnuler && (confirmer ? (
          <>
            <button type="button" className="btn" onClick={() => { setConfirmer(false); onAnnuler(e.ref); }}>Oui, annuler l’évolution</button>
            <button type="button" className="btn discret" onClick={() => setConfirmer(false)}>Non</button>
          </>
        ) : <button type="button" className="btn discret" onClick={() => setConfirmer(true)}>Annuler cette évolution</button>)}
        {e.lien && <a className="lien-bouton" href={e.lien} target="_blank" rel="noopener noreferrer">Suivre sur GitHub</a>}
      </div>
    </div>
  );
}

/** La proposition d'évolution de Kami : la consigne pour Claude Code, à relire, retoucher et lancer. */
export function PropositionEvolution({ consigne, github, occupe, erreur, onConsigne, onLancer, onIdee, onEcarter, onRegler }: {
  consigne: string; github: EtatGithub | null; occupe: boolean; erreur: string;
  onConsigne: (v: string) => void; onLancer: () => void; onIdee: () => void; onEcarter: () => void; onRegler: () => void;
}) {
  const [retouche, setRetouche] = useState(false);
  const pret = github?.actif === true;
  return (
    <div className="evolution est-proposee">
      <span className="retouche-champ">Évolution du code du site</span>
      {retouche
        ? <textarea aria-label="Consigne pour Claude Code" value={consigne} maxLength={2000} rows={Math.min(12, Math.max(4, Math.ceil(consigne.length / 60)))} onChange={e => onConsigne(e.target.value)} />
        : <blockquote className="evolution-consigne">{consigne}</blockquote>}
      <p className="evolution-note">
        {pret
          ? 'Claude Code change le code du site, le vérifie (types, tests, construction), puis le publie tout seul. Compte quelques minutes et autour d’un dollar de crédit Anthropic. Tu pourras l’annuler d’un geste.'
          : 'Pour que je le fasse moi-même, donne-moi d’abord l’accès GitHub du site (tiroir La clé). Sinon, l’idée peut aller dans la boîte à idées.'}
      </p>
      {erreur && <p className="message mauvais" role="alert">{erreur}</p>}
      <div className="retouche-actions">
        {pret
          ? <button type="button" className="btn primary" onClick={onLancer} disabled={occupe || consigne.trim().length < 8}>{occupe ? 'Envoi…' : 'Lancer l’évolution'}</button>
          : <button type="button" className="btn primary" onClick={onRegler}>Donner l’accès GitHub</button>}
        <button type="button" className="btn" aria-pressed={retouche} onClick={() => setRetouche(!retouche)}>{retouche ? 'Fini de retoucher' : 'Retoucher'}</button>
        <button type="button" className="btn" onClick={onIdee}>Boîte à idées</button>
        <button type="button" className="btn discret" onClick={onEcarter}>Pas ça</button>
      </div>
    </div>
  );
}

// ─── Dans le tiroir La clé : l'accès GitHub et la liste des évolutions ──────
export function ReglageGithub() {
  const { avecCle } = useStudio();
  const { liste, github, setGithub, annuler, charger } = useEvolutions();
  const [jeton, setJeton] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; texte: string } | null>(null);
  const regler = async (corps: { jeton: string } | { retirer: true }, reussite: string) => {
    setOccupe(true); setMsg(null);
    const r = await avecCle(c => reglerGithub(c, corps));
    setOccupe(false);
    if (r.ok) { setGithub(r.github); setJeton(''); setMsg({ ok: true, texte: r.github.message || reussite }); void charger(); }
    else setMsg({ ok: false, texte: messageErreur(r as { err: string; message?: string }) });
  };
  const poser = (e: FormEvent) => { e.preventDefault(); void regler({ jeton: jeton.trim() }, 'Jeton enregistré sur le serveur.'); };
  const annulerEtDire = async (ref: string) => {
    const r = await annuler(ref);
    setMsg(r.ok ? { ok: true, texte: 'Annulation lancée : le site revient comme avant dans quelques minutes.' } : { ok: false, texte: messageErreur(r as { err: string }) });
  };
  return (
    <>
      <h3 className="tiroir-sous">Kami et le code du site (GitHub)</h3>
      <p className="tiroir-intro">
        Avec un jeton GitHub, Kami peut faire évoluer le code du site elle-même : elle confie le travail à Claude Code, qui change le code,
        le vérifie (types, tests, construction), puis le publie. Chaque évolution s’annule d’un geste. Le jeton reste sur le serveur et n’est jamais réaffiché.
      </p>
      <details className="evolution-aide">
        <summary>Créer le jeton (deux minutes, même au téléphone)</summary>
        <ol>
          <li>Sur github.com, ouvre Settings, puis Developer settings, puis Personal access tokens, puis Fine-grained tokens, et touche Generate new token.</li>
          <li>Donne-lui un nom (« Kami »), une durée (90 jours par exemple), et dans Repository access, choisis Only select repositories, puis le dépôt kamicastle-site.</li>
          <li>Dans Permissions, Repository permissions : Actions sur Read and write, Contents sur Read-only. Rien d’autre.</li>
          <li>Touche Generate token, copie le jeton (il commence par github_pat_) et colle-le ici.</li>
        </ol>
      </details>
      {github && (
        <p className="message" role="status">
          {github.actif
            ? `Actif : jeton terminant par ${github.fin}${github.verifie === null ? ' (pas encore vérifié)' : ''}, dépôt ${github.depot}.${github.message ? ` ${github.message}` : ''}`
            : 'Inactif : Kami propose les changements profonds pour la boîte à idées.'}
        </p>
      )}
      <form className="champs" onSubmit={poser}>
        <Champ nom={github?.actif ? 'Remplacer le jeton GitHub' : 'Jeton GitHub'} aide="Il commence par github_pat_. Il ne sert qu’à lancer les évolutions du dépôt du site et à lire leur compte rendu.">
          <input type="password" value={jeton} onChange={e => setJeton(e.target.value)} autoComplete="off" spellCheck={false} placeholder="github_pat_…" />
        </Champ>
        <div className="evolution-actions">
          <button type="submit" className="btn primary" disabled={!jeton.trim() || occupe}>{occupe ? 'Vérification…' : github?.actif ? 'Remplacer le jeton' : 'Donner l’accès à Kami'}</button>
          {github?.actif && <button type="button" className="btn" disabled={occupe} onClick={() => void regler({ retirer: true }, 'Jeton retiré du serveur.')}>Retirer le jeton</button>}
        </div>
      </form>
      {msg && <p className={`message ${msg.ok ? 'bon' : 'mauvais'}`} role="status">{msg.texte}</p>}
      {liste.length > 0 && (
        <>
          <h3 className="tiroir-sous">Dernières évolutions</h3>
          <ol className="evolutions-liste">
            {liste.slice(0, 8).map(e => (
              <li key={e.ref}>
                <p className="evolution-titre"><strong>{e.titre || e.demande.slice(0, 90)}</strong><time>{heure(e.date)}</time></p>
                <SuiviEvolution e={e} onAnnuler={ref => void annulerEtDire(ref)} />
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}

// ─── Dans le tiroir La clé : ce que Kami retient ─────────────────────────────
export function MemoireKami() {
  const { avecCle, admin } = useStudio();
  const [notes, setNotes] = useState<Souvenir[] | null>(null);
  const [confirmer, setConfirmer] = useState(false);
  useEffect(() => {
    if (!admin) return;
    let vivant = true;
    void avecCle(c => lireMemoire(c)).then(r => { if (vivant && r.ok) setNotes(r.notes); });
    return () => { vivant = false; };
  }, [admin, avecCle]);
  const oublier = async (quoi: { id: string } | { tout: true }) => {
    const r = await avecCle(c => oublierSouvenir(c, quoi));
    if (r.ok) setNotes(r.notes);
    setConfirmer(false);
  };
  return (
    <>
      <h3 className="tiroir-sous">Ce que Kami retient</h3>
      <p className="tiroir-intro">Dis à Kami « souviens-toi que… » : elle le garde ici, en privé, et s’en sert pour t’aider. Tu peux tout relire et tout effacer.</p>
      {notes === null ? <p className="muted">Lecture…</p> : notes.length === 0 ? <p className="muted">Rien pour l’instant.</p> : (
        <>
          <ul className="memoire-liste">
            {notes.slice().reverse().map(n => (
              <li key={n.id}>
                <span>{n.texte}</span>
                <button type="button" className="btn discret" onClick={() => void oublier({ id: n.id })} aria-label={`Oublier : ${n.texte}`}>Oublier</button>
              </li>
            ))}
          </ul>
          {confirmer
            ? <div className="evolution-actions"><button type="button" className="btn" onClick={() => void oublier({ tout: true })}>Oui, tout oublier</button><button type="button" className="btn discret" onClick={() => setConfirmer(false)}>Non</button></div>
            : <button type="button" className="btn discret" onClick={() => setConfirmer(true)}>Tout oublier</button>}
        </>
      )}
    </>
  );
}

function Champ({ nom, aide, children }: { nom: string; aide?: string; children: React.ReactNode }) {
  return <label className="champ"><span className="champ-nom">{nom}</span>{children}{aide && <small>{aide}</small>}</label>;
}
