import { useEffect, useRef } from 'react';
import { cadenceToile } from '../utils/cadence-toile';
import { dprDecor, partDecor } from '../utils/sobriete';

interface SakuraPetal {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  pitch: number;
  vPitch: number;
  hue: number;
  alpha: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  speed: number;
  isWakfu: boolean;
}

interface KoiFish {
  x: number;
  y: number;
  angle: number;
  targetAngle: number;
  speed: number;
  size: number;
  swimPhase: number;
  variant: 'kohaku' | 'yamabuki' | 'sakura';
}

interface WaterRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface FloatingLantern {
  x: number;
  yRatio: number;
  vx: number;
  size: number;
  glowPhase: number;
}

/**
 * 4e Dimension : « Sanctuaire Sakura · Éden de Kami »
 * Un monde naturel, féerique et vivant (inspiré de Ghibli, Makoto Shinkai & Wakfu),
 * sans espace noir ni glace : rayons de soleil Komorebi à travers les branches de cerisiers géants,
 * collines d'émeraude et de mousse, rivière miroir peuplée de carpes Koï animées, lanternes sur l'eau,
 * pluie de pétales de sakura 3D et lucioles dorées qui suivent le doigt.
 */
export function EdenSakuraCanvas({
  active = false,
  dark = true,
  premierPlan = false,
}: {
  active?: boolean;
  dark?: boolean;
  /**
   * Premier plan (29 octobre 2026, demande du propriétaire) : les carpes koï et leurs ondes, les pétales proches et les
   * lucioles qui rejoignent le doigt sont dessinés sur une seconde toile, au-dessus des zones de lecture (sans clic
   * intercepté). Le paysage (ciel, collines, eau, lanternes, branches) reste derrière les fiches.
   */
  premierPlan?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const avantRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !active) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ctxFond = cv.getContext('2d');
    if (!ctxFond) return;
    // Toile courante : les fonctions de dessin écrivent sur `ctx`, que l'on bascule vers la toile avant
    // pour les koï, les ondes, les pétales proches et les lucioles autour du doigt.
    let ctx: CanvasRenderingContext2D = ctxFond;
    const av = premierPlan ? avantRef.current : null;
    const ctxAvant = av ? av.getContext('2d') : null;

    let raf = 0;
    let W = window.innerWidth;
    let H = window.innerHeight;

    const pointer = {
      x: 0.5,
      y: 0.4,
      tx: 0.5,
      ty: 0.4,
      px: W * 0.5,
      py: H * 0.4,
      active: false,
    };

    const grappes: HTMLCanvasElement[] = [];
    let ciel: HTMLCanvasElement | null = null;
    const resize = () => {
      if (ciel && W === window.innerWidth && Math.abs(H - window.innerHeight) < 120) return;
      const dpr = dprDecor(2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctxFond.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (av && ctxAvant) {
        av.width = W * dpr;
        av.height = H * dpr;
        av.style.width = `${W}px`;
        av.style.height = `${H}px`;
        ctxAvant.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (ciel) peindreCiel();
      if (ciel && reduced.matches) requestAnimationFrame(() => draw());
    };
    resize();
    window.addEventListener('resize', resize);

    // 1. Pétales de Sakura 3D
    const PETAL_COUNT = partDecor(128);
    const petals: SakuraPetal[] = Array.from({ length: PETAL_COUNT }, (_, i) => {
      const z = i < 28 ? 0.9 + Math.random() * 0.45 : 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        z,
        vx: (0.45 + Math.random() * 1.1) * z,
        vy: (0.38 + Math.random() * 0.95) * z,
        size: (5.5 + Math.random() * 7.5) * z,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.032,
        pitch: Math.random() * Math.PI * 2,
        vPitch: 0.025 + Math.random() * 0.04,
        hue: 336 + Math.random() * 18,
        alpha: 0.62 + Math.random() * 0.36,
      };
    });

    // 2. Lucioles d'Or & Spores de Wakfu Émeraude
    const FIREFLY_COUNT = partDecor(64);
    const fireflies: Firefly[] = Array.from({ length: FIREFLY_COUNT }, (_, i) => ({
      x: Math.random() * W,
      y: H * (0.25 + Math.random() * 0.72),
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.18 - Math.random() * 0.35,
      r: 2.2 + Math.random() * 3.4,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 2.2,
      isWakfu: i % 3 === 0,
    }));

    // 3. Carpes Koï dans le Miroir d'Eau (bas de l'écran)
    const KOI_COUNT = 7;
    const kois: KoiFish[] = Array.from({ length: KOI_COUNT }, (_, i) => {
      const variants: KoiFish['variant'][] = ['kohaku', 'yamabuki', 'sakura'];
      const angle = (Math.random() - 0.5) * 0.5 + (i % 2 === 0 ? 0 : Math.PI);
      return {
        x: W * (0.12 + (i / KOI_COUNT) * 0.76),
        y: H * (0.79 + (i % 3) * 0.065),
        angle,
        targetAngle: angle,
        speed: 0.55 + Math.random() * 0.45,
        size: 18 + (i % 3) * 5,
        swimPhase: Math.random() * Math.PI * 2,
        variant: variants[i % variants.length]!,
      };
    });

    // 4. Lanternes flottantes (Tōrō Nagashi) sur la rivière miroir
    const lanterns: FloatingLantern[] = [
      { x: W * 0.18, yRatio: 0.78, vx: 0.14, size: 15, glowPhase: 0.4 },
      { x: W * 0.48, yRatio: 0.84, vx: 0.11, size: 18, glowPhase: 1.9 },
      { x: W * 0.78, yRatio: 0.8, vx: 0.13, size: 16, glowPhase: 3.5 },
      { x: W * 0.92, yRatio: 0.88, vx: 0.1, size: 20, glowPhase: 5.1 },
    ];

    const ripples: WaterRipple[] = [];

    // Éléments lourds dessinés une seule fois (dégradés), puis simplement posés à chaque image.
    const dprS = dprDecor(2);
    const fabrique = (w: number, h: number, peindre: (c: CanvasRenderingContext2D) => void) => {
      const o = document.createElement('canvas');
      o.width = Math.ceil(w * dprS);
      o.height = Math.ceil(h * dprS);
      const c = o.getContext('2d');
      if (c) {
        c.scale(dprS, dprS);
        peindre(c);
      }
      return o;
    };
    const lueur = (rayon: number, stops: Array<[number, string]>) =>
      fabrique(rayon * 2, rayon * 2, c => {
        const g = c.createRadialGradient(rayon, rayon, 0, rayon, rayon, rayon);
        for (const [pos, col] of stops) g.addColorStop(pos, col);
        c.fillStyle = g;
        c.fillRect(0, 0, rayon * 2, rayon * 2);
      });
    const lueurOr = lueur(32, [[0, 'rgba(254,252,232,1)'], [0.4, 'rgba(250,204,21,0.58)'], [1, 'rgba(250,204,21,0)']]);
    const lueurWakfu = lueur(32, [[0, 'rgba(209,250,229,1)'], [0.4, 'rgba(52,211,153,0.58)'], [1, 'rgba(52,211,153,0)']]);
    const lueurLanterne = lueur(40, [[0, 'rgba(254,240,138,0.8)'], [0.5, 'rgba(251,146,60,0.3)'], [1, 'rgba(251,146,60,0)']]);
    const PETAL_S = 40;
    const spritesPetale = Array.from({ length: 8 }, (_, b) => {
      const hue = 336 + (b / 7) * 18;
      return fabrique(PETAL_S * 2, PETAL_S * 2, c => {
        const s0 = PETAL_S * 0.92;
        c.translate(PETAL_S, PETAL_S);
        const grad = c.createLinearGradient(0, -s0, 0, s0);
        grad.addColorStop(0, `hsla(${hue}, 100%, 96%, 1)`);
        grad.addColorStop(0.55, `hsla(${hue}, 92%, 85%, 1)`);
        grad.addColorStop(1, `hsla(${hue - 6}, 86%, 72%, 0.9)`);
        c.beginPath();
        c.moveTo(0, s0);
        c.bezierCurveTo(-s0 * 0.95, s0 * 0.35, -s0 * 0.85, -s0 * 0.75, -s0 * 0.22, -s0);
        c.lineTo(0, -s0 * 0.72);
        c.lineTo(s0 * 0.22, -s0);
        c.bezierCurveTo(s0 * 0.85, -s0 * 0.75, s0 * 0.95, s0 * 0.35, 0, s0);
        c.closePath();
        c.fillStyle = grad;
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.55)';
        c.lineWidth = 0.9;
        c.stroke();
      });
    });
    const peindreCiel = () => {
      ciel = fabrique(W, H, c => {
        const sky = c.createLinearGradient(0, 0, 0, H * 0.78);
        if (dark) {
          sky.addColorStop(0, '#0f292a');
          sky.addColorStop(0.28, '#1e4642');
          sky.addColorStop(0.56, '#5c3c58');
          sky.addColorStop(0.82, '#c86d7c');
          sky.addColorStop(1, '#f6b28b');
        } else {
          sky.addColorStop(0, '#a7f3d0');
          sky.addColorStop(0.35, '#d1fae5');
          sky.addColorStop(0.7, '#fce7f3');
          sky.addColorStop(1, '#fef3c7');
        }
        c.fillStyle = sky;
        c.fillRect(0, 0, W, H);
      });
    };
    peindreCiel();

    const spawnRipple = (x: number, y: number, maxR = 95) => {
      ripples.push({ x, y, r: 4, maxR, alpha: 0.78 });
      if (ripples.length > 18) ripples.shift();
    };

    // Dernier geste (mouvement ou toucher) : les lucioles ne viennent devant les fiches que juste après.
    let dernierGeste = -Infinity;
    const onPointerMove = (e: PointerEvent) => {
      dernierGeste = performance.now();
      pointer.tx = e.clientX / Math.max(1, W);
      pointer.ty = e.clientY / Math.max(1, H);
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.active = true;
      if (e.clientY > H * 0.7 && Math.random() < 0.22) {
        spawnRipple(e.clientX, e.clientY, 68);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      dernierGeste = performance.now();
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.active = true;
      spawnRipple(e.clientX, e.clientY, 130);
      // Attirer la carpe Koï la plus proche vers l'onde !
      for (const k of kois) {
        if (e.clientY > H * 0.68) {
          k.targetAngle = Math.atan2(e.clientY - k.y, e.clientX - k.x);
        }
      }
      // Éclosion de pétales de sakura autour du toucher
      for (let i = 0; i < 14; i++) {
        const p = petals[i % petals.length];
        if (!p) continue;
        const a = (i / 14) * Math.PI * 2;
        p.x = e.clientX + Math.cos(a) * 10;
        p.y = e.clientY + Math.sin(a) * 10;
        p.vx = Math.cos(a) * (1.5 + Math.random() * 2.5);
        p.vy = Math.sin(a) * (1.2 + Math.random() * 2.2) - 0.8;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Premier plan et lecture : une créature qui traverse une zone de lecture (fiche, panneau, barre) s'y estompe,
    // comme vue à travers la vitre ; elle reste vive dans les espaces libres. Zones relevées toutes les 400 ms
    // (et aussitôt après un défilement), pas à chaque image.
    let attenuation = 1;
    let zones: Array<[number, number, number, number]> = [];
    let zonesRelevees = -Infinity;
    const SELECTEUR_ZONES = '.fiche, .panel, .offer-panel, .astral-deck-unified, .topbar, .results-heading, .page-heading, .filters .filter-fields, .tabs';
    const releverZones = (now: number) => {
      if (now - zonesRelevees < 400) return;
      zonesRelevees = now;
      zones = [];
      for (const el of document.querySelectorAll(SELECTEUR_ZONES)) {
        const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 24 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
        zones.push([r.left, r.top, r.right, r.bottom]);
      }
    };
    const dansZone = (x: number, y: number) => {
      for (const z of zones) if (x > z[0] && x < z[2] && y > z[1] && y < z[3]) return true;
      return false;
    };
    const auDefilement = () => { zonesRelevees = -Infinity; };
    window.addEventListener('scroll', auDefilement, { passive: true });

    // Dessin d'un pétale de cerisier échancré (encoche caractéristique du Sakura)
    const drawSakuraPetal = (p: SakuraPetal) => {
      const tilt = 0.35 + 0.65 * Math.abs(Math.cos(p.pitch));
      const bucket = Math.min(7, Math.max(0, Math.round(((p.hue - 336) / 18) * 7)));
      const taille = (PETAL_S * 2) * (p.size / (PETAL_S * 0.92));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, tilt);
      ctx.globalAlpha = p.alpha * attenuation;
      ctx.drawImage(spritesPetale[bucket]!, -taille / 2, -taille / 2, taille, taille);
      ctx.restore();
    };

    // Dessin d'une branche de cerisier en fleurs en haut de l'écran
    const drawSakuraCanopy = (px: number, py: number, time: number) => {
      const sway = Math.sin(time * 1.15) * 8;
      ctx.save();
      // Branche maîtresse gauche
      ctx.strokeStyle = dark ? '#3a222d' : '#573644';
      ctx.lineCap = 'round';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-20, -10);
      ctx.quadraticCurveTo(W * 0.14 - px * 0.3, H * 0.09 + sway * 0.5 - py * 0.2, W * 0.32 - px * 0.4, H * 0.06 + sway);
      ctx.stroke();

      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.12 - px * 0.3, H * 0.05);
      ctx.quadraticCurveTo(W * 0.18 - px * 0.35, H * 0.16 + sway * 0.8, W * 0.26 - px * 0.4, H * 0.14 + sway);
      ctx.stroke();

      // Branche maîtresse droite
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(W + 20, -10);
      ctx.quadraticCurveTo(W * 0.86 - px * 0.3, H * 0.08 - sway * 0.5 - py * 0.2, W * 0.68 - px * 0.4, H * 0.05 - sway);
      ctx.stroke();

      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.88 - px * 0.3, H * 0.05);
      ctx.quadraticCurveTo(W * 0.81 - px * 0.35, H * 0.15 - sway * 0.7, W * 0.74 - px * 0.4, H * 0.13 - sway);
      ctx.stroke();

      // Grappes nuageuses de fleurs de cerisier (Sakura)
      const clusters: Array<[number, number, number, string]> = [
        [0.05, 0.04, 62, 'rgba(255, 196, 222, 0.46)'],
        [0.14, 0.08, 74, 'rgba(255, 222, 238, 0.52)'],
        [0.24, 0.06, 58, 'rgba(255, 182, 214, 0.44)'],
        [0.31, 0.05, 46, 'rgba(255, 240, 248, 0.48)'],
        [0.19, 0.13, 52, 'rgba(255, 205, 228, 0.42)'],
        [0.95, 0.04, 64, 'rgba(255, 196, 222, 0.46)'],
        [0.86, 0.08, 76, 'rgba(255, 222, 238, 0.52)'],
        [0.76, 0.06, 58, 'rgba(255, 182, 214, 0.44)'],
        [0.69, 0.05, 46, 'rgba(255, 240, 248, 0.48)'],
        [0.8, 0.13, 52, 'rgba(255, 205, 228, 0.42)'],
      ];

      for (let i = 0; i < clusters.length; i++) {
        const [rx, ry, rad, col] = clusters[i]!;
        const cx = W * rx - px * 0.38 + (i < 5 ? sway : -sway) * 0.85;
        const cy = H * ry - py * 0.22 + Math.cos(time * 1.3 + i) * 3;
        let spr = grappes[i];
        if (!spr) {
          spr = lueur(rad, [[4 / rad, 'rgba(255, 248, 252, 0.72)'], [0.55, col], [1, 'rgba(255,255,255,0)']]);
          grappes[i] = spr;
        }
        ctx.drawImage(spr, cx - rad, cy - rad, rad * 2, rad * 2);
      }
      ctx.restore();
    };

    // Dessin d'une carpe Koï vue de dessus avec ondulation fluide
    const drawKoi = (k: KoiFish, time: number) => {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.angle);
      const wag = Math.sin(time * 5.2 + k.swimPhase) * 0.24;
      const L = k.size;

      // Ombre douce sous la carpe dans l'eau claire
      ctx.fillStyle = 'rgba(6, 28, 26, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-L * 0.1, 4, L * 0.85, L * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Nageoires pectorales
      ctx.fillStyle =
        k.variant === 'yamabuki'
          ? 'rgba(253, 224, 71, 0.72)'
          : 'rgba(255, 241, 246, 0.74)';
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(L * 0.18, side * L * 0.22);
        ctx.rotate(side * (0.45 + Math.sin(time * 4 + k.swimPhase) * 0.12));
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.28, L * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Nageoire caudale (queue voilée ondulante)
      ctx.save();
      ctx.translate(-L * 0.75, 0);
      ctx.rotate(wag);
      ctx.fillStyle =
        k.variant === 'yamabuki'
          ? 'rgba(254, 240, 138, 0.75)'
          : 'rgba(255, 228, 240, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-L * 0.45, -L * 0.34, -L * 0.7, -L * 0.18);
      ctx.quadraticCurveTo(-L * 0.42, 0, -L * 0.7, L * 0.18);
      ctx.quadraticCurveTo(-L * 0.45, L * 0.34, 0, 0);
      ctx.fill();
      ctx.restore();

      // Corps fuselé de la carpe Koï
      const bodyGrad = ctx.createLinearGradient(L * 0.8, 0, -L * 0.8, 0);
      if (k.variant === 'yamabuki') {
        bodyGrad.addColorStop(0, '#fef08a');
        bodyGrad.addColorStop(0.5, '#f59e0b');
        bodyGrad.addColorStop(1, '#fde047');
      } else if (k.variant === 'sakura') {
        bodyGrad.addColorStop(0, '#fff5f9');
        bodyGrad.addColorStop(0.5, '#f9a8d4');
        bodyGrad.addColorStop(1, '#fbcfe8');
      } else {
        bodyGrad.addColorStop(0, '#fffafa');
        bodyGrad.addColorStop(0.6, '#fff1f2');
        bodyGrad.addColorStop(1, '#ffe4e6');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(L * 0.78, 0);
      ctx.bezierCurveTo(L * 0.55, -L * 0.34, -L * 0.25, -L * 0.28, -L * 0.8, wag * L * 0.25);
      ctx.bezierCurveTo(-L * 0.25, L * 0.28, L * 0.55, L * 0.34, L * 0.78, 0);
      ctx.fill();

      // Taches vermillon / sakura sur le dos (Kohaku & Sakura)
      if (k.variant !== 'yamabuki') {
        ctx.fillStyle = k.variant === 'kohaku' ? 'rgba(239, 68, 68, 0.88)' : 'rgba(236, 72, 153, 0.82)';
        ctx.beginPath();
        ctx.ellipse(L * 0.26, -L * 0.03, L * 0.24, L * 0.16, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-L * 0.22, L * 0.04, L * 0.18, L * 0.13, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    let t = 0;
    let precedent = 0;
    let k = 1;
    const reveil = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const cadence = cadenceToile(cv, 30, reveil);

    const draw = (now: number = performance.now()) => {
      raf = 0;
      // Animations réduites : une seule image fixe (le décor reste visible), puis plus rien.
      const fixe = reduced.matches;
      if (!fixe) {
        const etape = cadence.passe(now);
        if (etape === 'dormir') {
          precedent = 0;
          return;
        }
        if (etape === 'attendre') {
          raf = requestAnimationFrame(draw);
          return;
        }
      } else if (document.hidden) {
        return;
      }
      // k garde la vitesse d'origine (pensée pour 60 i/s) quand on dessine à 30 i/s.
      k = precedent && !fixe ? Math.min(3, (now - precedent) / 16.7) : 1;
      precedent = now;
      t += 0.016 * k;
      pointer.x += (pointer.tx - pointer.x) * 0.05 * k;
      pointer.y += (pointer.ty - pointer.y) * 0.05 * k;

      const px = (pointer.x - 0.5) * 48;
      const py = (pointer.y - 0.5) * 28;

      ctx = ctxFond;
      ctx.clearRect(0, 0, W, H);
      // Mouvement réduit : une seule image, tout sur le paysage (rien d'immobile au-dessus du texte).
      const avant = !fixe && ctxAvant ? ctxAvant : null;
      if (ctxAvant) ctxAvant.clearRect(0, 0, W, H);

      // 1. Ciel d'Éden (Crépuscule Doré Rose & Jade façon Ghibli / Makoto Shinkai)
      if (ciel) ctx.drawImage(ciel, 0, 0, W, H);

      // 2. Soleil Couchant / Astre d'Ambre & Rayons Komorebi (木漏れ日)
      const sunX = W * 0.72 - px * 0.25;
      const sunY = H * 0.28 - py * 0.2;
      const sunHalo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.max(W, H) * 0.48);
      sunHalo.addColorStop(0, 'rgba(255, 247, 214, 0.85)');
      sunHalo.addColorStop(0.22, 'rgba(253, 224, 138, 0.42)');
      sunHalo.addColorStop(0.55, 'rgba(244, 114, 182, 0.18)');
      sunHalo.addColorStop(1, 'transparent');
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, W, H);

      // Rayons de lumière Komorebi obliques à travers le feuillage
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const rayX = W * (0.12 + i * 0.16) + Math.sin(t * 0.4 + i) * 24 - px * 0.35;
        const rayW = 65 + (i % 3) * 35;
        const rayGrad = ctx.createLinearGradient(rayX, 0, rayX - 180, H * 0.85);
        const rayAlpha = (0.07 + 0.04 * Math.sin(t * 0.9 + i * 1.4)) * (dark ? 1 : 0.7);
        rayGrad.addColorStop(0, `rgba(254, 243, 199, ${rayAlpha * 1.6})`);
        rayGrad.addColorStop(0.55, `rgba(251, 207, 232, ${rayAlpha})`);
        rayGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rayX, -20);
        ctx.lineTo(rayX + rayW, -20);
        ctx.lineTo(rayX + rayW - 240, H * 0.88);
        ctx.lineTo(rayX - 240, H * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Collines Multiplans Peintes (Émeraude, Mousse & Brume Rose)
      const drawHillLayer = (
        yBase: number,
        amp1: number,
        amp2: number,
        freq: number,
        parallaxFactor: number,
        topColor: string,
        botColor: string,
      ) => {
        const shift = -px * parallaxFactor;
        const g = ctx.createLinearGradient(0, H * (yBase - 0.12), 0, H * 0.8);
        g.addColorStop(0, topColor);
        g.addColorStop(1, botColor);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W + 24; x += 24) {
          const nx = (x + shift) / Math.max(1, W);
          const y =
            H * yBase +
            Math.sin(nx * Math.PI * freq) * amp1 +
            Math.cos(nx * Math.PI * (freq * 1.8) + 1.1) * amp2;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      };

      // Colline lointaine dans la brume dorée
      drawHillLayer(
        0.58,
        34,
        18,
        1.7,
        0.25,
        dark ? 'rgba(45, 92, 82, 0.78)' : 'rgba(110, 185, 152, 0.65)',
        dark ? 'rgba(22, 52, 48, 0.92)' : 'rgba(74, 154, 120, 0.8)',
      );
      // Colline intermédiaire (forêt de Wakfu & cerisiers sauvages)
      drawHillLayer(
        0.66,
        28,
        16,
        2.2,
        0.45,
        dark ? 'rgba(28, 78, 63, 0.88)' : 'rgba(72, 162, 118, 0.78)',
        dark ? 'rgba(14, 42, 36, 0.96)' : 'rgba(46, 125, 88, 0.88)',
      );
      // Rive herbeuse au bord de l'eau miroir
      drawHillLayer(
        0.73,
        16,
        10,
        2.8,
        0.7,
        dark ? 'rgba(34, 96, 72, 0.94)' : 'rgba(56, 148, 98, 0.86)',
        dark ? 'rgba(10, 34, 30, 0.98)' : 'rgba(34, 108, 72, 0.92)',
      );

      // 4. Miroir d'Eau Émeraude & Rose (Lac des Carpes Koï & Lanternes)
      const waterY = H * 0.74;
      const waterGrad = ctx.createLinearGradient(0, waterY, 0, H);
      if (dark) {
        waterGrad.addColorStop(0, 'rgba(36, 82, 78, 0.82)');
        waterGrad.addColorStop(0.35, 'rgba(22, 58, 58, 0.9)');
        waterGrad.addColorStop(1, 'rgba(9, 28, 30, 0.96)');
      } else {
        waterGrad.addColorStop(0, 'rgba(110, 215, 195, 0.68)');
        waterGrad.addColorStop(0.5, 'rgba(72, 182, 166, 0.78)');
        waterGrad.addColorStop(1, 'rgba(45, 148, 136, 0.88)');
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterY, W, H - waterY);

      // Reflets dorés & roses qui dansent à la surface de l'eau
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const ry = waterY + 12 + (i / 18) * (H - waterY - 20);
        const rx = ((sunX + Math.sin(t * 1.6 + i * 0.9) * (35 + i * 4)) % W + W) % W;
        const rw = 28 + (i % 5) * 18 + Math.sin(t * 2 + i) * 10;
        ctx.fillStyle = `rgba(254, 240, 180, ${0.14 + (i % 3) * 0.05})`;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rw, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Nage des Carpes Koï dans le Miroir d'Eau (premier plan : elles nagent devant les fiches)
      if (avant) { ctx = avant; releverZones(now); }
      if (Math.random() < 0.03) {
        const rk = kois[Math.floor(Math.random() * kois.length)];
        if (rk) spawnRipple(rk.x, rk.y, 48);
      }
      for (const q of kois) {
        // Virage progressif
        let diff = q.targetAngle - q.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        q.angle += diff * 0.035 * k;
        if (Math.random() < 0.015) {
          q.targetAngle += (Math.random() - 0.5) * 0.9;
        }
        q.x += Math.cos(q.angle) * q.speed * k;
        q.y += Math.sin(q.angle) * q.speed * 0.45 * k;

        // Garder la carpe dans le lac miroir
        if (q.x < -40) q.x = W + 40;
        if (q.x > W + 40) q.x = -40;
        if (q.y < waterY + 22) {
          q.y = waterY + 22;
          q.targetAngle = Math.abs(q.targetAngle) * 0.5;
        }
        if (q.y > H - 18) {
          q.y = H - 18;
          q.targetAngle = -Math.abs(q.targetAngle) * 0.5;
        }

        ctx.globalAlpha = avant && dansZone(q.x, q.y) ? 0.5 : 1;
        drawKoi(q, t);
        ctx.globalAlpha = 1;
      }

      // 6. Ondes concentriques à la surface de l'eau (Ripples)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]!;
        rp.r += 1.35 * k;
        rp.alpha *= Math.pow(0.972, k);
        ctx.save();
        ctx.globalAlpha = avant && dansZone(rp.x, rp.y) ? 0.55 : 1;
        ctx.strokeStyle = `rgba(255, 244, 214, ${rp.alpha * 0.65})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (rp.r > 18) {
          ctx.strokeStyle = `rgba(255, 198, 226, ${rp.alpha * 0.38})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r * 0.65, rp.r * 0.27, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        if (rp.r >= rp.maxR || rp.alpha < 0.03) {
          ripples.splice(i, 1);
        }
      }

      // 7. Lanternes Flottantes (Tōrō Nagashi) sur l'eau (paysage)
      ctx = ctxFond;
      for (const l of lanterns) {
        l.x += l.vx * k;
        if (l.x > W + 40) l.x = -40;
        const ly = H * l.yRatio + Math.sin(t * 1.5 + l.glowPhase) * 2.5;
        const pulse = 0.82 + 0.18 * Math.sin(t * 2.8 + l.glowPhase);

        // Halo doré sur l'eau
        ctx.globalAlpha = pulse;
        ctx.drawImage(lueurLanterne, l.x - l.size * 2.8, ly - l.size * 2.8, l.size * 5.6, l.size * 5.6);
        ctx.globalAlpha = 1;

        // Socle en bois & papier lumineux
        ctx.fillStyle = '#451a03';
        ctx.fillRect(l.x - l.size * 0.55, ly + l.size * 0.28, l.size * 1.1, 3.2);
        ctx.fillStyle = `rgba(254, 249, 195, ${0.92 * pulse})`;
        ctx.fillRect(l.x - l.size * 0.38, ly - l.size * 0.42, l.size * 0.76, l.size * 0.7);
      }

      // 8. Branches de Cerisiers Géants en Fleurs en Haut de l'Écran
      drawSakuraCanopy(px, py, t);

      // 9. Lucioles d'Or & Énergie Wakfu Émeraude qui suivent le doigt
      // (premier plan : celles qui rejoignent le doigt pendant les 3 s qui suivent un geste, et une sur huit en permanence ;
      // les autres restent dans le paysage, pour que les textes ne soient pas couverts de halos)
      const gesteRecent = now - dernierGeste < 3000;
      for (let fi = 0; fi < fireflies.length; fi++) {
        const f = fireflies[fi]!;
        let pres = false;
        if (pointer.active) {
          const dx = pointer.px - f.x;
          const dy = pointer.py - f.y;
          const d = Math.hypot(dx, dy);
          pres = gesteRecent && d < 170;
          if (d < 220 && d > 8) {
            f.vx += (dx / d) * 0.035 * k;
            f.vy += (dy / d) * 0.035 * k;
          }
        }
        ctx = avant && (pres || fi % 8 === 0) ? avant : ctxFond;
        const voile = avant && ctx === avant && !pres && dansZone(f.x, f.y) ? 0.38 : 1;
        f.vx *= Math.pow(0.985, k);
        f.vy *= Math.pow(0.985, k);
        f.x += (f.vx + Math.sin(t * f.speed + f.phase) * 0.45) * k;
        f.y += (f.vy - 0.12 + Math.cos(t * f.speed * 0.8 + f.phase) * 0.3) * k;

        if (f.y < -20) {
          f.y = H + 15;
          f.x = Math.random() * W;
        }
        if (f.x < -20) f.x = W + 20;
        if (f.x > W + 20) f.x = -20;

        const blink = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * f.speed + f.phase), 2);
        ctx.globalAlpha = blink * voile;
        ctx.drawImage(f.isWakfu ? lueurWakfu : lueurOr, f.x - f.r * 4.5, f.y - f.r * 4.5, f.r * 9, f.r * 9);
        ctx.globalAlpha = 1;
      }

      // 10. Pluie de Pétales de Sakura 3D portés par la brise
      // (premier plan : les 28 pétales proches, dont l'éclosion au toucher)
      const windX = Math.sin(t * 0.55) * 0.38;
      for (let pi = 0; pi < petals.length; pi++) {
        const p = petals[pi]!;
        ctx = avant && pi < 28 ? avant : ctxFond;
        attenuation = avant && ctx === avant && dansZone(p.x, p.y) ? 0.38 : 1;
        p.x += (p.vx + windX * p.z + Math.sin(t * 1.4 + p.pitch) * 0.45) * k;
        p.y += (p.vy + Math.cos(t * 1.1 + p.rot) * 0.22) * k;
        p.rot += p.vRot * k;
        p.pitch += p.vPitch * k;

        if (p.x > W + 30) p.x = -30;
        if (p.x < -30) p.x = W + 30;
        if (p.y > H + 30) {
          p.y = -25;
          p.x = Math.random() * W;
        }

        drawSakuraPetal(p);
      }
      ctx = ctxFond;

      if (!fixe) raf = requestAnimationFrame(draw);
    };

    const activity = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    reduced.addEventListener('change', activity);
    document.addEventListener('visibilitychange', activity);
    activity();

    return () => {
      cancelAnimationFrame(raf);
      cadence.arreter();
      if (av && ctxAvant) { ctxAvant.setTransform(1, 0, 0, 1, 0, 0); ctxAvant.clearRect(0, 0, av.width, av.height); }
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', auDefilement);
      reduced.removeEventListener('change', activity);
      document.removeEventListener('visibilitychange', activity);
    };
  }, [active, dark, premierPlan]);

  if (!active) return null;

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden="true"
        className="eden-sakura-canvas"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          display: 'block',
        }}
      />
      {premierPlan && (
        <canvas
          ref={avantRef}
          aria-hidden="true"
          className="eden-sakura-avant"
          data-vivant="sakura-avant"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 12,
            pointerEvents: 'none',
            display: 'block',
          }}
        />
      )}
    </>
  );
}
