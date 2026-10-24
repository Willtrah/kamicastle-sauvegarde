import { useCallback, useEffect, useRef, useState } from 'react';
import { playSouffleNuageSound, playTintementBoiteSound } from '../utils/sound';
import { useStudio } from './Studio';
import type { Idee } from './api';

// ─── Dictée vocale (reconnaissance de la parole du navigateur) ───────────────
type Reco = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null;
  onsoundstart: (() => void) | null; onspeechstart: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
const constructeurReco = (): (new () => Reco) | null =>
  typeof window === 'undefined' ? null : (((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) ?? null);
export const dicteeDisponible = () => constructeurReco() !== null;

const NBSP = ' ';
/** « virgule », « point d'interrogation », « à la ligne »… dits à voix haute deviennent de la ponctuation. */
export function ponctuer(brut: string): string {
  const commandes: [RegExp, string][] = [
    [/\s*\bpoint d['’ ]?interrogation\b\s*/gi, `${NBSP}? `],
    [/\s*\bpoint d['’ ]?exclamation\b\s*/gi, `${NBSP}! `],
    [/\s*\bpoints? de suspension\b\s*/gi, '… '],
    [/\s*\bpoint[- ]virgule\b\s*/gi, `${NBSP}; `],
    [/\s*\bdeux[- ]points\b\s*/gi, `${NBSP}: `],
    [/\s*\bvirgule\b\s*/gi, ', '],
    [/\s*\bpoint final\b\s*/gi, '. '],
    [/\s*\b(?:à|a) la ligne\b\s*/gi, '\n'],
    [/\s*\bnouvelle ligne\b\s*/gi, '\n'],
    [/\s*\bouvrez? (?:la )?parenth[eè]se\b\s*/gi, ' ('],
    [/\s*\bfermez? (?:la )?parenth[eè]se\b\s*/gi, ') '],
    [/\s*\bouvrez? (?:les )?guillemets\b\s*/gi, ' « '],
    [/\s*\bfermez? (?:les )?guillemets\b\s*/gi, ' » '],
  ];
  let t = brut;
  for (const [re, rep] of commandes) t = t.replace(re, rep);
  return t.replace(/\s+point\s*$/i, '. ');
}

/** Ajoute un morceau dicté au texte existant : espace, majuscule en début de phrase. */
export function ajouterSegment(actuel: string, brut: string): string {
  const seg = ponctuer(brut).trim();
  if (!seg) return actuel;
  const debutPhrase = actuel.trim() === '' || /[.!?…]\s*$|\n\s*$/.test(actuel);
  const morceau = debutPhrase ? seg.charAt(0).toUpperCase() + seg.slice(1) : seg;
  const colle = actuel === '' || /[\s(«]$/.test(actuel) || /^[ ,.;:!?…)»\n]/.test(morceau);
  return actuel + (colle ? '' : ' ') + morceau;
}

type ErreurDictee = 'refuse' | 'reseau' | 'micro' | 'indisponible' | 'autre';
export const MESSAGES_DICTEE: Record<ErreurDictee, string> = {
  refuse: 'Le micro est bloqué. Autorise-le dans la barre d’adresse du navigateur, puis réessaie.',
  reseau: 'La dictée a besoin d’internet (le navigateur envoie la voix à son service de reconnaissance).',
  micro: 'Aucun micro détecté sur cet appareil.',
  indisponible: 'La dictée vocale n’existe pas sur ce navigateur. Essaie Chrome, Edge ou Safari — ou écris au clavier.',
  autre: 'La dictée s’est interrompue. Appuie de nouveau sur le micro.',
};

export function useDictee(onSegment: (texte: string) => void) {
  const [ecoute, setEcoute] = useState(false);
  const [parle, setParle] = useState(false);
  const [provisoire, setProvisoire] = useState('');
  const [erreur, setErreur] = useState<ErreurDictee | null>(null);
  const reco = useRef<Reco | null>(null);
  const voulu = useRef(false);
  const dernier = useRef('');
  const silence = useRef<number | undefined>(undefined);
  const rappel = useRef(onSegment);
  rappel.current = onSegment;

  const battement = useCallback(() => {
    setParle(true);
    window.clearTimeout(silence.current);
    silence.current = window.setTimeout(() => setParle(false), 900);
  }, []);

  const arreter = useCallback(() => {
    voulu.current = false;
    try { reco.current?.stop(); } catch { /* déjà arrêté */ }
    setEcoute(false); setParle(false); setProvisoire('');
  }, []);

  const demarrer = useCallback(() => {
    const Ctor = constructeurReco();
    if (!Ctor) { setErreur('indisponible'); return; }
    setErreur(null);
    const r = new Ctor();
    // Sur Android, le mode continu renvoie plusieurs fois la même phrase : on dicte phrase par phrase (relance automatique).
    const android = /Android/i.test(navigator.userAgent);
    r.lang = 'fr-FR'; r.continuous = !android; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = e => {
      let fin = '', prov = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) fin += res[0].transcript; else prov += res[0].transcript;
      }
      battement();
      // Garde-fou : une même phrase finale reçue deux fois de suite n'est écrite qu'une fois.
      const net = fin.trim().toLowerCase();
      if (net && net !== dernier.current) { dernier.current = net; rappel.current(fin); }
      setProvisoire(prov);
    };
    r.onsoundstart = battement;
    r.onspeechstart = battement;
    r.onerror = e => {
      const code = String(e?.error ?? '');
      if (code === 'no-speech' || code === 'aborted') return;
      voulu.current = false; setEcoute(false); setParle(false); setProvisoire('');
      setErreur(code === 'not-allowed' || code === 'service-not-allowed' ? 'refuse' : code === 'network' ? 'reseau' : code === 'audio-capture' ? 'micro' : 'autre');
    };
    r.onend = () => {
      // Chrome coupe la dictée après un silence : on la relance tant que Joanna n'a pas dit stop.
      if (voulu.current) { try { r.start(); return; } catch { voulu.current = false; } }
      setEcoute(false); setParle(false); setProvisoire('');
    };
    reco.current = r;
    voulu.current = true;
    try { r.start(); setEcoute(true); } catch { voulu.current = false; setErreur('autre'); }
  }, [battement]);

  useEffect(() => () => { voulu.current = false; window.clearTimeout(silence.current); try { reco.current?.abort(); } catch { /* ignoré */ } }, []);
  return { ecoute, parle, provisoire, erreur, demarrer, arreter, disponible: dicteeDisponible(), effacerErreur: () => setErreur(null) };
}

export function IconeMicro() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2.5" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" />
    </svg>
  );
}

// ─── Animation : l'idée devient un nuage et file dans la boîte ───────────────
const extrait = (t: string, max: number) => { const n = t.replace(/\s+/g, ' ').trim(); return n.length > max ? n.slice(0, max - 1).trimEnd() + '…' : n; };

const NUAGE_SVG = `<svg viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="nuage-degrade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6e0ff"/></linearGradient></defs><g fill="url(#nuage-degrade)"><circle cx="55" cy="72" r="30"/><circle cx="92" cy="52" r="38"/><circle cx="136" cy="58" r="34"/><circle cx="162" cy="78" r="26"/><rect x="40" y="72" width="136" height="36" rx="18"/></g><path d="M62 52c8-14 24-20 38-14" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/></svg>`;

interface Point { x: number; y: number }
const bezier = (a: Point, c: Point, b: Point, t: number): Point => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});

/** Lance le vol du nuage ; résout au moment où il tombe dans la fente de la boîte. */
function volerNuage(texte: string, depart: Point, arrivee: Point, surImpact: () => void): Promise<void> {
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduit) { surImpact(); return new Promise(r => window.setTimeout(r, 250)); }
  const L = 200, H = 120;
  const nuage = document.createElement('div');
  nuage.className = 'nuage-vol';
  nuage.setAttribute('aria-hidden', 'true');
  nuage.innerHTML = `${NUAGE_SVG}<span class="nuage-vol-texte"></span>`;
  (nuage.querySelector('.nuage-vol-texte') as HTMLElement).textContent = extrait(texte, 44);
  Object.assign(nuage.style, { left: `${depart.x - L / 2}px`, top: `${depart.y - H / 2}px`, width: `${L}px`, height: `${H}px` });
  document.body.appendChild(nuage);

  const haut = Math.min(depart.y, arrivee.y) - 150;
  const ctrl: Point = { x: (depart.x + arrivee.x) / 2 + (arrivee.x > depart.x ? -40 : 40), y: haut };
  const echant = (decalageX = 0, decalageY = 0) => Array.from({ length: 21 }, (_, i) => {
    const t = i / 20;
    const p = bezier(depart, ctrl, arrivee, t);
    return { t, dx: p.x - depart.x + decalageX * (1 - t), dy: p.y - depart.y + decalageY * (1 - t) };
  });

  const DUREE = 2100;
  const cadres: Keyframe[] = echant().map(({ t, dx, dy }) => {
    const gonfle = t < 0.1 ? 0.55 + t * 6 : 1.15 - 0.55 * Math.min(1, (t - 0.1) / 0.8);
    const balance = Math.sin(t * Math.PI * 3) * 7 * (1 - t);
    const aplati = t > 0.9 ? 1 - (t - 0.9) * 8 : 1;
    return { offset: t, transform: `translate(${dx}px, ${dy}px) rotate(${balance}deg) scale(${gonfle}, ${Math.max(0.12, gonfle * aplati)})`, opacity: t > 0.96 ? 0 : 1 };
  });
  const vol = nuage.animate(cadres, { duration: DUREE, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });

  // Petites bouffées qui suivent le nuage.
  const bouffees: Animation[] = [];
  for (let k = 0; k < 6; k++) {
    const b = document.createElement('i');
    b.className = 'nuage-bouffee';
    const taille = 14 + (k % 3) * 7;
    Object.assign(b.style, { left: `${depart.x - taille / 2}px`, top: `${depart.y - taille / 2}px`, width: `${taille}px`, height: `${taille}px` });
    document.body.appendChild(b);
    const ox = (k % 2 ? 1 : -1) * (14 + k * 6), oy = 10 + k * 4;
    const cb: Keyframe[] = echant(ox, oy).map(({ t, dx, dy }) => ({ offset: t, transform: `translate(${dx}px, ${dy}px) scale(${1 - t * 0.7})`, opacity: t < 0.08 ? t * 9 : 0.85 * (1 - t) }));
    const a = b.animate(cb, { duration: DUREE, delay: 90 + k * 95, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    a.onfinish = () => b.remove();
    bouffees.push(a);
  }

  return new Promise(resolve => {
    window.setTimeout(surImpact, DUREE * 0.93);
    vol.onfinish = () => { nuage.remove(); resolve(); };
  });
}

function jaillirEtoiles(centre: Point) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 12; i++) {
    const e = document.createElement('i');
    e.className = 'etincelle';
    e.textContent = i % 3 === 0 ? '♥' : '✦';
    Object.assign(e.style, { left: `${centre.x}px`, top: `${centre.y}px`, color: `var(--pal-${['warm', 'hot', 'cool', 'violet'][i % 4]})`, fontSize: `${10 + (i % 4) * 4}px` });
    document.body.appendChild(e);
    const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 46 + Math.random() * 60;
    const a = e.animate([
      { transform: 'translate(-50%,-50%) scale(0.2) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist - 26}px)) scale(1) rotate(${(i % 2 ? 1 : -1) * 160}deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist * 1.1}px), calc(-50% + ${Math.sin(angle) * dist + 14}px)) scale(0.4) rotate(${(i % 2 ? 1 : -1) * 220}deg)`, opacity: 0 },
    ], { duration: 950 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    a.onfinish = () => e.remove();
  }
}

// ─── La boîte à idées ───────────────────────────────────────────────────────
export function BoiteSvg() {
  return (
    <svg className="boite-svg" viewBox="0 0 260 250" aria-hidden="true">
      <defs>
        <linearGradient id="bi-corps" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--pal-hot)' }} /><stop offset="1" style={{ stopColor: 'var(--pal-violet)' }} />
        </linearGradient>
        <linearGradient id="bi-corps-ombre" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset=".18" stopColor="#000" stopOpacity="0" /><stop offset=".82" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="bi-couvercle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--pal-warm)' }} /><stop offset="1" style={{ stopColor: 'var(--pal-hot)' }} />
        </linearGradient>
        <radialGradient id="bi-lueur" cx=".5" cy=".5" r=".6"><stop offset="0" stopColor="#fff7d6" /><stop offset="1" style={{ stopColor: 'var(--pal-warm)', stopOpacity: 0 }} /></radialGradient>
        <pattern id="bi-bois" width="12" height="122" patternUnits="userSpaceOnUse"><path d="M3 0v122M9 0v122" stroke="#fff" strokeOpacity=".07" strokeWidth="1.2" /></pattern>
      </defs>
      <ellipse cx="130" cy="236" rx="100" ry="10" fill="#000" opacity=".35" className="boite-ombre" />
      <g className="boite-corps">
        <rect x="38" y="108" width="184" height="124" rx="16" fill="url(#bi-corps)" />
        <rect x="38" y="108" width="184" height="124" rx="16" fill="url(#bi-bois)" />
        <rect x="38" y="108" width="184" height="124" rx="16" fill="url(#bi-corps-ombre)" />
        <rect x="38.6" y="108.6" width="182.8" height="122.8" rx="15.5" fill="none" stroke="#fff" strokeOpacity=".28" />
        <g className="boite-etiquette">
          <rect x="70" y="140" width="120" height="58" rx="10" fill="#fbf4e6" stroke="#e8c98c" strokeWidth="1.4" />
          <path d="M80 150h100" stroke="#e8c98c" strokeWidth="1" strokeDasharray="2 4" />
          <text x="130" y="184" textAnchor="middle" className="boite-mot">idées</text>
          <path d="m169 160 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" fill="#e8a33d" opacity=".9" transform="translate(-4,-6) scale(.8)" />
        </g>
        <circle cx="56" cy="214" r="3.4" fill="#fff" opacity=".5" /><circle cx="204" cy="214" r="3.4" fill="#fff" opacity=".5" />
      </g>
      <g className="boite-couvercle">
        <rect x="26" y="82" width="208" height="36" rx="13" fill="url(#bi-couvercle)" />
        <rect x="26.6" y="82.6" width="206.8" height="34.8" rx="12.5" fill="none" stroke="#fff" strokeOpacity=".4" />
        <rect x="80" y="94" width="100" height="12" rx="6" fill="#1a1030" />
        <rect className="boite-lueur" x="74" y="86" width="112" height="28" rx="14" fill="url(#bi-lueur)" opacity="0" />
        <path d="M34 90h24M206 90h20" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="boite-clochette">
        <path d="M222 80v-12" stroke="var(--pal-warm)" strokeWidth="2" />
        <path d="M212 64q0-14 10-14t10 14z" fill="var(--pal-warm)" stroke="#fff" strokeOpacity=".5" />
        <circle cx="222" cy="66" r="3" fill="#fff" opacity=".85" />
      </g>
    </svg>
  );
}

function dateCourte(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

export function TiroirIdees() {
  const { idees, envoyerIdee, changerEtatIdee } = useStudio();
  const [texte, setTexte] = useState('');
  const [aParle, setAParle] = useState(false);
  const [envoi, setEnvoi] = useState<'repos' | 'vol' | 'erreur'>('repos');
  const [recoit, setRecoit] = useState(false);
  const carte = useRef<HTMLDivElement>(null);
  const fente = useRef<HTMLSpanElement>(null);
  const zone = useRef<HTMLTextAreaElement>(null);
  const nonLues = idees.filter(i => !i.fait).length;

  const dictee = useDictee(seg => { setTexte(t => ajouterSegment(t, seg)); setAParle(true); });

  const centre = (el: HTMLElement | null): Point => {
    const r = el?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  };

  const envoyer = async () => {
    const t = texte.trim();
    if (!t || envoi === 'vol') return;
    dictee.arreter();
    setEnvoi('vol');
    const depart = centre(zone.current);
    const arrivee = centre(fente.current);
    const source: Idee['source'] = aParle ? 'voix' : 'clavier';
    const reseau = envoyerIdee(t, source);
    setTexte('');
    playSouffleNuageSound();
    await volerNuage(t, depart, arrivee, () => {
      playTintementBoiteSound();
      setRecoit(true);
      jaillirEtoiles(arrivee);
      window.setTimeout(() => setRecoit(false), 1100);
    });
    const ok = await reseau;
    if (ok) { setEnvoi('repos'); setAParle(false); }
    else { setEnvoi('erreur'); setTexte(t); }
  };

  const telechargerIdees = () => {
    const lignes = idees.map(i => `[${i.fait ? 'fait' : 'à faire'}] ${new Date(i.date).toLocaleString('fr-FR')} (${i.source})\n${i.texte}\n`);
    const url = URL.createObjectURL(new Blob([lignes.join('\n') || 'Aucune idée pour le moment.'], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement("a"); a.href = url; a.download = "idees-kami.txt"; document.body.append(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="tiroir tiroir-idees">
      <h2>La boîte à idées</h2>
      {idees.length > 0 && <p><button type="button" className="btn" onClick={telechargerIdees}>⬇ Télécharger toutes les idées ({idees.length})</button></p>}
      <p className="tiroir-intro">Parle ou écris : ce qui te gêne, ce qui manque, ce dont tu rêves pour ton site. Chaque idée part dans la boîte, et je m’en occupe.</p>
      <div className="idees-scene">
        <div className="idee-carte" ref={carte}>
          <div className="idee-entete">
            <button type="button" className={`micro${dictee.ecoute ? ' est-ecoute' : ''}${dictee.parle ? ' est-parle' : ''}`} onClick={dictee.ecoute ? dictee.arreter : dictee.demarrer}
              disabled={!dictee.disponible} aria-pressed={dictee.ecoute} aria-label={dictee.ecoute ? 'Arrêter la dictée' : 'Dicter à voix haute'}>
              <span className="micro-onde" aria-hidden="true" /><span className="micro-onde deux" aria-hidden="true" />
              <IconeMicro />
            </button>
            <div className="idee-statut" aria-live="polite">
              {dictee.ecoute
                ? <><strong>Je t’écoute…</strong><span className="ondes" aria-hidden="true"><i /><i /><i /><i /><i /></span><small>Parle librement. Dis « virgule », « point d’interrogation » ou « à la ligne » pour la ponctuation.</small></>
                : dictee.disponible
                  ? <><strong>Dicte ton idée</strong><small>Appuie sur le micro et parle : tes mots s’écrivent tout seuls.</small></>
                  : <><strong>Dictée indisponible ici</strong><small>{MESSAGES_DICTEE.indisponible}</small></>}
            </div>
          </div>
          <textarea ref={zone} className="idee-zone" value={texte} onChange={e => { setTexte(e.target.value); if (envoi === 'erreur') setEnvoi('repos'); }} rows={6} maxLength={3000}
            placeholder="Par exemple : « J’aimerais pouvoir classer mes œuvres par projet… »" aria-label="Ton idée"
            onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') void envoyer(); }} />
          {dictee.provisoire && <p className="idee-provisoire" aria-hidden="true">{dictee.provisoire}</p>}
          {dictee.erreur && <p className="message mauvais" role="alert">{MESSAGES_DICTEE[dictee.erreur]}</p>}
          {envoi === 'erreur' && <p className="message mauvais" role="alert">L’idée n’est pas partie (connexion ?). Elle est toujours là : réessaie.</p>}
          <div className="idee-actions">
            <span className="idee-compte">{texte.trim() ? `${texte.trim().length} caractères` : 'Ctrl + Entrée pour envoyer'}</span>
            {texte && <button type="button" className="btn" onClick={() => { setTexte(''); setAParle(false); }}>Effacer</button>}
            <button type="button" className="btn primary idee-envoyer" onClick={() => void envoyer()} disabled={!texte.trim() || envoi === 'vol'}>
              <span aria-hidden="true">☁</span> {envoi === 'vol' ? 'Elle s’envole…' : 'Envoyer dans la boîte'}
            </button>
          </div>
        </div>
        <div className={`boite${recoit ? ' recoit' : ''}`}>
          <BoiteSvg />
          <span className="boite-fente" ref={fente} aria-hidden="true" />
          <span className="boite-compteur" aria-live="polite">{idees.length > 0 ? `${idees.length} idée${idees.length > 1 ? 's' : ''} · ${nonLues} à traiter` : 'La boîte attend sa première idée'}</span>
        </div>
      </div>
      {idees.length > 0 && (
        <>
          <h3 className="tiroir-sous">Ce qui est déjà dans la boîte</h3>
          <ul className="idees-liste">
            {idees.map(i => (
              <li key={i.id} className={i.fait ? 'est-fait' : ''}>
                <span className="idee-source" title={i.source === 'voix' ? 'Dictée à la voix' : 'Écrite au clavier'} aria-hidden="true">{i.source === 'voix' ? '🎙' : '⌨'}</span>
                <div className="idee-texte"><p>{i.texte}</p><small>{dateCourte(i.date)}{i.fait ? ' · traitée ✓' : ''}</small></div>
                <button type="button" className="carte-bouton" aria-pressed={i.fait} onClick={() => void changerEtatIdee(i.id, { fait: !i.fait })}>{i.fait ? 'Rouvrir' : 'Traitée'}</button>
                <button type="button" className="carte-bouton danger" onClick={() => void changerEtatIdee(i.id, { supprimer: true })} aria-label="Retirer cette idée">✕</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
