import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { PLAQUES, type AmbianceDecor } from '../decor/DecorPeint';
import type { Presentation } from '../../components/PresentationSite';
import { createPortal } from 'react-dom';
import './tiroir-ambiance.css';
import { PortailDimensions } from './PortailDimensions';

/**
 * Lot L1 de la V2 : tous les réglages d'apparence derrière le bouton « Ambiance ».
 * En présentation immersive, il ouvre le portail des dimensions (PortailDimensions) ; sinon, un tiroir de réglages.
 * Il remplace la rangée permanente (présentation, modes, teinte, son, pause) pour laisser
 * la place à la peinture et aux offres. La pause garde un raccourci visible hors du tiroir.
 *
 * Accessibilité : vrai dialogue modal (nom, focus à l'ouverture, focus confiné, Échap,
 * bouton Fermer, retour au bouton déclencheur). Rien ne change sans un geste de l'utilisatrice ;
 * le son n'est jamais activé par un changement de décor.
 */
export interface ReglagesAmbiance {
  immersif: boolean;
  ambiance: AmbianceDecor;
  onAmbiance: (a: AmbianceDecor) => void;
  sombre: boolean;
  onSombre: (sombre: boolean) => void;
  pause: boolean;
  onPause: (pause: boolean) => void;
  /** Faux dans Bureau (photographie fixe) : la bascule est cachée, le réglage reste gardé pour les peintures. */
  pauseApplicable?: boolean;
  son: boolean;
  onSon: (son: boolean) => void;
  presentation: Presentation;
  onPresentation: (p: Presentation) => void;
  /** Le réglage de teinte du Nexus (bouton existant), affiché tel quel. */
  teinte?: ReactNode;
  /** Prévenu à l'ouverture et à la fermeture : le site suspend ses rendus coûteux derrière le portail. */
  onOuvert?: (ouvert: boolean) => void;
}

const ARCHIVES: [string, string][] = [
  ['historique-20261018', 'Archive · Cosmos du 18 octobre'],
  ['historique-20261025', 'Archive · Cosmos du 25 octobre'],
];

const PRESENTATIONS: [Presentation, string][] = [['immersif', 'Actuelle · immersion'], ['studio', 'Studio · sobre'], ['lecture', 'Lecture simplifiée']];

/** Affiché à l'écran (ni display:none, ni visibility:hidden, ni attribut hidden). jsdom n'a pas de mise en page : on y garde tout. */
const visible = (x: HTMLElement) => {
  if (x.hasAttribute('hidden') || x.closest('[hidden]')) return false;
  const cs = getComputedStyle(x);
  if (cs.display === 'none' || cs.visibility === 'hidden') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return true;
  return x.getClientRects().length > 0;
};

const FOCALISABLES = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function TiroirAmbiance(r: ReglagesAmbiance) {
  const [ouvert, setOuvert] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);
  const panneau = useRef<HTMLDivElement>(null);
  const titreId = useId();

  const fermer = () => { setOuvert(false); };
  const onOuvert = useRef(r.onOuvert); onOuvert.current = r.onOuvert;
  useEffect(() => { onOuvert.current?.(ouvert); }, [ouvert]);
  // Fond non interactif tant que le dialogue est ouvert (aria-modal ne suffit pas à le rendre inerte).
  useEffect(() => {
    if (!ouvert) return;
    const racine = document.getElementById('root');
    racine?.setAttribute('inert', '');
    return () => racine?.removeAttribute('inert');
  }, [ouvert]);
  useEffect(() => {
    if (!ouvert) return;
    const el = panneau.current; if (!el) return;
    const actif = el.querySelector<HTMLElement>('[data-ambiance][aria-expanded="true"]') ?? el.querySelector<HTMLElement>('[aria-checked="true"]') ?? el.querySelector<HTMLElement>(FOCALISABLES);
    actif?.focus();
    const clavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
      if (e.key !== 'Tab') return;
      // Seules les commandes réellement affichées comptent (le bouton Réglages est masqué par CSS au bureau).
      const liste = [...el.querySelectorAll<HTMLElement>(FOCALISABLES)].filter(visible);
      if (!el.contains(document.activeElement)) { e.preventDefault(); (liste[0] ?? el).focus(); return; }
      if (!liste.length) return;
      const premier = liste[0]!, dernier = liste[liste.length - 1]!;
      if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    };
    document.addEventListener('keydown', clavier);
    const declen = declencheur.current;
    return () => { document.removeEventListener('keydown', clavier); declen?.focus(); };
  }, [ouvert]);

  return (
    <>
      <button ref={declencheur} type="button" className="ambiance-declencheur" aria-haspopup="dialog" aria-expanded={ouvert} onClick={() => setOuvert(true)}>
        {r.immersif && <i className="ambiance-pastille" aria-hidden="true" style={{ background: PLAQUES[r.ambiance].lumiere }} />}
        {r.immersif && <span className="ambiance-glyphe" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2.5" y="5" width="5" height="14" rx="1" /><rect x="9.5" y="3" width="5" height="18" rx="1" /><rect x="16.5" y="5" width="5" height="14" rx="1" /></svg></span>}
        <span className="ambiance-texte">Ambiance</span>
      </button>
      {ouvert && createPortal(
        r.immersif ? (
          // Présentation immersive : le portail des dimensions, plein écran.
          <div className="ambiance-fond ambiance-fond--portail" onMouseDown={e => { if (e.target === e.currentTarget) fermer(); }}>
            <div ref={panneau} className="ambiance-portail" role="dialog" aria-modal="true" aria-labelledby={titreId}>
              <PortailDimensions titreId={titreId} ambiance={r.ambiance} pause={r.pause} onAmbiance={r.onAmbiance} onFermer={fermer}
                reglages={(
                  <section className="ambiance-section pd-rangee" aria-label="Réglages de la vue">
                    <h3>Réglages</h3>
                    <Bascule etiquette="Papier clair" detail="Fiches sur papier lumineux" actif={!r.sombre} onChange={v => r.onSombre(!v)} />
                    {r.pauseApplicable !== false && <Bascule etiquette="Décor en pause" detail="Plus aucun mouvement du décor" actif={r.pause} onChange={r.onPause} />}
                    <Bascule etiquette="Sons du studio" detail="Jamais activés par un changement de décor" actif={r.son} onChange={r.onSon} />
                    {r.teinte && <div className="ambiance-teinte"><span>Teinte du Nexus</span>{r.teinte}</div>}
                    <div className="ambiance-presentations" role="radiogroup" aria-label="Présentation du site">
                      {PRESENTATIONS.map(([v, l]) => (
                        <button key={v} type="button" role="radio" aria-checked={r.presentation === v} className="ambiance-choix" onClick={() => r.onPresentation(v)}>{l}</button>
                      ))}
                    </div>
                    <ul className="ambiance-liens">
                      {ARCHIVES.map(([f, l]) => <li key={f}><a href={`${f}.html`}>{l}</a></li>)}
                      <li><a href="constellation.html">Constellation</a></li>
                    </ul>
                  </section>
                )} />
            </div>
          </div>
        ) : (
        <div className="ambiance-fond" onMouseDown={e => { if (e.target === e.currentTarget) fermer(); }}>
          <div ref={panneau} className="ambiance-tiroir" role="dialog" aria-modal="true" aria-labelledby={titreId}>
            <div className="ambiance-entete">
              <h2 id={titreId}>Ambiance</h2>
              <button type="button" className="ambiance-fermer" onClick={fermer}>Fermer</button>
            </div>

            <section className="ambiance-section" aria-label="Lumière, mouvement et son">
              <h3>Réglages</h3>
              <div className="ambiance-bascules">
                <Bascule etiquette="Papier clair" detail="Fiches sur papier lumineux" actif={!r.sombre} onChange={v => r.onSombre(!v)} />
                <Bascule etiquette="Sons du studio" detail="Jamais activés par un changement de décor" actif={r.son} onChange={r.onSon} />
              </div>
            </section>

            <section className="ambiance-section" aria-label="Présentation du site">
              <h3>Présentation</h3>
              <div className="ambiance-presentations" role="radiogroup" aria-label="Présentation du site">
                {PRESENTATIONS.map(([v, l]) => (
                  <button key={v} type="button" role="radio" aria-checked={r.presentation === v} className="ambiance-choix" onClick={() => r.onPresentation(v)}>{l}</button>
                ))}
              </div>
              <ul className="ambiance-liens">
                {ARCHIVES.map(([f, l]) => <li key={f}><a href={`${f}.html`}>{l}</a></li>)}
                <li><a href="constellation.html">Constellation</a></li>
              </ul>
            </section>
          </div>
        </div>
        ),
        document.body,
      )}
    </>
  );
}

function Bascule({ etiquette, detail, actif, onChange }: { etiquette: string; detail: string; actif: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={actif} className="ambiance-bascule" onClick={() => onChange(!actif)}>
      <span><strong>{etiquette}</strong><small>{detail}</small></span>
      <i aria-hidden="true" />
    </button>
  );
}
