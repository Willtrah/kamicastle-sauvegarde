import {
  A0, ECHELLE, IDS, NIVEAUX, NOMS, ORDRE, PARENT, PIECES, REPOS, SEUIL, TOLERANCE,
  articulations, bout, cibleDe, deg, ecart, estJuste, etoiles, imagesScene, justesse, local, points, tourner,
  type Angles, type PieceId,
} from './rig';

/**
 * Pose clé — une partie, branchée sur un <svg> fourni par le composant.
 * Le SVG est dessiné à la main (une image par pièce, trois couches : fantôme, pelure, pantin) ;
 * le panneau est rendu par React à partir de l'état publié par `onEtat`.
 *
 * Garanties reprises de la revue Astra/Codex :
 * - une seule horloge de partie : Recommencer, Fantôme et Niveau suivant annulent toutes les suites en attente ;
 * - le pointeur passe par getScreenCTM().inverse() (juste à tous les formats, bandes de cadrage comprises) ;
 * - la scène rejoue les poses réellement faites par le joueur, pas les cibles ;
 * - mouvement réduit : la scène montre directement la dernière pose ;
 * - son seulement si le réglage de son du site est actif ;
 * - tout est retiré par `detruire()` (écouteurs, minuteries, contexte audio).
 */
export interface EtatPartie {
  niveau: number;
  nomNiveau: string;
  apprendre: boolean;
  etape: number;
  nbPoses: number;
  nomPose: string;
  consigne: string;
  secondes: number;
  total: number;
  justes: number;
  nbPieces: number;
  jauge: number;
  fugitif: boolean;
  /** Score de la pose qui vient d'être validée, affiché brièvement. */
  scorePose: number | null;
  bandeau: string | null;
  fin: { etoiles: 1 | 2 | 3; bilan: string; record: number } | null;
}

export interface OptionsPartie {
  svg: SVGSVGElement;
  media: string;
  onEtat: (e: EtatPartie) => void;
  sonActif?: () => boolean;
  mouvementReduit?: () => boolean;
  /** Pour les tests : hasard des cibles. */
  hasard?: () => number;
  stockage?: Pick<Storage, 'getItem' | 'setItem'> | null;
}

const NS = 'http://www.w3.org/2000/svg';
const CONSIGNE = 'Attrape un membre du pantin et tourne-le pour qu’il recouvre sa silhouette bleue. Une pièce qui tombe juste se fixe d’elle-même.';

export class Partie {
  private o: OptionsPartie;
  private svg: SVGSVGElement;
  private vue!: Record<PieceId, SVGGElement>;
  private vueF!: Record<PieceId, SVGGElement>;
  private vueP!: Record<PieceId, SVGGElement>;
  private gFantome!: SVGGElement;
  private gPelure!: SVGGElement;
  private attache = {} as Partial<Record<PieceId, SVGCircleElement>>;
  private prise = {} as Record<PieceId, SVGElement>;
  private minuteries = new Set<number>();
  private chrono = 0;
  private ac: AudioContext | null = null;
  private retirer: (() => void)[] = [];

  private niv = 0;
  private etape = 0;
  private abs: Angles = { ...REPOS };
  private cible: Angles = { ...REPOS };
  private verrou = {} as Partial<Record<PieceId, boolean>>;
  private t0 = 0;
  private total = 0;
  private fugitif = false;
  private poses: Angles[] = [];
  private enCours = true;
  private actif: PieceId | null = null;
  private capture: number | null = null;
  private etat!: EtatPartie;

  constructor(o: OptionsPartie) {
    this.o = o; this.svg = o.svg;
    this.construire();
    this.ecouter();
    this.chrono = window.setInterval(() => { if (this.enCours) this.publier({ secondes: this.secondes() }); }, 100);
    this.chargerPose();
  }

  // ── Horloge unique ──
  private plus(fn: () => void, ms: number) { const id = window.setTimeout(() => { this.minuteries.delete(id); fn(); }, ms); this.minuteries.add(id); }
  private toutAnnuler() { for (const i of this.minuteries) clearTimeout(i); this.minuteries.clear(); }

  private secondes() { return this.enCours ? (performance.now() - this.t0) / 1000 : this.etat?.secondes ?? 0; }
  private mobiles(): PieceId[] { return NIVEAUX[this.niv]!.poses[this.etape]?.mobiles ?? IDS; }

  private el<K extends keyof SVGElementTagNameMap>(n: K, a: Record<string, string | number>, p?: Element): SVGElementTagNameMap[K] {
    const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, String(a[k])); if (p) p.appendChild(e); return e;
  }

  private construire() {
    const s = this.svg; s.replaceChildren();
    const defs = this.el('defs', {}, s);
    // Identifiants préfixés : deux parties dans la même page ne se mélangent pas.
    const u = `pc${Math.random().toString(36).slice(2, 7)}`;
    defs.innerHTML = `<filter id="${u}-ombre" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="4" dy="7" stdDeviation="3.5" flood-color="#05041a" flood-opacity=".55"/></filter>
<filter id="${u}-bleu"><feColorMatrix type="matrix" values="0 0 0 0 .62  0 0 0 0 .78  0 0 0 0 1  0 0 0 .74 0"/></filter>
<filter id="${u}-rose"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .36  0 0 0 0 .53  0 0 0 .4 0"/></filter>
<radialGradient id="${u}-laiton" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff2c0"/><stop offset=".55" stop-color="#c9a45c"/><stop offset="1" stop-color="#6d4f1c"/></radialGradient>`;
    this.gFantome = this.el('g', { filter: `url(#${u}-bleu)`, class: 'pc-fantome' }, s);
    this.gPelure = this.el('g', { filter: `url(#${u}-rose)`, class: 'pc-pelure' }, s);
    const gPantin = this.el('g', { filter: `url(#${u}-ombre)` }, s);
    const gAttaches = this.el('g', { 'aria-hidden': 'true' }, s);
    const gPrise = this.el('g', {}, s);
    for (const g of [this.gFantome, this.gPelure, gPantin]) g.setAttribute('aria-hidden', 'true');
    const couche = (g: SVGGElement) => {
      const m = {} as Record<PieceId, SVGGElement>;
      for (const id of ORDRE) {
        const p = PIECES[id], q = this.el('g', {}, g);
        this.el('image', { href: `${this.o.media}${id}.webp`, x: (p.x - p.pivot[0]) * ECHELLE, y: (p.y - p.pivot[1]) * ECHELLE, width: p.w * ECHELLE, height: p.h * ECHELLE, preserveAspectRatio: 'none' }, q);
        m[id] = q;
      }
      return m;
    };
    this.vue = couche(gPantin); this.vueF = couche(this.gFantome); this.vueP = couche(this.gPelure);
    for (const id of IDS) {
      if (id !== 'torse') this.attache[id] = this.el('circle', { r: 5.5, fill: `url(#${u}-laiton)`, stroke: '#4a3512', 'stroke-width': 1 }, gAttaches);
      const commun = { class: 'pc-piece', tabindex: 0, 'data-id': id, role: 'slider', 'aria-valuemin': -180, 'aria-valuemax': 180, 'aria-label': NOMS[id] };
      this.prise[id] = id === 'tete'
        ? this.el('circle', { r: 62, fill: 'transparent', ...commun }, gPrise)
        : this.el('line', { stroke: 'transparent', 'stroke-width': id.startsWith('tibia') ? 58 : id === 'torse' ? 120 : 46, 'stroke-linecap': 'round', ...commun }, gPrise);
    }
    gPrise.prepend(this.prise.torse);
    this.gPelure.style.opacity = '0';
  }

  private poser(m: Record<PieceId, SVGGElement>, A: Angles) {
    const P = articulations(A);
    for (const id of ORDRE) m[id].setAttribute('transform', `translate(${P[id].x.toFixed(2)},${P[id].y.toFixed(2)}) rotate(${(-(A[id] - A0[id])).toFixed(2)})`);
    return P;
  }

  /** Redessine le pantin, met à jour l'accessibilité des pièces et publie l'état. Rend le nombre de pièces justes. */
  private rendre(): number {
    const P = this.poser(this.vue, this.abs), mob = this.mobiles();
    let n = 0;
    for (const id of IDS) {
      const a = this.attache[id]; if (a) { a.setAttribute('cx', String(P[id].x)); a.setAttribute('cy', String(P[id].y)); }
      const pr = this.prise[id];
      if (id === 'tete') {
        const t = -(this.abs.tete - A0.tete) * Math.PI / 180, w = { x: -Math.sin(t) * -120 * ECHELLE, y: Math.cos(t) * -120 * ECHELLE };
        pr.setAttribute('cx', String(P.tete.x + w.x)); pr.setAttribute('cy', String(P.tete.y + w.y));
      } else {
        const b = bout(id, this.abs, P)!;
        pr.setAttribute('x1', String(P[id].x)); pr.setAttribute('y1', String(P[id].y)); pr.setAttribute('x2', String(b.x)); pr.setAttribute('y2', String(b.y));
      }
      const juste = estJuste(id, this.abs, this.cible), e = Math.round(ecart(local(id, this.abs), local(id, this.cible)));
      const lv = ((local(id, this.abs) % 360) + 540) % 360 - 180;
      pr.setAttribute('aria-valuenow', String(Math.round(lv)));
      pr.setAttribute('aria-valuetext', `${NOMS[id]} : ${Math.round(lv)} degrés, ${juste ? 'juste' : `écart ${e} degrés`}`);
      const bouge = mob.includes(id);
      pr.setAttribute('tabindex', bouge ? '0' : '-1');
      pr.setAttribute('aria-disabled', bouge ? 'false' : 'true');
      pr.classList.toggle('est-fixe', !bouge);
      this.vue[id].classList.toggle('juste', juste);
      if (juste && bouge) n++;
    }
    this.publier({ justes: n, jauge: justesse(this.abs, this.cible, mob) });
    return n;
  }

  private publier(p: Partial<EtatPartie>) {
    const niveau = NIVEAUX[this.niv]!, pose = niveau.poses[this.etape], nb = niveau.poses.length, avant = this.etat;
    this.etat = {
      secondes: avant?.secondes ?? 0, justes: avant?.justes ?? 0, jauge: avant?.jauge ?? 0,
      scorePose: avant?.scorePose ?? null, bandeau: avant?.bandeau ?? null, fin: avant?.fin ?? null,
      ...p,
      niveau: this.niv, nomNiveau: niveau.nom, apprendre: !!niveau.apprendre, etape: this.etape, nbPoses: nb,
      nomPose: pose ? (nb > 1 ? `Pose ${this.etape + 1} sur ${nb} : ` : '') + pose.nom : '',
      consigne: pose?.aide ?? CONSIGNE, total: this.total, nbPieces: (pose?.mobiles ?? IDS).length, fugitif: this.fugitif,
    };
    this.o.onEtat({ ...this.etat });
  }

  // ── Son : jamais si le site est en silence ──
  private son(f = 900, d = .05, type: OscillatorType = 'triangle', v = .12) {
    if (!(this.o.sonActif?.() ?? false)) return;
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AC) return;
      this.ac ??= new AC();
      const ac = this.ac, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f * .5, ac.currentTime + d);
      g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch { /* son indisponible : on joue en silence */ }
  }

  private point(e: PointerEvent) {
    const ctm = this.svg.getScreenCTM(); if (!ctm) return null;
    const q = this.svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(ctm.inverse());
  }

  private tournerPiece(id: PieceId, nouvelAbs: number) { this.abs = tourner(this.abs, id, nouvelAbs); }
  private aimanter(id: PieceId) {
    const lc = local(id, this.cible);
    if (ecart(local(id, this.abs), lc) < TOLERANCE * .6 && !this.verrou[id]) {
      const par = PARENT[id]; this.tournerPiece(id, (par ? this.abs[par] : 0) + lc); this.verrou[id] = true;
      this.son(1400, .04); this.son(700, .08, 'sine', .08);
    }
    if (ecart(local(id, this.abs), lc) >= TOLERANCE) this.verrou[id] = false;
  }

  private ecouter() {
    const s = this.svg;
    const pieceDe = (t: EventTarget | null): PieceId | null => {
      const g = t instanceof Element ? t.closest<SVGElement>('.pc-piece') : null; const id = g?.dataset.id as PieceId | undefined;
      return id && this.mobiles().includes(id) ? id : null;
    };
    const bas = (e: PointerEvent) => {
      if (!this.enCours) return; const id = pieceDe(e.target); if (!id) return;
      this.actif = id; try { s.setPointerCapture(e.pointerId); this.capture = e.pointerId; } catch { /* capture indisponible */ }
      this.prise[id].focus({ preventScroll: true }); this.son(500, .03, 'square', .04); e.preventDefault();
    };
    const bouge = (e: PointerEvent) => {
      if (!this.actif) return; const m = this.point(e); if (!m) return;
      const p = articulations(this.abs)[this.actif];
      this.tournerPiece(this.actif, deg(Math.atan2(m.x - p.x, m.y - p.y))); this.aimanter(this.actif); this.verifier();
    };
    const lacher = () => { this.actif = null; this.capture = null; };
    const clavier = (e: KeyboardEvent) => {
      const id = pieceDe(e.target); if (!id || !this.enCours) return;
      const pas = e.shiftKey ? 1 : 5;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') this.tournerPiece(id, this.abs[id] - pas);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') this.tournerPiece(id, this.abs[id] + pas);
      else return;
      e.preventDefault(); this.aimanter(id); this.verifier();
    };
    s.addEventListener('pointerdown', bas); s.addEventListener('pointermove', bouge);
    s.addEventListener('pointerup', lacher); s.addEventListener('pointercancel', lacher); s.addEventListener('keydown', clavier);
    this.retirer.push(() => {
      s.removeEventListener('pointerdown', bas); s.removeEventListener('pointermove', bouge);
      s.removeEventListener('pointerup', lacher); s.removeEventListener('pointercancel', lacher); s.removeEventListener('keydown', clavier);
    });
  }

  /** Lâche une prise en cours (pointeur capturé) : une nouvelle pose ne doit jamais hériter d'un geste. */
  private lacherPrise() {
    this.actif = null;
    if (this.capture !== null) { try { this.svg.releasePointerCapture(this.capture); } catch { /* déjà relâché */ } this.capture = null; }
  }

  private chargerPose() {
    this.lacherPrise();
    const pose = NIVEAUX[this.niv]!.poses[this.etape]!;
    this.cible = cibleDe(pose, this.o.hasard); this.verrou = {};
    this.poser(this.vueF, this.cible); this.gFantome.style.opacity = '1';
    if (this.fugitif) this.plus(() => { if (this.enCours) this.gFantome.style.opacity = '0'; }, 1600);
    this.t0 = performance.now(); this.enCours = true;
    this.publier({ secondes: 0, scorePose: null, bandeau: null, fin: null });
    this.rendre();
  }

  private verifier() { if (this.rendre() === this.mobiles().length) this.valider(true); }

  /** Valide la pose en cours. `parfaite` : toutes les pièces sont justes. */
  valider(parfaite = false) {
    if (!this.enCours) return;
    this.enCours = false; this.lacherPrise();
    const sec = (performance.now() - this.t0) / 1000, s = Math.round(justesse(this.abs, this.cible, this.mobiles()) * 100);
    const retenue = s >= SEUIL;
    if (retenue) {
      this.total += points(s, sec, this.fugitif);
      this.poses[this.etape] = { ...this.abs }; // la pose réellement faite par le joueur
      this.son(660, .12, 'sine', .12); this.plus(() => this.son(990, .18, 'sine', .1), 120);
    } else this.son(220, .15, 'sawtooth', .05);
    this.gFantome.style.opacity = '1';
    this.publier({ secondes: sec, scorePose: s, bandeau: retenue ? (parfaite ? 'Pose clé !' : 'Pose retenue') : 'Pas encore juste' });
    this.plus(() => {
      this.publier({ scorePose: null, bandeau: null });
      if (!retenue) { this.t0 = performance.now() - sec * 1000; this.enCours = true; return; }
      this.etape++;
      if (this.etape < NIVEAUX[this.niv]!.poses.length) this.chargerPose(); else this.finirNiveau();
    }, retenue ? 1300 : 1100);
  }

  private finirNiveau() {
    this.gFantome.style.opacity = '0';
    const nb = NIVEAUX[this.niv]!.poses.length;
    let record = this.total;
    try {
      const st = this.o.stockage === undefined ? localStorage : this.o.stockage;
      if (st) { const k = `kami-pose-cle-${this.niv}`, m = Number(st.getItem(k)) || 0; record = Math.max(m, this.total); if (this.total > m) st.setItem(k, String(this.total)); }
    } catch { /* record en mémoire seulement */ }
    this.etape = nb - 1;
    this.publier({ fin: { etoiles: etoiles(this.total, nb), record,
      bilan: `${this.total} points. Le pantin joue maintenant ${nb > 1 ? `tes ${nb} poses` : 'ta pose'}, avec les intervalles calculés en deux, à 12 images par seconde.` } });
    this.jouerScene();
  }

  /** Rejoue la scène des poses réussies. En mouvement réduit, montre directement la dernière pose. */
  jouerScene() {
    this.toutAnnuler();
    const faites = this.poses.filter(Boolean);
    if (this.o.mouvementReduit?.()) { this.abs = { ...(faites[faites.length - 1] ?? REPOS) }; this.gPelure.style.opacity = '0'; this.rendre(); return; }
    const images = imagesScene(faites);
    let f = 0; this.gPelure.style.opacity = '1';
    const tic = () => {
      if (this.o.mouvementReduit?.()) { this.abs = { ...(faites[faites.length - 1] ?? REPOS) }; this.gPelure.style.opacity = '0'; this.rendre(); return; }
      if (f >= images.length) { this.abs = { ...images[images.length - 1]! }; this.gPelure.style.opacity = '0'; this.rendre(); return; }
      this.poser(this.vueP, images[Math.max(0, f - 2)]!); this.abs = { ...images[f]! }; this.rendre();
      if (f % 8 === 0) this.son(880, .03);
      f++; this.plus(tic, 1000 / 12);
    };
    tic();
  }

  private remettre() { this.toutAnnuler(); this.gPelure.style.opacity = '0'; this.publier({ scorePose: null, bandeau: null, fin: null }); }

  recommencer() { this.remettre(); this.abs = { ...REPOS }; this.total = 0; this.etape = 0; this.poses = []; this.chargerPose(); }
  basculerFantome() { this.remettre(); this.fugitif = !this.fugitif; this.etape = Math.min(this.etape, NIVEAUX[this.niv]!.poses.length - 1); this.chargerPose(); }
  niveauSuivant() { this.remettre(); this.niv = (this.niv + 1) % NIVEAUX.length; this.etape = 0; this.total = 0; this.poses = []; this.abs = { ...REPOS }; this.chargerPose(); }

  /** Banc de test uniquement : pose le pantin sur la cible, avec un écart éventuel (degrés) sur certaines pièces. */
  poserSurCible(decalage: Partial<Angles> = {}) {
    let A = { ...this.cible };
    for (const [id, d] of Object.entries(decalage) as [PieceId, number][]) A = tourner(A, id, A[id] + d);
    this.abs = A; this.rendre();
  }
  /** Banc de test uniquement. */
  cibleCourante(): Angles { return { ...this.cible }; }
  /** Banc de test uniquement. */
  posesFaites(): Angles[] { return this.poses.map(p => ({ ...p })); }

  detruire() {
    this.toutAnnuler(); clearInterval(this.chrono);
    for (const f of this.retirer) f(); this.retirer = [];
    void this.ac?.close().catch(() => { /* déjà fermé */ }); this.ac = null;
    this.svg.replaceChildren();
  }
}
