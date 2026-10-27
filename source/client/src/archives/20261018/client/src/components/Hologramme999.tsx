import { useEffect, useMemo, useRef, useState } from 'react';
import { SPECIALITES, type OffreAnalysee, type Specialite } from '../../../shared/types';
import { playHologramPulseSound } from '../utils/sound';

interface QuantumCube {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  rot: number;
  vRot: number;
  hue: number;
}

interface VortexRay {
  angle: number;
  speed: number;
  radiusInner: number;
  radiusOuter: number;
  twist: number;
  alpha: number;
  hue: number;
  width: number;
}

const FUSION_STEPS = [87, 92, 96, 99, 100] as const;

export function Hologramme999({
  offres,
  ice = false,
  selected,
  onSelect,
}: {
  offres: OffreAnalysee[];
  ice?: boolean;
  selected?: Specialite;
  onSelect: (s: Specialite) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [holoActive, setHoloActive] = useState(true);
  const [fusionIdx, setFusionIdx] = useState(0);
  const fusion = FUSION_STEPS[fusionIdx] ?? 87;
  const freqHz = holoActive ? (fusion === 100 ? 1998 : 999) : 432;

  const categories = useMemo(
    () =>
      SPECIALITES.map((id, i) => ({
        id,
        label: ['Cut-out 2D', 'Layout & Posing', 'Vidéo Mapping'][i] ?? id,
        count: offres.filter((o) => o.analyse.specialites.includes(id)).length,
      })),
    [offres]
  );

  const toggleHologram = () => {
    setHoloActive((prev) => {
      const next = !prev;
      playHologramPulseSound(next ? fusion : 50);
      return next;
    });
  };

  const boostFusion = () => {
    setFusionIdx((prev) => {
      const nextIdx = (prev + 1) % FUSION_STEPS.length;
      const nextVal = FUSION_STEPS[nextIdx] ?? 87;
      playHologramPulseSound(nextVal);
      return nextIdx;
    });
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let W = 0;
    let H = 0;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const parent = cv.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(280, Math.round(parent?.clientWidth || 500));
      H = Math.max(240, Math.round(parent?.clientHeight || 286));
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (cv.parentElement) ro.observe(cv.parentElement);

    // Rayons vectoriels 3D du vortex neural (inspiré de 1.png)
    const RAY_COUNT = 110;
    const rays: VortexRay[] = Array.from({ length: RAY_COUNT }, (_, i) => ({
      angle: (i / RAY_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.08,
      speed: (0.25 + Math.random() * 0.65) * (i % 2 === 0 ? 1 : -0.8),
      radiusInner: 6 + Math.random() * 28,
      radiusOuter: 95 + Math.random() * 145,
      twist: (0.35 + Math.random() * 0.75) * (i % 3 === 0 ? -1 : 1),
      alpha: 0.25 + Math.random() * 0.65,
      hue: ice ? (i % 3 === 0 ? 192 : 182) : i % 4 === 0 ? 188 : 174,
      width: 0.7 + Math.random() * 1.4,
    }));

    // Cubes quantiques 3D flottants (les carrés cyan lumineux de 1.png)
    const CUBE_COUNT = 34;
    const cubes: QuantumCube[] = Array.from({ length: CUBE_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 1.5,
      z: 0.2 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.004,
      vy: (Math.random() - 0.5) * 0.004,
      vz: -0.006 - Math.random() * 0.01,
      size: 4 + (i % 5) * 2.4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      hue: i % 3 === 0 ? 188 : 174,
    }));

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    cv.addEventListener('pointermove', onMove, { passive: true });
    cv.addEventListener('pointerleave', onLeave, { passive: true });

    let t = 0;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const render = () => {
      const speedFactor = (holoActive ? 1.15 : 0.45) * (0.7 + (fusion / 100) * 0.9);
      t += (reduceMotion ? 0 : 0.018) * speedFactor;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      ctx.clearRect(0, 0, W, H);

      // Fond noir profond d'obsidienne / abîme glacé
      const bgGrad = ctx.createRadialGradient(
        W * 0.5 + pointer.x * 18,
        H * 0.48 + pointer.y * 14,
        4,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.72
      );
      if (ice) {
        bgGrad.addColorStop(0, 'rgba(8, 52, 86, 0.95)');
        bgGrad.addColorStop(0.45, 'rgba(4, 22, 44, 0.96)');
        bgGrad.addColorStop(1, 'rgba(2, 8, 18, 0.99)');
      } else {
        bgGrad.addColorStop(0, 'rgba(4, 38, 52, 0.92)');
        bgGrad.addColorStop(0.45, 'rgba(2, 14, 24, 0.96)');
        bgGrad.addColorStop(1, 'rgba(1, 4, 10, 0.99)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const cx = W * 0.5 + pointer.x * 22;
      const cy = H * 0.48 + pointer.y * 16;
      const fusionScale = 0.82 + (fusion / 100) * 0.42;

      // 1. Halo de singularité centrale cyan/turquoise (#00ffe1)
      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 135 * fusionScale);
      coreGlow.addColorStop(0, `rgba(224, 255, 255, ${holoActive ? 0.92 : 0.45})`);
      coreGlow.addColorStop(0.18, `rgba(0, 255, 225, ${holoActive ? 0.65 : 0.28})`);
      coreGlow.addColorStop(0.52, `rgba(14, 165, 233, ${holoActive ? 0.26 : 0.1})`);
      coreGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 135 * fusionScale, 0, Math.PI * 2);
      ctx.fill();

      // 2. Faisceaux vectoriels 3D en vortex (exactement comme 1.png)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const r of rays) {
        const a0 = r.angle + t * r.speed;
        const a1 = a0 + r.twist * (holoActive ? 1.15 : 0.55);
        const rIn = r.radiusInner * (0.7 + 0.3 * Math.sin(t * 1.8 + r.angle));
        const rOut = r.radiusOuter * fusionScale;

        const x0 = cx + Math.cos(a0) * rIn;
        const y0 = cy + Math.sin(a0) * rIn * 0.86;
        const x1 = cx + Math.cos(a1) * rOut;
        const y1 = cy + Math.sin(a1) * rOut * 0.86;

        // Point de contrôle courbé pour l'effet de torsion magnétique 3D
        const aMid = (a0 + a1) * 0.5 + 0.28;
        const rMid = (rIn + rOut) * 0.48;
        const xm = cx + Math.cos(aMid) * rMid;
        const ym = cy + Math.sin(aMid) * rMid * 0.86;

        const rayGrad = ctx.createLinearGradient(x0, y0, x1, y1);
        const alpha = r.alpha * (holoActive ? 0.88 : 0.38);
        rayGrad.addColorStop(0, `hsla(${r.hue}, 100%, 92%, ${alpha})`);
        rayGrad.addColorStop(0.45, `hsla(${r.hue}, 100%, 62%, ${alpha * 0.78})`);
        rayGrad.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(xm, ym, x1, y1);
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = r.width * (fusion >= 96 ? 1.25 : 1);
        ctx.stroke();
      }

      // 3. Anneaux de résonance harmonique 999Hz
      const ringCount = fusion >= 96 ? 5 : 3;
      for (let k = 1; k <= ringCount; k++) {
        const rr = (26 + k * 28) * fusionScale + Math.sin(t * 2.4 - k) * 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * 0.84, t * 0.25 * (k % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 255, 225, ${(0.36 / k) * (holoActive ? 1 : 0.4)})`;
        ctx.lineWidth = 1.1;
        ctx.setLineDash(k % 2 === 0 ? [6, 10] : []);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 4. Cubes quantiques 3D flottants (les carrés lumineux cyan de 1.png)
      for (const c of cubes) {
        c.x += c.vx * speedFactor;
        c.y += c.vy * speedFactor;
        c.z += c.vz * speedFactor;
        c.rot += c.vRot * speedFactor;

        if (c.z <= 0.15) {
          c.z = 1.95;
          c.x = (Math.random() - 0.5) * 2.1;
          c.y = (Math.random() - 0.5) * 1.4;
        }

        const scale = 1 / c.z;
        const sx = cx + c.x * W * 0.36 * scale;
        const sy = cy + c.y * H * 0.36 * scale;
        const sz = Math.min(22, c.size * scale * 0.85);
        const cubeAlpha = Math.min(0.95, (1 - c.z / 2.1) * (holoActive ? 1.1 : 0.55));

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(c.rot);
        ctx.fillStyle = `hsla(${c.hue}, 100%, 66%, ${cubeAlpha * 0.72})`;
        ctx.strokeStyle = `hsla(${c.hue}, 100%, 92%, ${cubeAlpha})`;
        ctx.lineWidth = 1.1;
        ctx.shadowColor = '#00ffe1';
        ctx.shadowBlur = 10;
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
      ctx.restore();

      if (!reduceMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
    };
  }, [holoActive, fusion, ice]);

  return (
    <div className={`hologram-999-stage ${holoActive ? 'is-active' : 'is-standby'} ${ice ? 'is-ice' : ''}`}>
      <canvas ref={canvasRef} aria-hidden="true" />

      {/* Télémétrie HUD en haut à gauche (inspirée directement de 1.png) */}
      <div className="holo-telemetry" aria-live="polite">
        <div>
          <span>PROJECTION :</span> <strong>{holoActive ? (ice ? 'CRISTALLINE' : 'NEURALE') : 'VEILLE'}</strong>
        </div>
        <div>
          <span>FRÉQUENCE :</span> <strong>{freqHz}Hz</strong>
        </div>
        <div>
          <span>FUSION :</span> <strong>{fusion}%</strong>
        </div>
      </div>

      {/* Nœuds de spécialités interactifs en orbite */}
      <div className="orbit-pills-layer holo-pills-layer">
        {categories.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className={`orbit-offer orbit-offer-${i} ${c.id}`}
            aria-pressed={selected === c.id}
            onClick={() => onSelect(c.id)}
          >
            <span className="orbit-dot" />
            <span>
              <small>Vecteur {i + 1}</small>
              <strong>{c.label}</strong>
            </span>
            <b>
              {c.count}
              <span>{c.count > 1 ? 'offres' : 'offre'}</span>
            </b>
          </button>
        ))}
      </div>

      {/* Contrôles HUD en bas (exactement comme 1.png : ACTIVER HOLOGRAMME / AUGMENTER FUSION) */}
      <div className="holo-controls-bar" role="group" aria-label="Contrôles de l’hologramme 999Hz">
        <button
          type="button"
          className={`holo-action-btn ${holoActive ? 'is-engaged' : ''}`}
          aria-pressed={holoActive}
          onClick={toggleHologram}
        >
          {holoActive ? '✦ HOLOGRAMME ACTIF' : 'ACTIVER HOLOGRAMME'}
        </button>
        <button type="button" className="holo-action-btn holo-boost-btn" onClick={boostFusion}>
          AUGMENTER FUSION ({fusion}%)
        </button>
      </div>
    </div>
  );
}
