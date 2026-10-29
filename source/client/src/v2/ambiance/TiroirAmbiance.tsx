import { useEffect, useId, useRef, useState, type KeyboardEvent as EvClavier, type ReactNode } from 'react';
import { PLAQUES, type AmbianceDecor } from '../decor/DecorPeint';
import type { Presentation } from '../../components/PresentationSite';
import { createPortal } from 'react-dom';
import './tiroir-ambiance.css';

/**
 * Lot L1 de la V2 : tous les réglages d'apparence dans un seul tiroir « Ambiance ».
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
}

const ORDRE: AmbianceDecor[] = ['nuit', 'nexus', 'glace', 'sakura', 'bureau'];
const DESCRIPTION: Record<AmbianceDecor, string> = {
  nuit: 'Vallée de papier sous la lune',
  nexus: 'Planète de papier et maisons-studios',
  glace: 'Glacier de papier et lune froide',
  sakura: 'Jardin de cerisiers au crépuscule',
  bureau: 'Studio de production au crépuscule, sobre et sans effet',
};
const ARCHIVES: [string, string][] = [
  ['historique-20261018', 'Archive · Cosmos du 18 octobre'],
  ['historique-20261025', 'Archive · Cosmos du 25 octobre'],
];

const FOCALISABLES = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function TiroirAmbiance(r: ReglagesAmbiance) {
  const [ouvert, setOuvert] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);
  const panneau = useRef<HTMLDivElement>(null);
  const titreId = useId();

  const fermer = () => { setOuvert(false); };
  useEffect(() => {
    if (!ouvert) return;
    const el = panneau.current; if (!el) return;
    const actif = el.querySelector<HTMLElement>('[aria-checked="true"]') ?? el.querySelector<HTMLElement>(FOCALISABLES);
    actif?.focus();
    const clavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
      if (e.key !== 'Tab') return;
      const liste = [...el.querySelectorAll<HTMLElement>(FOCALISABLES)].filter(x => !x.hasAttribute('hidden'));
      if (!liste.length) return;
      const premier = liste[0]!, dernier = liste[liste.length - 1]!;
      if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    };
    document.addEventListener('keydown', clavier);
    const declen = declencheur.current;
    return () => { document.removeEventListener('keydown', clavier); declen?.focus(); };
  }, [ouvert]);

  // Choix de décor : groupe radio, flèches pour changer, comme un vrai bouton radio.
  const choisirAvecFleches = (e: EvClavier, a: AmbianceDecor) => {
    const i = ORDRE.indexOf(a);
    const pas = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const suivant = ORDRE[(i + pas + ORDRE.length) % ORDRE.length]!;
    r.onAmbiance(suivant);
    (e.currentTarget.parentElement?.querySelector<HTMLElement>(`[data-ambiance="${suivant}"]`))?.focus();
  };

  return (
    <>
      <button ref={declencheur} type="button" className="ambiance-declencheur" aria-haspopup="dialog" aria-expanded={ouvert} onClick={() => setOuvert(true)}>
        {r.immersif && <i className="ambiance-pastille" aria-hidden="true" style={{ background: PLAQUES[r.ambiance].lumiere }} />}
        <span>Ambiance</span>
      </button>
      {ouvert && createPortal(
        <div className="ambiance-fond" onMouseDown={e => { if (e.target === e.currentTarget) fermer(); }}>
          <div ref={panneau} className="ambiance-tiroir" role="dialog" aria-modal="true" aria-labelledby={titreId}>
            <div className="ambiance-entete">
              <h2 id={titreId}>Ambiance</h2>
              <button type="button" className="ambiance-fermer" onClick={fermer}>Fermer</button>
            </div>

            {r.immersif && (
              <section className="ambiance-section" aria-labelledby={`${titreId}-decor`}>
                <h3 id={`${titreId}-decor`}>Décor</h3>
                <div className="ambiance-decors" role="radiogroup" aria-labelledby={`${titreId}-decor`}>
                  {ORDRE.map(a => {
                    const choisi = r.ambiance === a;
                    return (
                      <button key={a} type="button" role="radio" aria-checked={choisi} tabIndex={choisi ? 0 : -1}
                        data-ambiance={a} className="ambiance-decor" onClick={() => r.onAmbiance(a)} onKeyDown={e => choisirAvecFleches(e, a)}>
                        <span className="ambiance-vignette" aria-hidden="true" style={{ backgroundImage: `url("${import.meta.env.BASE_URL}media/v2/${a}.webp")` }} />
                        <strong>{PLAQUES[a].nom}</strong>
                        <small>{DESCRIPTION[a]}</small>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="ambiance-section" aria-label="Lumière, mouvement et son">
              <h3>Réglages</h3>
              <div className="ambiance-bascules">
                <Bascule etiquette="Papier clair" detail="Fiches sur papier lumineux" actif={!r.sombre} onChange={v => r.onSombre(!v)} />
                {r.immersif && r.pauseApplicable !== false && <Bascule etiquette="Décor en pause" detail="Plus aucun mouvement du décor" actif={r.pause} onChange={r.onPause} />}
                <Bascule etiquette="Sons du studio" detail="Jamais activés par un changement de décor" actif={r.son} onChange={r.onSon} />
              </div>
              {r.immersif && r.teinte && <div className="ambiance-teinte"><span>Teinte du Nexus</span>{r.teinte}</div>}
            </section>

            <section className="ambiance-section" aria-label="Présentation du site">
              <h3>Présentation</h3>
              <div className="ambiance-presentations" role="radiogroup" aria-label="Présentation du site">
                {([['immersif', 'Actuelle · immersion'], ['studio', 'Studio · sobre'], ['lecture', 'Lecture simplifiée']] as [Presentation, string][]).map(([v, l]) => (
                  <button key={v} type="button" role="radio" aria-checked={r.presentation === v} className="ambiance-choix" onClick={() => r.onPresentation(v)}>{l}</button>
                ))}
              </div>
              <ul className="ambiance-liens">
                {ARCHIVES.map(([f, l]) => <li key={f}><a href={`${f}.html`}>{l}</a></li>)}
                <li><a href="constellation.html">Constellation</a></li>
              </ul>
            </section>
          </div>
        </div>,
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
