import { useEffect, useRef } from 'react';

/**
 * Sillage Cryogénique au Curseur — Dimension de Glace (Axe 2, Sakuga Ice FX)
 * En mode Glace : le mouvement de la souris sème des éclats de cristaux polygonaux
 * et une brume froide qui se sublime progressivement.
 * Zéro rendu en dehors du mode Glace.
 */

interface IceShard {
  x: number; y: number;
  vx: number; vy: number;
  size: number;
  angle: number; spin: number;
  life: number; maxLife: number;
  sides: number;   // 4 = diamant, 6 = hexagonal
  isMist: boolean; // brume froide (cercle flou) vs éclat cristallin
}

export function FrostCursorWake({ active }: { active: boolean }) {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const cv = cvRef.current;
    if (!cv) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, raf = 0;
    const shards: IceShard[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnAt = (x: number, y: number, burst = false) => {
      const count = burst ? 5 + Math.floor(Math.random() * 4) : 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const isMist = Math.random() > 0.62;
        shards.push({
          x: x + (Math.random() - 0.5) * 20,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * (burst ? 3.2 : 1.8),
          vy: -0.6 - Math.random() * (burst ? 2.4 : 1.6),
          size: isMist
            ? 8 + Math.random() * 18
            : 2.5 + Math.random() * 8.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.18,
          life: 0,
          maxLife: isMist
            ? 32 + Math.floor(Math.random() * 16)
            : 22 + Math.floor(Math.random() * 20),
          sides: Math.random() > 0.5 ? 4 : 6,
          isMist,
        });
      }
    };

    // Polygone cristallin (diamant 4 pts ou flocon 6 pts)
    const drawCrystal = (s: IceShard, alpha: number) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.beginPath();
      for (let i = 0; i < s.sides; i++) {
        const a = (i / s.sides) * Math.PI * 2;
        const rr = i % 2 === 0 ? s.size : s.size * 0.52;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const g = ctx.createLinearGradient(-s.size, -s.size, s.size, s.size);
      g.addColorStop(0, `rgba(255,255,255,${alpha * 0.92})`);
      g.addColorStop(0.5, `rgba(103,232,249,${alpha * 0.65})`);
      g.addColorStop(1, `rgba(14,165,233,${alpha * 0.28})`);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = `rgba(240,249,255,${alpha})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    };

    // Brume froide — cercle radial qui se dissipe
    const drawMist = (s: IceShard, alpha: number) => {
      const gm = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size);
      gm.addColorStop(0, `rgba(186,230,253,${alpha * 0.28})`);
      gm.addColorStop(0.5, `rgba(103,232,249,${alpha * 0.12})`);
      gm.addColorStop(1, 'transparent');
      ctx.fillStyle = gm;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i]!;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.04;     // légère gravité
        s.vx *= 0.97;     // friction
        s.angle += s.spin;
        s.life++;

        const p = s.life / s.maxLife;
        const alpha = Math.pow(1 - p, 1.5) * (s.isMist ? 0.72 : 0.88);

        if (alpha < 0.01) { shards.splice(i, 1); continue; }

        if (s.isMist) drawMist(s, alpha);
        else drawCrystal(s, alpha);
      }

      raf = requestAnimationFrame(draw);
    };

    let lastX = -999, lastY = -999;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (dx * dx + dy * dy > 40) {
        spawnAt(e.clientX, e.clientY);
        lastX = e.clientX; lastY = e.clientY;
      }
    };
    const onDown = (e: PointerEvent) => spawnAt(e.clientX, e.clientY, true);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={cvRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 95, pointerEvents: 'none', display: 'block' }}
    />
  );
}
