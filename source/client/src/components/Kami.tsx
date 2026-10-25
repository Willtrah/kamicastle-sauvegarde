import { useEffect, useRef, useState } from 'react';
import type { OffreAnalysee } from '../../../shared/types';

const ETOILES_ORBITALES = [
  { x: 16, y: 18, z: 28, angle: -38 },
  { x: 84, y: 18, z: 32, angle: 38 },
  { x: 15, y: 80, z: 24, angle: -142 },
  { x: 85, y: 80, z: 30, angle: 142 },
];

function AstrolabeSculpteSvg({
  poseCle,
  step = 24,
  gx = 50,
  gy = 50,
  cursorAngle = 0,
  activeIdx = 0,
  pulse = false,
}: {
  poseCle: boolean;
  step?: number;
  gx?: number;
  gy?: number;
  cursorAngle?: number;
  activeIdx?: number;
  pulse?: boolean;
}) {
  const progress = Math.min(1, Math.max(0, step / 24));
  const bearing = Math.round(((cursorAngle % 360) + 360) % 360);
  const bearingStr = String(bearing).padStart(3, '0');
  const scaleCore = (pulse ? 1.04 : 1) * (0.92 + 0.08 * progress);
  // Rotation lente de la couronne extérieure
  const outerRot = -bearing * 0.5 + (1 - progress) * 55 + (gx - 50) * 0.22;
  const midRot   = bearing * 0.3  + (gy - 50) * 0.18;

  // Couleurs selon poseCle
  const accentColor  = poseCle ? '#FF4D8D' : '#38BDF8';
  const accentColor2 = poseCle ? '#A855F7' : '#818CF8';

  // 4 quadrants de la boussole (N E S W)
  const cardinals = [
    { label: 'N', angle: -90, color: accentColor },
    { label: 'E', angle:   0, color: '#38BDF8' },
    { label: 'S', angle:  90, color: accentColor2 },
    { label: 'W', angle: 180, color: '#38BDF8' },
  ];

  // Centre de la boussole dans le viewBox 540x248
  const OX = 270, OY = 124, R = 100;

  // Tick marks every 10° — major every 30°
  const ticks = Array.from({ length: 36 }, (_, i) => {
    const deg = i * 10;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const r1 = R - (isMajor ? 14 : 7);
    const r2 = R;
    return {
      x1: OX + Math.cos(rad) * r1,
      y1: OY + Math.sin(rad) * r1,
      x2: OX + Math.cos(rad) * r2,
      y2: OY + Math.sin(rad) * r2,
      isMajor,
      deg,
    };
  });

  return (
    <svg className="kami" viewBox="0 0 540 248" aria-hidden="true">
      <defs>
        <radialGradient id="hud-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%"   stopColor="#060E28" stopOpacity="0.96" />
          <stop offset="60%"  stopColor="#020810" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#010408" stopOpacity="1" />
        </radialGradient>
        <radialGradient id="hud-core" cx={`${40 + (gx - 50) * 0.25}%`} cy={`${42 + (gy - 50) * 0.22}%`} r="65%">
          <stop offset="0%"   stopColor={accentColor}  stopOpacity="0.42" />
          <stop offset="38%"  stopColor={accentColor2} stopOpacity="0.18" />
          <stop offset="100%" stopColor="#030816"       stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hud-needle-n" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor={accentColor}  stopOpacity="1" />
          <stop offset="100%" stopColor={accentColor}  stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="hud-needle-s" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="rgba(100,130,180,0.2)" />
          <stop offset="100%" stopColor="rgba(100,130,180,0.6)" />
        </linearGradient>
        <radialGradient id="hud-center-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={accentColor} stopOpacity="0.9" />
          <stop offset="50%"  stopColor={accentColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="hud-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="hud-glow-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Fond & halo */}
      <ellipse cx={OX} cy={OY} rx="252" ry="116" fill="url(#hud-bg)" />
      <circle  cx={OX} cy={OY} r="108" fill="url(#hud-core)" />

      {/* ── Panneaux latéraux HUD (gauche & droite) ── */}
      {/* Gauche : données de cadrage */}
      <g opacity="0.72" fontFamily="'Space Grotesk', monospace" fill="#38BDF8" fontSize="8.5">
        <text x="30"  y="68"  opacity="0.55">TRACK</text>
        <text x="30"  y="80"  fill={accentColor} fontWeight="bold" fontSize="10">
          {['CUT-2D', 'LAYOUT', 'V·MAP'][activeIdx % 3]}
        </text>
        <text x="30"  y="96"  opacity="0.5">FRAME</text>
        <text x="30"  y="107" fontWeight="bold">{String(Math.round(step)).padStart(2,'0')}/24</text>
        <text x="30"  y="124" opacity="0.4">SCORE</text>
        <text x="30"  y="135" fill={poseCle ? accentColor : '#38BDF8'} fontWeight="bold">{poseCle ? '★ KEY' : '— —'}</text>
        {/* Ligne horizontale HUD */}
        <line x1="22" y1="88" x2="152" y2="88" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="0.7" />
        <line x1="22" y1="118" x2="152" y2="118" stroke="#38BDF8" strokeOpacity="0.18" strokeWidth="0.5" strokeDasharray="3 4" />
        {/* Bracket coin haut-gauche */}
        <path d="M18 48 L18 34 L34 34" fill="none" stroke={accentColor} strokeWidth="1.4" strokeOpacity="0.8"/>
        {/* Bracket coin bas-gauche */}
        <path d="M18 200 L18 214 L34 214" fill="none" stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.6"/>
      </g>

      {/* Droite : bearing & données */}
      <g opacity="0.72" fontFamily="'Space Grotesk', monospace" fill="#38BDF8" fontSize="8.5">
        <text x="390" y="68"  opacity="0.55">BEARING</text>
        <text x="390" y="82"  fill={accentColor} fontWeight="bold" fontSize="14" letterSpacing="2">{bearingStr}°</text>
        <text x="390" y="100" opacity="0.5">STATUS</text>
        <text x="390" y="111" fill={poseCle ? '#FF4D8D' : '#38BDF8'} fontWeight="bold">{poseCle ? 'POSE CLÉ' : 'VEILLE'}</text>
        <text x="390" y="128" opacity="0.4">CADENCE</text>
        <text x="390" y="139" fontWeight="bold">24 ips</text>
        <line x1="388" y1="90" x2="516" y2="90" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="0.7" />
        <line x1="388" y1="120" x2="516" y2="120" stroke="#38BDF8" strokeOpacity="0.18" strokeWidth="0.5" strokeDasharray="3 4" />
        {/* Bracket coin haut-droit */}
        <path d="M522 48 L522 34 L506 34" fill="none" stroke={accentColor} strokeWidth="1.4" strokeOpacity="0.8"/>
        {/* Bracket coin bas-droit */}
        <path d="M522 200 L522 214 L506 214" fill="none" stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.6"/>
      </g>

      {/* ── Couronne extérieure tournante (tick marks) ── */}
      <g transform={`translate(${OX},${OY}) rotate(${outerRot.toFixed(2)})`}>
        {/* Ring extérieur */}
        <circle r={R + 2} fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="0.6"/>
        <circle r={R - 0.5} fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="0.5"/>
        {ticks.map(({ x1, y1, x2, y2, isMajor, deg }) => (
          <line
            key={deg}
            x1={x1 - OX} y1={y1 - OY}
            x2={x2 - OX} y2={y2 - OY}
            stroke={isMajor ? 'rgba(56,189,248,0.55)' : 'rgba(56,189,248,0.22)'}
            strokeWidth={isMajor ? 1.1 : 0.6}
          />
        ))}
      </g>

      {/* ── Anneau intérieur & quadrillage ── */}
      <g transform={`translate(${OX},${OY}) rotate(${midRot.toFixed(2)})`}>
        <circle r={R * 0.72} fill="none" stroke="rgba(168,85,247,0.22)" strokeWidth="0.8" strokeDasharray="4 7"/>
        <circle r={R * 0.52} fill="none" stroke="rgba(56,189,248,0.16)" strokeWidth="0.6" strokeDasharray="2 5"/>
        {/* Croix intérieure */}
        <line x1={-R * 0.66} y1="0" x2={R * 0.66} y2="0" stroke="rgba(56,189,248,0.14)" strokeWidth="0.6"/>
        <line x1="0" y1={-R * 0.66} x2="0" y2={R * 0.66} stroke="rgba(56,189,248,0.14)" strokeWidth="0.6"/>
      </g>

      {/* ── Points cardinaux N E S W ── */}
      {cardinals.map(({ label, angle, color }) => {
        const rad = (angle * Math.PI) / 180;
        const tx = OX + Math.cos(rad) * (R - 22);
        const ty = OY + Math.sin(rad) * (R - 22);
        return (
          <text
            key={label}
            x={tx} y={ty}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="'Space Grotesk', monospace"
            fontWeight="bold"
            fontSize={label === 'N' ? '12' : '10'}
            fill={color}
            filter="url(#hud-glow-soft)"
            opacity={label === 'N' ? 1 : 0.75}
          >
            {label}
          </text>
        );
      })}

      {/* ── Aiguille Nord (principale) ── */}
      <g transform={`translate(${OX},${OY}) scale(${scaleCore})`} filter="url(#hud-glow)">
        {/* Aiguille nord : pointe vers le haut */}
        <polygon points="0,-74 6,-8 0,0 -6,-8" fill="url(#hud-needle-n)" opacity="0.92"/>
        {/* Aiguille sud : pointe vers le bas */}
        <polygon points="0,74 5,10 0,0 -5,10" fill="url(#hud-needle-s)" opacity="0.68"/>
        {/* Cercle central */}
        <circle r="7"  fill="url(#hud-center-glow)" />
        <circle r="3.8" fill={accentColor} opacity="0.95"/>
        <circle r="1.6" fill="#ffffff" opacity="0.9"/>
      </g>

      {/* ── Verrouillage cible : brackets sur l'étoile active ── */}
      {(() => {
        const starAngles = [-55, 55, -125, 125];
        const sa = ((starAngles[activeIdx % 4] ?? -55) * Math.PI) / 180;
        const sx = OX + Math.cos(sa) * (R + 18);
        const sy = OY + Math.sin(sa) * (R + 18) * 0.62;
        const bSize = 8;
        return (
          <g opacity="0.82" filter="url(#hud-glow-soft)">
            <line x1={sx - bSize} y1={sy - bSize} x2={sx - bSize} y2={sy - bSize / 2} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx - bSize} y1={sy - bSize} x2={sx - bSize / 2} y2={sy - bSize} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx + bSize} y1={sy - bSize} x2={sx + bSize} y2={sy - bSize / 2} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx + bSize} y1={sy - bSize} x2={sx + bSize / 2} y2={sy - bSize} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx - bSize} y1={sy + bSize} x2={sx - bSize} y2={sy + bSize / 2} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx - bSize} y1={sy + bSize} x2={sx - bSize / 2} y2={sy + bSize} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx + bSize} y1={sy + bSize} x2={sx + bSize} y2={sy + bSize / 2} stroke={accentColor} strokeWidth="1.4"/>
            <line x1={sx + bSize} y1={sy + bSize} x2={sx + bSize / 2} y2={sy + bSize} stroke={accentColor} strokeWidth="1.4"/>
            <circle cx={sx} cy={sy} r="2" fill={accentColor} opacity="0.85"/>
          </g>
        );
      })()}

      {/* ── Ligne de visée de l'aiguille vers la cible ── */}
      {(() => {
        const starAngles = [-55, 55, -125, 125];
        const sa = ((starAngles[activeIdx % 4] ?? -55) * Math.PI) / 180;
        const sx = OX + Math.cos(sa) * (R + 18);
        const sy = OY + Math.sin(sa) * (R + 18) * 0.62;
        return (
          <line
            x1={OX} y1={OY}
            x2={sx}  y2={sy}
            stroke={`url(#hud-needle-n)`}
            strokeWidth="1.0"
            strokeDasharray="4 3"
            opacity="0.45"
          />
        );
      })()}

      {/* ── Texte KAMI signature en bas ── */}
      <text
        x={OX} y="235"
        textAnchor="middle"
        fontFamily="'Space Grotesk', monospace"
        fontSize="8"
        letterSpacing="3"
        fill={accentColor}
        opacity="0.45"
      >
        KAMI · OBSERVATOIRE
      </text>
    </svg>
  );
}

export function KamiStatique({
  poseCle,
  className = '',
}: {
  poseCle: boolean;
  className?: string;
}) {
  return (
    <svg
      className={`kami ${className}`.trim()}
      viewBox="0 0 230 60"
      role="img"
      aria-label="Kami"
    >
      <defs>
        <linearGradient id="kami-brand-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="50%" stopColor="#F7DFA8" />
          <stop offset="100%" stopColor="#D69E5C" />
        </linearGradient>
      </defs>
      <g transform="translate(28, 30)">
        <circle r="21" fill="rgba(14, 11, 38, 0.94)" stroke="url(#kami-brand-gold)" strokeWidth="1.4" />
        <polygon
          points="0,-16 4,-4 16,0 4,4 0,16 -4,4 -16,0 -4,-4"
          fill="none"
          stroke={poseCle ? '#FF4D8D' : '#C084FC'}
          strokeWidth="1.1"
        />
        <path
          d="M0 -10 C1.2 -3 3 -1.2 10 0 C3 1.2 1.2 3 0 10 C-1.2 3 -3 1.2 -10 0 C-3 -1.2 -1.2 -3 0 -10 Z"
          fill="url(#kami-brand-gold)"
        />
      </g>
      <text
        x="60"
        y="32"
        fill="url(#kami-brand-gold)"
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: '21px',
          fontWeight: 700,
          letterSpacing: '0.28em',
        }}
      >
        KAMI
      </text>
      <text
        x="61"
        y="46"
        fill="#FF4D8D"
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: '7px',
          fontWeight: 600,
          letterSpacing: '0.22em',
        }}
      >
        ✦ STUDIO · 24 IPS
      </text>
    </svg>
  );
}

export function Kami({
  poseCle,
  offres = [],
}: {
  poseCle: boolean;
  offres?: OffreAnalysee[];
}) {
  const [step, setStep] = useState(24);
  const [tilt, setTilt] = useState({ x: 0, y: 0, gx: 50, gy: 50, angle: 0 });
  const [activeIdx, setActiveIdx] = useState(0);
  const [pulse, setPulse] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lancementJour = useRef<string | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    if (pulseTimer.current) clearTimeout(pulseTimer.current);
    setPulse(false);
    setStep(24);
  };

  const rejouerCycle24f = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
    if (timer.current) clearInterval(timer.current);
    setPulse(true);
    if (pulseTimer.current) clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setPulse(false), 360);
    setStep(0);
    let frame = 0;
    timer.current = setInterval(() => {
      frame++;
      setStep(frame);
      if (frame >= 24 && timer.current) clearInterval(timer.current);
    }, 1000 / 18);
  };

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    try {
      const jour = new Date().toLocaleDateString('fr-CA');
      if (
        !media.matches &&
        (localStorage.getItem('kami-signature-jour') !== jour ||
          lancementJour.current === jour)
      ) {
        lancementJour.current = jour;
        localStorage.setItem('kami-signature-jour', jour);
        setStep(0);
        let frame = 0;
        timer.current = setInterval(() => {
          frame++;
          setStep(frame);
          if (frame >= 24 && timer.current) clearInterval(timer.current);
        }, 1000 / 12);
      }
    } catch {
      /* La signature ne bloque jamais la lecture. */
    }
    const changed = () => {
      if (media.matches || document.hidden) {
        stop();
        setTilt({ x: 0, y: 0, gx: 50, gy: 50, angle: 0 });
      }
    };
    media.addEventListener('change', changed);
    document.addEventListener('visibilitychange', changed);
    return () => {
      if (timer.current) clearInterval(timer.current);
      if (pulseTimer.current) clearTimeout(pulseTimer.current);
      media.removeEventListener('change', changed);
      document.removeEventListener('visibilitychange', changed);
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    const deg = Math.atan2(ny - 0.5, nx - 0.5) * (180 / Math.PI);
    setTilt({
      x: (0.5 - ny) * 16,
      y: (nx - 0.5) * 22,
      gx: nx * 100,
      gy: ny * 100,
      angle: deg,
    });
  };

  const handleLeave = () => {
    setTilt({ x: 0, y: 0, gx: 50, gy: 50, angle: 0 });
  };

  const etoiles = offres.slice(0, 4);
  const activeOffre = etoiles[activeIdx] ?? etoiles[0] ?? null;

  const svg = (
    <AstrolabeSculpteSvg
      poseCle={poseCle}
      step={step}
      gx={tilt.gx}
      gy={tilt.gy}
      cursorAngle={tilt.angle}
      activeIdx={activeIdx}
      pulse={pulse}
    />
  );

  return (
    <div
      className="signature-wrap"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform:
          tilt.x || tilt.y
            ? `perspective(950px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)`
            : undefined,
        transition:
          tilt.x || tilt.y
            ? 'transform 0.08s ease-out'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div style={{ position: 'relative', width: '100%' }}>
        {step < 24 ? (
          <button
            className="signature"
            aria-label="Arrêter l’animation Kami"
            onClick={stop}
          >
            {svg}
          </button>
        ) : (
          <button
            type="button"
            className="signature"
            aria-label="Animer l’astrolabe Kami"
            onClick={rejouerCycle24f}
            style={{ cursor: 'pointer' }}
            title="Cliquer pour lancer une impulsion 24 images/seconde"
          >
            {svg}
          </button>
        )}

        {/* Nœuds d'étoiles interactifs 3D reliés aux offres */}
        {etoiles.length > 0 && (
          <div className="constellation-nodes-layer" aria-label="Étoiles des opportunités">
            {etoiles.map((o, idx) => {
              const pos = ETOILES_ORBITALES[idx] ?? { x: 50, y: 50, z: 20 };
              const isSelected = activeOffre?.id === o.id;
              const cleanStudio = o.entreprise.replace(/\s*\(fictif\)/gi, '');
              return (
                <a
                  key={o.id}
                  href={`#offre/${encodeURIComponent(o.id)}`}
                  className={`star-node-3d ${o.analyse.poseCle ? 'is-key' : ''} ${isSelected ? 'is-focused' : ''}`}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: `translate(-50%, -50%) translateZ(${pos.z}px)`,
                  }}
                  onMouseEnter={() => {
                    setActiveIdx(idx);
                    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                    setPulse(true);
                    if (pulseTimer.current) clearTimeout(pulseTimer.current);
                    pulseTimer.current = setTimeout(() => setPulse(false), 240);
                  }}
                  onFocus={() => setActiveIdx(idx)}
                  aria-label={`${cleanStudio} — ${o.analyse.score}%`}
                >
                  <span className="star-node-glyph" aria-hidden="true">✦</span>
                  <span className="star-node-tag">
                    <strong>{o.analyse.score}%</strong> {cleanStudio}
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </div>

      {/* HUD Holographique de l'étoile verrouillée */}
      {activeOffre && (
        <a
          href={`#offre/${encodeURIComponent(activeOffre.id)}`}
          className="constellation-hud-pill"
        >
          <span className="hud-star">✦</span>
          <span className="hud-title">
            {activeOffre.titre.replace(/^\[EXEMPLE\]\s*/i, '')}
          </span>
          <span className="hud-studio">
            {activeOffre.entreprise.replace(/\s*\(fictif\)/gi, '')}
          </span>
          <strong className="hud-score">{activeOffre.analyse.score} %</strong>
        </a>
      )}

      {/* Scrubber Dopesheet 24 ips Interactif */}
      <div className="kami-ruler" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            className={i < step ? 'on' : ''}
            onMouseEnter={() => setStep(i + 1)}
            style={{ cursor: 'ew-resize' }}
          />
        ))}
      </div>
    </div>
  );
}
