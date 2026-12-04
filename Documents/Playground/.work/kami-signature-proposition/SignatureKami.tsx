import { useEffect, useRef, useState } from 'react';
import './signature-kami.css';

export interface SignatureKamiProps {
  poseCle: boolean;
  animation?: boolean;
  className?: string;
}

const CLE_JOUR = 'kami-signature-papier-v1';
const DUREE = 2000;

/**
 * Signature en papier articulé, distincte de l'astrolabe et des scènes fonctionnelles.
 * L'animation se joue une fois par jour local, sans bloquer aucun contrôle. Un geste
 * quelconque la termine : le SVG n'ajoute donc ni faux bouton ni arrêt de tabulation.
 * Le ref de réservation survit au double montage des effets de React StrictMode.
 */
export function SignatureKami({ poseCle, animation = true, className = '' }: SignatureKamiProps) {
  const [joue, setJoue] = useState(false);
  const reserve = useRef(false);
  const termine = useRef(false);

  useEffect(() => {
    if (!animation) {
      setJoue(false);
      return;
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches || document.hidden || termine.current) return;

    if (!reserve.current) {
      const d = new Date();
      const jour = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      try {
        if (localStorage.getItem(CLE_JOUR) === jour) return;
        localStorage.setItem(CLE_JOUR, jour);
      } catch {
        // Stockage bloqué : un seul passage dans cette instance, aucun accès requis.
      }
      reserve.current = true;
    }

    setJoue(true);
    let minuterie = 0;
    const arreter = () => {
      termine.current = true;
      setJoue(false);
      window.clearTimeout(minuterie);
    };
    const preference = () => { if (media.matches) arreter(); };
    const visibilite = () => { if (document.hidden) arreter(); };
    minuterie = window.setTimeout(arreter, DUREE);
    window.addEventListener('pointerdown', arreter, { passive: true, once: true });
    window.addEventListener('keydown', arreter, { once: true });
    document.addEventListener('visibilitychange', visibilite);
    media.addEventListener('change', preference);
    return () => {
      window.clearTimeout(minuterie);
      window.removeEventListener('pointerdown', arreter);
      window.removeEventListener('keydown', arreter);
      document.removeEventListener('visibilitychange', visibilite);
      media.removeEventListener('change', preference);
    };
  }, [animation]);

  return (
    <span className={`signature-kami ${poseCle ? 'signature-kami--cle' : 'signature-kami--attente'}${joue ? ' signature-kami--joue' : ''} ${className}`}>
      <svg viewBox="0 0 304 112" role="img" aria-label="Kami" focusable="false">
        {/* Les articulations sont en coordonnées de viewBox : pièces échangeables. */}
        <g className="signature-kami__lettre signature-kami__k">
          <path className="signature-kami__papier" d="M14 19 29 17 31 94 15 96Z" />
          <g className="signature-kami__bras-pose">
            <g className="signature-kami__bras">
              <path className="signature-kami__accent" d="M23 52 65 19 76 30 34 65Z" />
              <path className="signature-kami__pli" d="m32 56 32-25" />
            </g>
          </g>
          <path className="signature-kami__papier" d="m25 51 54 39-11 12-47-38Z" />
          <circle className="signature-kami__attache" cx="27" cy="58" r="3.1" />
          <path className="signature-kami__fente" d="m25.5 57 3 2" />
        </g>
        <g className="signature-kami__lettre signature-kami__a">
          <path className="signature-kami__papier" fillRule="evenodd" d="M113 42Q96 42 90 55Q84 67 90 82Q96 96 112 95Q124 95 131 86L132 94 146 92 144 43 130 44 130 50Q123 42 113 42ZM114 55Q104 55 102 64Q99 76 107 81Q115 87 124 79Q131 71 126 61Q123 55 114 55Z" />
          <circle className="signature-kami__attache" cx="137" cy="50" r="2.5" />
        </g>
        <g className="signature-kami__lettre signature-kami__m">
          <path className="signature-kami__papier" d="m162 44 14-1 1 6q7-8 17-8 13 0 18 10 9-11 21-10 18 0 19 23l1 29-15 1-1-29q0-11-8-11-11 0-11 12l1 27-15 1-1-30q0-10-8-10-9 0-13 10l1 29-15 1Z" />
          <path className="signature-kami__pli" d="m208 63 1 22" />
          <circle className="signature-kami__attache" cx="171" cy="50" r="2.5" />
        </g>
        <g className="signature-kami__i-pose">
          <g className="signature-kami__lettre signature-kami__i">
            <path className="signature-kami__papier" d="m269 44 15-2 2 51-15 1Z" />
            <path className="signature-kami__accent" d="m269 17 16 1-1 15-16-1Z" />
            <circle className="signature-kami__attache" cx="277" cy="50" r="2.5" />
          </g>
        </g>
      </svg>
    </span>
  );
}
