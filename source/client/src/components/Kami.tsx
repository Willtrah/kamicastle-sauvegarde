import { useEffect, useRef, useState } from 'react';
import { cadenceToile } from '../utils/cadence-toile';
import { niveauGraphique } from '../utils/sobriete';
import type { OffreAnalysee } from '../../../shared/types';

/** Définition de la toile de l'astrolabe : 2 pixels par point sur ordinateur, 1,5 sur téléphone (sobriété). */
const ECHELLE_ASTROLABE = niveauGraphique() === 'riche' ? 2 : 1.5;

const ETOILES_ORBITALES = [
  { x: 16, y: 14, z: 28, angle: -38 },
  { x: 84, y: 14, z: 32, angle: 38 },
  { x: 16, y: 84, z: 24, angle: -142 },
  { x: 84, y: 84, z: 30, angle: 142 },
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotate3D(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;
  // Rotate Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = p.x * cosY + z1 * sinY;
  const z2 = -p.x * sinY + z1 * cosY;
  // Rotate Z
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;
  return { x: x3, y: y3, z: z2 };
}

function project3D(p: Vec3, cx: number, cy: number, fov = 420) {
  const scale = fov / Math.max(120, fov - p.z);
  return {
    x: cx + p.x * scale,
    y: cy + p.y * scale,
    z: p.z,
    scale,
  };
}

const ANNEAUX_ARMILLAIRES = [
  { radius: 104, rx0: 0.58, ry0: -0.32, rz0: 0.12, vx: 0.22, vy: 0.38, vz: -0.15, color: '#F7DFA8', glow: 'rgba(247,223,168,0.55)', width: 2.2, ticks: 36, dashed: false },
  { radius: 91,  rx0: -0.72, ry0: 0.48, rz0: -0.25, vx: -0.31, vy: 0.26, vz: 0.42, color: '#38BDF8', glow: 'rgba(56,189,248,0.55)', width: 1.8, ticks: 24, dashed: false },
  { radius: 78,  rx0: 1.05, ry0: 0.22, rz0: 0.65, vx: 0.45, vy: -0.34, vz: 0.28, color: '#FF4D8D', glow: 'rgba(255,77,141,0.55)', width: 1.65, ticks: 18, dashed: true },
  { radius: 64,  rx0: -0.35, ry0: -0.88, rz0: 0.4, vx: -0.52, vy: -0.41, vz: -0.33, color: '#C084FC', glow: 'rgba(192,132,252,0.5)', width: 1.45, ticks: 12, dashed: false },
  { radius: 48,  rx0: 0.85, ry0: 0.65, rz0: -0.55, vx: 0.68, vy: 0.58, vz: 0.48, color: '#FDE047', glow: 'rgba(253,224,71,0.5)', width: 1.25, ticks: 8, dashed: true },
];

const LUNES_DISCIPLINES = [
  { nom: 'CUT-OUT 2D', radius: 98, speed: 0.82, phase: 0.2, rx: 0.48, ry: -0.28, size: 6.2, core: '#FFFDF9', halo: '#FF4D8D', trail: 'rgba(255,77,141,0.45)' },
  { nom: 'LAYOUT 3D', radius: 82, speed: -1.08, phase: 2.3, rx: -0.64, ry: 0.42, size: 5.4, core: '#E0F2FE', halo: '#38BDF8', trail: 'rgba(56,189,248,0.45)' },
  { nom: 'V-MAPPING', radius: 66, speed: 1.36, phase: 4.2, rx: 0.86, ry: 0.35, size: 5.0, core: '#FAF5FF', halo: '#C084FC', trail: 'rgba(192,132,252,0.45)' },
];

const POUSSIERES_ORBITALES = Array.from({ length: 46 }, (_, i) => ({
  radius: 38 + ((i * 19) % 88),
  theta: (i * 137.5 * Math.PI) / 180,
  phi: ((i * 53) % 180) * (Math.PI / 180) - Math.PI / 2,
  speed: (i % 2 === 0 ? 1 : -1) * (0.18 + (i % 7) * 0.06),
  size: 0.9 + (i % 4) * 0.55,
  hue: i % 3 === 0 ? '#F7DFA8' : i % 3 === 1 ? '#38BDF8' : '#FF4D8D',
}));

function AstrolabeCeleste3D({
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ poseCle, step, gx, gy, cursorAngle, activeIdx, pulse });
  stateRef.current = { poseCle, step, gx, gy, cursorAngle, activeIdx, pulse };

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = cvs.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    let raf = 0;
    const t0 = performance.now();
    const reveil = () => { if (!raf) raf = requestAnimationFrame(dessiner); };
    const cadence = cadenceToile(cvs, 30, reveil);

    const dessiner = (now: number) => {
      raf = 0;
      const etape = cadence.passe(now);
      if (etape === 'dormir') return;
      if (etape === 'attendre') { raf = requestAnimationFrame(dessiner); return; }
      const {
        poseCle: isKey,
        step: st,
        gx: mx,
        gy: my,
        activeIdx: aIdx,
        pulse: isPulse,
      } = stateRef.current;

      const W = cvs.width;
      const H = cvs.height;
      const cx = W * 0.5;
      const cy = H * 0.5;
      const scaleDpi = W / 540;

      const t = (now - t0) * 0.001;
      const progress = Math.min(1, Math.max(0, st / 24));
      const boost = st < 24 ? 2.6 * (1 - progress * 0.65) : isPulse ? 1.85 : 1;
      const tiltX = ((my - 50) / 50) * 0.36;
      const tiltY = ((mx - 50) / 50) * 0.44;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.scale(scaleDpi, scaleDpi);

      const OX = 270;
      const OY = 124;

      // 1. Fond Nébuleuse Volumétrique & Halo Royal
      const bgGrad = ctx.createRadialGradient(
        OX + (mx - 50) * 0.45,
        OY + (my - 50) * 0.35,
        8,
        OX,
        OY,
        245,
      );
      if (isKey) {
        bgGrad.addColorStop(0, 'rgba(72, 18, 68, 0.92)');
        bgGrad.addColorStop(0.36, 'rgba(18, 14, 48, 0.94)');
        bgGrad.addColorStop(0.75, 'rgba(5, 8, 24, 0.97)');
        bgGrad.addColorStop(1, 'rgba(2, 4, 12, 0.99)');
      } else {
        bgGrad.addColorStop(0, 'rgba(14, 38, 78, 0.92)');
        bgGrad.addColorStop(0.36, 'rgba(8, 18, 46, 0.94)');
        bgGrad.addColorStop(0.75, 'rgba(4, 9, 24, 0.97)');
        bgGrad.addColorStop(1, 'rgba(2, 4, 12, 0.99)');
      }
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.roundRect(4, 4, 532, 240, 18);
      ctx.fill();

      // Nébuleuse aurorale tournante en arrière-plan
      for (let i = 0; i < 3; i++) {
        const ang = t * (0.28 + i * 0.11) + i * 2.1;
        const nx = OX + Math.cos(ang) * 42;
        const ny = OY + Math.sin(ang * 1.3) * 22;
        const neb = ctx.createRadialGradient(nx, ny, 2, nx, ny, 118 - i * 16);
        const col =
          i === 0
            ? isKey
              ? 'rgba(255, 77, 141, 0.24)'
              : 'rgba(56, 189, 248, 0.24)'
            : i === 1
              ? 'rgba(247, 223, 168, 0.18)'
              : 'rgba(192, 132, 252, 0.20)';
        neb.addColorStop(0, col);
        neb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = neb;
        ctx.beginPath();
        ctx.arc(nx, ny, 118, 0, Math.PI * 2);
        ctx.fill();
      }

      // Grille équatoriale céleste subtile en perspective
      ctx.save();
      ctx.strokeStyle = isKey ? 'rgba(255, 77, 141, 0.11)' : 'rgba(56, 189, 248, 0.11)';
      ctx.lineWidth = 0.7;
      for (let r = 34; r <= 112; r += 26) {
        ctx.beginPath();
        ctx.ellipse(OX, OY, r * 1.32, r * 0.42, tiltY * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Collecte de toutes les primitives 3D pour tri en profondeur (Painter's Algorithm)
      type DrawCmd = { z: number; draw: () => void };
      const cmds: DrawCmd[] = [];

      // 2. Poussières d'étoiles orbitales 3D
      for (const d of POUSSIERES_ORBITALES) {
        const th = d.theta + t * d.speed * boost;
        const p3: Vec3 = {
          x: d.radius * Math.cos(d.phi) * Math.cos(th),
          y: d.radius * Math.sin(d.phi),
          z: d.radius * Math.cos(d.phi) * Math.sin(th),
        };
        const r3 = rotate3D(p3, tiltX, tiltY, 0);
        const pr = project3D(r3, OX, OY);
        cmds.push({
          z: pr.z,
          draw: () => {
            if (!ctx) return;
            const alpha = Math.max(0.15, Math.min(0.95, (pr.z + 120) / 220));
            ctx.fillStyle = d.hue;
            ctx.globalAlpha = alpha * 0.85;
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, d.size * pr.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          },
        });
      }

      // 3. Les 5 Anneaux Armillaires 3D (découpés en 48 segments triés en Z + graduations)
      const SEGMENTS = 48;
      ANNEAUX_ARMILLAIRES.forEach((ring, rIdx) => {
        const rx = ring.rx0 + t * ring.vx * boost + tiltX;
        const ry = ring.ry0 + t * ring.vy * boost + tiltY;
        const rz = ring.rz0 + t * ring.vz * boost;

        const pts: ReturnType<typeof project3D>[] = [];
        for (let i = 0; i <= SEGMENTS; i++) {
          const a = (i / SEGMENTS) * Math.PI * 2;
          const local: Vec3 = {
            x: Math.cos(a) * ring.radius,
            y: Math.sin(a) * ring.radius,
            z: 0,
          };
          const rot = rotate3D(local, rx, ry, rz);
          pts.push(project3D(rot, OX, OY));
        }

        for (let i = 0; i < SEGMENTS; i++) {
          if (ring.dashed && i % 3 === 1) continue;
          const p1 = pts[i]!;
          const p2 = pts[i + 1]!;
          const zMid = (p1.z + p2.z) * 0.5;
          const depthFactor = Math.max(0.22, Math.min(1, (zMid + 115) / 210));

          cmds.push({
            z: zMid,
            draw: () => {
              if (!ctx) return;
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = ring.color;
              ctx.globalAlpha = depthFactor * (zMid >= 0 ? 0.94 : 0.42);
              ctx.lineWidth = ring.width * ((p1.scale + p2.scale) * 0.5);
              if (zMid > 18) {
                ctx.shadowColor = ring.glow;
                ctx.shadowBlur = 8;
              }
              ctx.stroke();
              ctx.restore();
            },
          });
        }

        // Graduations (ticks) & Joyaux cardinaux sur chaque anneau
        for (let k = 0; k < ring.ticks; k++) {
          const a = (k / ring.ticks) * Math.PI * 2;
          const isCardinal = k % (ring.ticks / 4) === 0;
          const innerR = ring.radius - (isCardinal ? 5.5 : 3);
          const outerR = ring.radius + (isCardinal ? 5.5 : 3);
          const pIn = project3D(
            rotate3D({ x: Math.cos(a) * innerR, y: Math.sin(a) * innerR, z: 0 }, rx, ry, rz),
            OX,
            OY,
          );
          const pOut = project3D(
            rotate3D({ x: Math.cos(a) * outerR, y: Math.sin(a) * outerR, z: 0 }, rx, ry, rz),
            OX,
            OY,
          );
          cmds.push({
            z: pOut.z,
            draw: () => {
              if (!ctx) return;
              const alpha = Math.max(0.2, Math.min(1, (pOut.z + 110) / 210));
              ctx.save();
              ctx.globalAlpha = alpha * (isCardinal ? 0.95 : 0.65);
              ctx.strokeStyle = isCardinal ? '#FFFDF9' : ring.color;
              ctx.lineWidth = isCardinal ? 1.5 : 0.85;
              ctx.beginPath();
              ctx.moveTo(pIn.x, pIn.y);
              ctx.lineTo(pOut.x, pOut.y);
              ctx.stroke();
              if (isCardinal && rIdx < 3) {
                ctx.fillStyle = '#FFFDF9';
                ctx.beginPath();
                ctx.arc(pOut.x, pOut.y, 1.9 * pOut.scale, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            },
          });
        }
      });

      // 4. Lunes des 3 Disciplines (Cut-out 2D, Layout 3D, Video Mapping) + Traînées Cométaires
      LUNES_DISCIPLINES.forEach((lune, lIdx) => {
        const rx = lune.rx + tiltX * 0.9;
        const ry = lune.ry + tiltY * 0.9;
        const headAngle = lune.phase + t * lune.speed * boost;

        // Traînée cométaire en 14 segments
        for (let s = 1; s <= 14; s++) {
          const a1 = headAngle - (s - 1) * 0.09 * Math.sign(lune.speed);
          const a2 = headAngle - s * 0.09 * Math.sign(lune.speed);
          const p1 = project3D(
            rotate3D({ x: Math.cos(a1) * lune.radius, y: Math.sin(a1) * lune.radius, z: 0 }, rx, ry, 0),
            OX,
            OY,
          );
          const p2 = project3D(
            rotate3D({ x: Math.cos(a2) * lune.radius, y: Math.sin(a2) * lune.radius, z: 0 }, rx, ry, 0),
            OX,
            OY,
          );
          cmds.push({
            z: (p1.z + p2.z) * 0.5,
            draw: () => {
              if (!ctx) return;
              ctx.save();
              ctx.strokeStyle = lune.halo;
              ctx.globalAlpha = (1 - s / 15) * 0.72;
              ctx.lineWidth = (1 - s / 16) * 3.4 * p1.scale;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              ctx.restore();
            },
          });
        }

        // Sphère de la lune + étiquette orbitale
        const pos3 = rotate3D(
          { x: Math.cos(headAngle) * lune.radius, y: Math.sin(headAngle) * lune.radius, z: 0 },
          rx,
          ry,
          0,
        );
        const pr = project3D(pos3, OX, OY);
        const isHighlighted = aIdx % 3 === lIdx;

        cmds.push({
          z: pr.z + 2,
          draw: () => {
            if (!ctx) return;
            ctx.save();
            const r = lune.size * pr.scale * (isHighlighted ? 1.22 : 1);
            const haloGrad = ctx.createRadialGradient(pr.x, pr.y, r * 0.2, pr.x, pr.y, r * 3.1);
            haloGrad.addColorStop(0, lune.core);
            haloGrad.addColorStop(0.38, lune.halo);
            haloGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, r * 3.1, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = lune.core;
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, r * 0.78, 0, Math.PI * 2);
            ctx.fill();

            if (pr.z > -35) {
              ctx.font = `700 ${Math.round(7.5 * pr.scale)}px 'Space Grotesk', monospace`;
              ctx.fillStyle = isHighlighted ? '#FFFDF9' : lune.halo;
              ctx.globalAlpha = Math.min(0.95, (pr.z + 80) / 140);
              ctx.fillText(lune.nom, pr.x + r + 4, pr.y + 3);
            }
            ctx.restore();
          },
        });
      });

      // 5. Octaèdre Sacré 3D & Cœur Solaire au centre (Z = 0..±26)
      const coreR = 26 * (0.94 + 0.08 * Math.sin(t * 3.2)) * (isPulse ? 1.14 : 1);
      const octRx = t * 0.75 * boost + tiltX;
      const octRy = -t * 0.95 * boost + tiltY;
      const octRz = t * 0.45;

      const octVerts: Vec3[] = [
        { x: 0, y: -coreR * 1.18, z: 0 },
        { x: 0, y: coreR * 1.18, z: 0 },
        { x: coreR, y: 0, z: 0 },
        { x: -coreR, y: 0, z: 0 },
        { x: 0, y: 0, z: coreR },
        { x: 0, y: 0, z: -coreR },
      ].map((v) => rotate3D(v, octRx, octRy, octRz));

      const octFaces: [number, number, number][] = [
        [0, 2, 4],
        [0, 4, 3],
        [0, 3, 5],
        [0, 5, 2],
        [1, 4, 2],
        [1, 3, 4],
        [1, 5, 3],
        [1, 2, 5],
      ];

      for (const [i0, i1, i2] of octFaces) {
        const v0 = project3D(octVerts[i0]!, OX, OY);
        const v1 = project3D(octVerts[i1]!, OX, OY);
        const v2 = project3D(octVerts[i2]!, OX, OY);
        const zFace = (v0.z + v1.z + v2.z) / 3;

        cmds.push({
          z: zFace,
          draw: () => {
            if (!ctx) return;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(v0.x, v0.y);
            ctx.lineTo(v1.x, v1.y);
            ctx.lineTo(v2.x, v2.y);
            ctx.closePath();
            ctx.fillStyle = isKey
              ? zFace > 0
                ? 'rgba(255, 77, 141, 0.24)'
                : 'rgba(192, 132, 252, 0.12)'
              : zFace > 0
                ? 'rgba(56, 189, 248, 0.24)'
                : 'rgba(247, 223, 168, 0.12)';
            ctx.fill();
            ctx.strokeStyle = zFace > 0 ? '#FFFDF9' : isKey ? '#FF4D8D' : '#38BDF8';
            ctx.globalAlpha = zFace > 0 ? 0.85 : 0.4;
            ctx.lineWidth = zFace > 0 ? 1.25 : 0.75;
            ctx.stroke();
            ctx.restore();
          },
        });
      }

      // Noyau stellaire central (Z = 0)
      cmds.push({
        z: 0,
        draw: () => {
          if (!ctx) return;
          ctx.save();
          const pulseR = 34 + Math.sin(t * 4.5) * 4;
          const sunGrad = ctx.createRadialGradient(OX, OY, 1, OX, OY, pulseR);
          sunGrad.addColorStop(0, '#FFFFFF');
          sunGrad.addColorStop(0.22, '#FFFDF9');
          sunGrad.addColorStop(0.48, isKey ? '#FF4D8D' : '#F7DFA8');
          sunGrad.addColorStop(0.78, isKey ? 'rgba(192,132,252,0.45)' : 'rgba(56,189,248,0.45)');
          sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sunGrad;
          ctx.beginPath();
          ctx.arc(OX, OY, pulseR, 0, Math.PI * 2);
          ctx.fill();

          // Étoile Polaire 8 branches au cœur
          ctx.translate(OX, OY);
          ctx.rotate(t * 0.4);
          ctx.fillStyle = '#FFFDF9';
          for (let b = 0; b < 2; b++) {
            ctx.rotate(Math.PI / 4);
            const len = b === 0 ? 15 : 10;
            const wid = b === 0 ? 3.2 : 2.1;
            ctx.beginPath();
            ctx.moveTo(0, -len);
            ctx.quadraticCurveTo(wid, -wid, len, 0);
            ctx.quadraticCurveTo(wid, wid, 0, len);
            ctx.quadraticCurveTo(-wid, wid, -len, 0);
            ctx.quadraticCurveTo(-wid, -wid, 0, -len);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        },
      });

      // Tri du plus lointain au plus proche
      cmds.sort((a, b) => a.z - b.z);
      for (const cmd of cmds) cmd.draw();

      // 6. Onde de choc 24 ips lors du déclenchement d'un cycle
      if (st < 24 || isPulse) {
        const waveR = 18 + (1 - progress) * 145;
        ctx.save();
        ctx.strokeStyle = isKey ? '#FF4D8D' : '#F7DFA8';
        ctx.globalAlpha = Math.max(0.08, progress * 0.75);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(OX, OY, waveR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      raf = requestAnimationFrame(dessiner);
    };

    raf = requestAnimationFrame(dessiner);
    return () => { cancelAnimationFrame(raf); cadence.arreter(); };
  }, []);

  const progress = Math.min(1, Math.max(0, step / 24));
  const bearing = Math.round(((cursorAngle % 360) + 360) % 360);
  const bearingStr = String(bearing).padStart(3, '0');
  const accentColor = poseCle ? '#FF4D8D' : '#38BDF8';
  const goldColor = '#F7DFA8';

  const starAngles = [-42, 42, -138, 138];
  const sa = ((starAngles[activeIdx % 4] ?? -42) * Math.PI) / 180;
  const OX = 270;
  const OY = 124;
  const sx = OX + Math.cos(sa) * 124;
  const sy = OY + Math.sin(sa) * 76;

  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '540 / 248' }}>
      <canvas
        ref={canvasRef}
        width={Math.round(540 * ECHELLE_ASTROLABE)}
        height={Math.round(248 * ECHELLE_ASTROLABE)}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          borderRadius: '18px',
          pointerEvents: 'none',
        }}
      />
      <svg
        className="kami"
        viewBox="0 0 540 248"
        aria-hidden="true"
        style={{ position: 'relative', zIndex: 1, background: 'transparent' }}
      >
        <defs>
          <linearGradient id="astrolabe-gold-frame" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#F7DFA8" stopOpacity="0.65" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="astrolabe-beam" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F7DFA8" stopOpacity="0.85" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Cadre de haute horlogerie céleste */}
        <rect
          x="5"
          y="5"
          width="530"
          height="238"
          rx="17"
          fill="none"
          stroke="url(#astrolabe-gold-frame)"
          strokeWidth="1.1"
          strokeOpacity="0.55"
        />

        {/* Anneaux SVG subtils de secours et de résonance harmonique */}
        <g transform={`translate(${OX},${OY})`} opacity="0.34">
          <ellipse
            rx="116"
            ry="44"
            fill="none"
            stroke={goldColor}
            strokeWidth="0.75"
            strokeDasharray="3 5"
            transform={`rotate(${(-18 + (1 - progress) * 45).toFixed(1)})`}
          />
          <ellipse
            rx="116"
            ry="44"
            fill="none"
            stroke={accentColor}
            strokeWidth="0.75"
            strokeDasharray="2 6"
            transform={`rotate(${(24 - (1 - progress) * 45).toFixed(1)})`}
          />
        </g>

        {/* Télémétrie HUD Gauche (centrée entre les étoiles haut et bas) */}
        <g fontFamily="'Space Grotesk', monospace" fontSize="8.5" fill="#E2E8F0">
          <path d="M16 40 L16 18 L38 18" fill="none" stroke={goldColor} strokeWidth="1.5" strokeOpacity="0.85" />
          <path d="M16 208 L16 230 L38 230" fill="none" stroke={accentColor} strokeWidth="1.3" strokeOpacity="0.7" />
          <text x="22" y="102" fill={goldColor} fontSize="7" letterSpacing="1.8" opacity="0.85">
            ORRERY 3D
          </text>
          <text x="22" y="116" fill={accentColor} fontWeight="bold" fontSize="10" letterSpacing="0.8">
            {['CUT-OUT 2D', 'LAYOUT & BG', 'V-MAPPING'][activeIdx % 3]}
          </text>
          <line x1="22" y1="123" x2="112" y2="123" stroke={goldColor} strokeOpacity="0.3" strokeWidth="0.7" />
          <text x="22" y="136" fill="#FFFDF9" fontWeight="bold" fontSize="9.5">
            {String(Math.round(step)).padStart(2, '0')} / 24 IPS
          </text>
          <text x="22" y="150" fill={poseCle ? '#FF4D8D' : goldColor} fontWeight="bold" fontSize="8.5">
            {poseCle ? '★ POSE CLÉ' : '✦ ORBITE 3D'}
          </text>
        </g>

        {/* Télémétrie HUD Droite (centrée entre les étoiles haut et bas) */}
        <g fontFamily="'Space Grotesk', monospace" fontSize="8.5" fill="#E2E8F0" textAnchor="end">
          <path d="M524 40 L524 18 L502 18" fill="none" stroke={goldColor} strokeWidth="1.5" strokeOpacity="0.85" />
          <path d="M524 208 L524 230 L502 230" fill="none" stroke={accentColor} strokeWidth="1.3" strokeOpacity="0.7" />
          <text x="518" y="102" fill={goldColor} fontSize="7" letterSpacing="1.8" opacity="0.85">
            AZIMUT CÉLESTE
          </text>
          <text x="518" y="118" fill="#FFFDF9" fontWeight="bold" fontSize="13.5" letterSpacing="1.8">
            {bearingStr}°
          </text>
          <line x1="428" y1="124" x2="518" y2="124" stroke={accentColor} strokeOpacity="0.3" strokeWidth="0.7" />
          <text x="518" y="137" fill={accentColor} fontWeight="bold" fontSize="9">
            {Math.round(gx)}% · {Math.round(gy)}%
          </text>
          <text x="518" y="150" fill={goldColor} fontWeight="bold" fontSize="8.5">
            {pulse || step < 24 ? '⚡ IMPULSION' : '◎ ÉQUILIBRE'}
          </text>
        </g>

        {/* Rayon de visée vers l'étoile d'opportunité verrouillée */}
        <line
          x1={OX}
          y1={OY}
          x2={sx}
          y2={sy}
          stroke="url(#astrolabe-beam)"
          strokeWidth="1.15"
          strokeDasharray="4 3"
        />
        <g transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`}>
          <circle r="9" fill="none" stroke={goldColor} strokeWidth="1.1" strokeDasharray="3 3" />
          <circle r="2.4" fill="#FFFDF9" />
        </g>

        {/* Titre gravé en bas de l'astrolabe */}
        <text
          x={OX}
          y="236"
          textAnchor="middle"
          fontFamily="'Space Grotesk', monospace"
          fontSize="7.8"
          fontWeight="600"
          letterSpacing="3.4"
          fill={goldColor}
          opacity="0.78"
        >
          ✦ KAMI · ASTROLABE ARMILLAIRE 3D · 24 IPS ✦
        </text>
      </svg>
    </div>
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
        <ellipse rx="19" ry="7" fill="none" stroke="#38BDF8" strokeWidth="0.9" transform="rotate(-28)" opacity="0.8" />
        <ellipse rx="19" ry="7" fill="none" stroke={poseCle ? '#FF4D8D' : '#C084FC'} strokeWidth="0.9" transform="rotate(28)" opacity="0.8" />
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
    pulseTimer.current = setTimeout(() => setPulse(false), 420);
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
    if (
      e.pointerType === 'touch' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !matchMedia('(hover: hover) and (pointer: fine)').matches
    )
      return;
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

  const astrolabeVisuel = (
    <AstrolabeCeleste3D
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
            {astrolabeVisuel}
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
            {astrolabeVisuel}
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
