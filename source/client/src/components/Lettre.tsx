import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { OffreAnalysee } from '../../../shared/types';
import { profil } from '../../../shared/profil-joanna';
import { construireLettre, compterMots, LIBELLE_TON, nettoyerTitre, TONS_LETTRE, type TonLettre } from '../../../shared/lettres';
import { enregistrerBrouillon, lireBrouillon, type StockageBrouillons } from '../../../shared/lettres-brouillons';
import './lettre.css';
import { EnvoiCandidature } from './Candidature';

/** Export historique conservé pour les autres écrans et les reprises d'IA. */
export function genererLettre(offre: OffreAnalysee): string { return construireLettre(offre, profil).texte; }

function stockageLocal(): StockageBrouillons | null {
  try { return window.localStorage; } catch { return null; }
}
type Edition = { texte: string; ton: TonLettre };
type EtatSauvegarde = 'proposition' | 'sauve' | 'erreur';

export function LettreDialogue({ offre, onFermer }: { offre: OffreAnalysee; onFermer: () => void }) {
  // Changer d'offre monte une session distincte, jamais le texte de l'offre précédente.
  return <EditeurLettre key={offre.id} offre={offre} onFermer={onFermer} />;
}

function EditeurLettre({ offre, onFermer }: { offre: OffreAnalysee; onFermer: () => void }) {
  const [session] = useState(() => {
    const sauvegarde = lireBrouillon(stockageLocal(), offre.id);
    return { edition: { texte: sauvegarde?.texte ?? genererLettre(offre), ton: sauvegarde?.ton ?? 'naturel' } as Edition, restaure: sauvegarde !== null };
  });
  const [edition, setEdition] = useState<Edition>(session.edition);
  const [sauvegarde, setSauvegarde] = useState<EtatSauvegarde>(session.restaure ? 'sauve' : 'proposition');
  const [message, setMessage] = useState('');
  const [remplacement, setRemplacement] = useState<TonLettre | null>(null);
  const [historique, setHistorique] = useState({ retour: 0, avance: 0 });
  const zone = useRef<HTMLTextAreaElement>(null);
  const dialogue = useRef<HTMLDivElement>(null);
  const fermeRef = useRef(onFermer);
  const editionRef = useRef(edition);
  const copies = useRef<number | undefined>(undefined);
  const retour = useRef<Edition[]>([]);
  const avance = useRef<Edition[]>([]);
  const derniereSaisie = useRef(0);
  fermeRef.current = onFermer;
  editionRef.current = edition;

  useEffect(() => {
    const precedent = document.activeElement;
    const debordement = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    zone.current?.focus({ preventScroll: true });
    const clavier = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); fermeRef.current(); return; }
      if (event.key !== 'Tab') return;
      const actifs = Array.from(dialogue.current?.querySelectorAll<HTMLElement>('button:not([disabled]), textarea, summary, a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]') ?? [])
        .filter(element => element.getClientRects().length > 0);
      const premier = actifs[0]; const dernier = actifs.at(-1);
      if (event.shiftKey && (document.activeElement === premier || !dialogue.current?.contains(document.activeElement))) { event.preventDefault(); dernier?.focus(); }
      else if (!event.shiftKey && (document.activeElement === dernier || !dialogue.current?.contains(document.activeElement))) { event.preventDefault(); premier?.focus(); }
    };
    // Capture : Échap ferme cette feuille avant une éventuelle fiche d'offre en dessous.
    document.addEventListener('keydown', clavier, true);
    return () => {
      clearTimeout(copies.current);
      document.removeEventListener('keydown', clavier, true);
      document.body.style.overflow = debordement;
      if (precedent instanceof HTMLElement && precedent.isConnected) precedent.focus({ preventScroll: true });
    };
  }, []);

  const memoriser = (suivante: Edition) => {
    editionRef.current = suivante;
    setEdition(suivante);
    // Écriture synchrone après chaque geste : fermer aussitôt ne perd pas le dernier mot.
    setSauvegarde(enregistrerBrouillon(stockageLocal(), offre.id, suivante.texte, suivante.ton) ? 'sauve' : 'erreur');
    setMessage('');
  };
  const compteurHistorique = () => setHistorique({ retour: retour.current.length, avance: avance.current.length });
  const modifier = (suivante: Edition, saisie = false) => {
    const maintenant = Date.now();
    if (!saisie || maintenant - derniereSaisie.current > 650 || !retour.current.length) {
      retour.current.push(editionRef.current);
      if (retour.current.length > 60) retour.current.shift();
    }
    derniereSaisie.current = saisie ? maintenant : 0;
    avance.current = [];
    memoriser(suivante);
    compteurHistorique();
  };
  const parcourir = (sens: 'retour' | 'avance') => {
    const origine = sens === 'retour' ? retour.current : avance.current;
    const destination = sens === 'retour' ? avance.current : retour.current;
    const precedente = origine.pop();
    if (!precedente) return;
    destination.push(editionRef.current);
    derniereSaisie.current = 0;
    memoriser(precedente);
    compteurHistorique();
    zone.current?.focus();
  };
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(edition.texte);
      setMessage('Lettre copiée.');
      clearTimeout(copies.current);
      copies.current = window.setTimeout(() => setMessage(''), 2500);
    } catch {
      zone.current?.focus(); zone.current?.select();
      setMessage('Texte sélectionné. Utilise Copier sur ton appareil.');
    }
  };
  const telecharger = () => {
    const url = URL.createObjectURL(new Blob([edition.texte], { type: 'text/plain;charset=utf-8' }));
    const lien = document.createElement('a');
    const studio = offre.entreprise.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').slice(0, 55);
    lien.href = url; lien.download = `lettre-joanna-${studio || 'candidature'}.txt`;
    document.body.append(lien); lien.click(); lien.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const proposition = construireLettre(offre, profil, edition.ton);
  const mots = compterMots(edition.texte);
  return createPortal(
    <div className="lettre-fond" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onFermer(); }}>
      <div ref={dialogue} className="lettre" role="dialog" aria-modal="true" aria-labelledby="lettre-titre" aria-describedby="lettre-aide">
        <header className="lettre-entete">
          <div><h2 id="lettre-titre">Quelques mots, à ta façon.</h2><p id="lettre-aide" className="lettre-aide">{nettoyerTitre(offre.titre)}<span>{offre.entreprise}</span></p></div>
          <button type="button" className="lettre-fermer" onClick={onFermer} aria-label="Fermer la lettre">×</button>
        </header>
        <div className="lettre-outils">
          <div className="lettre-tons" role="group" aria-label="Ton de la proposition">
            {TONS_LETTRE.map(ton => <button type="button" key={ton} aria-pressed={edition.ton === ton} onClick={() => { if (ton !== edition.ton) setRemplacement(ton); }}>{LIBELLE_TON[ton]}</button>)}
          </div>
          <div className="lettre-historique" role="group" aria-label="Historique du texte">
            <button type="button" disabled={!historique.retour} onClick={() => parcourir('retour')} aria-label="Annuler la dernière modification" title="Annuler">↶</button>
            <button type="button" disabled={!historique.avance} onClick={() => parcourir('avance')} aria-label="Rétablir la modification" title="Rétablir">↷</button>
          </div>
        </div>
        {remplacement !== null && <div className="lettre-confirmation" role="group" aria-label="Confirmer le remplacement du texte">
          <p>Remplacer le texte par la proposition « {LIBELLE_TON[remplacement].toLowerCase()} » ? Tu pourras annuler ce changement.</p>
          <button type="button" onClick={() => { modifier({ texte: construireLettre(offre, profil, remplacement).texte, ton: remplacement }); setRemplacement(null); zone.current?.focus(); }}>Remplacer le texte</button>
          <button type="button" onClick={() => setRemplacement(null)}>Garder mon texte</button>
        </div>}
        <div className="lettre-feuille">
          <label className="lettre-label" htmlFor="lettre-texte">Ton message</label>
          <textarea id="lettre-texte" ref={zone} value={edition.texte} spellCheck lang="fr" rows={13}
            onChange={event => modifier({ ...edition, texte: event.target.value }, true)}
            onKeyDown={event => {
              if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
              if (event.key.toLowerCase() === 'z') { event.preventDefault(); parcourir(event.shiftKey ? 'avance' : 'retour'); }
              else if (event.key.toLowerCase() === 'y') { event.preventDefault(); parcourir('avance'); }
            }} />
          <div className="lettre-meta"><span className={mots > 110 ? 'lettre-compteur long' : 'lettre-compteur'}>{mots} mots{mots > 110 ? ' · Tu peux encore raccourcir.' : ' · L’essentiel suffit.'}</span>
            <button type="button" onClick={() => setRemplacement(edition.ton)}>Repartir de la proposition</button></div>
        </div>
        <details className="lettre-sources"><summary>Les faits utilisés pour cette proposition</summary>
          <ul>{proposition.preuves.map(preuve => <li key={preuve}>{preuve}</li>)}</ul>
          <p>Extraits du profil de Joanna. Vérifie tes ajouts et complète les informations utiles à ce poste avant de candidater.</p>
        </details>
        <EnvoiCandidature offre={offre} texte={edition.texte} />
        <footer className="lettre-pied">
          <p className={sauvegarde === 'erreur' ? 'lettre-sauvegarde erreur' : 'lettre-sauvegarde'}>{sauvegarde === 'sauve' ? 'Brouillon conservé sur cet appareil.' : sauvegarde === 'erreur' ? 'Sauvegarde indisponible : copie ou télécharge ton texte avant de fermer.' : 'À relire et à personnaliser. Aucun envoi sans ta confirmation.'}</p>
          <div className="lettre-actions">
            <button type="button" className="lettre-copier" onClick={() => void copier()} disabled={!edition.texte.trim()}>Copier le message</button>
            <button type="button" onClick={telecharger} disabled={!edition.texte.trim()}>Fichier texte</button>
            <button type="button" onClick={() => window.print()} disabled={!edition.texte.trim()}>Imprimer / PDF</button>
          </div>
          <p className="lettre-message" role="status" aria-live="polite">{message}</p>
        </footer>
        <div className="lettre-impression"><p className="lettre-objet">Candidature — {nettoyerTitre(offre.titre)}<br />{offre.entreprise}</p><p>{edition.texte}</p></div>
      </div>
    </div>, document.body,
  );
}
