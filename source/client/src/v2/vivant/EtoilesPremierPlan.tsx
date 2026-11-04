import { useEffect, useRef } from 'react';
import { dprDecor } from '../../utils/sobriete';

/**
 * Étoiles filantes au premier plan (29 octobre 2026, demande du propriétaire : « tu faisais un clic… »).
 * Le ciel (CosmosCanvas) vit derrière les zones de lecture ; ce qui répond au geste doit se voir devant :
 * - un clic ou un toucher lance une étoile filante depuis le doigt, avec une gerbe d'éclats ;
 * - de temps en temps (7 à 13 s), une étoile traverse le haut de l'écran devant les fiches.
 * Aucun clic intercepté, aucun calcul au repos (pas d'image demandée quand rien ne vole),
 * rien en mouvement réduit ni onglet caché.
 */
interface Filante { x: number; y: number; vx: number; vy: number; len: number; life: number; maxLife: number; hue: number; epaisseur: number; }
interface Eclat { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; hue: number; }

const TEINTES = [206, 38, 216, 342, 268];
const MAX_FILANTES = 6, MAX_ECLATS = 90;

export function EtoilesPremierPlan({ dark = true }: { dark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(dark);
  darkRef.current = dark;

  useEffect(() => {
    const cv = ref.current, contexte = cv?.getContext('2d');
    if (!cv || !contexte) return;
    // Lié une fois, non nul : la fonction d'image (déclarée plus bas) s'en sert.
    const ctx: CanvasRenderingContext2D = contexte;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
    let W = 0, H = 0, dpr = 1, raf = 0, precedent = 0, minuteur = 0;
    const filantes: Filante[] = [], eclats: Eclat[] = [];

    const redimensionner = () => {
      if (W && window.innerWidth === W && window.innerHeight <= H) return; // barre d'adresse du téléphone
      dpr = dprDecor(1.5);
      H = window.innerWidth === W ? Math.max(H, window.innerHeight) : window.innerHeight; W = window.innerWidth;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    };
    const effacer = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); };
    const arreter = () => { cancelAnimationFrame(raf); raf = 0; precedent = 0; filantes.length = 0; eclats.length = 0; effacer(); };
    const possible = () => !reduit.matches && !document.hidden;

    const etoile = (cx: number, cy: number, rExt: number, rInt: number, rotation: number) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rotation); ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2, b = a + Math.PI / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rExt, Math.sin(a) * rExt); else ctx.lineTo(Math.cos(a) * rExt, Math.sin(a) * rExt);
        ctx.lineTo(Math.cos(b) * rInt, Math.sin(b) * rInt);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    const lancer = (x: number, y: number, rapide: boolean) => {
      if (filantes.length >= MAX_FILANTES) filantes.shift();
      const angle = (12 + Math.random() * 16) * (Math.PI / 180), vitesse = (rapide ? 15 : 13) + Math.random() * 9;
      filantes.push({ x, y, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse, len: 150 + Math.random() * 150,
        life: 0, maxLife: 40 + Math.random() * 26, hue: TEINTES[Math.floor(Math.random() * TEINTES.length)] ?? 206, epaisseur: 1.7 + Math.random() * 1.3 });
      if (!raf) raf = requestAnimationFrame(image);
    };
    const gerbe = (x: number, y: number) => {
      for (let i = 0; i < 12; i++) {
        if (eclats.length >= MAX_ECLATS) eclats.shift();
        const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4, v = 1.6 + Math.random() * 3.4;
        eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, maxLife: 26 + Math.random() * 18, size: 2.2 + Math.random() * 3, hue: TEINTES[i % TEINTES.length] ?? 206 });
      }
    };

    function image(now: number) {
      raf = 0;
      if (!possible()) { arreter(); return; }
      const k = precedent ? Math.min(3, (now - precedent) / 16.7) : 1; precedent = now;
      effacer(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const force = darkRef.current ? 0.96 : 0.72;
      for (let i = filantes.length - 1; i >= 0; i--) {
        const m = filantes[i]!;
        m.x += m.vx * k; m.y += m.vy * k; m.life += k;
        const p = m.life / m.maxLife;
        const fondu = p < 0.15 ? p / 0.15 : Math.pow(Math.max(0, 1 - p), 1.35);
        const a = fondu * force;
        if (p < 0.85 && Math.random() < 0.5 && eclats.length < MAX_ECLATS) {
          eclats.push({ x: m.x - m.vx * 0.3, y: m.y - m.vy * 0.3, vx: -m.vx * 0.05 + (Math.random() - 0.5) * 0.8, vy: -m.vy * 0.05 + (Math.random() - 0.5) * 0.8 + 0.14,
            life: 0, maxLife: 20 + Math.random() * 18, size: 0.9 + Math.random() * 1.5, hue: m.hue });
        }
        const n = Math.hypot(m.vx, m.vy) || 1, qx = m.x - (m.vx / n) * m.len, qy = m.y - (m.vy / n) * m.len;
        const halo = ctx.createLinearGradient(qx, qy, m.x, m.y);
        halo.addColorStop(0, 'rgba(255,255,255,0)'); halo.addColorStop(0.5, `hsla(${m.hue},92%,70%,${a * 0.28})`); halo.addColorStop(1, `hsla(${m.hue},96%,85%,${a * 0.75})`);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(m.x, m.y); ctx.strokeStyle = halo; ctx.lineWidth = m.epaisseur * 3.6; ctx.stroke();
        const coeur = ctx.createLinearGradient(qx, qy, m.x, m.y);
        coeur.addColorStop(0, 'rgba(255,255,255,0)'); coeur.addColorStop(0.38, `hsla(${m.hue},92%,78%,${a * 0.38})`); coeur.addColorStop(0.84, `hsla(200,96%,90%,${a * 0.92})`); coeur.addColorStop(1, `rgba(255,255,255,${a})`);
        ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(m.x, m.y); ctx.strokeStyle = coeur; ctx.lineWidth = m.epaisseur; ctx.stroke();
        const tete = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 18);
        tete.addColorStop(0, `rgba(255,255,255,${a})`); tete.addColorStop(0.35, `hsla(${m.hue},95%,82%,${a * 0.68})`); tete.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = tete; ctx.beginPath(); ctx.arc(m.x, m.y, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,252,242,${a})`; etoile(m.x, m.y, 9 * fondu, 1.6 * fondu, now * 0.002);
        if (m.life >= m.maxLife || m.x > W + 220 || m.y > H + 220) filantes.splice(i, 1);
      }
      for (let i = eclats.length - 1; i >= 0; i--) {
        const e = eclats[i]!;
        e.x += e.vx * k; e.y += e.vy * k; e.vx *= Math.pow(0.96, k); e.vy *= Math.pow(0.96, k); e.life += k;
        const a = (1 - e.life / e.maxLife) * force;
        ctx.fillStyle = `hsla(${e.hue},95%,86%,${a})`; etoile(e.x, e.y, e.size * 2.2, e.size * 0.5, e.life * 0.08);
        if (e.life >= e.maxLife) eclats.splice(i, 1);
      }
      if (filantes.length || eclats.length) raf = requestAnimationFrame(image); else { precedent = 0; effacer(); }
    }

    // Une étoile part de là où l'on clique (ou touche), vers le bas et la droite, comme dans le ciel.
    const auClic = (e: PointerEvent) => {
      if (!e.isPrimary || e.button > 0 || !possible()) return;
      lancer(e.clientX - 60, Math.max(12, e.clientY - 36), true);
      gerbe(e.clientX, e.clientY);
    };
    // Passage rare devant les fiches, dans le tiers haut de l'écran.
    const programmer = () => {
      window.clearTimeout(minuteur);
      minuteur = window.setTimeout(() => {
        if (possible()) lancer(Math.random() * W * 0.6, Math.random() * H * 0.28, false);
        programmer();
      }, 7000 + Math.random() * 6000);
    };
    const visibilite = () => { if (document.hidden) arreter(); };

    redimensionner(); programmer();
    window.addEventListener('resize', redimensionner);
    window.addEventListener('pointerdown', auClic, { passive: true });
    document.addEventListener('visibilitychange', visibilite);
    reduit.addEventListener('change', arreter);
    return () => {
      arreter(); window.clearTimeout(minuteur);
      window.removeEventListener('resize', redimensionner);
      window.removeEventListener('pointerdown', auClic);
      document.removeEventListener('visibilitychange', visibilite);
      reduit.removeEventListener('change', arreter);
    };
  }, []);

  return <canvas ref={ref} data-vivant="etoiles-avant" aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 12, pointerEvents: 'none', display: 'block' }} />;
}
