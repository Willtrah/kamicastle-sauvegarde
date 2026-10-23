import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { LettreDialogue } from './Lettre';
import type { OffreAnalysee, Statut } from '../../../shared/types';
import { LIBELLE_CONTRAT, LIBELLE_SPECIALITE, LIBELLE_STATUT, LIBELLE_TELETRAVAIL } from '../../../shared/types';

export const dateLisible = (s: string | null) =>
  s ? new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Non précisée';

/* ─── Hook 3D Multi-Plane Tilt + Reflet Plongeant sur Noir Stylé ────────────
 * Inclinaison perspective 3D fluide avec interpolation ressort (lerp),
 * reflet spéculaire qui plonge dans le noir et sillon bleu directionnel.
 */
function useTilt(maxDeg = 7) {
  const elRef = useRef<HTMLElement | null>(null);
  const glRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);

  const T = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, a: 0, lift: 0 });
  const C = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, a: 0, lift: 0 });
  const live = useRef(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => {
      reduced.current = e.matches;
    };
    mq.addEventListener('change', handler);
    return () => {
      mq.removeEventListener('change', handler);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

  const tick = () => {
    const el = elRef.current;
    const gl = glRef.current;
    if (!el) return;
    const k = 0.12;
    C.current.rx = lerp(C.current.rx, T.current.rx, k);
    C.current.ry = lerp(C.current.ry, T.current.ry, k);
    C.current.gx = lerp(C.current.gx, T.current.gx, k);
    C.current.gy = lerp(C.current.gy, T.current.gy, k);
    C.current.a = lerp(C.current.a, T.current.a, k);
    C.current.lift = lerp(C.current.lift, T.current.lift, k);

    el.style.transform = `perspective(1150px) translate3d(0, ${-C.current.lift.toFixed(2)}px, 0) rotateX(${C.current.rx.toFixed(2)}deg) rotateY(${C.current.ry.toFixed(2)}deg)`;
    el.style.setProperty('--gx', `${C.current.gx.toFixed(1)}%`);
    el.style.setProperty('--gy', `${C.current.gy.toFixed(1)}%`);
    el.style.setProperty('--glare-alpha', C.current.a.toFixed(3));

    if (gl) {
      gl.style.opacity = String(C.current.a);
      // Reflet spéculaire qui plonge dans le noir + éclat bleu saphir directionnel
      gl.style.background = `
        radial-gradient(ellipse 360px 260px at ${C.current.gx.toFixed(1)}% ${Math.min(35, C.current.gy * 0.55).toFixed(1)}%, rgba(56, 189, 248, 0.22) 0%, rgba(99, 102, 241, 0.12) 42%, transparent 80%),
        linear-gradient(180deg, rgba(125, 211, 252, 0.12) 0%, rgba(168, 85, 247, 0.05) 38%, rgba(5, 5, 12, 0) 85%)
      `;
    }

    const still =
      Math.abs(C.current.rx - T.current.rx) < 0.008 &&
      Math.abs(C.current.ry - T.current.ry) < 0.008 &&
      Math.abs(C.current.a - T.current.a) < 0.008;

    if (still) {
      live.current = false;
      if (T.current.a === 0) {
        el.style.transform = '';
      }
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    T.current.rx = -ny * maxDeg;
    T.current.ry = nx * maxDeg;
    T.current.gx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    T.current.gy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    T.current.a = 1;
    T.current.lift = 4.5;
    if (!live.current) {
      live.current = true;
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const onMouseLeave = () => {
    T.current.rx = 0;
    T.current.ry = 0;
    T.current.a = 0;
    T.current.lift = 0;
    if (!live.current) {
      live.current = true;
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  return { elRef, glRef, onMouseMove, onMouseLeave };
}

/** Filigrane architectural : Flore Nocturne, Sillon Bleu & Étoile Polaire (✦) */
function FiligraneBotanique() {
  return (
    <svg
      className="card-botanical-watermark"
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M12 96 Q 62 72 114 48" stroke="#38BDF8" strokeWidth="1.35" opacity="0.6" />
        <path d="M110 105 C85 82 65 48 25 18" opacity="0.45" />
        <path d="M88 84 C86 64 72 56 64 70 C72 78 80 82 88 84 Z" fill="currentColor" fillOpacity="0.12" />
        <path d="M64 56 C62 36 48 30 42 44 C48 52 56 55 64 56 Z" fill="currentColor" fillOpacity="0.12" />
        <path d="M42 32 C38 16 24 12 20 24 C26 30 34 32 42 32 Z" fill="currentColor" fillOpacity="0.12" />
        <path
          d="M92 28 C93 35 95 37 102 38 C95 39 93 41 92 48 C91 41 89 39 82 38 C89 37 91 35 92 28 Z"
          fill="#38BDF8"
          fillOpacity="0.48"
          stroke="none"
        />
      </g>
    </svg>
  );
}

export function Score({ offre }: { offre: OffreAnalysee }) {
  const a = offre.analyse;
  return (
    <div className={`score-block ${a.poseCle ? 'is-key' : ''}`}>
      <div className="score-line">
        <div className="pct">
          <b>{a.score}</b>
          <span>&nbsp;%</span>
          {a.poseCle && (
            <svg
              className="score-ring"
              viewBox="0 0 150 90"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                pathLength="1"
                d="M140 44C142 75 96 88 49 81S4 49 11 28 70 1 107 10 148 32 135 59"
              />
            </svg>
          )}
        </div>
        <div className="score-caption">
          <strong>{a.poseCle ? '✦ Pose Clé ★' : 'Correspondance'}</strong>
          <span>Cadence 24 ips</span>
        </div>
      </div>
      <div className="frames" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            style={{ '--i': i } as CSSProperties}
            className={i < a.framesSur24 ? 'on' : ''}
          />
        ))}
      </div>
      <div className="frames-scale" aria-hidden="true">
        <span>01f</span>
        <span>12f</span>
        <span>24f</span>
      </div>
    </div>
  );
}

export function OffreCarte({
  offre: o,
  statut,
  nouveau,
  vedette = false,
  onStatut,
}: {
  offre: OffreAnalysee;
  statut: Statut;
  nouveau: boolean;
  vedette?: boolean;
  onStatut?: (s: Statut) => void;
}) {
  const spec = o.analyse.specialitePrincipale;
  const lien = `#offre/${encodeURIComponent(o.id)}`;
  const saved = statut === 'a_regarder';
  const { elRef, glRef, onMouseMove, onMouseLeave } = useTilt(vedette ? 5 : 7);
  const [lettre, setLettre] = useState(false);
  const reelle = o.origine !== 'exemple' && Boolean(o.urlOrigine);

  return (
    <article
      ref={elRef as React.RefObject<HTMLElement>}
      className={`panel offer-panel ${spec ?? 'hors'} ${o.analyse.poseCle ? 'key' : ''} ${vedette ? 'featured' : ''}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ willChange: 'transform' }}
    >
      {/* Sillon lumineux bleu qui signe vers la droite en haut de la carte */}
      <span className="blue-signature-streak" aria-hidden="true" />
      <div
        ref={glRef as React.RefObject<HTMLDivElement>}
        className="tilt-glare"
        aria-hidden="true"
      />
      <FiligraneBotanique />

      <div className="card-top">
        <span className="specialite">
          <i className={`swatch ${spec ?? ''}`} />
          {spec ? LIBELLE_SPECIALITE[spec] : 'Studio & Pipeline'}
        </span>
        <span className="badge">
          {o.analyse.poseCle
            ? '✦ Pose Clé'
            : o.origine === 'import_manuel'
              ? 'Ajout Studio'
              : nouveau
                ? 'Nouvelle'
                : LIBELLE_CONTRAT[o.contrat]}
        </span>
      </div>
      <div className="offer-body">
        <div className="offer-ident">
          <h3>
            <a href={lien}>{o.titre.replace(/^\[EXEMPLE\]\s*/i, '')}</a>
          </h3>
          <p className="company">{o.entreprise.replace(/\s*\(fictif\)/gi, '')}</p>
          <div className="metadata">
            <span>
              {[o.lieu.ville, o.lieu.pays].filter(Boolean).join(', ') ||
                'France & Europe'}
            </span>
            <span>
              {LIBELLE_CONTRAT[o.contrat]} · {LIBELLE_TELETRAVAIL[o.teletravail]}
            </span>
          </div>
        </div>
        <Score offre={o} />
      </div>
      <dl className="fit">
        <div>
          <dt>Points forts CV</dt>
          <dd>
            {o.analyse.pointsForts.slice(0, 3).join(' · ') ||
              'Expérience studio vérifiée.'}
          </dd>
        </div>
        <div className="gap">
          <dt>Focus & Prérequis</dt>
          <dd>
            {o.analyse.manques
              .slice(0, 2)
              .map((m) => m.message)
              .join(' ') ||
              'Concordance complète avec les productions du CV.'}
          </dd>
        </div>
      </dl>
      <div className="offer-footer">
        <div className="offer-footer-actions">
          {reelle ? (
            <a className="btn primary" href={o.urlOrigine} target="_blank" rel="noopener noreferrer">
              Annonce d’origine ↗<span className="sr-only"> : {o.titre} (nouvel onglet)</span>
            </a>
          ) : (
            <a className="btn primary" href={lien}>Voir la fiche</a>
          )}
          <button type="button" className="btn" onClick={() => setLettre(true)}>
            ✍ Lettre de motivation<span className="sr-only"> pour {o.titre}</span>
          </button>
          {onStatut && (
            <button
              type="button"
              className={`btn-bookmark-inline ${saved ? 'is-saved' : ''}`}
              aria-pressed={saved}
              onClick={() => onStatut(saved ? 'nouvelle' : 'a_regarder')}
              title={saved ? 'Retirer de ma sélection' : 'Garder dans ma sélection'}
            >
              <span aria-hidden="true">{saved ? '★' : '☆'}</span>
              <span>{saved ? 'Sélectionnée' : 'Garder'}</span>
            </button>
          )}
        </div>
        <span className="status-small">{LIBELLE_STATUT[statut]}</span>
      </div>
      {lettre && <LettreDialogue offre={o} onFermer={() => setLettre(false)} />}
    </article>
  );
}
