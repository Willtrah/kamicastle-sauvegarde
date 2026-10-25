import { useEffect, useRef } from 'react';

/** Reflet de banc multiplane : lecture de géométrie à l'entrée/invalidation,
 * jamais dans la boucle de rendu ; arrêt réel au repos, en tactile et en reduced. */
export function useMatiereCarte(maxDeg = 2) {
  const elRef = useRef<HTMLElement>(null);
  const glRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = elRef.current;
    const gl = glRef.current;
    if (!el || !gl) return;
    const reduit = matchMedia('(prefers-reduced-motion: reduce)');
    const fin = matchMedia('(hover: hover) and (pointer: fine)');
    let rect: DOMRect | null = null;
    let raf = 0, precedent = 0;
    let x = 50, y = 50, tx = 50, ty = 50;
    const arreter = () => {
      cancelAnimationFrame(raf); raf = 0; precedent = 0;
      el.style.removeProperty('transform');
      el.style.removeProperty('will-change');
      gl.style.opacity = '0';
      x = y = tx = ty = 50;
      rect = null;
    };
    const dessiner = (t: number) => {
      raf = 0;
      const pas = precedent ? Math.min(40, t - precedent) : 16.67;
      precedent = t;
      const k = 1 - Math.pow(.88, pas / 16.67);
      x += (tx - x) * k; y += (ty - y) * k;
      el.style.transform = `perspective(1200px) rotateX(${((50-y)/50*maxDeg).toFixed(2)}deg) rotateY(${((x-50)/50*maxDeg).toFixed(2)}deg)`;
      gl.style.setProperty('--carte-x', `${x.toFixed(2)}%`);
      gl.style.setProperty('--carte-y', `${(y*.4).toFixed(2)}%`);
      if (Math.abs(x-tx) + Math.abs(y-ty) > .05) raf = requestAnimationFrame(dessiner);
      else { precedent = 0; el.style.removeProperty('will-change'); }
    };
    const bouger = (e: PointerEvent) => {
      if (reduit.matches || !fin.matches || e.pointerType === 'touch' || document.hidden) return;
      rect ??= el.getBoundingClientRect();
      tx = Math.max(0, Math.min(100, (e.clientX-rect.left) / Math.max(1,rect.width)*100));
      ty = Math.max(0, Math.min(100, (e.clientY-rect.top) / Math.max(1,rect.height)*100));
      gl.style.opacity = '1';
      if (!raf) { el.style.willChange = 'transform'; raf = requestAnimationFrame(dessiner); }
    };
    const invalider = () => { rect = null; };
    const cacher = () => { if (document.hidden) arreter(); };
    el.addEventListener('pointermove', bouger, { passive: true });
    el.addEventListener('pointerleave', arreter);
    el.addEventListener('pointercancel', arreter);
    window.addEventListener('scroll', invalider, { passive: true, capture: true });
    window.addEventListener('resize', invalider, { passive: true });
    window.addEventListener('blur', arreter);
    document.addEventListener('visibilitychange', cacher);
    reduit.addEventListener('change', arreter);
    fin.addEventListener('change', arreter);
    const observation = new ResizeObserver(invalider);
    observation.observe(el);
    return () => {
      arreter(); observation.disconnect();
      el.removeEventListener('pointermove', bouger);
      el.removeEventListener('pointerleave', arreter);
      el.removeEventListener('pointercancel', arreter);
      window.removeEventListener('scroll', invalider, true);
      window.removeEventListener('resize', invalider);
      window.removeEventListener('blur', arreter);
      document.removeEventListener('visibilitychange', cacher);
      reduit.removeEventListener('change', arreter);
      fin.removeEventListener('change', arreter);
    };
  }, [maxDeg]);
  return { elRef, glRef };
}
