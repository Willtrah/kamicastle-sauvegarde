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
  const ringRot1 = (1 - progress) * 60 + (gx - 50) * 0.28;
  const ringRot2 = -(1 - progress) * 45 + (gy - 50) * 0.24;
  const scaleCore = (pulse ? 1.05 : 1) * (0.9 + 0.1 * progress);

  // Coordonnées internes SVG des 4 étoiles principales pour tracer la constellation active
  const starCoords = [
    { cx: 112, cy: 52 },
    { cx: 428, cy: 52 },
    { cx: 106, cy: 196 },
    { cx: 434, cy: 196 },
  ];
  const targetStar = starCoords[activeIdx % starCoords.length] ?? starCoords[0]!;

  return (
    <svg className="kami" viewBox="0 0 540 248" aria-hidden="true">
      <defs>
        <linearGradient id="kami-champagne-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="30%" stopColor="#F7DFA8" />
          <stop offset="68%" stopColor="#D69E5C" />
          <stop offset="100%" stopColor="#FFF1D0" />
        </linearGradient>

        <linearGradient id="kami-nebula-prism" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF4D8D" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#A855F7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.98" />
        </linearGradient>

        {/* Signature Bleue "Men in Black / Indestructibles" qui file vers la droite */}
        <linearGradient id="kami-blue-signature-right" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="rgba(37, 99, 235, 0)" />
          <stop offset="35%" stopColor="rgba(56, 189, 248, 0.28)" />
          <stop offset="78%" stopColor="rgba(96, 165, 250, 0.85)" />
          <stop offset="94%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="rgba(125, 211, 252, 0)" />
        </linearGradient>

        <linearGradient id="kami-filament" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="rgba(56, 189, 248, 0)" />
          <stop offset="25%" stopColor="rgba(247, 223, 168, 0.65)" />
          <stop offset="55%" stopColor="rgba(255, 77, 141, 0.85)" />
          <stop offset="82%" stopColor="rgba(56, 189, 248, 0.88)" />
          <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
        </linearGradient>

        <radialGradient id="kami-3d-aura" cx={`${gx}%`} cy={`${gy}%`} r="62%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
          <stop offset="38%" stopColor={poseCle ? '#FF4D8D' : '#A855F7'} stopOpacity="0.24" />
          <stop offset="72%" stopColor="#1E1B4B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#05050B" stopOpacity="0" />
        </radialGradient>

        {/* Reflet plongeant sur le noir stylé */}
        <radialGradient id="kami-plunging-reflection" cx="50%" cy="20%" r="65%">
          <stop offset="0%" stopColor="rgba(56, 189, 248, 0.32)" />
          <stop offset="45%" stopColor="rgba(168, 85, 247, 0.12)" />
          <stop offset="100%" stopColor="rgba(5, 5, 11, 0)" />
        </radialGradient>

        <radialGradient id="kami-sphere-core" cx={`${40 + (gx - 50) * 0.3}%`} cy={`${38 + (gy - 50) * 0.3}%`} r="65%">
          <stop offset="0%" stopColor="#172042" />
          <stop offset="52%" stopColor="#0A0A1A" />
          <stop offset="100%" stopColor="#04040A" />
        </radialGradient>

        <filter id="kami-glow-hd" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Halo Volumétrique Réactif au Curseur */}
      <ellipse cx="270" cy="124" rx="250" ry="112" fill="url(#kami-3d-aura)" />

      {/* Reflet Spéculaire Plongeant sur le Noir Stylé (Sous la sphère) */}
      <ellipse cx="270" cy="212" rx="185" ry="28" fill="url(#kami-plunging-reflection)" />

      {/* Sillon / Tâche Bleue Signature qui file vers la droite */}
      <path
        d="M 38 142 Q 260 116 508 94"
        fill="none"
        stroke="url(#kami-blue-signature-right)"
        strokeWidth="2.6"
        strokeLinecap="round"
        filter="url(#kami-glow-hd)"
        opacity="0.92"
      />
      <circle cx="492" cy="96" r="3.2" fill="#7DD3FC" filter="url(#kami-glow-hd)" />

      {/* Grille Méridienne & Horizon Céleste */}
      <line x1="24" y1="124" x2="516" y2="124" stroke="url(#kami-filament)" strokeWidth="0.95" strokeDasharray="3 5" />
      <line x1="270" y1="14" x2="270" y2="234" stroke="rgba(247, 223, 168, 0.2)" strokeWidth="0.75" strokeDasharray="2 4" />

      {/* Rayon de Verrouillage Constellation vers l'Étoile Active */}
      <g opacity="0.88">
        <line
          x1="270"
          y1="124"
          x2={targetStar.cx}
          y2={targetStar.cy}
          stroke="url(#kami-nebula-prism)"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
        <circle cx={targetStar.cx} cy={targetStar.cy} r="14" fill="none" stroke="#38BDF8" strokeWidth="0.85" strokeDasharray="2 3" />
      </g>

      {/* Courbes de Constellation Géométriques en Arrière-Plan */}
      <polyline
        points="112,52 198,36 270,124 342,36 428,52"
        fill="none"
        stroke="rgba(56, 189, 248, 0.26)"
        strokeWidth="0.85"
      />
      <polyline
        points="106,196 192,210 270,124 348,210 434,196"
        fill="none"
        stroke="rgba(168, 85, 247, 0.24)"
        strokeWidth="0.8"
      />

      {/* Anneaux Planétaires Gyroscopiques 3D */}
      <g transform={`translate(270, 124) rotate(${ringRot1.toFixed(2)})`}>
        <ellipse
          cx="0"
          cy="0"
          rx="222"
          ry="78"
          fill="none"
          stroke="url(#kami-champagne-gold)"
          strokeWidth="1.05"
          strokeDasharray="14 6 2 6"
          opacity="0.68"
          transform="rotate(-15)"
        />
        <circle cx="-214" cy="57" r="2.8" fill="#F7DFA8" filter="url(#kami-glow-hd)" />
        <circle cx="214" cy="-57" r="3.1" fill="#38BDF8" filter="url(#kami-glow-hd)" />
      </g>

      <g transform={`translate(270, 124) rotate(${ringRot2.toFixed(2)})`}>
        <ellipse
          cx="0"
          cy="0"
          rx="196"
          ry="62"
          fill="none"
          stroke="url(#kami-nebula-prism)"
          strokeWidth="1.35"
          opacity="0.82"
          transform="rotate(16)"
        />
        <ellipse
          cx="0"
          cy="0"
          rx="162"
          ry="98"
          fill="none"
          stroke="rgba(56, 189, 248, 0.28)"
          strokeWidth="0.85"
          strokeDasharray="4 8"
          transform="rotate(-32)"
        />
      </g>

      {/* Croissants de Filigrane Art-Nouveau & Flore Astrale Subtile */}
      <g transform={`translate(270, 124) scale(${scaleCore.toFixed(3)})`}>
        {/* Arcs organiques ciselés à gauche */}
        <g fill="none" stroke="url(#kami-champagne-gold)" strokeLinecap="round">
          <path d="M-92 52 C-124 22 -124 -22 -92 -52" strokeWidth="1.4" opacity="0.85" />
          <path d="M-104 38 C-132 14 -132 -14 -104 -38" strokeWidth="0.85" opacity="0.5" />
          <path d="M-112 0 L-134 0" strokeWidth="1.1" opacity="0.75" />
          <circle cx="-138" cy="0" r="2" fill="#F7DFA8" stroke="none" />
          <circle cx="-92" cy="-52" r="2" fill="#FF4D8D" stroke="none" />
          <circle cx="-92" cy="52" r="2" fill="#A855F7" stroke="none" />
        </g>

        {/* Arcs organiques ciselés à droite (miroir) */}
        <g fill="none" stroke="url(#kami-champagne-gold)" strokeLinecap="round" transform="scale(-1, 1)">
          <path d="M-92 52 C-124 22 -124 -22 -92 -52" strokeWidth="1.4" opacity="0.85" />
          <path d="M-104 38 C-132 14 -132 -14 -104 -38" strokeWidth="0.85" opacity="0.5" />
          <path d="M-112 0 L-134 0" strokeWidth="1.1" opacity="0.75" />
          <circle cx="-138" cy="0" r="2" fill="#F7DFA8" stroke="none" />
          <circle cx="-92" cy="-52" r="2" fill="#FF4D8D" stroke="none" />
          <circle cx="-92" cy="52" r="2" fill="#A855F7" stroke="none" />
        </g>

        {/* Couronne Chronographe Optique 24 Images/Seconde */}
        <circle
          r="88"
          fill="url(#kami-sphere-core)"
          stroke="url(#kami-champagne-gold)"
          strokeWidth="1.5"
        />
        <circle
          r="78"
          fill="none"
          stroke="rgba(192, 132, 252, 0.35)"
          strokeWidth="0.85"
          strokeDasharray="1.5 3.5"
        />

        {/* 72 Micro-Graduations d'Astrolabe + 24 Repères Images */}
        {Array.from({ length: 72 }, (_, i) => {
          const deg = i * 5;
          const isFrame = i % 3 === 0;
          const frameIdx = Math.floor(i / 3);
          const isKeyFrame = i % 18 === 0;
          const active = frameIdx < step;
          return (
            <line
              key={i}
              x1="0"
              y1={isKeyFrame ? -87 : isFrame ? -85 : -83}
              x2="0"
              y2={isKeyFrame ? -74 : isFrame ? -77 : -80}
              stroke={
                active
                  ? isKeyFrame
                    ? '#FF4D8D'
                    : isFrame
                      ? '#F7DFA8'
                      : 'rgba(247, 223, 168, 0.35)'
                  : 'rgba(167, 139, 250, 0.18)'
              }
              strokeWidth={isKeyFrame ? '2' : isFrame ? '1.2' : '0.65'}
              transform={`rotate(${deg})`}
            />
          );
        })}

        {/* Rose des Vents Prismatique 8 Branches (Réactive à l'angle du curseur) */}
        <g transform={`rotate(${(cursorAngle * 0.15).toFixed(2)})`} opacity="0.88">
          <polygon
            points="0,-68 15,-15 68,0 15,15 0,68 -15,15 -68,0 -15,-15"
            fill="rgba(20, 15, 52, 0.85)"
            stroke="url(#kami-champagne-gold)"
            strokeWidth="1.2"
          />
          <polygon
            points="0,-54 11,-11 54,0 11,11 0,54 -11,11 -54,0 -11,-11"
            fill="none"
            stroke="url(#kami-nebula-prism)"
            strokeWidth="1"
            transform="rotate(45)"
          />
          <circle r="38" fill="rgba(8, 6, 24, 0.92)" stroke="rgba(247, 223, 168, 0.4)" strokeWidth="1" />
        </g>

        {/* Astre Polaire Ciselé au Zénith */}
        <path
          d="M0 -96 C2 -82 5 -79 19 -77 C5 -75 2 -72 0 -58 C-2 -72 -5 -75 -19 -77 C-5 -79 -2 -82 0 -96 Z"
          fill={poseCle ? '#FF4D8D' : 'url(#kami-champagne-gold)'}
          filter="url(#kami-glow-hd)"
        />

        {/* Monogramme Architectural Haute Précision */}
        <text
          x="0"
          y="7"
          textAnchor="middle"
          fill="url(#kami-champagne-gold)"
          filter="url(#kami-glow-hd)"
          style={{
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: '34px',
            fontWeight: 700,
            letterSpacing: '0.46em',
          }}
        >
          KAMI
        </text>

        <text
          x="0"
          y="28"
          textAnchor="middle"
          fill="#F7DFA8"
          style={{
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: '6.8px',
            fontWeight: 600,
            letterSpacing: '0.34em',
          }}
        >
          ✦ OBSERVATOIRE · STUDIO 24 IPS ✦
        </text>
      </g>

      {/* Télémetrie Optique Latérale (Discrète & Professionnelle) */}
      <g opacity="0.82">
        <text
          x="26"
          y="118"
          fill="#F7DFA8"
          style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '7.2px', fontWeight: 700, letterSpacing: '0.2em' }}
        >
          CADENCE {String(step).padStart(2, '0')} / 24F
        </text>
        <text
          x="26"
          y="134"
          fill="#C084FC"
          style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '6.8px', letterSpacing: '0.16em' }}
        >
          CUT-OUT · LAYOUT
        </text>

        <text
          x="514"
          y="118"
          textAnchor="end"
          fill="#FF4D8D"
          style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '7.2px', fontWeight: 700, letterSpacing: '0.2em' }}
        >
          POSE CLÉ ★
        </text>
        <text
          x="514"
          y="134"
          textAnchor="end"
          fill="#F7DFA8"
          style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '6.8px', letterSpacing: '0.16em' }}
        >
          MAPPING · 2D
        </text>
      </g>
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
  const lancementJour = useRef<string | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    setStep(24);
  };

  const rejouerCycle24f = () => {
    if (timer.current) clearInterval(timer.current);
    setPulse(true);
    setTimeout(() => setPulse(false), 360);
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
        (localStorage.getItem('kami-archive-20261018-signature-jour') !== jour ||
          lancementJour.current === jour)
      ) {
        lancementJour.current = jour;
        localStorage.setItem('kami-archive-20261018-signature-jour', jour);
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
      if (media.matches) stop();
    };
    media.addEventListener('change', changed);
    return () => {
      if (timer.current) clearInterval(timer.current);
      media.removeEventListener('change', changed);
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
      <div style={{ position: 'relative', width: '100%', transformStyle: 'preserve-3d' }}>
        {step < 24 ? (
          <button
            className="signature"
            aria-label="Arrêter l’animation Kami"
            onClick={stop}
          >
            {svg}
          </button>
        ) : (
          <div
            className="signature"
            role="img"
            aria-label="Kami"
            onClick={rejouerCycle24f}
            style={{ cursor: 'pointer' }}
            title="Cliquer pour lancer une impulsion 24 images/seconde"
          >
            {svg}
          </div>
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
                    setPulse(true);
                    setTimeout(() => setPulse(false), 240);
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
