import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SPECIALITES, type OffreAnalysee, type Specialite } from '../../../shared/types';
import { FRAGMENT, SOMMET } from './planete-shader';
import { R_ANNEAU, R_ORBITE_EXTERNE, cibleVue, pointAnneau, projeter } from './planete-geometrie';
import { InterrupteurMode } from './Modes';
import './planete.css';

const LIBELLES = ['Cut-out 2D', 'Layout & Posing', 'Vidéo Mapping'] as const;
const COULEURS = ['#f2d49c', '#38bdf9', '#f55c94'] as const;
const COULEUR_AUTRE = '#c9c5ea';
const MAX_SATELLITES = 16;
const MAX_LIGNES = 9;

interface Sat { o: OffreAnalysee; secteur: number; phase: number; graine: number }

const sansExemple = (t: string) => t.replace(/^\[EXEMPLE\]\s*/i, '').replace(/\s*\(fictif\)/gi, '');
const coupe = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

/** Une offre = un satellite, posé dans le secteur de sa discipline, dans l'ordre des scores. */
function construire(offres: OffreAnalysee[], parts: number[]): Sat[] {
  const tries = [...offres].sort((a, b) => b.analyse.score - a.analyse.score).slice(0, MAX_SATELLITES);
  const debut = [0, parts[0] ?? 0, (parts[0] ?? 0) + (parts[1] ?? 0)];
  const groupes: OffreAnalysee[][] = [[], [], [], []];
  for (const o of tries) {
    const i = SPECIALITES.findIndex(s => s === o.analyse.specialites[0]);
    groupes[i < 0 ? 3 : i]!.push(o);
  }
  const sats: Sat[] = [];
  groupes.forEach((g, secteur) => g.forEach((o, j) => {
    const graine = ((o.id.charCodeAt(0) * 31 + o.id.length * 17 + j * 53) % 100) / 100;
    sats.push({ o, secteur: secteur === 3 ? -1 : secteur, phase: secteur === 3 ? 0 : (debut[secteur] ?? 0) + ((j + 0.5) / g.length) * (parts[secteur] ?? 0), graine });
  }));
  return sats.sort((a, b) => b.o.analyse.score - a.o.analyse.score);
}

export function Planete({ offres, ice = false, selected, onSelect, variante = 'grand' }: {
  offres: OffreAnalysee[]; ice?: boolean; selected?: Specialite; onSelect: (s: Specialite) => void; variante?: 'grand' | 'mini';
}) {
  const zone = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const orbite = useRef<SVGPathElement>(null);
  const refSat = useRef<(SVGGElement | null)[]>([]);
  const refLigne = useRef<(SVGPathElement | null)[]>([]);
  const refLi = useRef<(HTMLLIElement | null)[]>([]);
  const liste = useRef<HTMLUListElement>(null);
  const ancres = useRef<({ x: number; y: number } | null)[]>([]);
  const [details, setDetails] = useState(false);
  const [pause, setPause] = useState(false);
  const [survol, setSurvol] = useState<string | null>(null);

  const categories = useMemo(() => SPECIALITES.map((id, i) => ({ id, libelle: LIBELLES[i]!, compte: offres.filter(o => o.analyse.specialites.includes(id)).length })), [offres]);
  const total = categories.reduce((n, c) => n + c.compte, 0);
  const parts = useMemo(() => categories.map(c => (total ? c.compte / total : 1 / 3)), [categories, total]);
  const sats = useMemo(() => construire(offres, parts), [offres, parts]);
  const lignes = sats.slice(0, MAX_LIGNES);
  const reste = Math.max(0, offres.length - lignes.length);
  const grand = variante === 'grand';

  // Valeurs lues par la boucle de dessin, sans relancer le WebGL à chaque changement.
  const etat = useRef({ parts, selected: -1, details: false, pause: false, ice, sats, nLignes: lignes.length });
  etat.current = { parts, selected: selected ? SPECIALITES.indexOf(selected) : -1, details, pause, ice, sats, nLignes: lignes.length };
  const relancer = useRef<(() => void) | null>(null);
  useEffect(() => { relancer.current?.(); }, [parts, selected, details, pause, ice, sats]);

  // Position de l'extrémité gauche de chaque ligne de la liste, pour y accrocher les traits.
  const mesurer = () => {
    const ul = liste.current;
    if (!ul) { ancres.current = []; return; }
    ancres.current = refLi.current.map(li => {
      if (!li) return null;
      const milieu = li.offsetTop + li.offsetHeight / 2 - ul.scrollTop;
      // Les traits suivent les lignes visibles, y compris quand la liste défile.
      return milieu >= 0 && milieu <= ul.clientHeight
        ? { x: ul.offsetLeft + li.offsetLeft - 4, y: ul.offsetTop + milieu } : null;
    });
  };
  useLayoutEffect(() => { mesurer(); relancer.current?.(); });

  useEffect(() => {
    const el = canvas.current, z = zone.current;
    if (!el || !z) return;
    const gl = el.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) { z.dataset.render = 'fallback'; return; }
    const shaders: WebGLShader[] = [];
    const compiler = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) throw Error('shader');
      shaders.push(s); gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('compilation');
      return s;
    };
    const programme = gl.createProgram();
    if (!programme) { z.dataset.render = 'fallback'; return; }
    let tampon: WebGLBuffer | null = null;
    try {
      gl.attachShader(programme, compiler(gl.VERTEX_SHADER, SOMMET));
      gl.attachShader(programme, compiler(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(programme);
      if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) throw Error('liaison');
      tampon = gl.createBuffer();
    } catch { shaders.forEach(s => gl.deleteShader(s)); gl.deleteProgram(programme); z.dataset.render = 'fallback'; return; }
    gl.useProgram(programme);
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(programme, 'a');
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(programme, n);
    const uRes = U('resolution'), uPtr = U('pointer'), uTemps = U('time'), uGlace = U('ice'), uParts = U('shares'), uSel = U('selected'), uCentre = U('center'), uZoom = U('zoom');

    const reduit = matchMedia('(prefers-reduced-motion: reduce)'), fin = matchMedia('(hover: hover) and (pointer: fine)');
    let raf = 0, dedans = true, perdu = false, rect: DOMRect | null = null, dernier = 0, horloge = 4, premier = true;
    let x = 0, y = 0, tx = 0, ty = 0, W = 1, H = 1;
    const cur = { cx: 0, cy: 0, zoom: 1 };

    const dessiner = (maintenant: number) => {
      raf = 0;
      if (perdu || document.hidden || !dedans) return;
      const e = etat.current;
      const fige = reduit.matches || e.pause;
      const dt = dernier ? Math.min(40, maintenant - dernier) : 16.67;
      dernier = maintenant;
      const k = 1 - Math.pow(0.9, dt / 16.67);
      if (!fige) { horloge += dt / 1000; x += (tx - x) * k; y += (ty - y) * k; } else { x = y = 0; }
      const cible = cibleVue(W, H, e.details, variante);
      if (premier || reduit.matches) { Object.assign(cur, cible); premier = false; }
      else { cur.cx += (cible.cx - cur.cx) * k * 0.55; cur.cy += (cible.cy - cur.cy) * k * 0.55; cur.zoom += (cible.zoom - cur.zoom) * k * 0.55; }
      const temps = fige ? 4 : horloge;
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(uRes, el.width, el.height); gl.uniform2f(uPtr, x, y); gl.uniform1f(uTemps, temps);
      gl.uniform1f(uGlace, e.ice ? 1 : 0); gl.uniform3fv(uParts, e.parts); gl.uniform1f(uSel, e.selected);
      gl.uniform2f(uCentre, cur.cx, cur.cy); gl.uniform1f(uZoom, cur.zoom);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      z.dataset.render = 'webgl';
      placer(temps);
      const enTransition = Math.abs(cible.zoom - cur.zoom) > 0.002 || Math.abs(cible.cx - cur.cx) > 0.002 || Math.abs(cible.cy - cur.cy) > 0.002;
      if (!fige || enTransition) raf = requestAnimationFrame(dessiner);
    };

    /** Pose chaque satellite et chaque trait sur l'anneau, à partir du même temps que le shader. */
    const placer = (temps: number) => {
      const e = etat.current;
      const vue = { W, H, ...cur };
      let orbiteExterne = false;
      e.sats.forEach((s, i) => {
        const alpha = s.secteur >= 0 ? 2 * Math.PI * (s.phase - 0.5 - temps * 0.012) : s.graine * 6.2832 + temps * 0.05;
        const R = s.secteur >= 0 ? R_ANNEAU : R_ORBITE_EXTERNE;
        if (s.secteur < 0) orbiteExterne = true;
        const pr = projeter(pointAnneau(alpha, R, x), vue, x, y);
        const g = refSat.current[i];
        if (g) {
          const echelle = (0.78 + 0.4 * Math.min(1, Math.max(0, (pr.z + 1.2) / 2.4))) * Math.min(1.25, 0.55 + cur.zoom * 0.6);
          g.setAttribute('transform', `translate(${pr.x.toFixed(1)} ${pr.y.toFixed(1)}) scale(${echelle.toFixed(3)})`);
          g.style.opacity = pr.derriere ? '0.2' : e.selected >= 0 && s.secteur !== e.selected ? '0.35' : '1';
        }
        const l = refLigne.current[i];
        const ancre = ancres.current[i];
        if (l) {
          if (e.details && ancre && i < e.nLignes && !pr.derriere) {
            const dx = (ancre.x - pr.x) * 0.55;
            l.setAttribute('d', `M${pr.x.toFixed(1)} ${pr.y.toFixed(1)}C${(pr.x + dx).toFixed(1)} ${pr.y.toFixed(1)} ${(ancre.x - dx).toFixed(1)} ${ancre.y.toFixed(1)} ${ancre.x.toFixed(1)} ${ancre.y.toFixed(1)}`);
          } else l.setAttribute('d', 'M0 0');
        }
      });
      const o = orbite.current;
      if (o) {
        if (orbiteExterne) {
          let d = '';
          for (let k = 0; k <= 48; k++) { const p = projeter(pointAnneau((k / 48) * 6.2832, R_ORBITE_EXTERNE, x), vue, x, y); d += `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }
          o.setAttribute('d', d);
        } else o.setAttribute('d', 'M0 0');
      }
    };

    const demarrer = () => { cancelAnimationFrame(raf); raf = 0; dernier = 0; if (dedans && !document.hidden && !perdu) raf = requestAnimationFrame(dessiner); };
    relancer.current = demarrer;
    const redimensionner = () => {
      rect = null;
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = Math.max(1, z.clientWidth);
      z.classList.toggle('est-petit', variante === 'grand' && W < 560);
      H = Math.max(1, z.clientHeight);
      el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
      premier = true; mesurer(); demarrer();
    };
    const bouger = (e: PointerEvent) => {
      if (!fin.matches || reduit.matches || etat.current.pause || e.pointerType === 'touch') return;
      rect ??= z.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width) * 2 - 1; ty = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    };
    const quitter = () => { tx = ty = 0; rect = null; };
    const defiler = () => { rect = null; };
    const contextePerdu = (e: Event) => { e.preventDefault(); perdu = true; cancelAnimationFrame(raf); z.dataset.render = 'fallback'; };
    const ro = new ResizeObserver(redimensionner); ro.observe(z);
    const io = new IntersectionObserver(([en]) => { dedans = Boolean(en?.isIntersecting); demarrer(); }, { threshold: 0.01 }); io.observe(z);
    z.addEventListener('pointermove', bouger, { passive: true }); z.addEventListener('pointerleave', quitter, { passive: true });
    document.addEventListener('visibilitychange', demarrer); window.addEventListener('scroll', defiler, { passive: true });
    reduit.addEventListener('change', demarrer);
    el.addEventListener('webglcontextlost', contextePerdu);
    redimensionner();
    return () => {
      relancer.current = null; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      z.removeEventListener('pointermove', bouger); z.removeEventListener('pointerleave', quitter);
      document.removeEventListener('visibilitychange', demarrer); window.removeEventListener('scroll', defiler);
      reduit.removeEventListener('change', demarrer); el.removeEventListener('webglcontextlost', contextePerdu);
      gl.deleteBuffer(tampon); shaders.forEach(s => gl.deleteShader(s)); gl.deleteProgram(programme);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variante]);

  const ouvrir = (id: string) => { location.hash = `offre/${id}`; };
  const couleur = (s: Sat) => (s.secteur >= 0 ? COULEURS[s.secteur]! : COULEUR_AUTRE);

  return (
    <div className={`planete planete-${variante}${details ? ' avec-details' : ''}`} ref={zone} data-render="fallback">
      <div className="orb-fallback" aria-hidden="true"><i /><b /></div>
      <canvas ref={canvas} aria-hidden="true" />
      <svg className="planete-calque" aria-hidden="true">
        <path ref={orbite} className="planete-orbite" />
        <g className="planete-traits">
          {sats.map((s, i) => <path key={s.o.id} ref={el => { refLigne.current[i] = el; }} className={`planete-trait${survol === s.o.id ? ' est-survol' : ''}`} pathLength={1} style={{ ['--i' as string]: i, stroke: couleur(s) }} />)}
        </g>
        <g className="planete-satellites">
          {sats.map((s, i) => {
            const c = couleur(s);
            const pose = s.o.analyse.poseCle;
            return (
              <g key={s.o.id} ref={el => { refSat.current[i] = el; }} className={`sat${pose ? ' est-pose' : ''}${survol === s.o.id ? ' est-survol' : ''}`}>
                <circle className="sat-halo" r={pose ? 15 : 11} fill={c} />
                <circle className="sat-corps" r={4.2 + s.o.analyse.score / 100 * 4.5} fill={c} />
                <circle className="sat-reflet" cx="-1.4" cy="-1.6" r="1.5" fill="#fff" />
                {pose && <path className="sat-etoile" d="m0-12 2.2 5.2 5.2 2.2-5.2 2.2L0-.8l-2.2-5.2-5.2-2.2 5.2-2.2z" transform="translate(0 -3) scale(.8)" fill="#fff" />}
                <circle className="sat-zone" r="16" onPointerEnter={() => setSurvol(s.o.id)} onPointerLeave={() => setSurvol(null)} onClick={() => ouvrir(s.o.id)}>
                  <title>{`${sansExemple(s.o.entreprise)} — ${Math.round(s.o.analyse.score)} %`}</title>
                </circle>
              </g>
            );
          })}
        </g>
      </svg>

      {grand && (
        <div className="planete-legende" role="group" aria-label="Filtrer par discipline">
          {categories.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={selected === c.id} className={selected === c.id ? 'est-actif' : ''} onClick={() => onSelect(c.id)}>
              <i style={{ background: COULEURS[i] }} />{c.libelle}<b>{c.compte}</b>
            </button>
          ))}
        </div>
      )}

      {grand && (
        <ul className={`planete-liste${details ? ' est-visible' : ''}`} ref={liste} onScroll={() => { mesurer(); relancer.current?.(); }} aria-label="Les offres autour de la planète" aria-hidden={!details}>
          {lignes.map((s, i) => (
            <li key={s.o.id} ref={el => { refLi.current[i] = el; }} className={survol === s.o.id ? 'est-survol' : ''} style={{ ['--i' as string]: i }}
              onPointerEnter={() => setSurvol(s.o.id)} onPointerLeave={() => setSurvol(null)}>
              <a href={`#offre/${s.o.id}`} tabIndex={details ? 0 : -1}>
                <span className="pl-puce" style={{ background: couleur(s) }} />
                <span className="pl-texte"><strong className="pl-nom">{coupe(sansExemple(s.o.entreprise), 26)}</strong><small>{coupe(sansExemple(s.o.titre), 46)}</small></span>
                <b className="pl-score">{Math.round(s.o.analyse.score)}<i>%</i></b>
              </a>
            </li>
          ))}
          {reste > 0 && <li className="planete-autres" style={{ ['--i' as string]: lignes.length }}><a href="#offres" tabIndex={details ? 0 : -1}>+ {reste} autre{reste > 1 ? 's' : ''} offre{reste > 1 ? 's' : ''}</a></li>}
        </ul>
      )}

      {grand && (
        <div className="planete-pied">
          <InterrupteurMode titre="Détails" variante="neutre" compact etat={details} onChange={() => setDetails(d => !d)} />
          <InterrupteurMode titre="Mouvement" variante="neutre" compact etat={!pause} onChange={() => setPause(p => !p)} />
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {offres.length === 0 ? 'Aucune offre pour le moment.' : `${offres.length} offre${offres.length > 1 ? 's' : ''} en orbite. ${details ? 'Détails affichés.' : 'Active les détails pour lire le nom de chaque offre.'}`}
      </p>
    </div>
  );
}
