import { useEffect, useRef } from 'react';

/**
 * NexusCanvas — Immersion Nexus plein écran. Version spectaculaire :
 * - Pluie matricielle (katakana + hex + symboles)
 * - Double hélice ADN numérique sur les côtés
 * - 220 rayons vortex électrique
 * - 60 cubes quantiques 3D
 * - Balayage horizontal (scan beam)
 * - Flux de données binaires
 * - Grille perspective au sol
 * - Réagit au niveau de fusion via CSS var --nexus-fusion
 */

const MATRIX_CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789ABCDEFabcdef∞⬡ΔΩ≡';

interface NRay { angle: number; speed: number; rIn: number; rOut: number; twist: number; alpha: number; hue: number; w: number; }
interface NCube { x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number; rot: number; vRot: number; hue: number; }
interface NParticle { x: number; y: number; vx: number; vy: number; alpha: number; size: number; }
interface MatrixCol { x: number; y: number; speed: number; chars: string[]; alpha: number; }

export function NexusCanvas({ active }: { active: boolean }) {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    let W = 0, H = 0, raf = 0, lastFrame = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      // Décor plein écran : 1× tactile / 1,5× desktop suffit, sans quadrupler
      // le travail de remplissage sur les écrans Retina.
      const dpr = Math.min(window.devicePixelRatio || 1, coarse.matches ? 1 : 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // ── Pluie matricielle ─────────────────────────────────────────────────
    const COL_W = 18;
    const initCols = (): MatrixCol[] => {
      const count = Math.ceil(window.innerWidth / COL_W) + 4;
      return Array.from({ length: count }, (_, i) => ({
        x: i * COL_W + Math.random() * 6,
        y: -(Math.random() * window.innerHeight * 1.5),
        speed: 0.6 + Math.random() * 2.2,
        chars: Array.from({ length: 32 }, () => MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]!),
        alpha: 0.09 + Math.random() * 0.28,
      }));
    };
    let matrixCols = initCols();

    // ── 220 rayons vortex ─────────────────────────────────────────────────
    const RAY_COUNT = 220;
    const rays: NRay[] = Array.from({ length: RAY_COUNT }, (_, i) => ({
      angle: (i / RAY_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.06,
      speed: (0.14 + Math.random() * 0.48) * (i % 2 === 0 ? 1 : -0.72),
      rIn:   0.016 + Math.random() * 0.052,
      rOut:  0.26  + Math.random() * 0.46,
      twist: (0.28 + Math.random() * 0.72) * (i % 3 === 0 ? -1 : 1),
      alpha: 0.20 + Math.random() * 0.62,
      hue:   i % 6 === 0 ? 224 : i % 6 === 1 ? 185 : i % 6 === 2 ? 240 : i % 6 === 3 ? 195 : i % 6 === 4 ? 215 : 200,
      w:     0.5 + Math.random() * 1.2,
    }));

    // ── 60 cubes quantiques ───────────────────────────────────────────────
    const CUBE_COUNT = 60;
    const cubes: NCube[] = Array.from({ length: CUBE_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 1.8,
      z: 0.22 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.003,
      vy: (Math.random() - 0.5) * 0.003,
      vz: -0.005 - Math.random() * 0.009,
      size: 3.5 + (i % 6) * 2.4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.026,
      hue: i % 3 === 0 ? 224 : 185,
    }));

    // ── 140 particules ────────────────────────────────────────────────────
    const PARTICLE_COUNT = 140;
    const particles: NParticle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 1000,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.12 - Math.random() * 0.38,
      alpha: 0.16 + Math.random() * 0.52,
      size: 0.7 + Math.random() * 2.4,
    }));

    const onMove = (e: PointerEvent) => {
      if (coarse.matches || reduced.matches || e.pointerType === 'touch') return;
      pointer.tx = (e.clientX / Math.max(1, W) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, H) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let t = 0;
    let scanY = 0;

    // ── Dessin d'un cube 3D en wireframe ──────────────────────────────────
    const drawCube = (px: number, py: number, s: number, rot: number, hue: number, alpha: number) => {
      const cos = Math.cos(rot) * s;
      const sin = Math.sin(rot) * s;
      const depth = s * 0.40;
      ctx.beginPath();
      ctx.moveTo(px - cos + sin, py - sin - cos * 0.5);
      ctx.lineTo(px + cos + sin, py + sin - cos * 0.5);
      ctx.lineTo(px + cos - sin, py + sin + cos * 0.5);
      ctx.lineTo(px - cos - sin, py - sin + cos * 0.5);
      ctx.closePath();
      ctx.strokeStyle = `hsla(${hue},100%,72%,${alpha})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();
      const corners = [[px + cos + sin, py + sin - cos * 0.5],[px + cos - sin, py + sin + cos * 0.5]] as const;
      for (const [cx2, cy2] of corners) {
        const ox = Math.cos(rot) * s * 0.5 * 0.3;
        ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 + ox, cy2 - depth);
        ctx.strokeStyle = `hsla(${hue},100%,82%,${alpha * 0.5})`; ctx.lineWidth = 0.5; ctx.stroke();
      }
    };

    const render = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      const frozen = reduced.matches;
      const elapsed = lastFrame ? now - lastFrame : 1000 / 60;
      // Horloge physique indépendante du rafraîchissement du moniteur. Le
      // décor tactile dessine au plus à 30 Hz, le desktop à 60 Hz.
      const interval = 1000 / (coarse.matches ? 30 : 60);
      if (!frozen && lastFrame && elapsed < interval - 0.6) {
        raf = requestAnimationFrame(render);
        return;
      }
      lastFrame = now;
      const dt = frozen ? 0 : Math.min(50, elapsed);
      const step = dt / (1000 / 60);
      const damping = 1 - Math.pow(0.94, step);
      t += dt / 1000;
      scanY = (scanY + 1.2 * step) % (H + 80);
      pointer.x += (pointer.tx - pointer.x) * damping;
      pointer.y += (pointer.ty - pointer.y) * damping;

      // Lire le niveau de fusion depuis la variable CSS (mise à jour par Hologramme999)
      const rawFusion = parseFloat(document.documentElement.style.getPropertyValue('--nexus-fusion') || '87');
      const fusion = isFinite(rawFusion) ? rawFusion : 87;
      const chaos = Math.min(1, Math.max(0, (fusion - 100) / 899));

      ctx.clearRect(0, 0, W, H);

      const cx = W * 0.5 + pointer.x * 30;
      const cy = H * 0.44 + pointer.y * 22;
      const minDim = Math.min(W, H);

      // ── Fond ─────────────────────────────────────────────────────────────
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.85);
      const bgR = Math.round(2 + chaos * 8);
      const bgG = Math.round(6 + chaos * 4);
      bgGrad.addColorStop(0,    `rgba(${bgR},${bgG},32,0.97)`);
      bgGrad.addColorStop(0.42, 'rgba(1,4,16,0.99)');
      bgGrad.addColorStop(1,    'rgba(0,1,8,1)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // ── Pluie matricielle ─────────────────────────────────────────────────
      const matFontSize = 14;
      ctx.font = `${matFontSize}px monospace`;
      for (const col of matrixCols) {
        col.y += col.speed * (1 + chaos * 1.5) * step;
        if (col.y > H + col.chars.length * matFontSize * 1.2) {
          col.y = -col.chars.length * matFontSize - Math.random() * 600;
          col.x = Math.random() * W;
          col.chars = col.chars.map(() => MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]!);
        }
        for (let ci = 0; ci < col.chars.length; ci++) {
          const fy = col.y + ci * matFontSize * 1.12;
          if (fy < -matFontSize || fy > H + matFontSize) continue;
          const fadeRatio = ci / col.chars.length;
          const al = col.alpha * fadeRatio * (1 + chaos * 0.6);
          if (ci === col.chars.length - 1) {
            ctx.fillStyle = `rgba(200,235,255,${Math.min(1, al * 3)})`;
          } else if (ci >= col.chars.length - 3) {
            const chaosFlamHue = chaos > 0.3 ? Math.round(280 + chaos * 80) % 360 : 224;
            ctx.fillStyle = `hsla(${chaosFlamHue},100%,85%,${Math.min(1, al * 2)})`;
          } else {
            ctx.fillStyle = `hsla(224,100%,62%,${al})`;
          }
          ctx.fillText(col.chars[ci]!, col.x, fy);
          if (Math.random() < (0.003 + chaos * 0.006) * step) col.chars[ci] = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]!;
        }
      }

      // ── Grille perspective au sol ─────────────────────────────────────────
      const VP = { x: cx, y: H * 0.38 };
      ctx.save();
      ctx.globalAlpha = 0.08 + 0.04 * Math.sin(t * 0.38) + chaos * 0.06;
      ctx.strokeStyle = '#4585ff';
      ctx.lineWidth = 0.7;
      for (let gx2 = -14; gx2 <= 14; gx2++) {
        const wx = W * 0.5 + gx2 * 76;
        ctx.beginPath(); ctx.moveTo(VP.x, VP.y); ctx.lineTo(wx, H * 1.06); ctx.stroke();
      }
      const gridY0 = H * 0.62;
      for (let gy = 0; gy <= 10; gy++) {
        const fy = gridY0 + gy * (H * 0.054);
        const t2 = (fy - VP.y) / (H * 1.06 - VP.y);
        const lx = VP.x + (W * -0.55 - VP.x) * t2;
        const rx = VP.x + (W * 1.55 - VP.x) * t2;
        ctx.beginPath(); ctx.moveTo(lx, fy); ctx.lineTo(rx, fy); ctx.stroke();
      }
      ctx.restore();

      // ── Scan beam horizontal ──────────────────────────────────────────────
      ctx.save();
      const beamAlpha = 0.15 + chaos * 0.22;
      const beamGrad = ctx.createLinearGradient(0, scanY - 4, 0, scanY + 4);
      beamGrad.addColorStop(0, 'transparent');
      beamGrad.addColorStop(0.5, `hsla(220,100%,72%,${beamAlpha})`);
      beamGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, scanY - 4, W, 8);
      ctx.globalAlpha = 0.04 + chaos * 0.06;
      ctx.fillStyle = '#4585ff';
      ctx.fillRect(0, scanY - 24, W, 48);
      ctx.restore();

      // ── Halo central ─────────────────────────────────────────────────────
      const coreR = minDim * 0.24;
      const coreHue = chaos > 0.3 ? Math.round(260 + chaos * 100) % 360 : 224;
      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      coreGlow.addColorStop(0,    `rgba(180,210,255,${0.88 + chaos * 0.12})`);
      coreGlow.addColorStop(0.14, `hsla(${coreHue},100%,65%,${0.55 + chaos * 0.38})`);
      coreGlow.addColorStop(0.44, `rgba(0,255,220,${0.18 + chaos * 0.32})`);
      coreGlow.addColorStop(1,    'transparent');
      ctx.fillStyle = coreGlow;
      ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill();

      // ── Rayons vortex ─────────────────────────────────────────────────────
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const r of rays) {
        const chaosShift = chaos * (Math.sin(t * 1.8 + r.angle) * 70 + 90);
        const rayHue = Math.round(r.hue + chaosShift) % 360;
        const a0 = r.angle + t * r.speed * (1 + chaos * 2.4);
        const a1 = a0 + r.twist;
        const rIn  = r.rIn  * minDim * (0.70 + 0.30 * Math.sin(t * 1.55 + r.angle));
        const rOut = r.rOut * minDim * (1 + chaos * 0.45);
        const x0 = cx + Math.cos(a0) * rIn;
        const y0 = cy + Math.sin(a0) * rIn * 0.86;
        const x1 = cx + Math.cos(a1) * rOut;
        const y1 = cy + Math.sin(a1) * rOut * 0.86;
        const aMid = (a0 + a1) * 0.5 + 0.24;
        const rMid = (rIn + rOut) * 0.46;
        const xm = cx + Math.cos(aMid) * rMid;
        const ym = cy + Math.sin(aMid) * rMid * 0.86;
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        const al = Math.min(1, r.alpha * (1 + chaos * 0.6));
        g.addColorStop(0,   `hsla(${rayHue},100%,92%,${al})`);
        g.addColorStop(0.42, `hsla(${rayHue},100%,64%,${al * 0.72})`);
        g.addColorStop(1,    'transparent');
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xm, ym, x1, y1);
        ctx.strokeStyle = g; ctx.lineWidth = r.w * (1 + chaos * 1.4); ctx.stroke();
      }
      ctx.restore();

      // ── Hélices ADN numériques (côté gauche & droit) ──────────────────────
      ctx.save();
      const helixAmp = 52 + chaos * 36;
      for (let side = -1; side <= 1; side += 2) {
        const hxBase = cx + side * (W * 0.34 + pointer.x * 14);
        for (let hy = 0; hy < H; hy += 5) {
          const phase = (hy / H) * Math.PI * 9 + t * 1.1;
          const s1x = hxBase + Math.cos(phase) * helixAmp;
          const s2x = hxBase - Math.cos(phase) * helixAmp;
          const al = (0.10 + 0.07 * Math.sin(phase)) * (1 + chaos * 0.5);
          ctx.fillStyle = `hsla(224,100%,72%,${al})`;
          ctx.beginPath(); ctx.arc(s1x, hy, 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `hsla(185,100%,72%,${al})`;
          ctx.beginPath(); ctx.arc(s2x, hy, 1.4, 0, Math.PI * 2); ctx.fill();
          if (hy % 24 < 5) {
            ctx.strokeStyle = `hsla(${200 + Math.sin(phase) * 22 | 0},80%,72%,${al * 0.55})`;
            ctx.lineWidth = 0.65;
            ctx.beginPath(); ctx.moveTo(s1x, hy); ctx.lineTo(s2x, hy); ctx.stroke();
          }
        }
      }
      ctx.restore();

      // ── Anneaux de résonance ──────────────────────────────────────────────
      const ringCount = chaos > 0.55 ? 10 : chaos > 0.25 ? 7 : 5;
      for (let k = 1; k <= ringCount; k++) {
        const rr = (minDim * (0.055 + k * 0.058)) + Math.sin(t * 2.2 - k * 0.8) * minDim * 0.012;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * 0.84, t * 0.22 * (k % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
        const ringHue = chaos > 0.2 ? Math.round(224 + chaos * k * 22) % 360 : 224;
        ctx.strokeStyle = `hsla(${ringHue},100%,${70 + chaos * 22 | 0}%,${Math.min(1, (0.38 / k) + chaos * 0.12)})`;
        ctx.lineWidth = 1.0 + chaos * k * 0.35;
        ctx.setLineDash(k % 2 === 0 ? [5, 9] : []);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // ── Cubes quantiques 3D ───────────────────────────────────────────────
      for (const c of cubes) {
        c.x += c.vx * step; c.y += c.vy * step; c.z += c.vz * step; c.rot += c.vRot * step;
        if (c.z <= 0.05 || Math.abs(c.x) > 2.5 || Math.abs(c.y) > 2.5) {
          c.x = (Math.random() - 0.5) * 2.2; c.y = (Math.random() - 0.5) * 1.8; c.z = 1.8 + Math.random() * 0.4;
        }
        const fov = minDim * 0.9;
        const pz = Math.max(0.05, c.z);
        const px = cx + (c.x * fov) / pz;
        const py = cy + (c.y * fov * 0.8) / pz;
        const ps = (c.size * fov * 0.012) / pz;
        if (px < -60 || px > W + 60 || py < -60 || py > H + 60) continue;
        const alpha = Math.min(0.88, 0.32 + (1.5 - pz) * 0.38);
        const cubeHue = Math.round(c.hue + chaos * 85) % 360;
        drawCube(px, py, ps, c.rot, cubeHue, alpha);
      }

      // ── Particules digitales ──────────────────────────────────────────────
      for (const p of particles) {
        p.x += p.vx * step; p.y += p.vy * step;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10 || p.x > W + 10) p.x = Math.random() * W;
        const pHue = chaos > 0.28 ? Math.round(224 + chaos * 90 * Math.sin(p.x * 0.01)) % 360 : 224;
        ctx.save();
        ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(t * 3.1 + p.x * 0.01));
        ctx.fillStyle = `hsl(${pHue},100%,72%)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // ── Glitch scan bars au chaos ─────────────────────────────────────────
      if (chaos > 0.05 && !frozen) {
        const barN = Math.floor(chaos * 9);
        for (let gb = 0; gb < barN; gb++) {
          if (Math.random() < 0.18 * chaos) {
            const barY = Math.random() * H;
            const barH2 = 1 + Math.random() * 14 * chaos;
            ctx.fillStyle = `rgba(${Math.floor(chaos * 90)},${Math.floor(200 * (1 - chaos))},255,${0.07 + chaos * 0.14})`;
            ctx.fillRect(0, barY, W, barH2);
          }
        }
      }

      // ── Flash blanc brèche ────────────────────────────────────────────────
      if (!frozen && chaos > 0.44 && Math.random() < chaos * chaos * 0.05) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.24 * chaos})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // ── Labels orbitaux ───────────────────────────────────────────────────
      const labelR = minDim * 0.32;
      const labels = ['999Hz', 'NEXUS', '∞', '⬡', 'KAMI', 'Δ'];
      ctx.save();
      ctx.font = `${Math.max(9, minDim * 0.013)}px "Space Grotesk", monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      labels.forEach((lb, i) => {
        const a = (i / labels.length) * Math.PI * 2 + t * 0.08;
        const lx = cx + Math.cos(a) * labelR;
        const ly = cy + Math.sin(a) * labelR * 0.86;
        const al = 0.20 + 0.18 * Math.sin(t * 1.4 + i) + chaos * 0.28;
        ctx.globalAlpha = Math.min(1, al);
        ctx.fillStyle = i % 3 === 0 ? '#4585ff' : i % 3 === 1 ? '#00ffe1' : `hsl(${Math.round(280 + chaos * 80) % 360},100%,72%)`;
        ctx.fillText(lb, lx, ly);
      });
      ctx.restore();

      // En mouvement réduit, une seule pose subsiste. Aucun RAF récurrent.
      if (!frozen) raf = requestAnimationFrame(render);
    };

    const activity = () => {
      cancelAnimationFrame(raf); raf = 0; lastFrame = 0;
      if (reduced.matches || coarse.matches) pointer.x = pointer.y = pointer.tx = pointer.ty = 0;
      if (!document.hidden) raf = requestAnimationFrame(render);
    };
    const resized = () => { resize(); matrixCols = initCols(); activity(); };
    window.addEventListener('resize', resized);
    document.addEventListener('visibilitychange', activity);
    reduced.addEventListener('change', activity);
    coarse.addEventListener('change', resized);
    activity();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resized);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', activity);
      reduced.removeEventListener('change', activity);
      coarse.removeEventListener('change', resized);
      matrixCols = [];
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={cvRef}
      data-nexus="background"
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none', display: 'block' }}
    />
  );
}
