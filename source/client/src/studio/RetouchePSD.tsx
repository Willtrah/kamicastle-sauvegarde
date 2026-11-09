import { useEffect, useRef, useState } from 'react';
import './retouche-psd.css';

/** L'éditeur externe n'est monté qu'après un choix explicite. Aucun fichier ou secret du site ne lui est transmis. */
export default function RetouchePSD() {
  const [ouvert, setOuvert] = useState(false);
  const [fermer, setFermer] = useState(false);
  const [message, setMessage] = useState('');
  const espace = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const prevenir = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', prevenir);
    return () => window.removeEventListener('beforeunload', prevenir);
  }, [ouvert]);
  const agrandir = async () => {
    try {
      if (!espace.current?.requestFullscreen) throw new Error('indisponible');
      await espace.current.requestFullscreen();
    } catch { setMessage('Le plein écran n’est pas disponible ici. Tu peux ouvrir Photopea dans un onglet séparé.'); }
  };
  return <section className="retouche-psd" aria-labelledby="retouche-psd-titre">
    <header><p className="retouche-psd-repere">Images et références</p><h2 id="retouche-psd-titre">Tes calques, dans l’atelier.</h2>
      <p>Prépare un personnage, retouche une référence ou compose tes poses dans Photopea, un éditeur compatible PSD.</p></header>
    {!ouvert ? <div className="retouche-psd-accueil">
      <div className="retouche-psd-calques" aria-hidden="true"><span /><span /><span /></div>
      <div><h3>Un espace de retouche avec calques et masques</h3>
        <p>Photopea est un service externe, chargé seulement quand tu l’ouvres. Ouvre un fichier autorisé, puis utilise « Fichier → Enregistrer en PSD » pour conserver ses calques.</p>
        <p>La version gratuite peut afficher des publicités. Le site ne lui transmet pas automatiquement tes œuvres, ta clé de chambre ou tes échanges avec Super Kami.</p>
        <button type="button" className="btn primary" onClick={() => setOuvert(true)}>Ouvrir Photopea dans l’atelier</button>
      </div>
    </div> : <>
      <div className="retouche-psd-commandes"><button type="button" className="btn" onClick={() => void agrandir()}>Agrandir l’espace</button>
        <button type="button" className="btn" onClick={() => setFermer(true)}>Fermer l’éditeur</button></div>
      <p className="retouche-psd-note">Télécharge une copie PSD avant de fermer ou de changer de rubrique. Sur téléphone, le mode paysage ou un onglet séparé offre plus de place.</p>
      {fermer && <div className="retouche-psd-confirmation" role="group" aria-label="Fermer Photopea">
        <p>As-tu téléchargé ton travail ? Les documents ouverts ne seront pas conservés par Kami.</p>
        <button type="button" className="btn" onClick={() => { setOuvert(false); setFermer(false); setMessage(''); }}>Fermer l’éditeur maintenant</button>
        <button type="button" className="btn primary" onClick={() => setFermer(false)}>Continuer à travailler</button>
      </div>}
      <div className="retouche-psd-espace" ref={espace}><iframe src="https://www.photopea.com/" title="Photopea — retouche PSD et calques"
        sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-modals" allow="fullscreen" allowFullScreen referrerPolicy="no-referrer" /></div>
    </>}
    <p className="retouche-psd-liens"><a href="https://www.photopea.com/" target="_blank" rel="noopener noreferrer">Ouvrir dans un onglet séparé</a>
      <a href="https://www.photopea.com/learn/opening-saving" target="_blank" rel="noopener noreferrer">Ouvrir et enregistrer un document</a>
      <a href="https://www.photopea.com/privacy.html" target="_blank" rel="noopener noreferrer">Confidentialité de Photopea</a></p>
    <p role="status">{message}</p>
  </section>;
}
