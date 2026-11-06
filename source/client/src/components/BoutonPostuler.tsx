import { useEffect, useId, useRef, useState } from 'react';
import type { OffreAnalysee } from '../../../shared/types';
import './bouton-postuler.css';

/** LinkedIn, Indeed, Glassdoor : le lien s'ouvre chez elle, jamais visité par le serveur. */
const PLATEFORMES = /(^|\.)(linkedin|indeed|glassdoor)\./i;
const hote = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

/**
 * « Postuler » : le bouton principal de chaque fiche, avec son aura. Un toucher ouvre les possibilités
 * immédiates sans quitter le fil : lettre et envoi (avec relecture et confirmation, comme partout), candidature
 * officielle du studio, e-mail au contact publié (ouvre sa messagerie, rien n'est envoyé à sa place), lien copié,
 * garder pour plus tard. Aucune adresse n'est devinée : seuls les contacts publiés dans l'annonce sont proposés.
 */
export function BoutonPostuler({ offre: o, garde, onGarder, onLettre, classe = '' }: {
  offre: OffreAnalysee; garde?: boolean; onGarder?: () => void; onLettre: () => void; classe?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [copie, setCopie] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  const id = useId();
  const reelle = o.origine === 'reelle';
  const candidature = o.contacts.find(c => c.type === 'lien_candidature')?.valeur || o.urlOrigine;
  const lienOk = reelle && /^https?:\/\//.test(candidature);
  const email = reelle ? o.contacts.find(c => c.type === 'email' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(c.valeur))?.valeur : undefined;
  const site = lienOk ? hote(candidature) : '';

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (!racine.current?.contains(e.target as Node)) setOuvert(false); };
    const echap = (e: KeyboardEvent) => { if (e.key === 'Escape') setOuvert(false); };
    document.addEventListener('pointerdown', dehors);
    document.addEventListener('keydown', echap);
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', echap); };
  }, [ouvert]);

  const copier = async () => {
    try { await navigator.clipboard.writeText(candidature); setCopie(true); window.setTimeout(() => setCopie(false), 1800); } catch { /* presse-papiers refusé */ }
  };

  return (
    <div className={`postuler ${classe}`} ref={racine}>
      <button type="button" className="postuler-bouton" aria-expanded={ouvert} aria-controls={id} onClick={() => setOuvert(v => !v)}>
        <span className="postuler-aura" aria-hidden="true" />
        <span className="postuler-texte">Postuler<span className="sr-only"> : {o.titre}</span></span>
      </button>
      {ouvert && (
        <div className="postuler-choix" id={id} role="group" aria-label={`Postuler : ${o.titre}`}>
          <button type="button" onClick={() => { setOuvert(false); onLettre(); }}>
            <strong>Avec ma lettre</strong><small>Rédiger, relire, puis envoyer ou copier</small>
          </button>
          {lienOk && (
            <a href={candidature} target="_blank" rel="noopener noreferrer" onClick={() => setOuvert(false)}>
              <strong>Candidature officielle ↗</strong><small>{site}{PLATEFORMES.test(site) ? ' (non contrôlée par la veille)' : ''}</small>
            </a>
          )}
          {email && (
            <a href={`mailto:${email}?subject=${encodeURIComponent(`Candidature — ${o.titre}`)}`} onClick={() => setOuvert(false)}>
              <strong>Écrire au contact publié</strong><small>{email}, depuis ta messagerie</small>
            </a>
          )}
          {lienOk && (
            <button type="button" onClick={() => void copier()}>
              <strong>{copie ? 'Lien copié' : 'Copier le lien'}</strong><small>Pour postuler plus tard ou depuis l’ordinateur</small>
            </button>
          )}
          {onGarder && !garde && (
            <button type="button" onClick={() => { onGarder(); setOuvert(false); }}>
              <strong>Garder pour plus tard</strong><small>Dans ta sélection</small>
            </button>
          )}
          <p className="sr-only" role="status">{copie ? 'Lien copié' : ''}</p>
        </div>
      )}
    </div>
  );
}
