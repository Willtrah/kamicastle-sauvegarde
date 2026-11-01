import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useStudio } from './Studio';
import { normaliserCle } from './api';
import './courrier.css';

type Entete = { id: string; sujet: string; expediteur: string; date: string; nonLu?: boolean };
type Reponse = { ok: boolean; err?: string; connectee?: boolean; messages?: Entete[]; total?: number; message?: Entete & { texte: string } };
const ERREURS: Record<string, string> = {
  cle: 'Rouvre ta chambre pour accéder au courrier.', boite_non_connectee: 'Connecte d’abord ta boîte Joanna.',
  boite_imap_indisponible: 'La lecture des emails est indisponible sur cet hébergement.', boite_connexion: 'Connexion refusée ou serveur indisponible. Vérifie le mot de passe de la boîte Joanna.',
  boite_reconnecter: 'La clé de la chambre a changé ou la connexion doit être renouvelée. Reconnecte ta boîte avec son mot de passe.',
  boite_message_absent: 'Ce message a changé ou a été déplacé. Actualise la liste.', patience: 'Trop de tentatives. Patiente quelques minutes.',
  boite_patience: 'Cinq tentatives de connexion ont déjà été effectuées. Patiente quinze minutes.',
  boite_confirmation: 'Confirme la connexion et saisis le mot de passe de la boîte Joanna.',
};

/** Les emails restent uniquement en mémoire de ce tiroir, jamais dans le carnet ou le stockage navigateur. */
export default function Courrier() {
  const { avecCle } = useStudio();
  const [connectee, setConnectee] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<Entete[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [message, setMessage] = useState<Reponse['message']>();
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [consentement, consentir] = useState(false);
  const [regler, setRegler] = useState(false);
  const mot = useRef<HTMLInputElement>(null);
  const requete = useRef<AbortController | null>(null);
  const vivant = useRef(true);
  const verrou = useRef(false);
  const annuler = useCallback(() => { requete.current?.abort(); requete.current = null; verrou.current = false; }, []);
  const appeler = useCallback(async (action: string, corps: object = {}): Promise<Reponse | null> => {
    if (verrou.current) return null;
    verrou.current = true;
    const controle = new AbortController(); requete.current = controle;
    setOccupe(true); setErreur('');
    try {
      const resultat = await avecCle(async cle => {
        const r = await fetch(`/chambre/api.php?a=${action}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Kami-Cle': normaliserCle(cle) },
          body: JSON.stringify(corps), cache: 'no-store', signal: controle.signal,
        });
        return await r.json() as Reponse;
      });
      if (!vivant.current || controle.signal.aborted) return null;
      if (!resultat.ok) {
        if (resultat.err === 'boite_reconnecter' || resultat.err === 'boite_non_connectee') setConnectee(false);
        setErreur(ERREURS[resultat.err || ''] || 'Le courrier est momentanément indisponible. Réessaie ou ouvre le webmail.'); return null;
      }
      return resultat;
    } catch { if (vivant.current && !controle.signal.aborted) setErreur('Connexion interrompue. Réessaie dans un instant.'); return null; }
    finally { if (requete.current === controle) { verrou.current = false; if (vivant.current) setOccupe(false); } }
  }, [avecCle]);
  useEffect(() => {
    vivant.current = true;
    void appeler('boite_etat').then(r => { if (r) setConnectee(!!r.connectee); });
    const cacher = () => {
      if (document.hidden) { annuler(); setMessages([]); setMessage(undefined); setTotal(null); setOccupe(false); if (mot.current) mot.current.value = ''; }
    };
    document.addEventListener('visibilitychange', cacher);
    return () => { vivant.current = false; annuler(); document.removeEventListener('visibilitychange', cacher); };
  }, [appeler, annuler]);
  const actualiser = async () => {
    const r = await appeler('boite_lister');
    if (r) { setMessages(r.messages || []); setTotal(r.total ?? 0); setMessage(undefined); }
  };
  const connecter = async (e: FormEvent) => {
    e.preventDefault(); if (!consentement || verrou.current || !mot.current?.value) return;
    const password = mot.current.value; mot.current.value = '';
    const r = await appeler('boite_connecter', { password, confirme: true });
    if (r) { setConnectee(true); setRegler(false); consentir(false); setMessages([]); setMessage(undefined); setTotal(null); }
  };
  const deconnecter = async () => {
    const r = await appeler('boite_deconnecter');
    if (r) { setConnectee(false); setRegler(false); consentir(false); setMessages([]); setMessage(undefined); setTotal(null); }
  };
  return <section className="tiroir courrier" aria-label="Mon courrier privé">
    <header className="courrier-entree">
      <div className="courrier-embleme" aria-hidden="true"><span>✉</span><i /></div>
      <div><p className="courrier-kicker">La correspondance de Joanna</p><h2>Mon courrier</h2><p>joanna@kamicastle.art</p></div>
    </header>
    <div className="courrier-kami"><span aria-hidden="true">✦</span><p>{total === null ? 'Tes réponses ont leur place ici. Ouvre le courrier quand tu le souhaites.' : total === 0 ? 'Ta boîte de réception est vide pour le moment.' : `${total} message${total > 1 ? 's' : ''} dans ta boîte. Lis les originaux pour connaître la réponse de chaque entreprise.`}</p></div>
    <p className="courrier-confidentialite">Privé · réservé aux personnes qui possèdent la clé de ta chambre. Aucun email n’est transmis à une IA externe.</p>
    {(connectee === false || regler) && <form onSubmit={connecter} className="courrier-connexion">
      <h3>{connectee ? 'Reconnecter la boîte' : 'Relier ma boîte Joanna'}</h3>
      <p>Utilise le mot de passe de <strong>joanna@kamicastle.art</strong>, pas celui de Namecheap. Il sera chiffré sur ton hébergement, hors des fichiers publics. Un changement de clé de chambre demandera de reconnecter la boîte.</p>
      <label>Mot de passe de la boîte Joanna<input ref={mot} type="password" autoComplete="off" required maxLength={256} disabled={occupe} /></label>
      <label className="courrier-accord"><input type="checkbox" checked={consentement} onChange={e => consentir(e.target.checked)} disabled={occupe} />J’autorise Kami à mémoriser ce mot de passe chiffré pour lire cette boîte dans ma chambre.</label>
      <button className="btn primary" disabled={occupe || !consentement}>Connecter ma boîte privée</button>
      {connectee && <button type="button" className="btn" onClick={() => setRegler(false)}>Annuler</button>}
      {connectee && <><button type="button" className="btn" disabled={occupe} onClick={() => void deconnecter()}>Déconnecter cette boîte de Kami</button><p>Retire le mot de passe mémorisé. Aucun email n’est supprimé ; tu pourras reconnecter la boîte.</p></>}
    </form>}
    {connectee && !regler && <>
      <div className="courrier-commandes"><button className="btn primary" disabled={occupe} onClick={() => void actualiser()}>{occupe ? 'Ouverture…' : 'Ouvrir / actualiser le courrier'}</button><button className="btn" disabled={occupe} onClick={() => setRegler(true)}>Connexion</button></div>
      <div className="courrier-bureau">
        <nav className="courrier-liste" aria-label="Messages reçus">
          {messages.map(m => <button key={m.id} disabled={occupe} aria-current={message?.id === m.id ? 'true' : undefined} onClick={() => void appeler('boite_lire', { id: m.id }).then(r => { if (r?.message) setMessage(r.message); })}>
            <span className="courrier-expediteur">{m.nonLu && <i aria-label="Non lu" />}{m.expediteur || 'Expéditeur non précisé'}</span><strong>{m.sujet || 'Sans objet'}</strong><small>{m.date}</small>
          </button>)}
          {total !== null && <p className="courrier-note">{messages.length} dernier{messages.length > 1 ? 's' : ''} message{messages.length > 1 ? 's' : ''} affiché{messages.length > 1 ? 's' : ''}. La lecture ici ne marque pas tes emails comme lus.</p>}
        </nav>
        {message && <article className="courrier-message" aria-label="Message ouvert"><p>{message.expediteur}</p><h3>{message.sujet || 'Sans objet'}</h3><small>{message.date}</small><pre>{message.texte}</pre><p className="courrier-note">Texte uniquement. Images distantes et pièces jointes restent dans le webmail.</p></article>}
      </div>
    </>}
    <p role="status">{occupe ? 'Connexion sécurisée au serveur de courrier…' : erreur}</p>
    {connectee === null && !occupe && <button className="btn" onClick={() => void appeler('boite_etat').then(r => { if (r) setConnectee(!!r.connectee); })}>Réessayer la connexion</button>}
    <a className="btn" href="https://server702.web-hosting.com:2096/" target="_blank" rel="noopener noreferrer">Ouvrir le webmail complet ↗</a>
  </section>;
}
