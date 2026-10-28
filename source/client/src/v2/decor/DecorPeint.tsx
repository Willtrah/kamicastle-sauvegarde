import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './decor-peint.css';

/**
 * Lot L4 de la V2 : le plateau peint.
 * Une plaque peinte (papier découpé, GenTube) et son plan avant, découpé dans la même image
 * le long de sa propre crête : même matière, même lumière. Le plan avant suit le pointeur
 * un peu plus vite que la plaque (profondeur multiplane).
 *
 * Le décor ne gère ni les offres ni la navigation. Il reçoit l'ambiance, la pause et respecte
 * le mouvement réduit ; il expose sa lumière, son accent et son ombre en variables CSS
 * (--decor-lumiere, --decor-accent, --decor-ombre) sur la racine du document, pour que les
 * feuilles d'offres reçoivent la même lumière.
 */
export type AmbianceDecor = 'nuit' | 'nexus' | 'glace' | 'sakura';

export interface PlaqueDecor {
  nom: string;
  /** Cadrage de la plaque, bureau puis téléphone (object-position). */
  cadrage: string;
  cadrageTelephone: string;
  lumiere: string;
  accent: string;
  ombre: string;
}

export const PLAQUES: Record<AmbianceDecor, PlaqueDecor> = {
  nuit: { nom: 'Nuit', cadrage: '62% 66%', cadrageTelephone: '49% 60%', lumiere: '#FFB36B', accent: '#F1E2C2', ombre: '#070A1E' },
  nexus: { nom: 'Nexus', cadrage: '4% 70%', cadrageTelephone: '84% 58%', lumiere: '#FF5A3C', accent: '#FF8A6B', ombre: '#120201' },
  glace: { nom: 'Glace', cadrage: '70% 60%', cadrageTelephone: '94% 56%', lumiere: '#8FE8F0', accent: '#E8F4FF', ombre: '#04122A' },
  sakura: { nom: 'Sakura', cadrage: '60% 60%', cadrageTelephone: '86% 55%', lumiere: '#FFC36E', accent: '#F7B8C8', ombre: '#2A0A1A' },
};

/** Durée du changement de décor (châssis de théâtre), dessiné à 12 images par seconde. */
export const DUREE_CHASSIS = 750;

const media = (fichier: string) => `${import.meta.env.BASE_URL}media/v2/${fichier}`;

function mouvementReduit(): boolean {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

function Plaque({ ambiance, etat }: { ambiance: AmbianceDecor; etat: 'stable' | 'sort' | 'entre' }) {
  const p = PLAQUES[ambiance];
  const style = { '--cadrage': p.cadrage, '--cadrage-tel': p.cadrageTelephone } as CSSProperties;
  return (
    <div className={`decor-plaque decor-plaque--${etat}`} data-ambiance={ambiance} style={style}>
      <img className="decor-fond" src={media(`${ambiance}.webp`)} alt="" decoding="async" draggable={false} data-prof="0.25" />
      <img className="decor-avant" src={media(`${ambiance}-avant.webp`)} alt="" decoding="async" draggable={false} data-prof="1" />
    </div>
  );
}

export function DecorPeint({ ambiance, pause = false }: { ambiance: AmbianceDecor; pause?: boolean }) {
  const racine = useRef<HTMLDivElement>(null);
  const [affichee, setAffichee] = useState(ambiance);
  const [sortante, setSortante] = useState<AmbianceDecor | null>(null);

  // Changement d'ambiance : la plaque sort par le bas, la suivante descend des cintres.
  const minuteur = useRef<number | undefined>(undefined);
  const precedente = useRef(ambiance);
  useEffect(() => {
    const avant = precedente.current;
    if (ambiance === avant) return;
    precedente.current = ambiance;
    window.clearTimeout(minuteur.current);
    if (mouvementReduit()) { setSortante(null); setAffichee(ambiance); return; }
    setSortante(avant); setAffichee(ambiance);
    minuteur.current = window.setTimeout(() => setSortante(null), DUREE_CHASSIS);
  }, [ambiance]);
  useEffect(() => () => window.clearTimeout(minuteur.current), []);

  // Lumière partagée avec le reste du site.
  useEffect(() => {
    const s = document.documentElement.style, p = PLAQUES[affichee];
    s.setProperty('--decor-lumiere', p.lumiere); s.setProperty('--decor-accent', p.accent); s.setProperty('--decor-ombre', p.ombre);
    document.documentElement.dataset.decor = affichee;
    return () => {
      for (const k of ['--decor-lumiere', '--decor-accent', '--decor-ombre']) s.removeProperty(k);
      delete document.documentElement.dataset.decor;
    };
  }, [affichee]);

  // Parallaxe : seulement quand le pointeur bouge, jamais en pause, en mouvement réduit ou onglet masqué.
  useEffect(() => {
    const el = racine.current; if (!el) return;
    let cible = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, frame = 0;
    const actif = () => !pause && !mouvementReduit() && !document.hidden;
    const appliquer = () => {
      for (const img of el.querySelectorAll<HTMLElement>('[data-prof]')) {
        const k = Number(img.dataset.prof);
        img.style.translate = `${(-pos.x * 14 * k).toFixed(2)}px ${(-pos.y * 6 * k).toFixed(2)}px`;
      }
    };
    const pas = () => {
      pos = { x: pos.x + (cible.x - pos.x) * 0.1, y: pos.y + (cible.y - pos.y) * 0.1 };
      appliquer();
      frame = Math.abs(cible.x - pos.x) + Math.abs(cible.y - pos.y) > 0.002 && actif() ? requestAnimationFrame(pas) : 0;
    };
    const bouger = (e: PointerEvent) => {
      if (!actif() || e.pointerType === 'touch') return;
      cible = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
      if (!frame) frame = requestAnimationFrame(pas);
    };
    if (!actif()) { pos = { x: 0, y: 0 }; appliquer(); }
    window.addEventListener('pointermove', bouger, { passive: true });
    return () => { window.removeEventListener('pointermove', bouger); if (frame) cancelAnimationFrame(frame); };
  }, [pause]);

  return (
    <div ref={racine} className={`decor-peint${pause ? ' est-en-pause' : ''}`} aria-hidden="true">
      {sortante && <Plaque key={`s-${sortante}`} ambiance={sortante} etat="sort" />}
      <Plaque key={`a-${affichee}`} ambiance={affichee} etat={sortante ? 'entre' : 'stable'} />
      <div className="decor-voile" />
    </div>
  );
}
