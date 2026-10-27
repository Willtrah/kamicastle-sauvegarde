import { useEffect, useRef } from 'react';

/**
 * Croissance Fractale de Dendrites de Givre — Dimension de Glace
 * Au déclenchement du freeze, des arborescences fractales jaillissent
 * des bords à 60°, cel-shadées cyan #00ffe1 et blanc pur, 24 ips.
 * Fade-out automatique en 650 ms quand freezing repasse à false.
 */

interface DendriteBranch {
  x: number; y: number;
  angle: number;
  maxLen: number;
  gen: number;
  birthTime: number; // ms depuis le début de l'animation
}

const GROWTH_SPEED = 520; // px / seconde

// [couleur glow, couleur ligne, épaisseur glow, épaisseur ligne]
const GEN_STYLE: Array<[string, string, number, number]> = [
  ['rgba(0,255,225,0.20)',   '#00ffe1', 10,  2.2],
  ['rgba(103,232,249,0.16)', '#67e8f9',  7,  1.6],
  ['rgba(186,230,253,0.13)', '#bae6fd',  4,  1.1],
  ['rgba(224,242,254,0.10)', '#ffffff',  2.5, 0.7],
];

function buildDendrites(W: number, H: number): DendriteBranch[] {
  const result: DendriteBranch[] = [];
  const minDim = Math.min(W, H);
  const lenByGen = [0.38, 0.24, 0.15, 0.09];

  const add = (x: number, y: number, angle: number, gen: number, delay: number) => {
    if (gen > 3) return;
    const maxLen = (lenByGen[gen] ?? 0.09) * minDim;
    result.push({ x, y, angle, maxLen, gen, birthTime: delay });

    // Deux enfants à ±60° depuis le milieu de cette branche
    const spawnLen = maxLen * 0.50;
    const childDelay = delay + (spawnLen / GROWTH_SPEED) * 1000;
    const cx = x + Math.cos(angle) * spawnLen;
    const cy = y + Math.sin(angle) * spawnLen;
    add(cx, cy, angle + Math.PI / 3, gen + 1, childDelay);
    add(cx, cy, angle - Math.PI / 3, gen + 1, childDelay);
  };

  // 14 points d'origine sur les bords, décalés de 20 ms chacun
  const seeds: Array<[number, number, number]> = [
    // coins (diagonale vers l'intérieur)
    [0,      0,      Math.PI * 0.25],
    [W,      0,      Math.PI * 0.75],
    [0,      H,     -Math.PI * 0.25],
    [W,      H,     -Math.PI * 0.75],
    // centres des bords (droit vers l'intérieur)
    [W / 2,  0,      Math.PI / 2],
    [W / 2,  H,     -Math.PI / 2],
    [0,      H / 2,  0],
    [W,      H / 2,  Math.PI],
    // quarts de bords (légère diagonale)
    [W * 0.25, 0,    Math.PI * 0.45],
    [W * 0.75, 0,    Math.PI * 0.55],
    [0,  H * 0.25,   Math.PI * 0.10],
    [0,  H * 0.75,  -Math.PI * 0.10],
    [W,  H * 0.25,   Math.PI * 0.90],
    [W,  H * 0.75,   Math.PI * 1.10],
  ];

  seeds.forEach(([sx, sy, ang], i) => {
    add(sx, sy, ang, 0, i * 20);
  });

  return result;
}

export function FrostDendrites({ freezing }: { freezing: boolean }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  // Ref pour lire la prop courante depuis le RAF sans re-déclencher l'effet
  const freezingRef = useRef(freezing);
  freezingRef.current = freezing;

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, raf = 0;
    let branches: DendriteBranch[] = [];
    let startTime = 0;
    let fadeStartTime: number | null = null;
    let prevFreezing = false;
    let active = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawAll = (elapsed: number, alpha: number) => {
      // Passe 1 : glow diffus
      for (const b of branches) {
        const grown = Math.min(Math.max(0, (elapsed - b.birthTime) / 1000 * GROWTH_SPEED), b.maxLen);
        if (grown < 1) continue;
        const ex = b.x + Math.cos(b.angle) * grown;
        const ey = b.y + Math.sin(b.angle) * grown;
        const style = GEN_STYLE[b.gen] ?? GEN_STYLE[3]!;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = style[0];
        ctx.lineWidth   = style[2];
        ctx.lineCap     = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.restore();
      }

      // Passe 2 : ligne cristalline + étincelle à la pointe
      for (const b of branches) {
        const grown = Math.min(Math.max(0, (elapsed - b.birthTime) / 1000 * GROWTH_SPEED), b.maxLen);
        if (grown < 1) continue;
        const ex = b.x + Math.cos(b.angle) * grown;
        const ey = b.y + Math.sin(b.angle) * grown;
        const style = GEN_STYLE[b.gen] ?? GEN_STYLE[3]!;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = style[1];
        ctx.lineWidth   = style[3];
        ctx.lineCap     = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // Étincelle blanche à la pointe active (gen 0-1 uniquement)
        if (b.gen <= 1 && grown < b.maxLen) {
          ctx.globalAlpha = alpha * 0.82;
          ctx.fillStyle   = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex, ey, b.gen === 0 ? 2.8 : 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      const cur = freezingRef.current;

      // Transition OFF → ON : lancer la croissance
      if (cur && !prevFreezing) {
        branches      = buildDendrites(W, H);
        startTime     = now;
        fadeStartTime = null;
        active        = true;
      }

      // Transition ON → OFF : démarrer le fade-out
      if (!cur && prevFreezing && fadeStartTime === null) {
        fadeStartTime = now;
      }

      prevFreezing = cur;

      if (!active) {
        raf = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, W, H);
      const elapsed = now - startTime;

      let alpha = 1.0;
      if (fadeStartTime !== null) {
        const fd = now - fadeStartTime;
        alpha = Math.max(0, 1 - fd / 650);
        if (alpha <= 0) {
          active = false;
          ctx.clearRect(0, 0, W, H);
          raf = requestAnimationFrame(tick);
          return;
        }
      }

      drawAll(elapsed, alpha);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []); // Monté une seule fois — prop lue via ref

  return (
    <canvas
      ref={cvRef}
      aria-hidden="true"
      style={{
        position: 'fixed', inset: 0,
        zIndex: 88,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
}
