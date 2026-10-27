import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { nomCategorie, urlMedia, type MurItem } from './api';

/** Guirlande lumineuse : des festons, des ampoules qui scintillent doucement. Suit les couleurs de la palette. */
export function FeuxDeFee({ className = '' }: { className?: string }) {
  const W = 1200, H = 100, festons = 6;
  const ampoules: { x: number; y: number; i: number }[] = [];
  let chemin = 'M0 8';
  for (let f = 0; f < festons; f++) {
    const x0 = (f * W) / festons, x1 = ((f + 1) * W) / festons, cx = (x0 + x1) / 2, cy = 84;
    chemin += ` Q${cx} ${cy} ${x1} 8`;
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      ampoules.push({
        x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
        y: (1 - t) ** 2 * 8 + 2 * (1 - t) * t * cy + t * t * 8 + 4,
        i: ampoules.length,
      });
    }
  }
  return (
    <svg className={`feux-de-fee ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        {['warm', 'hot', 'cool', 'violet'].map(c => (
          <radialGradient key={c} id={`halo-${c}`}>
            <stop offset="0%" style={{ stopColor: `var(--pal-${c})`, stopOpacity: 0.85 }} />
            <stop offset="100%" style={{ stopColor: `var(--pal-${c})`, stopOpacity: 0 }} />
          </radialGradient>
        ))}
      </defs>
      <path d={chemin} className="fil" />
      {ampoules.map(a => {
        const c = ['warm', 'hot', 'cool', 'violet'][a.i % 4];
        return (
          <g key={a.i} transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`} className="ampoule" style={{ ['--i' as string]: a.i }}>
            <circle r="17" fill={`url(#halo-${c})`} className="halo" />
            <rect x="-1.8" y="-4.5" width="3.6" height="4.5" rx="1" className="culot" />
            <ellipse cy="4" rx="4.2" ry="5.6" fill={`var(--pal-${c})`} className="verre" />
            <ellipse cx="-1.3" cy="2.4" rx="1.2" ry="1.8" fill="#fff" opacity="0.7" />
          </g>
        );
      })}
    </svg>
  );
}

/** Petit sceau Kami : une étoile à quatre branches dans un cercle, comme la boussole du site. */
export function Sceau({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" stroke="currentColor" strokeWidth="1" strokeDasharray="2 5" opacity="0.7" />
      <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="1.2" opacity="0.9" />
      <path d="M32 6v52M6 32h52" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <path d="m32 13 5.6 13.4L51 32l-13.4 5.6L32 51l-5.6-13.4L13 32l13.4-5.6Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.14" />
      <circle cx="32" cy="32" r="3" fill="currentColor" />
    </svg>
  );
}

/** Inclinaison douce et stable d'un polaroïd, tirée de son identifiant. */
export function inclinaison(id: string): { tilt: number; ruban: number } {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return { tilt: ((h % 9) - 4) * 0.55, ruban: ((((h >> 4) % 7) - 3) * 2.2) };
}

export function Polaroid({ item, onOuvrir, children, className = '' }: { item: MurItem; onOuvrir?: () => void; children?: ReactNode; className?: string }) {
  const { tilt, ruban } = inclinaison(item.id);
  const src = urlMedia(item.mini || item.fichier);
  const ratio = item.w > 0 && item.h > 0 ? item.w / item.h : 1;
  const corps = (
    <>
      <span className="polaroid-ruban" aria-hidden="true" />
      <span className="polaroid-vitre" style={{ aspectRatio: String(Math.min(Math.max(ratio, 0.55), 1.9)) }}>
        {item.mini || item.type !== 'video'
          ? <img src={src} alt={item.titre || `${nomCategorie(item.cat)} de Kami`} loading="lazy" decoding="async" draggable={false} />
          : <video src={urlMedia(item.fichier)} muted playsInline preload="metadata" />}
        {item.type !== 'image' && <span className="polaroid-badge">{item.type === 'gif' ? 'GIF' : '▶ vidéo'}</span>}
      </span>
      <span className="polaroid-legende">{item.titre || <i>{nomCategorie(item.cat)}</i>}</span>
    </>
  );
  return (
    <figure className={`polaroid ${className}`} style={{ ['--tilt' as string]: `${tilt}deg`, ['--ruban' as string]: `${ruban}deg` }}>
      {onOuvrir
        ? <button type="button" className="polaroid-bouton" onClick={onOuvrir} aria-label={`Agrandir : ${item.titre || nomCategorie(item.cat)}`}>{corps}</button>
        : <div className="polaroid-bouton">{corps}</div>}
      {children}
    </figure>
  );
}

/** Visionneuse plein écran : flèches, Échap, clic en dehors. */
export function Visionneuse({ items, index, onFermer, onChanger }: { items: MurItem[]; index: number; onFermer: () => void; onChanger: (i: number) => void }) {
  const item = items[index];
  const fermer = useRef<HTMLButtonElement>(null);
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    fermer.current?.focus();
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
      if (e.key === 'ArrowRight') onChanger((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChanger((index - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', touche);
    const debordement = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', touche); document.body.style.overflow = debordement; avant?.focus?.(); };
  }, [index, items.length, onChanger, onFermer]);
  useEffect(() => { setPret(false); }, [index]);
  if (!item) return null;
  return createPortal(
    <div className="visionneuse" role="dialog" aria-modal="true" aria-label={item.titre || 'Œuvre'} onClick={onFermer}>
      <button ref={fermer} type="button" className="visionneuse-fermer" onClick={onFermer} aria-label="Fermer">✕</button>
      {items.length > 1 && <button type="button" className="visionneuse-nav precedent" onClick={e => { e.stopPropagation(); onChanger((index - 1 + items.length) % items.length); }} aria-label="Précédente">‹</button>}
      <figure className="visionneuse-cadre" onClick={e => e.stopPropagation()}>
        {item.type === 'video'
          ? <video key={item.id} src={urlMedia(item.fichier)} poster={urlMedia(item.mini)} controls autoPlay loop playsInline />
          : <img key={item.id} src={urlMedia(item.fichier)} alt={item.titre || nomCategorie(item.cat)} className={pret ? 'est-pret' : ''} onLoad={() => setPret(true)} />}
        <figcaption><strong>{item.titre || nomCategorie(item.cat)}</strong><span>{nomCategorie(item.cat)} · {index + 1} / {items.length}</span></figcaption>
      </figure>
      {items.length > 1 && <button type="button" className="visionneuse-nav suivant" onClick={e => { e.stopPropagation(); onChanger((index + 1) % items.length); }} aria-label="Suivante">›</button>}
    </div>,
    document.body,
  );
}
