/**
 * Primitives de mouvement et d'éclairage Studio — extraites par Archéologie du Nexus (Mission 003).
 *
 * Provenance exacte :
 * 1. createSmoothstep24fpsCounter  <- CompteurStudio (joanna-albert-site.bundle@cf9b776,
 *    client/src/constellation/Constellation.tsx L30-62)
 * 2. createVolumetricSpotlightController <- useEclairageStudio (joanna-albert-site.bundle@7a42f20,
 *    client/src/constellation/Constellation.tsx L68-196)
 * 3. evaluateCinemaCamera <- sceneState (SITE_JOANNA/09_HERITAGE_CODEX_JAUNE/20261016_1447/
 *    kit_sites_premium/sauvegarde/etat-brut/dist/cinema-state.mjs)
 *
 * Aucune dépendance externe. Aucun état React requis. Respect strict de prefers-reduced-motion.
 */

export const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (start, end, p) => {
  if (end === start) return p >= end ? 1 : 0;
  const t = clamp((p - start) / (end - start));
  return t * t * (3 - 2 * t);
};

/**
 * 1. Horloge finie à 24 i/s avec lissage smoothstep (prise mécanique et freinage sans dépassement).
 * Écrit directement sur le nœud DOM cible sans re-render ni boucle infinie au repos.
 */
export function createSmoothstep24fpsCounter({
  onUpdate,
  durationMs = 900,
  fps = 24,
  prefersReducedMotion = () =>
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
} = {}) {
  let current = 0;
  let raf = 0;

  const stop = () => {
    if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    raf = 0;
  };

  const animateTo = (target) => {
    stop();
    const startVal = current;
    if (prefersReducedMotion() || startVal === target || typeof requestAnimationFrame !== 'function') {
      current = target;
      onUpdate?.(target);
      return;
    }
    const totalFrames = (durationMs / 1000) * fps;
    let startTime = null;
    let lastFrame = -1;
    onUpdate?.(startVal);

    const tick = (now) => {
      if (startTime === null) startTime = now;
      const p = clamp((now - startTime) / durationMs);
      const frame = Math.floor(p * totalFrames);
      if (frame !== lastFrame || p === 1) {
        const eased = p * p * (3 - 2 * p);
        current = Math.round(startVal + (target - startVal) * eased);
        onUpdate?.(current);
        lastFrame = frame;
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };
    raf = requestAnimationFrame(tick);
  };

  return {
    animateTo,
    stop,
    getValue: () => current,
  };
}

/**
 * 2. Contrôleur d'éclairage volumétrique et reflet spéculaire biseauté sur cartes.
 * Un seul requestAnimationFrame à la demande, friction 0.10 normalisée à 60 Hz,
 * lecture géométrique mise en cache et invalidée uniquement sur redimensionnement/scroll.
 */
export function createVolumetricSpotlightController({
  surface,
  stageSelector = '.studio-light-stage',
  cardSelector = '.studio-card',
  glowSelector = '.card-light-glow',
} = {}) {
  if (!surface || typeof matchMedia !== 'function') return () => {};
  const scene = surface.matches?.(stageSelector) ? surface : surface.querySelector(stageSelector);
  if (!scene) return () => {};

  const permission = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
  let zoneRect = null;
  let cardRect = null;
  let activeCard = null;
  let activeGlow = null;
  let dirty = true;
  let raf = 0;
  let prevTime = 0;
  let bound = false;

  let target = { x: 50, y: 25 };
  let current = { ...target };
  let cardTarget = { x: 50, y: 0 };
  let cardCurrent = { ...cardTarget };

  const boundPct = (n) => Math.min(100, Math.max(0, n));

  const releaseCard = () => {
    activeGlow?.removeAttribute('data-active');
    activeGlow?.removeAttribute('data-moving');
    activeGlow?.removeAttribute('style');
    activeCard = null;
    activeGlow = null;
    cardRect = null;
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    prevTime = 0;
    scene.removeAttribute('data-active');
    scene.removeAttribute('data-moving');
    scene.removeAttribute('style');
    current = { x: 50, y: 25 };
    target = { ...current };
    dirty = true;
    releaseCard();
  };

  const invalidate = () => {
    dirty = true;
    stop();
  };

  const step = (pos, goal, friction) => {
    pos.x += (goal.x - pos.x) * friction;
    pos.y += (goal.y - pos.y) * friction;
    const done = Math.max(Math.abs(goal.x - pos.x), Math.abs(goal.y - pos.y)) < 0.05;
    if (done) {
      pos.x = goal.x;
      pos.y = goal.y;
    }
    return done;
  };

  const draw = (time) => {
    raf = 0;
    if (!permission.matches || document.hidden) {
      stop();
      return;
    }
    if (activeCard && !activeCard.isConnected) releaseCard();

    const dt = prevTime ? Math.min(32, time - prevTime) : 1000 / 60;
    prevTime = time;
    const friction = 1 - Math.pow(0.9, dt / (1000 / 60));

    const sceneDone = step(current, target, friction);
    const cardDone = step(cardCurrent, cardTarget, friction);

    if (zoneRect) {
      scene.style.setProperty('--mx', `${current.x.toFixed(3)}%`);
      scene.style.setProperty('--my', `${current.y.toFixed(3)}%`);
      scene.style.setProperty('--light-x', `${((current.x * zoneRect.width) / 100).toFixed(2)}px`);
      scene.style.setProperty('--light-y', `${((current.y * zoneRect.height) / 100).toFixed(2)}px`);
    }
    if (activeGlow && cardRect) {
      activeGlow.style.setProperty('--mx', `${cardCurrent.x.toFixed(3)}%`);
      activeGlow.style.setProperty('--my', `${cardCurrent.y.toFixed(3)}%`);
      activeGlow.style.setProperty('--light-x', `${((cardCurrent.x * cardRect.width) / 100).toFixed(2)}px`);
      activeGlow.style.setProperty('--light-y', `${(cardCurrent.y * 0.45).toFixed(2)}px`);
    }

    if (!sceneDone || (activeGlow && !cardDone)) {
      raf = requestAnimationFrame(draw);
    } else {
      prevTime = 0;
      scene.removeAttribute('data-moving');
      activeGlow?.removeAttribute('data-moving');
    }
  };

  const onPointerMove = (e) => {
    if (!permission.matches) return;
    const nextCard = e.target instanceof Element ? e.target.closest(cardSelector) : null;
    if (dirty || !zoneRect) zoneRect = surface.getBoundingClientRect();
    const nextRect = nextCard && (nextCard !== activeCard || dirty) ? nextCard.getBoundingClientRect() : cardRect;

    if (nextCard !== activeCard) {
      releaseCard();
      activeCard = nextCard;
      activeGlow = activeCard?.querySelector(glowSelector) ?? null;
      cardCurrent = { x: 50, y: 0 };
    }
    cardRect = nextRect;
    dirty = false;

    target = {
      x: boundPct(((e.clientX - zoneRect.left) / Math.max(1, zoneRect.width)) * 100),
      y: boundPct(((e.clientY - zoneRect.top) / Math.max(1, zoneRect.height)) * 100),
    };
    if (activeGlow && cardRect) {
      cardTarget = {
        x: boundPct(((e.clientX - cardRect.left) / Math.max(1, cardRect.width)) * 100),
        y: boundPct(((e.clientY - cardRect.top) / Math.max(1, cardRect.height)) * 100),
      };
      activeGlow.dataset.active = 'true';
      activeGlow.dataset.moving = 'true';
    }
    scene.dataset.active = 'true';
    scene.dataset.moving = 'true';
    if (!raf) raf = requestAnimationFrame(draw);
  };

  const onVisibility = () => {
    if (document.hidden) stop();
  };

  const syncListeners = () => {
    stop();
    if (permission.matches && !bound) {
      surface.addEventListener('pointermove', onPointerMove, { passive: true });
      surface.addEventListener('pointerleave', stop, { passive: true });
      surface.addEventListener('pointercancel', stop, { passive: true });
      bound = true;
    } else if (!permission.matches && bound) {
      surface.removeEventListener('pointermove', onPointerMove);
      surface.removeEventListener('pointerleave', stop);
      surface.removeEventListener('pointercancel', stop);
      bound = false;
    }
  };

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(invalidate) : null;
  ro?.observe(surface);
  permission.addEventListener('change', syncListeners);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', stop);
  window.addEventListener('resize', invalidate, { passive: true });
  document.addEventListener('scroll', invalidate, { capture: true, passive: true });
  syncListeners();

  return () => {
    stop();
    ro?.disconnect();
    surface.removeEventListener('pointermove', onPointerMove);
    surface.removeEventListener('pointerleave', stop);
    surface.removeEventListener('pointercancel', stop);
    permission.removeEventListener('change', syncListeners);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('blur', stop);
    window.removeEventListener('resize', invalidate);
    document.removeEventListener('scroll', invalidate, true);
  };
}

/**
 * 3. Évaluateur pur de caméra cinématique & enveloppes "explode" / "paper".
 * Déterministe : scroll avant/arrière et restauration produisent exactement le même état.
 */
export const DEFAULT_CINEMA_SHOTS = [
  { p: 0, x: 0, y: 0, z: 6.2, ry: -0.25, rx: 0.035, rz: -0.07, focus: 0 },
  { p: 0.24, x: 0, y: 0.02, z: 5.8, ry: 0.22, rx: 0, rz: 0.025, focus: 0 },
  { p: 0.46, x: 0, y: -0.02, z: 4.3, ry: -0.4, rx: 0.04, rz: -0.025, focus: 0.18 },
  { p: 0.62, x: 0, y: 0, z: 6.8, ry: 0.6, rx: 0.08, rz: 0, focus: 0 },
  { p: 0.82, x: 0, y: 0, z: 6.4, ry: 6.03, rx: 0, rz: -0.045, focus: 0 },
  { p: 1, x: 0, y: 0, z: 6.4, ry: 6.12, rx: 0, rz: -0.025, focus: 0 },
];

export function evaluateCinemaCamera(progress, { mobile = false, shots = DEFAULT_CINEMA_SHOTS } = {}) {
  const p = clamp(Number.isFinite(progress) ? progress : 0);
  const i = Math.max(0, shots.findIndex((s, idx) => idx < shots.length - 1 && p >= s.p && p <= shots[idx + 1].p));
  const a = shots[i];
  const b = shots[i + 1] ?? a;
  const t = smoothstep(a.p, b.p, p);

  const state = {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
    ry: lerp(a.ry, b.ry, t),
    rx: lerp(a.rx, b.rx, t),
    rz: lerp(a.rz, b.rz, t),
    focus: lerp(a.focus, b.focus, t),
    chapter: p < 0.32 ? 0 : p < 0.7 ? 1 : 2,
    explode: smoothstep(0.48, 0.59, p) * (1 - smoothstep(0.66, 0.76, p)),
    paper: smoothstep(0.87, 1, p),
  };
  if (mobile) {
    state.z *= 1.1;
    state.rz *= 0.7;
  }
  return state;
}
