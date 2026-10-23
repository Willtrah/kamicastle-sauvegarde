import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SPECIALITES, type OffreAnalysee, type Specialite } from '../../../shared/types';
import { playHologramPulseSound } from '../utils/sound';
import { InterrupteurMode } from './Modes';
import { Planete } from './Planete';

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
  // L'hologramme démarre éteint : c'est la personne qui le projette.
  const [holoActive, setHoloActive] = useState(false);

  // ── Fusion continue — aucune limite supérieure ────────────────────────────
  const fusionRef = useRef(87); // valeur réelle (lue par le canvas chaque frame)
  const [fusionDisplay, setFusionDisplay] = useState(87); // état React pour l'UI
  const fusion = fusionDisplay; // alias de lisibilité

  // Mécanisme de maintien avec accélération exponentielle
  const holdRef = useRef<{ dir: 1 | -1; startMs: number; rafId: number } | null>(null);
  const lastSyncRef = useRef(0);
  const [holding, setHolding] = useState<1 | -1 | 0>(0);

  const startHold = useCallback((dir: 1 | -1) => {
    if (holdRef.current) cancelAnimationFrame(holdRef.current.rafId);
    setHolding(dir);
    const startMs = performance.now();
    let lastMs = startMs;

    const tick = (now: number) => {
      const elapsed = (now - startMs) / 1000;          // secondes tenues
      const dt = Math.min(0.05, (now - lastMs) / 1000); // dt capé à 50ms
      lastMs = now;

      // Exponentielle lisible : 30 %/s dès le départ (le compteur bouge tout de suite),
      // puis ×e toutes les ~1,8 s — ~999 Hz (100 %) en moins d'une seconde, 1 000 % en ~5 s.
      // Même courbe en réduction, bornée à 0.
      const rate = 30 * Math.exp(0.55 * elapsed) * dt * dir;
      fusionRef.current = Math.max(0, fusionRef.current + rate);

      // Sync UI ~12fps max pour éviter trop de re-renders
      if (now - lastSyncRef.current > 80) {
        setFusionDisplay(fusionRef.current);
        lastSyncRef.current = now;
      }

      const h = holdRef.current;
      if (h) h.rafId = requestAnimationFrame(tick);
    };

    holdRef.current = { dir, startMs, rafId: requestAnimationFrame(tick) };
    playHologramPulseSound(fusionRef.current);
  }, []);

  const stopHold = useCallback(() => {
    if (holdRef.current) {
      cancelAnimationFrame(holdRef.current.rafId);
      holdRef.current = null;
    }
    setHolding(0);
    setFusionDisplay(fusionRef.current); // sync finale
  }, []);

  // Cleanup au démontage
  useEffect(() => () => { if (holdRef.current) cancelAnimationFrame(holdRef.current.rafId); }, []);

  // ── Étiquettes évolutives (sans plafond à 999) ────────────────────────────
  const freqHz = holoActive ? Math.round(fusion * 9.99) : 432;
  const freqLabel = freqHz >= 99_900 ? '∞ Hz' : `${freqHz.toLocaleString('fr-FR')} Hz`;

  const projectionLabel = !holoActive ? 'VEILLE'
    : fusion >= 9999 ? '☠ OMEGA TERMINAL'
    : fusion >= 4999 ? '∞ TRANSCENDANCE'
    : fusion >= 1999 ? 'ÉTERNITÉ NOIRE'
    : fusion >= 999  ? '⚠ SINGULARITÉ'
    : fusion >= 777  ? 'RUPTURE DIM.'
    : fusion >= 500  ? 'BRÈCHE QUANTIQUE'
    : fusion >= 333  ? 'SURCHARGE CRITIQUE'
    : fusion >= 200  ? 'INSTABILITÉ'
    : fusion >= 125  ? 'SURCHARGE'
    : ice ? 'CRISTALLINE' : 'NEURALE';

  // ── Synchronisation globale (canvas NexusCanvas + effets CSS) ─────────────
  useEffect(() => {
    const level = fusion >= 4999 ? 'transcendance'
      : fusion >= 1999 ? 'eternite'
      : fusion >= 999  ? 'singularite'
      : fusion >= 500  ? 'breche'
      : fusion >= 200  ? 'critique'
      : fusion >= 125  ? 'surcharge'
      : 'normal';
    document.documentElement.style.setProperty('--nexus-fusion', String(Math.round(fusion)));
    document.documentElement.dataset.fusionLevel = level;
    return () => {
      document.documentElement.style.removeProperty('--nexus-fusion');
      delete document.documentElement.dataset.fusionLevel;
    };
  }, [fusion]);

  // ── Catégories avec vraies annonces ───────────────────────────────────────
  const [expandedSpec, setExpandedSpec] = useState<Specialite | null>(null);

  const categories = useMemo(
    () =>
      SPECIALITES.map((id, i) => ({
        id,
        label: ['Cut-out 2D', 'Layout & Posing', 'Vidéo Mapping'][i] ?? id,
        offres: offres.filter((o) => o.analyse.specialites.includes(id)),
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

  const handlePillClick = (id: Specialite) => {
    setExpandedSpec((prev) => (prev === id ? null : id));
    onSelect(id);
  };

  // ── Canvas holographique ───────────────────────────────────────────────────
  // fusionRef est lu directement dans chaque frame — pas dans les deps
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

    // Pulses de clic (feedback visuel)
    const clickPulses: { x: number; y: number; born: number; boost: number }[] = [];

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    };
    const onLeave = () => { pointer.tx = 0; pointer.ty = 0; };

    // Clic sur le canvas = impulsion de fusion proportionnelle à la proximité du centre
    const onClick = (e: MouseEvent) => {
      const r = cv.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      const dx = nx - 0.5;
      const dy = ny - 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy); // 0 = centre, ~0.7 = coin
      const boost = Math.max(1, Math.round(20 * (1 - dist * 1.5)));
      fusionRef.current = Math.max(0, fusionRef.current + boost);
      setFusionDisplay(fusionRef.current);
      clickPulses.push({ x: e.clientX - r.left, y: e.clientY - r.top, born: t, boost });
      playHologramPulseSound(fusionRef.current);
    };

    cv.addEventListener('pointermove', onMove, { passive: true });
    cv.addEventListener('pointerleave', onLeave, { passive: true });
    cv.addEventListener('click', onClick);

    let t = 0;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const render = () => {
      // Lire la fusion depuis le ref — toujours à jour sans re-render canvas
      const fusion = fusionRef.current;
      const chaos = Math.min(1, Math.max(0, (fusion - 100) / 899));
      const rawSpeed = (holoActive ? 1.15 : 0.45) * (0.7 + (fusion / 100) * 0.9);
      const speedFactor = fusion <= 100 ? rawSpeed : Math.min(18, rawSpeed);
      t += (reduceMotion ? 0 : 0.018) * speedFactor;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      ctx.clearRect(0, 0, W, H);

      const bgGrad = ctx.createRadialGradient(
        W * 0.5 + pointer.x * 18, H * 0.48 + pointer.y * 14, 4,
        W * 0.5, H * 0.5, Math.max(W, H) * 0.72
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
      const fusionScale = Math.min(2.8, 0.82 + (Math.min(fusion, 280) / 100) * 0.42);

      // 1. Halo de singularité
      const coreR1 = Math.floor(224 + chaos * 31);
      const coreG1 = Math.floor(255 * (1 - chaos * 0.85));
      const coreB1 = Math.floor(255 * (1 - chaos * 0.2));
      const coreR2 = chaos > 0.5 ? Math.floor(200 + chaos * 55) : 0;
      const coreG2 = chaos > 0.5 ? Math.floor(50 * (1 - chaos)) : 255;
      const coreB2 = chaos > 0.5 ? Math.floor(255 * (0.4 + chaos * 0.6)) : 225;
      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 135 * fusionScale);
      coreGlow.addColorStop(0, `rgba(${coreR1},${coreG1},${coreB1},${holoActive ? 0.92 + chaos * 0.08 : 0.45})`);
      coreGlow.addColorStop(0.18, `rgba(${coreR2},${coreG2},${coreB2},${holoActive ? 0.65 + chaos * 0.3 : 0.28})`);
      coreGlow.addColorStop(0.52, `rgba(14, 165, 233, ${holoActive ? 0.26 + chaos * 0.4 : 0.1})`);
      coreGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 135 * fusionScale, 0, Math.PI * 2);
      ctx.fill();

      // 2. Faisceaux vectoriels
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
        const aMid = (a0 + a1) * 0.5 + 0.28;
        const rMid = (rIn + rOut) * 0.48;
        const xm = cx + Math.cos(aMid) * rMid;
        const ym = cy + Math.sin(aMid) * rMid * 0.86;
        const chaosHueShift = chaos * (Math.sin(t * 1.8 + r.angle * 2) * 60 + 80);
        const rayHue = Math.round(r.hue + chaosHueShift) % 360;
        const alpha = Math.min(1, r.alpha * (holoActive ? 0.88 : 0.38) * (1 + chaos));
        const rayLightness = Math.round(62 + chaos * 30);
        const rayGrad = ctx.createLinearGradient(x0, y0, x1, y1);
        rayGrad.addColorStop(0, `hsla(${rayHue}, ${100}%, ${Math.round(92 + chaos * 8)}%, ${alpha})`);
        rayGrad.addColorStop(0.45, `hsla(${rayHue}, 100%, ${rayLightness}%, ${alpha * 0.78})`);
        rayGrad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(xm, ym, x1, y1);
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = r.width * (fusion >= 96 ? 1.25 : 1) * (1 + chaos * 1.5);
        ctx.stroke();
      }

      // Glitch scan bars
      if (chaos > 0.05 && !reduceMotion) {
        const barCount = Math.floor(chaos * 6);
        for (let gb = 0; gb < barCount; gb++) {
          if (Math.random() < 0.22 * chaos) {
            const barY = Math.random() * H;
            const barH2 = 1 + Math.random() * Math.max(1, 12 * chaos);
            const r2 = chaos > 0.6 ? Math.floor(Math.random() * 256) : 0;
            const g2 = chaos > 0.6 ? Math.floor(Math.random() * 256) : Math.floor(255 * (1 - chaos));
            const b2 = Math.floor(180 + chaos * 75);
            ctx.fillStyle = `rgba(${r2},${g2},${b2},${0.08 + chaos * 0.18})`;
            ctx.fillRect(0, barY, W, barH2);
          }
        }
      }

      // Flash de rupture
      if (chaos > 0.44 && Math.random() < chaos * chaos * 0.04) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.22 * chaos})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // 3. Anneaux de résonance
      const ringCount = fusion >= 1999 ? 16 : fusion >= 999 ? 12 : fusion >= 500 ? 9 : fusion >= 200 ? 7 : fusion >= 96 ? 5 : 3;
      for (let k = 1; k <= ringCount; k++) {
        const rr = (26 + k * 28) * fusionScale + Math.sin(t * 2.4 - k) * 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * 0.84, t * 0.25 * (k % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
        const ringHue = chaos > 0.2 ? Math.round(182 + chaos * k * 18) % 360 : 182;
        ctx.strokeStyle = `hsla(${ringHue}, 100%, ${Math.round(72 + chaos * 28)}%, ${Math.min(1, (0.36 / k) * (holoActive ? 1 + chaos : 0.4))})`;
        ctx.lineWidth = 1.1 + chaos * k * 0.4;
        ctx.setLineDash(k % 2 === 0 ? [6, 10] : []);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 4. Cubes quantiques
      for (const c of cubes) {
        c.x += c.vx * speedFactor;
        c.y += c.vy * speedFactor;
        c.z += c.vz * speedFactor;
        c.rot += c.vRot * speedFactor;
        if (c.z <= 0.15) { c.z = 1.95; c.x = (Math.random() - 0.5) * 2.1; c.y = (Math.random() - 0.5) * 1.4; }
        const scale = 1 / c.z;
        const sx = cx + c.x * W * 0.36 * scale;
        const sy = cy + c.y * H * 0.36 * scale;
        const sz = Math.min(22, c.size * scale * 0.85);
        const cubeAlpha = Math.min(0.95, (1 - c.z / 2.1) * (holoActive ? 1.1 : 0.55));
        const cubeHue = chaos > 0 ? Math.round(c.hue + chaos * Math.sin(t + c.rot) * 120) % 360 : c.hue;
        const cubeLight = Math.round(66 + chaos * 30);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(c.rot + chaos * Math.sin(t * 3 + c.x) * 0.5);
        ctx.fillStyle = `hsla(${cubeHue}, 100%, ${cubeLight}%, ${cubeAlpha * (0.72 + chaos * 0.28)})`;
        ctx.strokeStyle = `hsla(${cubeHue}, 100%, ${Math.round(92 + chaos * 8)}%, ${Math.min(1, cubeAlpha + chaos * 0.3)})`;
        ctx.lineWidth = 1.1 + chaos * 1.4;
        ctx.shadowColor = chaos > 0.3 ? `hsl(${cubeHue},100%,72%)` : '#00ffe1';
        ctx.shadowBlur = Math.min(40, 10 + chaos * 30);
        const szScaled = sz * (1 + chaos * 0.6);
        ctx.fillRect(-szScaled * 0.5, -szScaled * 0.5, szScaled, szScaled);
        ctx.strokeRect(-szScaled * 0.5, -szScaled * 0.5, szScaled, szScaled);
        if (chaos > 0.22) {
          const ghostOff = chaos * szScaled * 0.3;
          ctx.globalAlpha = chaos * 0.28;
          ctx.strokeStyle = `hsla(${(cubeHue + 120) % 360}, 100%, 82%, 1)`;
          ctx.strokeRect(-szScaled * 0.5 + ghostOff, -szScaled * 0.5 - ghostOff, szScaled, szScaled);
        }
        ctx.restore();
      }
      ctx.restore();

      // 5. Nœuds de fusion interactifs — apparaissent à partir de 200%
      if (fusion >= 200 && holoActive) {
        const nodeCount = Math.min(8, Math.floor((fusion - 200) / 100) + 2);
        for (let n = 0; n < nodeCount; n++) {
          const angle = (n / nodeCount) * Math.PI * 2 + t * 0.18;
          const nodeR = (70 + 25 * Math.sin(t * 0.7 + n)) * fusionScale;
          const nx = cx + Math.cos(angle) * nodeR;
          const ny = cy + Math.sin(angle) * nodeR * 0.84;
          const nodeHue = Math.round(182 + chaos * n * 40 + t * 10) % 360;
          const pulse = 0.65 + 0.35 * Math.sin(t * 2.2 + n * 1.4);
          ctx.save();
          ctx.beginPath();
          ctx.arc(nx, ny, 5 * pulse * (1 + chaos * 0.5), 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${nodeHue}, 100%, 72%, ${0.8 * pulse})`;
          ctx.shadowColor = `hsl(${nodeHue}, 100%, 72%)`;
          ctx.shadowBlur = 12 * pulse;
          ctx.fill();
          // Anneau autour du nœud
          ctx.beginPath();
          ctx.arc(nx, ny, 9 * pulse, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${nodeHue}, 100%, 82%, ${0.4 * pulse})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. Pulses de clic — feedback visuel
      for (let p = clickPulses.length - 1; p >= 0; p--) {
        const pulse = clickPulses[p];
        if (!pulse) continue;
        const elapsed = t - pulse.born;
        if (elapsed > 1.8) { clickPulses.splice(p, 1); continue; }
        const pr = elapsed * 55 + 5;
        const pa = Math.max(0, 1 - elapsed / 1.8);
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, pr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 255, 225, ${pa * 0.9})`;
        ctx.lineWidth = 2.5 * pa;
        ctx.stroke();
        if (pa > 0.5) {
          ctx.beginPath();
          ctx.arc(pulse.x, pulse.y, pr * 0.4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(180, 255, 255, ${pa * 0.5})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (!reduceMotion) raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
      cv.removeEventListener('click', onClick);
    };
  // fusion n'est PAS dans les deps — lu depuis fusionRef chaque frame
  }, [holoActive, ice]);

  // ── Rendu ─────────────────────────────────────────────────────────────────
  const fusionClass = fusion >= 4999 ? 'holo-transcendance'
    : fusion >= 1999 ? 'holo-eternite'
    : fusion >= 999  ? 'holo-singularity'
    : fusion >= 500  ? 'holo-breach'
    : fusion >= 200  ? 'holo-critical'
    : '';

  return (
    <div className="holo-cadre">
      <div className={`hologram-999-stage ${holoActive ? 'is-active' : 'is-standby'} ${ice ? 'is-ice' : ''}`}>
        <div className="holo-principal">
          <canvas ref={canvasRef} aria-hidden="true" />

          {/* Télémétrie HUD */}
          <div className="holo-telemetry" aria-live="polite">
            <div><span>PROJECTION :</span> <strong>{projectionLabel}</strong></div>
            <div><span>FRÉQUENCE :</span> <strong>{freqLabel}</strong></div>
            <div>
              <span>FUSION :</span>{' '}
              <strong className={fusionClass}>{Math.round(fusion)}%</strong>
            </div>
          </div>

          {!holoActive && <p className="holo-veille">Hologramme en veille<small>Passe l’interrupteur sur ON pour le projeter.</small></p>}

          {/* Contrôles HUD */}
          <div className="holo-controls-bar" role="group" aria-label="Contrôles de l’hologramme">
            <InterrupteurMode titre="Hologramme" variante="holo" compact etat={holoActive} onChange={toggleHologram} />
            <div className="holo-fusion-ligne">
            <button
              type="button"
              className={`holo-action-btn holo-hold-minus ${holding === -1 ? 'is-holding' : ''}`}
              onPointerDown={() => startHold(-1)}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              aria-label="Réduire la fusion"
            >
              − FUSION
            </button>
            <span className={`holo-fusion-badge ${fusionClass}`}>
              {Math.round(fusion)}% · {freqLabel}
              {holding !== 0 && <span className="holo-fusion-arrow">{holding === 1 ? ' ▲' : ' ▼'}</span>}
            </span>
            <button
              type="button"
              className={`holo-action-btn holo-hold-plus ${holding === 1 ? 'is-holding' : ''}`}
              onPointerDown={() => startHold(1)}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              aria-label="Augmenter la fusion"
            >
              FUSION +
            </button>
            </div>
          </div>
        </div>

        {/* La planète, à côté de l'hologramme */}
        <aside className="holo-planete" aria-label="La planète des offres">
          <Planete variante="mini" offres={offres} ice={ice} selected={selected} onSelect={onSelect} />
          <ul className="holo-disciplines">
            {categories.map((c, i) => (
              <li key={c.id} className={`${selected === c.id ? 'est-actif' : ''}${expandedSpec === c.id ? ' est-ouvert' : ''}`}>
                <button type="button" aria-pressed={selected === c.id} aria-expanded={expandedSpec === c.id} onClick={() => handlePillClick(c.id)}>
                  <i style={{ background: ['#f2d49c', '#38bdf9', '#f55c94'][i] }} />
                  <span>{c.label}</span>
                  <b>{c.offres.length}</b>
                </button>
                {expandedSpec === c.id && c.offres.length > 0 && (
                  <ul className="holo-offres">
                    {c.offres.slice(0, 4).map(o => (
                      <li key={o.id}><a href={`#offre/${o.id}`}><strong>{o.entreprise.replace(/s*(fictif)/gi, '')}</strong><small>{o.titre.replace(/^[EXEMPLE]s*/i, '')}</small></a></li>
                    ))}
                    {c.offres.length > 4 && <li className="holo-offres-plus"><a href="#offres">+ {c.offres.length - 4} autres</a></li>}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
