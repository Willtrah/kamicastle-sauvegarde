import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { OffreAnalysee } from '../../../shared/types';
import { construireLettre, compterMots } from '../../../shared/lettres';
import { profil } from '../../../shared/profil-joanna';
import { normaliserCle } from './api';
import { useStudio } from './Studio';
import './candidatures-groupe.css';

const MAX_LOT = 20;
type Etat = 'brouillon' | 'envoi' | 'accepte' | 'incertain' | 'refuse' | 'doublon';
type Dossier = {
  offre: OffreAnalysee; emails: string[]; email: string; texte: string; preuves: string[];
  choisi: boolean; relu: boolean; id: string; etat: Etat; tente: boolean; message: string;
  /** Figé avant le premier POST : un nouvel essai garde exactement le même contenu et identifiant. */
  piece?: File | null;
};
type Reponse = { ok?: boolean; err?: string };

export function emailsCandidature(offre: OffreAnalysee): string[] {
  if (offre.origine !== 'reelle') return [];
  return [...new Set(offre.contacts.filter(c => c.type === 'email' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(c.valeur)).map(c => c.valeur))];
}
function lienCandidature(offre: OffreAnalysee): string | null {
  const lien = offre.contacts.find(c => c.type === 'lien_candidature')?.valeur || offre.urlOrigine;
  try { const url = new URL(lien); return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : null; } catch { return null; }
}
/** Même normalisation que candidature_preparer() : l'objet ne peut être falsifié par le client. */
export function objetCandidature(titre: string): string {
  return `Candidature — ${Array.from(titre.replace(/[\r\n\x00-\x1f]/g, ' ')).slice(0, 180).join('')}`;
}
function erreurCandidature(code: string | undefined): string {
  const messages: Record<string, string> = {
    cle: 'Rouvre ta chambre avant de continuer.',
    patience: 'Le plafond de 20 tentatives sur 24 heures est atteint. Aucun autre envoi n’a été lancé.',
    destinataire: 'Cette offre ou ce contact n’est plus autorisé dans le catalogue. Consulte son annonce d’origine.',
    doublon: 'Une candidature identique a déjà été enregistrée aujourd’hui. Aucun doublon envoyé.',
    verification_requise: 'Une tentative existe déjà. Vérifie ton courrier avant toute autre candidature à cette offre.',
    transport: 'Le transport n’a pas accepté cet email. La tentative reste enregistrée ; vérifie ton courrier.',
    cv: 'Le CV doit être un PDF de 5 Mo maximum.',
    texte: 'La lettre est vide ou trop longue.',
    bac: 'Cette version de test ne peut pas envoyer de candidature.',
    confirmation: 'La confirmation de cette candidature est incomplète.',
  };
  return messages[code || ''] || 'L’envoi n’est pas confirmé. La série s’est arrêtée ; vérifie ton courrier avant de réessayer.';
}

/**
 * Point d'entrée privé : passer le catalogue ACTIF analysé, jamais les archives.
 * Aucun envoi à l'ouverture ni depuis un message de l'assistante. Joanna relit les
 * destinataires et les lettres puis clique elle-même sur la confirmation finale.
 * Le serveur reste l'autorité sur l'offre, son contact publié et le quota 20/24 h.
 */
export function CandidaturesGroupe({ offres }: { offres: readonly OffreAnalysee[] }) {
  const { admin, avecCle } = useStudio();
  const uid = useId();
  const catalogue = useMemo(() => [...new Map(offres.filter(o => o.origine === 'reelle').map(o => [o.id, o])).values()], [offres]);
  const eligibles = useMemo(() => catalogue.filter(o => emailsCandidature(o).length > 0), [catalogue]);
  const externes = useMemo(() => catalogue.filter(o => emailsCandidature(o).length === 0), [catalogue]);
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [cv, setCv] = useState<File | null>(null);
  const [cvEnCours, setCvEnCours] = useState(false);
  const [apercu, setApercu] = useState(false);
  const [confirme, setConfirme] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');
  const vivant = useRef(true);
  const verrou = useRef(false);
  const arret = useRef(false);
  const requete = useRef<AbortController | null>(null);
  const lectureCv = useRef(0);
  const fichier = useRef<HTMLInputElement>(null);
  const annonce = useRef<HTMLDivElement>(null);

  useEffect(() => {
    vivant.current = true;
    return () => {
      vivant.current = false; arret.current = true; lectureCv.current += 1; requete.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (admin) return;
    arret.current = true; requete.current?.abort(); lectureCv.current += 1;
    setDossiers([]); setCv(null); setApercu(false); setConfirme(false);
    if (fichier.current) fichier.current.value = '';
  }, [admin]);

  const selection = dossiers.filter(d => d.choisi && d.etat !== 'accepte' && d.etat !== 'doublon');
  const nombre = selection.length;
  const prets = nombre > 0 && nombre <= MAX_LOT && selection.every(d => d.relu && d.texte.trim().length > 0);
  const acceptes = dossiers.filter(d => d.etat === 'accepte').length;

  const preparer = () => {
    if (verrou.current || !admin) return;
    // Fusion par offre : une nouvelle préparation ne remplace jamais un brouillon relu ni une tentative.
    setDossiers(anciens => {
      const presents = new Set(anciens.map(d => d.offre.id));
      const ajouts = eligibles.filter(o => !presents.has(o.id)).map((offre, i): Dossier => {
        const emails = emailsCandidature(offre);
        const lettre = construireLettre(offre, profil, 'naturel');
        return { offre, emails, email: emails[0]!, texte: lettre.texte, preuves: lettre.preuves,
          choisi: anciens.length + i < MAX_LOT, relu: false, id: crypto.randomUUID(), etat: 'brouillon', tente: false, message: '' };
      });
      return [...anciens, ...ajouts];
    });
    setApercu(false); setConfirme(false);
    setMessage('Les lettres sont préparées. Relis chaque destinataire et chaque texte avant l’aperçu final.');
  };

  const modifier = (id: string, patch: Partial<Pick<Dossier, 'choisi' | 'email' | 'texte' | 'relu'>>) => {
    if (verrou.current) return;
    setDossiers(ds => ds.map(d => d.id !== id ? d : {
      ...d, ...patch, ...(patch.email !== undefined || patch.texte !== undefined ? { relu: false } : {}),
    }));
    setApercu(false); setConfirme(false);
  };
  const choisirCv = async (piece: File | undefined) => {
    const generation = ++lectureCv.current;
    setCv(null); setApercu(false); setConfirme(false); setCvEnCours(!!piece);
    if (!piece) { setCvEnCours(false); return; }
    try {
      const entete = await piece.slice(0, 5).text();
      if (!vivant.current || generation !== lectureCv.current) return;
      if (piece.size > 5 * 1024 * 1024 || entete !== '%PDF-') {
        setMessage('Choisis un vrai fichier PDF de 5 Mo maximum.');
        if (fichier.current) fichier.current.value = '';
      } else { setCv(piece); setMessage(`CV prêt : ${piece.name}. Il sera joint aux nouvelles candidatures de ce lot.`); }
    } catch { if (vivant.current && generation === lectureCv.current) setMessage('Ce fichier n’a pas pu être lu. Choisis-le à nouveau.'); }
    finally { if (vivant.current && generation === lectureCv.current) setCvEnCours(false); }
  };

  const envoyer = async () => {
    if (!admin || verrou.current || !confirme || !apercu || !prets || cvEnCours) return;
    verrou.current = true; arret.current = false; setOccupe(true); setConfirme(false);
    // Capture immuable : un changement de catalogue pendant la série ne modifie pas le lot approuvé.
    const lot = selection.map(d => ({ ...d, piece: d.tente ? d.piece ?? null : cv, tente: true }));
    const maj = (id: string, patch: Partial<Dossier>) => {
      if (vivant.current) setDossiers(ds => ds.map(d => d.id === id ? { ...d, ...patch } : d));
    };
    let termines = 0;
    let interrompu = false;
    try {
      for (const d of lot) {
        if (arret.current || !vivant.current) { interrompu = true; break; }
        const controle = new AbortController(); requete.current = controle;
        maj(d.id, { tente: true, piece: d.piece, etat: 'envoi', message: 'Transmission en cours…' });
        setMessage(`Candidature ${termines + 1}/${lot.length} : ${d.offre.entreprise}.`);
        // Une réponse perdue n'autorise jamais un second identifiant pour la même tentative.
        const timer = window.setTimeout(() => controle.abort(), 45000);
        try {
          const resultat = await avecCle(async cle => {
            const corps = new FormData();
            corps.set('offre', d.offre.id); corps.set('email', d.email); corps.set('texte', d.texte);
            corps.set('id', d.id); corps.set('confirme', 'oui');
            if (d.piece) corps.set('cv', d.piece);
            const r = await fetch('/chambre/api.php?a=candidature', {
              method: 'POST', headers: { 'X-Kami-Cle': normaliserCle(cle) }, body: corps,
              signal: controle.signal, cache: 'no-store',
            });
            if (r.status === 429) return { ok: false, err: 'patience' };
            const json: unknown = await r.json();
            if (!json || typeof json !== 'object' || !('ok' in json) || typeof json.ok !== 'boolean') throw new Error('reponse_invalide');
            return json as Reponse;
          });
          if (!vivant.current) break;
          if (resultat.ok) {
            termines += 1;
            maj(d.id, { etat: 'accepte', choisi: false, message: 'Acceptée par le transport. Réception non garantie.' });
          } else {
            interrompu = true;
            const explication = erreurCandidature(resultat.err);
            maj(d.id, { etat: resultat.err === 'doublon' ? 'doublon' : 'refuse', message: explication });
            setMessage(explication); break;
          }
        } catch {
          interrompu = true;
          const explication = 'Réponse non reçue. Cet email peut avoir été accepté. Aucun autre envoi lancé : vérifie ton courrier. Un nouvel essai gardera le même identifiant.';
          maj(d.id, { etat: 'incertain', message: explication });
          if (vivant.current) setMessage(explication);
          break;
        } finally { window.clearTimeout(timer); if (requete.current === controle) requete.current = null; }
      }
      if (vivant.current && !interrompu) setMessage(`${termines} candidature${termines > 1 ? 's' : ''} acceptée${termines > 1 ? 's' : ''} par le transport. Surveille les réponses et les éventuels retours dans Mon courrier.`);
    } finally {
      verrou.current = false;
      if (vivant.current) { setOccupe(false); setApercu(false); annonce.current?.focus(); }
    }
  };

  if (!admin) return <p className="candidatures-groupe-verrou">Ouvre ta chambre pour préparer tes candidatures avec Super Kami.</p>;

  return <section className="candidatures-groupe" aria-labelledby={`${uid}-titre`}>
    <header className="cg-entete">
      <span className="cg-surtitre">Super Kami · Bureau de candidatures</span>
      <h2 id={`${uid}-titre`}>Tes prochains départs</h2>
      <p>Je prépare les lettres à partir de ton profil. Tu choisis les offres, tu relis, puis tu confirmes l’envoi depuis <strong>joanna@kamicastle.art</strong>.</p>
      <div className="cg-chiffres"><span><strong>{eligibles.length}</strong> avec email publié</span><span><strong>{externes.length}</strong> via leur site</span><span><strong>{acceptes}</strong> acceptées par le transport</span></div>
      <button type="button" className="cg-principal" disabled={occupe || !eligibles.length} onClick={preparer}>{dossiers.length ? 'Ajouter les nouvelles offres éligibles' : 'Préparer les lettres des offres éligibles'}</button>
    </header>

    <div ref={annonce} tabIndex={-1} className="cg-retour" role="status" aria-live="polite">{message}</div>
    {dossiers.length > 0 && <>
      <div className="cg-outils">
        <label htmlFor={`${uid}-cv`}>CV commun, facultatif · PDF, 5 Mo maximum</label>
        <input ref={fichier} id={`${uid}-cv`} type="file" accept="application/pdf,.pdf" disabled={occupe} onChange={e => void choisirCv(e.target.files?.[0])} />
        <p>{cv ? `${cv.name} · ${Math.ceil(cv.size / 1024)} Ko` : 'Sans pièce jointe.'} Le CV et les brouillons restent en mémoire sur cette page. Quitter cette section efface les brouillons.</p>
        <p><strong>{nombre}/{MAX_LOT}</strong> sélectionnées pour ce lot. Le serveur compte aussi les tentatives effectuées ailleurs sur les dernières 24 heures et arrête la série dès que le plafond est atteint.</p>
        <button type="button" disabled={occupe} onClick={() => { setDossiers(ds => ds.map(d => ({ ...d, choisi: false }))); setApercu(false); setConfirme(false); }}>Tout désélectionner</button>
      </div>
      <ol className="cg-liste">
        {dossiers.map((d, index) => <li key={d.id} className={`cg-dossier cg-etat-${d.etat}`}>
          <div className="cg-ligne-titre">
            <label className="cg-selection"><input type="checkbox" checked={d.choisi && d.etat !== 'accepte' && d.etat !== 'doublon'} disabled={occupe || d.etat === 'accepte' || d.etat === 'doublon' || (!d.choisi && nombre >= MAX_LOT)} onChange={e => modifier(d.id, { choisi: e.target.checked })} /><span>Sélectionner <strong>{d.offre.entreprise}</strong></span></label>
            <span className="cg-numero">{String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3>{d.offre.titre}</h3>
          <p className="cg-statut">{d.message || 'Brouillon · à relire'}</p>
          <details>
            <summary>Relire le destinataire et la lettre · {compterMots(d.texte)} mots{d.relu ? ' · relue' : ''}</summary>
            <label htmlFor={`${uid}-email-${index}`}>À · email publié dans cette annonce</label>
            <select id={`${uid}-email-${index}`} value={d.email} disabled={occupe || d.tente} onChange={e => modifier(d.id, { email: e.target.value })}>{d.emails.map(email => <option key={email} value={email}>{email}</option>)}</select>
            <p className="cg-objet"><strong>Objet :</strong> {objetCandidature(d.offre.titre)}</p>
            <label htmlFor={`${uid}-texte-${index}`}>Ta lettre personnalisée</label>
            <textarea id={`${uid}-texte-${index}`} rows={10} maxLength={7000} value={d.texte} disabled={occupe || d.tente} onChange={e => modifier(d.id, { texte: e.target.value })} />
            <p className="cg-preuves">D’après ton profil : {d.preuves.join(' · ')}</p>
            {d.tente && <p>Cette tentative garde son texte, son destinataire, son identifiant et {d.piece ? `son CV (${d.piece.name})` : 'son absence de pièce jointe'} pour éviter un double envoi.</p>}
            <label className="cg-selection"><input type="checkbox" checked={d.relu} disabled={occupe || !d.texte.trim() || d.tente} onChange={e => modifier(d.id, { relu: e.target.checked })} /><span>J’ai relu cette lettre et son destinataire.</span></label>
            {lienCandidature(d.offre) && <a href={lienCandidature(d.offre)!} target="_blank" rel="noopener noreferrer">Consulter l’annonce d’origine ↗</a>}
          </details>
        </li>)}
      </ol>
      {!occupe && <button type="button" className="cg-principal" disabled={!prets || cvEnCours} onClick={() => { setApercu(true); setConfirme(false); }}>Voir le récapitulatif de {nombre} candidature{nombre > 1 ? 's' : ''}</button>}
      {!prets && nombre > 0 && <p>Relis et valide chaque lettre sélectionnée pour ouvrir le récapitulatif.</p>}
      {apercu && <div className="cg-confirmation">
        <h3>Dernière relecture avant le départ</h3>
        <p><strong>Expéditrice :</strong> Joanna Albert &lt;joanna@kamicastle.art&gt;</p>
        <p>Un email distinct sera envoyé à chacun des destinataires ci-dessous, sans copie aux autres entreprises.</p>
        {selection.map(d => <details key={d.id} open>
          <summary>{d.offre.entreprise} · {d.email}</summary>
          <p><strong>Objet :</strong> {objetCandidature(d.offre.titre)}</p>
          <p><strong>CV :</strong> {(d.tente ? d.piece : cv)?.name || 'Aucune pièce jointe'}</p>
          <p className="cg-lettre-apercu">{d.texte}</p>
        </details>)}
        <label className="cg-selection"><input type="checkbox" checked={confirme} disabled={occupe} onChange={e => setConfirme(e.target.checked)} /><span>J’autorise l’envoi réel des {nombre} candidatures ci-dessus, avec ces destinataires, ces lettres et ces pièces jointes.</span></label>
        <button type="button" className="cg-principal" disabled={!confirme || occupe || !prets || cvEnCours} onClick={() => void envoyer()}>Confirmer et envoyer {nombre} candidature{nombre > 1 ? 's' : ''}</button>
      </div>}
      {occupe && <div className="cg-arret"><button type="button" onClick={() => { arret.current = true; requete.current?.abort(); setMessage('Arrêt demandé. L’email déjà transmis ne peut pas être rappelé ; les suivants ne partiront pas.'); }}>Arrêter les prochains envois</button><p>Une transmission déjà commencée peut être acceptée par le serveur, même après l’arrêt.</p></div>}
    </>}
    {externes.length > 0 && <details className="cg-externes"><summary>{externes.length} offres à candidater sur leur site</summary><p>Aucun email de candidature n’est publié pour ces offres. Super Kami n’invente aucune adresse et ne remplit pas les formulaires externes.</p><ul>{externes.map(o => <li key={o.id}>{lienCandidature(o) ? <a href={lienCandidature(o)!} target="_blank" rel="noopener noreferrer">{o.entreprise} · {o.titre} ↗</a> : <span>{o.entreprise} · {o.titre}</span>}</li>)}</ul></details>}
    {catalogue.length === 0 && <p>Aucune offre active disponible pour le moment. Actualise la veille depuis la page Offres.</p>}
  </section>;
}

export default CandidaturesGroupe;
