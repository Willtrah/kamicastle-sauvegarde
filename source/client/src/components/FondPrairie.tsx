import { memo, useMemo } from 'react';

/**
 * Décor « Prairie » derrière tout le site : collines, arbres et herbe en papier découpé, dessinés en SVG
 * (nets à toutes les tailles d'écran, aucune image à charger). Le soir en salle noire, le jour sur papier clair.
 * L'herbe ondule et des lucioles s'allument doucement ; tout s'arrête si le mouvement est réduit.
 */

type Teintes = {
  ciel: [string, string, string]; astre: string; halo: string; loin: string; arbresLoin: string; milieu: string; pres: string;
  herbe: [string, string, string]; pointe: string; tronc: string; feuilles: [string, string, string]; fleurs: [string, string]; voile: string;
};

const SOIR: Teintes = {
  ciel: ['#0f2340', '#3d5f80', '#f0b070'], astre: '#fff3d1', halo: 'rgba(255,226,160,0.42)',
  loin: '#2f5d4a', arbresLoin: '#24493a', milieu: '#356f45', pres: '#3b7f44',
  herbe: ['#357f3d', '#47974a', '#5fae52'], pointe: '#9fd572', tronc: '#4a3324',
  feuilles: ['#25592f', '#357a3b', '#57a049'], fleurs: ['#ffd27a', '#ffe3ef'], voile: 'rgba(4,10,12,0.28)',
};
const JOUR: Teintes = {
  ciel: ['#8fcbe8', '#cfeaf2', '#fbf1d3'], astre: '#fff6d6', halo: 'rgba(255,240,190,0.35)',
  loin: '#8fbf86', arbresLoin: '#6fa76c', milieu: '#74b05f', pres: '#5e9f4c',
  herbe: ['#4f9440', '#63a84b', '#7dbd57'], pointe: '#b6dc84', tronc: '#6b4a32',
  feuilles: ['#3f7d3a', '#559447', '#73ad55'], fleurs: ['#f2b84b', '#ffffff'], voile: 'rgba(255,253,246,0.32)',
};

/** Hasard fixe : la même prairie à chaque visite. */
function hasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const L = 1600;
const H = 1000;

function brins(graine: number, n: number, base: number, haut: number) {
  const r = hasard(graine);
  return Array.from({ length: n }, (_, i) => {
    const x = (i / n) * (L + 40) - 20 + r() * 14;
    const h = haut * (0.55 + r() * 0.6);
    const pench = (r() - 0.5) * h * 0.5;
    const w = 5 + r() * 6;
    const y = base + r() * 18;
    return { d: `M${(x - w / 2).toFixed(1)} ${y} Q${(x + pench * 0.3).toFixed(1)} ${(y - h * 0.6).toFixed(1)} ${(x + pench).toFixed(1)} ${(y - h).toFixed(1)} Q${(x + pench * 0.3 + w * 0.2).toFixed(1)} ${(y - h * 0.55).toFixed(1)} ${(x + w / 2).toFixed(1)} ${y}Z`, t: i % 3 };
  });
}

function Arbre({ x, y, k, c, miroir = false }: { x: number; y: number; k: number; c: Teintes; miroir?: boolean }) {
  // Un arbre en papier découpé : tronc, puis trois couches de feuillage, chacune avec son ombre décalée.
  const amas: [number, number, number, number][] = [
    [0, -250, 120, 0], [-95, -200, 95, 0], [95, -205, 100, 0], [-50, -320, 95, 1], [55, -315, 100, 1], [0, -390, 80, 2], [-120, -150, 70, 1], [125, -150, 72, 1],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${miroir ? -k : k} ${k})`}>
      <path d="M-22 0 C-18 -60 -26 -120 -14 -190 L14 -190 C24 -120 18 -60 26 0 Z" fill={c.tronc} />
      <path d="M-6 -150 C-40 -180 -70 -190 -96 -200 M8 -170 C40 -200 66 -214 90 -224" stroke={c.tronc} strokeWidth="12" strokeLinecap="round" fill="none" />
      {amas.map(([ax, ay, ar], i) => <circle key={`o${i}`} cx={ax + 8} cy={ay + 10} r={ar} fill="rgba(0,0,0,0.18)" />)}
      {amas.map(([ax, ay, ar, t], i) => <circle key={i} cx={ax} cy={ay} r={ar} fill={c.feuilles[t]} />)}
      {amas.filter(a => a[3] > 0).map(([ax, ay, ar], i) => <path key={`l${i}`} d={`M${ax - ar * 0.7} ${ay - ar * 0.15} A${ar} ${ar} 0 0 1 ${ax + ar * 0.1} ${ay - ar * 0.72}`} stroke="rgba(255,255,255,0.16)" strokeWidth="6" strokeLinecap="round" fill="none" />)}
    </g>
  );
}

function Prairie({ dark }: { dark: boolean }) {
  const c = dark ? SOIR : JOUR;
  const herbe = useMemo(() => [brins(7, 170, 1000, 120), brins(19, 130, 1000, 170)], []);
  const fleurs = useMemo(() => { const r = hasard(3); return Array.from({ length: 34 }, () => ({ x: r() * L, y: 905 + r() * 80, r: 3 + r() * 4, t: r() > 0.5 ? 1 : 0 })); }, []);
  const lucioles = useMemo(() => { const r = hasard(11); return Array.from({ length: 22 }, (_, i) => ({ x: r() * L, y: 540 + r() * 380, d: (i % 7) * 0.9 })); }, []);
  const loin = useMemo(() => { const r = hasard(5); return Array.from({ length: 26 }, (_, i) => ({ x: i * 64 + r() * 30, r: 16 + r() * 18 })); }, []);
  return (
    <svg className="fond-prairie" viewBox={`0 0 ${L} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fp-ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.ciel[0]} /><stop offset="0.38" stopColor={c.ciel[1]} /><stop offset="0.62" stopColor={c.ciel[2]} />
        </linearGradient>
        <radialGradient id="fp-halo"><stop offset="0" stopColor={c.halo} /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient>
        <linearGradient id="fp-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.voile} stopOpacity="0.35" /><stop offset="0.6" stopColor={c.voile} stopOpacity="0.15" /><stop offset="1" stopColor={c.voile} />
        </linearGradient>
      </defs>
      <rect width={L} height={H} fill="url(#fp-ciel)" />
      <circle cx="1240" cy="330" r="260" fill="url(#fp-halo)" />
      <circle cx="1240" cy="330" r="54" fill={c.astre} />
      {/* Collines lointaines et leur rangée d'arbres */}
      {loin.map((a, i) => <circle key={i} cx={a.x} cy={560 - (i % 3) * 6} r={a.r} fill={c.arbresLoin} />)}
      <path d="M0 570 C240 520 420 530 640 560 C860 590 1060 520 1280 535 C1440 545 1540 560 1600 550 L1600 1000 L0 1000Z" fill={c.loin} />
      <path d="M0 680 C260 635 520 645 760 680 C1000 715 1260 645 1600 665 L1600 1000 L0 1000Z" fill={c.milieu} />
      <Arbre x={1080} y={705} k={0.5} c={c} />
      <Arbre x={560} y={690} k={0.4} c={c} miroir />
      <Arbre x={300} y={700} k={0.46} c={c} miroir />
      <path d="M0 800 C300 760 600 770 900 800 C1180 828 1400 782 1600 790 L1600 1000 L0 1000Z" fill={c.pres} />
      <Arbre x={120} y={940} k={1.45} c={c} />
      <Arbre x={1500} y={950} k={1.35} c={c} miroir />
      {[0, 1, 2].map(t => <g key={t} className={`fp-vent fp-v${t}`}>{herbe[0]!.filter(b => b.t === t).map((b, i) => <path key={i} d={b.d} fill={c.herbe[t]} />)}</g>)}
      {fleurs.map((f, i) => <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={c.fleurs[f.t]} />)}
      {[0, 1, 2].map(t => <g key={t} className={`fp-vent fp-v${t}`}>{herbe[1]!.filter(b => b.t === t).map((b, i) => <path key={i} d={b.d} fill={t === 2 ? c.pointe : c.herbe[t]} />)}</g>)}
      {dark && lucioles.map((l, i) => <circle key={i} className="fp-luciole" cx={l.x} cy={l.y} r="3.2" fill="#f8e7a0" style={{ animationDelay: `${l.d}s` }} />)}
      <rect width={L} height={H} fill="url(#fp-voile)" />
    </svg>
  );
}

export const FondPrairie = memo(Prairie);
