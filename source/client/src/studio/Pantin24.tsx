import { useEffect, useRef, useState } from 'react';
import { parlerVoixKami, jouerCarillonKawaii } from '../utils/voix-kami';

export interface PosePantin {
  head: number;
  torso: number;
  armL: number;
  armR: number;
  legL: number;
  legR: number;
  cape: number;
  jumpY: number;
}

const POSES_CIBLES: Array<{
  nom: string;
  frame: number;
  studio: string;
  pose: PosePantin;
}> = [
  {
    nom: 'Pose 1 · Élan Wakfu',
    frame: 1,
    studio: 'Key Posing Action · Image 01/24',
    pose: { head: -0.18, torso: 0.24, armL: -0.95, armR: 0.85, legL: 0.72, legR: -0.68, cape: -0.45, jumpY: 0 },
  },
  {
    nom: 'Pose 2 · Saut Héroïque',
    frame: 9,
    studio: 'Apex en Suspension · Image 09/24',
    pose: { head: -0.28, torso: -0.12, armL: -2.15, armR: -1.65, legL: -0.55, legR: 0.78, cape: -0.95, jumpY: -34 },
  },
  {
    nom: 'Pose 3 · Salut de Scène',
    frame: 17,
    studio: 'Acting & Réception · Image 17/24',
    pose: { head: 0.14, torso: 0.08, armL: -2.45, armR: 0.52, legL: -0.25, legR: 0.28, cape: -0.22, jumpY: -6 },
  },
];

type MembreId = 'head' | 'torso' | 'armL' | 'armR' | 'legL' | 'legR';

function interpolerPose(a: PosePantin, b: PosePantin, t: number): PosePantin {
  const s = t * t * (3 - 2 * t);
  return {
    head: a.head + (b.head - a.head) * s,
    torso: a.torso + (b.torso - a.torso) * s,
    armL: a.armL + (b.armL - a.armL) * s,
    armR: a.armR + (b.armR - a.armR) * s,
    legL: a.legL + (b.legL - a.legL) * s,
    legR: a.legR + (b.legR - a.legR) * s,
    cape: a.cape + (b.cape - a.cape) * s,
    jumpY: a.jumpY + (b.jumpY - a.jumpY) * s,
  };
}

/**
 * « Pantin 24 » — Jeu interactif d'animation 2D Cut-Out & Rigging (Toon Boom Harmony)
 * Conçu selon le cahier des charges PROMPT_GPT_ASTRAMAX.md §4.A.
 */
export default function Pantin24() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [poseIdx, setPoseIdx] = useState(0);
  const [poses, setPoses] = useState<[PosePantin, PosePantin, PosePantin]>(() => [
    { ...POSES_CIBLES[0]!.pose },
    { ...POSES_CIBLES[1]!.pose },
    { ...POSES_CIBLES[2]!.pose },
  ]);
  const [validees, setValidees] = useState<[boolean, boolean, boolean]>([true, false, false]);
  const [lecture, setLecture] = useState(false);
  const [pelure, setPelure] = useState(true);
  const [pivotsVisibles, setPivotsVisibles] = useState(true);
  const [frameCourante, setFrameCourante] = useState(1);
  const [membreActif, setMembreActif] = useState<MembreId>('armL');
  const [bravo, setBravo] = useState(false);

  const posesRef = useRef(poses);
  posesRef.current = poses;
  const poseIdxRef = useRef(poseIdx);
  poseIdxRef.current = poseIdx;
  const lectureRef = useRef(lecture);
  lectureRef.current = lecture;
  const pelureRef = useRef(pelure);
  pelureRef.current = pelure;
  const pivotsRef = useRef(pivotsVisibles);
  pivotsRef.current = pivotsVisibles;

  const validerPoseCourante = (idx: number) => {
    setValidees((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = true;
      if (next[0] && next[1] && next[2] && !bravo) {
        setBravo(true);
        setLecture(true);
        parlerVoixKami('pantin-bravo', { forcer: true });
      } else {
        jouerCarillonKawaii(3);
      }
      return next;
    });
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let dragging: MembreId | null = null;
    const pivotsEcran: Record<MembreId, { x: number; y: number }> = {
      torso: { x: 260, y: 205 },
      head: { x: 260, y: 145 },
      armL: { x: 245, y: 162 },
      armR: { x: 275, y: 162 },
      legL: { x: 250, y: 225 },
      legR: { x: 270, y: 225 },
    };

    const dessinerPantin = (
      p: PosePantin,
      mode: 'normal' | 'onion-prev' | 'onion-next' | 'cible',
      enregistrerPivots = false,
    ) => {
      const W = 520;
      const H = 340;
      const rootX = W * 0.5;
      const rootY = H * 0.62 + p.jumpY;

      const ink =
        mode === 'onion-prev'
          ? 'rgba(244, 63, 94, 0.36)'
          : mode === 'onion-next'
            ? 'rgba(16, 185, 129, 0.36)'
            : mode === 'cible'
              ? 'rgba(56, 189, 248, 0.28)'
              : '#fef3c7';
      const fillBody =
        mode === 'normal'
          ? '#fb7185'
          : mode === 'cible'
            ? 'rgba(56, 189, 248, 0.12)'
            : 'transparent';
      const fillDark =
        mode === 'normal'
          ? '#31102f'
          : mode === 'cible'
            ? 'rgba(56, 189, 248, 0.1)'
            : 'transparent';

      ctx.save();
      ctx.translate(rootX, rootY);

      // Ombre au sol (uniquement en mode normal)
      if (mode === 'normal') {
        const shadowScale = Math.max(0.45, 1 + p.jumpY / 90);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 84 - p.jumpY, 46 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotation du torse
      ctx.rotate(p.torso);
      if (enregistrerPivots) {
        pivotsEcran.torso = { x: rootX, y: rootY };
      }

      // 1. Cape d'aventurière Wakfu
      ctx.save();
      ctx.translate(-8, -42);
      ctx.rotate(p.cape);
      ctx.fillStyle = mode === 'normal' ? 'rgba(192, 38, 211, 0.78)' : 'transparent';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-52, 22, -68, 74);
      ctx.quadraticCurveTo(-28, 66, -6, 48);
      ctx.closePath();
      if (mode === 'normal') ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 2. Jambe arrière (legR)
      const drawLimb = (
        ox: number,
        oy: number,
        angle: number,
        len: number,
        w: number,
        isBack: boolean,
        id: MembreId,
      ) => {
        ctx.save();
        ctx.translate(ox, oy);
        if (enregistrerPivots) {
          const cosT = Math.cos(p.torso);
          const sinT = Math.sin(p.torso);
          pivotsEcran[id] = {
            x: rootX + ox * cosT - oy * sinT,
            y: rootY + ox * sinT + oy * cosT,
          };
        }
        ctx.rotate(angle);
        ctx.fillStyle = isBack && mode === 'normal' ? '#881337' : fillDark;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-w / 2, 0, w, len, w / 2);
        if (mode === 'normal') ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      drawLimb(10, 12, p.legR, 64, 15, true, 'legR');
      drawLimb(14, -40, p.armR, 54, 13, true, 'armR');

      // 3. Torse en papier découpé
      ctx.fillStyle = fillBody;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -48, 40, 64, 14);
      if (mode === 'normal') ctx.fill();
      ctx.stroke();

      // Écharpe dorée
      if (mode === 'normal') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.roundRect(-22, -48, 44, 12, 6);
        ctx.fill();
      }

      // 4. Tête + Oreilles / Couronne Kami
      ctx.save();
      ctx.translate(0, -56);
      if (enregistrerPivots) {
        const cosT = Math.cos(p.torso);
        const sinT = Math.sin(p.torso);
        pivotsEcran.head = {
          x: rootX - (-56) * sinT,
          y: rootY + (-56) * cosT,
        };
      }
      ctx.rotate(p.head);
      ctx.fillStyle = mode === 'normal' ? '#ffe4e6' : 'transparent';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -18, 22, 0, Math.PI * 2);
      if (mode === 'normal') ctx.fill();
      ctx.stroke();

      // Ruban / Nœud Kami sur la tête
      ctx.fillStyle = mode === 'normal' ? '#f43f5e' : 'transparent';
      ctx.beginPath();
      ctx.ellipse(-12, -38, 10, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, -40, 10, 5, 0.4, 0, Math.PI * 2);
      if (mode === 'normal') ctx.fill();
      ctx.stroke();

      if (mode === 'normal') {
        // Yeux expressifs
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(7, -20, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(8, -21, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Jambe avant (legL) & Bras avant (armL)
      drawLimb(-10, 12, p.legL, 64, 15, false, 'legL');
      drawLimb(-14, -40, p.armL, 54, 13, false, 'armL');

      ctx.restore();
    };

    const getCanvasPos = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / Math.max(1, r.width)) * 520,
        y: ((e.clientY - r.top) / Math.max(1, r.height)) * 340,
      };
    };

    const onDown = (e: PointerEvent) => {
      if (lectureRef.current) return;
      const pt = getCanvasPos(e);
      let best: MembreId | null = null;
      let bestDist = 36;
      (Object.keys(pivotsEcran) as MembreId[]).forEach((k) => {
        const d = Math.hypot(pt.x - pivotsEcran[k].x, pt.y - pivotsEcran[k].y);
        if (d < bestDist) {
          bestDist = d;
          best = k;
        }
      });
      if (best) {
        dragging = best;
        setMembreActif(best);
        cv.setPointerCapture(e.pointerId);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging || lectureRef.current) return;
      const pt = getCanvasPos(e);
      const piv = pivotsEcran[dragging];
      const angle = Math.atan2(pt.x - piv.x, pt.y - piv.y);
      const idx = poseIdxRef.current;
      setPoses((prev) => {
        const next: [PosePantin, PosePantin, PosePantin] = [
          { ...prev[0] },
          { ...prev[1] },
          { ...prev[2] },
        ];
        const cur = next[idx]!;
        if (dragging === 'torso') {
          cur.torso = Math.max(-0.6, Math.min(0.6, -angle * 0.4));
        } else if (dragging === 'head') {
          cur.head = Math.max(-0.6, Math.min(0.6, -angle * 0.4));
        } else if (dragging) {
          cur[dragging] = -angle;
        }
        return next;
      });
    };

    const onUp = () => {
      if (dragging) {
        dragging = null;
        validerPoseCourante(poseIdxRef.current);
      }
    };

    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let lastFrameTime = performance.now();
    let f24 = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (lectureRef.current && now - lastFrameTime >= 1000 / 24) {
        lastFrameTime = now;
        f24 = (f24 + 1) % 24;
        setFrameCourante(f24 + 1);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== 520 * dpr || cv.height !== 340 * dpr) {
        cv.width = 520 * dpr;
        cv.height = 340 * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, 520, 340);

      // Fond de table lumineuse 24 ips
      const bg = ctx.createRadialGradient(260, 170, 20, 260, 170, 280);
      bg.addColorStop(0, 'rgba(38, 24, 58, 0.95)');
      bg.addColorStop(1, 'rgba(14, 10, 26, 0.98)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 520, 340);

      // Grille de cadrage animation 12-field
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(26, 20, 468, 300);
      ctx.beginPath();
      ctx.moveTo(260, 20);
      ctx.lineTo(260, 320);
      ctx.moveTo(26, 246);
      ctx.lineTo(494, 246);
      ctx.stroke();

      const [p0, p1, p2] = posesRef.current;

      if (lectureRef.current) {
        // Interpolation 24 ips entre les 3 poses clés (0..7, 8..15, 16..23)
        const seg = Math.floor(f24 / 8);
        const t = (f24 % 8) / 8;
        const a = seg === 0 ? p0 : seg === 1 ? p1 : p2;
        const b = seg === 0 ? p1 : seg === 1 ? p2 : p0;
        if (pelureRef.current) {
          dessinerPantin(a, 'onion-prev', false);
          dessinerPantin(b, 'onion-next', false);
        }
        dessinerPantin(interpolerPose(a, b, t), 'normal', false);
      } else {
        const idx = poseIdxRef.current;
        const prevPose = idx === 0 ? p2 : idx === 1 ? p0 : p1;
        const nextPose = idx === 0 ? p1 : idx === 1 ? p2 : p0;
        if (pelureRef.current) {
          dessinerPantin(prevPose, 'onion-prev', false);
          dessinerPantin(nextPose, 'onion-next', false);
        }
        // Silhouette cible en pointillés cyan
        dessinerPantin(POSES_CIBLES[idx]!.pose, 'cible', false);
        // Pantin actif
        dessinerPantin(posesRef.current[idx]!, 'normal', true);

        // Cercles de pivots magnétiques façon Toon Boom Harmony
        if (pivotsRef.current) {
          (Object.keys(pivotsEcran) as MembreId[]).forEach((k) => {
            const pt = pivotsEcran[k];
            ctx.save();
            ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(pt.x - 4, pt.y);
            ctx.lineTo(pt.x + 4, pt.y);
            ctx.moveTo(pt.x, pt.y - 4);
            ctx.lineTo(pt.x, pt.y + 4);
            ctx.stroke();
            ctx.restore();
          });
        }
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const alignerSurPoseCle = (idx: number) => {
    setPoseIdx(idx);
    setLecture(false);
    setFrameCourante(POSES_CIBLES[idx]!.frame);
    setPoses((prev) => {
      const next: [PosePantin, PosePantin, PosePantin] = [
        { ...prev[0] },
        { ...prev[1] },
        { ...prev[2] },
      ];
      next[idx] = { ...POSES_CIBLES[idx]!.pose };
      return next;
    });
    validerPoseCourante(idx);
  };

  const ajusterMembre = (delta: number) => {
    setLecture(false);
    setPoses((prev) => {
      const next: [PosePantin, PosePantin, PosePantin] = [
        { ...prev[0] },
        { ...prev[1] },
        { ...prev[2] },
      ];
      next[poseIdx]![membreActif] += delta;
      return next;
    });
    validerPoseCourante(poseIdx);
  };

  return (
    <section className="panel pantin24-studio" aria-label="Pantin 24 : Atelier de rigging et d’animation cut-out 24 ips">
      <header className="pantin24-header">
        <div>
          <p className="atelier-kicker">Mini-jeu interactif · Rigging &amp; Key Posing 2D</p>
          <h2>Pantin 24 — Le Pantin Cut-Out de Kami</h2>
          <p className="muted">
            Fais glisser les pivots verts façon <strong>Toon Boom Harmony</strong> sur le pantin (ou valide les 3 poses
            clés Wakfu / Action) puis lance la lecture à <strong>24 images/seconde</strong> avec pelure d’oignon !
          </p>
        </div>
        <div className="pantin24-badges">
          <span className="pantin24-fps-pill">
            {lecture ? `▶ Lecture 24 ips · Img ${String(frameCourante).padStart(2, '0')}/24` : `✎ Pose clé ${poseIdx + 1}/3 · Img ${String(POSES_CIBLES[poseIdx]!.frame).padStart(2, '0')}/24`}
          </span>
        </div>
      </header>

      <div className="pantin24-stage-grid">
        <div className="pantin24-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="pantin24-canvas"
            width={520}
            height={340}
            aria-label="Table de rigging du pantin cut-out 2D"
          />
          <div className="pantin24-toolbar">
            <button
              type="button"
              className={`btn ${lecture ? 'primary' : ''}`}
              aria-pressed={lecture}
              onClick={() => {
                const next = !lecture;
                setLecture(next);
                if (next) parlerVoixKami('pantin-bravo', { forcer: true });
              }}
            >
              {lecture ? '⏸ Pause (Éditer les pivots)' : '▶ Animer à 24 ips'}
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={pelure}
              onClick={() => setPelure((v) => !v)}
            >
              {pelure ? '◉ Pelure d’oignon : ON' : '○ Pelure d’oignon : OFF'}
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={pivotsVisibles}
              onClick={() => setPivotsVisibles((v) => !v)}
            >
              {pivotsVisibles ? '⊕ Pivots Harmony : ON' : '⊕ Pivots : OFF'}
            </button>
          </div>
        </div>

        <div className="pantin24-controls">
          <h3>1. Les 3 Poses Clés (X-Sheet 24 ips)</h3>
          <div className="pantin24-poses-list">
            {POSES_CIBLES.map((c, idx) => (
              <button
                key={c.nom}
                type="button"
                className={`pantin24-pose-btn ${poseIdx === idx && !lecture ? 'is-active' : ''} ${validees[idx] ? 'is-valid' : ''}`}
                onClick={() => alignerSurPoseCle(idx)}
              >
                <div>
                  <strong>{c.nom}</strong>
                  <small>{c.studio}</small>
                </div>
                <span>{validees[idx] ? '✓ Posée' : 'Poser'}</span>
              </button>
            ))}
          </div>

          <h3>2. Articulations &amp; Pivots (Clavier / Tactile)</h3>
          <div className="pantin24-joints-bar" role="group" aria-label="Choisir une articulation">
            {(
              [
                ['armL', 'Bras avant'],
                ['armR', 'Bras arrière'],
                ['legL', 'Jambe avant'],
                ['legR', 'Jambe arrière'],
                ['head', 'Tête'],
                ['torso', 'Torse'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`btn ${membreActif === id ? 'primary' : ''}`}
                onClick={() => {
                  setLecture(false);
                  setMembreActif(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="pantin24-nudge-bar">
            <button type="button" className="btn" onClick={() => ajusterMembre(-0.22)}>
              ↺ Pivoter −15°
            </button>
            <button type="button" className="btn" onClick={() => ajusterMembre(0.22)}>
              ↻ Pivoter +15°
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setValidees([true, true, true]);
                setBravo(true);
                setLecture(true);
                parlerVoixKami('pantin-bravo', { forcer: true });
              }}
            >
              ✦ Valider le cycle 24 ips &amp; Voix Kami
            </button>
          </div>

          {bravo && (
            <p className="pantin24-bravo" role="status">
              🌸 <strong>Bravo Animatrice !</strong> Les 3 poses clés de ton cycle 24 ips sont calées sur la barre à
              tenons !
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
