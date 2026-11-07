import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './voix-irisee.css';

/**
 * Kit vocal commun aux discussions avec Kami (planète de l'accueil, chambre) : micro en verre au halo irisé,
 * scène d'écoute avec une onde de 24 traits (24 images) et le texte entendu en direct, bouton d'envoi rond.
 * Même langage que la fenêtre de Kami (KamiBaladeuse). L'onde suit les mots reconnus : pas de second accès au micro.
 */

/** Énergie de la voix entre 0 et 1 : relancée quand le texte entendu change, elle retombe doucement. */
export function useEnergieVoix(texte: string, actif: boolean): number {
  const [energie, setEnergie] = useState(0);
  const avant = useRef(texte.length);
  useEffect(() => {
    const d = Math.abs(texte.length - avant.current);
    avant.current = texte.length;
    if (actif && d > 0) setEnergie(e => Math.min(1, 0.55 + e * 0.5 + Math.min(0.3, d / 20)));
  }, [texte, actif]);
  useEffect(() => {
    if (!actif) { setEnergie(0); return; }
    if (energie <= 0.02) return;
    const t = window.setTimeout(() => setEnergie(e => (e < 0.04 ? 0 : e * 0.82)), 90);
    return () => window.clearTimeout(t);
  }, [actif, energie]);
  return energie;
}

export const styleVoix = (energie: number) => ({ '--voix': energie.toFixed(2) } as CSSProperties);

export function MicroIrise({ ecoute, onClick, disabled, labelRepos, labelEcoute, className = '' }: {
  ecoute: boolean; onClick: () => void; disabled?: boolean; labelRepos: string; labelEcoute: string; className?: string;
}) {
  return (
    <button type="button" className={`vi-micro${ecoute ? ' est-ecoute' : ''} ${className}`.trim()} onClick={onClick}
      disabled={disabled} aria-pressed={ecoute} aria-label={ecoute ? labelEcoute : labelRepos}>
      <span className="vi-halo" aria-hidden="true" />
      {ecoute
        ? <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7.5" y="7.5" width="9" height="9" rx="2.2" /></svg>
        : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11.5" rx="3" /><path d="M5.5 11.2a6.5 6.5 0 0 0 13 0M12 17.7V21" /></svg>}
    </button>
  );
}

/** À poser dans un conteneur `.vi-champ` (position relative) par-dessus le champ, pendant l'écoute. */
export function SceneEcoute({ entendu, attente = 'Je t’écoute…' }: { entendu: string; attente?: string }) {
  return (
    <div className="vi-scene" aria-hidden="true">
      <span className="vi-onde">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</span>
      <span className={`vi-texte${entendu ? ' a-du-texte' : ''}`}><span>{entendu || attente}</span></span>
    </div>
  );
}

export const IconeEnvoyer = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5" /></svg>;
export const IconeVoix = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>;
