import {
  clamp,
  wrapAngularDistance,
  stepSpringOrbit,
  projectOrbitPlanet,
  generateRadialShards,
  computeShardDispersion,
  createInkSpine,
  stepInkSpine,
  sampleBloomParticle,
  computePaperFoldState,
  estimateInfinityRamMB,
  estimateCascadeCost,
} from './atlas-engine.mjs';

const STORAGE_KEY_02 = 'kami_biblio_ouvrage_02_v1';

const PLANETS = [
  { name: 'Cinder', tag: 'Vue Nexus', colorA: '#ff6d3b', colorB: '#6d130a', ring: false },
  { name: 'Mire', tag: 'Collecteurs H24', colorA: '#22c55e', colorB: '#064e3b', ring: false },
  { name: 'Marina', tag: 'Offres KAMI', colorA: '#38bdf8', colorB: '#1d4ed8', ring: false },
  { name: 'Glacia', tag: 'Verre Liquide', colorA: '#bae6fd', colorB: '#0284c7', ring: true },
  { name: 'Veil', tag: 'Dark Kami', colorA: '#a855f7', colorB: '#3b0764', ring: true },
];

export function readAtlasBookmark(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return { page: 0, demo: 'orbit', tab: 'reader', savedOk: false };
  try {
    const raw = storage.getItem(STORAGE_KEY_02);
    if (!raw) return { page: 0, demo: 'orbit', tab: 'reader', savedOk: true };
    const p = JSON.parse(raw);
    const page = Number.isInteger(p?.page) && p.page >= 0 && p.page <= 20 ? p.page : 0;
    const demo = ['orbit', 'shards', 'dragon', 'bloom', 'origami'].includes(p?.demo) ? p.demo : 'orbit';
    const tab = ['reader', 'vault'].includes(p?.tab) ? p.tab : 'reader';
    return { page, demo, tab, savedOk: true };
  } catch {
    return { page: 0, demo: 'orbit', tab: 'reader', savedOk: false };
  }
}

export function writeAtlasBookmark(state, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY_02, JSON.stringify({
      v: 1,
      page: state.page ?? 0,
      demo: state.demo ?? 'orbit',
      tab: state.tab ?? 'reader',
      at: new Date().toISOString(),
    }));
    return true;
  } catch {
    return false;
  }
}

export function clearAtlasBookmark(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try { storage?.removeItem(STORAGE_KEY_02); } catch {}
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

export function mountOuvrage02(payload) {
  const book = payload.ouvrage;
  const videos = payload.videos || [];
  const depots = payload.depots || [];
  const stats = payload.statistiques || {};

  const saved = readAtlasBookmark();
  const state = {
    page: Math.min(saved.page, book.chapitres.length - 1),
    demo: saved.demo,
    tab: saved.tab,
    vaultSub: 'videos',
    slider: 0.45,
    pointerX: 0,
    pointerY: 0,
    pointerPx: 280,
    pointerPy: 170,
    orbit: { pos: 2, vel: 0, target: 2, activeIndex: 2, punch: 0, shake: 0, ptX: 0, ptY: 0, pointerTargetX: 0, pointerTargetY: 0 },
    shards: generateRadialShards(16, 440, 210, 7),
    spine: createInkSpine(22, 11, 280, 170),
    time: 0,
    infAgents: 75000,
    infActiveRatio: 0.1,
    cascadeRules: 0.7,
  };

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const readerView = document.getElementById('reader-view');
  const vaultView = document.getElementById('vault-view');
  const tabReaderBtn = document.getElementById('tab-reader-btn');
  const tabVaultBtn = document.getElementById('tab-vault-btn');
  const resetBtn = document.getElementById('reset-bookmark-btn');

  const chNav = document.getElementById('chapter-nav');
  const badgesEl = document.getElementById('page-badges');
  const titleEl = document.getElementById('page-title');
  const bodyEl = document.getElementById('page-body');
  const extraEl = document.getElementById('page-extra');
  const pageIndEl = document.getElementById('page-indicator');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  const canvas = document.getElementById('lab-canvas');
  const ctx = canvas.getContext('2d');
  const mainSlider = document.getElementById('main-slider');
  const paramLabel = document.getElementById('param-label');
  const simKpis = document.getElementById('sim-kpis');
  const labModeButtons = Array.from(document.querySelectorAll('#lab-mode-nav button'));

  const subVideosBtn = document.getElementById('sub-videos-btn');
  const subReposBtn = document.getElementById('sub-repos-btn');
  const subInfBtn = document.getElementById('sub-inf-btn');
  const filterBar = document.getElementById('vault-filter-bar');
  const searchInput = document.getElementById('vault-search');
  const shelfFilter = document.getElementById('vault-shelf-filter');
  const vaultCount = document.getElementById('vault-count');
  const vaultGrid = document.getElementById('vault-grid');
  const infSimBox = document.getElementById('inf-sim-box');

  function persist() {
    writeAtlasBookmark({ page: state.page, demo: state.demo, tab: state.tab });
  }

  function renderTabs() {
    const isReader = state.tab === 'reader';
    readerView.classList.toggle('hidden', !isReader);
    vaultView.classList.toggle('hidden', isReader);
    tabReaderBtn.setAttribute('aria-pressed', String(isReader));
    tabVaultBtn.setAttribute('aria-pressed', String(!isReader));
  }

  function renderChapter() {
    const ch = book.chapitres[state.page] || book.chapitres[0];
    chNav.replaceChildren();
    book.chapitres.forEach((c, i) => {
      const btn = el('button', null, `Ch.${c.numero}`);
      btn.type = 'button';
      if (i === state.page) btn.setAttribute('aria-current', 'page');
      btn.addEventListener('click', () => {
        state.page = i;
        persist();
        renderChapter();
      });
      chNav.appendChild(btn);
    });

    badgesEl.replaceChildren(
      el('span', `badge qual-${ch.qualification}`, ch.qualification.toUpperCase()),
      el('span', 'badge qual-observe', book.rayonnage)
    );
    titleEl.textContent = `Chapitre ${ch.numero} — ${ch.titre}`;
    bodyEl.textContent = ch.resume;

    extraEl.replaceChildren();
    if (Array.isArray(ch.equations) && ch.equations.length) {
      const box = el('div', 'eq-box');
      ch.equations.forEach((eq) => box.appendChild(el('code', null, eq)));
      extraEl.appendChild(box);
    }
    if (Array.isArray(ch.points_cles) && ch.points_cles.length) {
      const ul = el('ul');
      ul.style.paddingLeft = '18px';
      ch.points_cles.forEach((pt) => ul.appendChild(el('li', null, pt)));
      extraEl.appendChild(ul);
    }

    pageIndEl.textContent = `Chapitre ${state.page + 1} / ${book.chapitres.length}`;
    prevBtn.disabled = state.page === 0;
    nextBtn.disabled = state.page >= book.chapitres.length - 1;
  }

  function updateLabLabels() {
    const labels = {
      orbit: 'Inclinaison orbitale & vitesse',
      shards: 'Facteur d’éclatement des 16 facettes',
      dragon: 'Amplitude d’ondulation de l’encre',
      bloom: 'Transition Galaxie (0%) -> Lotus (100%)',
      origami: 'Progression pliage (0% Feuille -> 100% Envol)',
    };
    paramLabel.textContent = labels[state.demo] || 'Paramètre';
    labModeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.demo === state.demo)));
    renderKpis();
  }

  function renderKpis() {
    simKpis.replaceChildren();
    const kpis = [];
    if (state.demo === 'orbit') {
      const p = PLANETS[state.orbit.activeIndex] || PLANETS[0];
      kpis.push(['Planète active', `${p.name} (${p.tag})`]);
      kpis.push(['Ressort Orbitwell', `pos=${state.orbit.pos.toFixed(2)}`]);
      kpis.push(['Vecteur Lvec', `${state.orbit.light?.x?.toFixed(2) ?? '-0.5'}, ${state.orbit.light?.y?.toFixed(2) ?? '0.4'}`]);
    } else if (state.demo === 'shards') {
      kpis.push(['Facettes actives', '16 éclats radiaux']);
      kpis.push(['Dispersion', `${Math.round(state.slider * 100)} %`]);
      kpis.push(['Modèle ref.', 'sel99_73 + res_102']);
    } else if (state.demo === 'dragon') {
      kpis.push(['Vertèbres IK', `${state.spine.length} segments`]);
      kpis.push(['Palette', 'Washi & Sakura Ink']);
      kpis.push(['Modèle ref.', 'sel99_65']);
    } else if (state.demo === 'bloom') {
      kpis.push(['Morphing', `${Math.round(state.slider * 100)} % Lotus`]);
      kpis.push(['Angle d’or', '137.508 deg']);
      kpis.push(['Particules', '360 points']);
    } else {
      const pose = computePaperFoldState(state.slider);
      kpis.push(['Pliage', `${Math.round(pose.progress * 100)} %`]);
      kpis.push(['Envergure aile', pose.wingSpread.toFixed(2)]);
      kpis.push(['Assiette vol', `${(pose.pitchRad * 57.3).toFixed(1)} deg`]);
    }
    kpis.forEach(([lbl, val]) => {
      const k = el('div', 'kpi');
      k.appendChild(el('span', null, lbl));
      k.appendChild(el('strong', null, val));
      simKpis.appendChild(k);
    });
  }

  function drawLabFrame(dt = 1 / 60) {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w * 0.3, h * 0.2, 20, cx, cy, w * 0.8);
    grad.addColorStop(0, state.demo === 'dragon' ? '#f5ede0' : '#141d3c');
    grad.addColorStop(1, state.demo === 'dragon' ? '#e7dac6' : '#050814');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (state.demo === 'orbit') {
      state.orbit = stepSpringOrbit({ ...state.orbit, pointerTargetX: state.pointerX, pointerTargetY: state.pointerY }, dt, PLANETS.length);
      const tilt = 0.25 + state.slider * 0.45;
      // Anneau orbital en pointillés
      ctx.save();
      ctx.strokeStyle = 'rgba(116, 217, 255, 0.24)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 185, 70 * Math.cos(tilt) + 18, tilt * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const projected = PLANETS.map((pl, idx) => {
        const d = wrapAngularDistance(idx, state.orbit.pos, PLANETS.length);
        return { idx, pl, p: projectOrbitPlanet(d, PLANETS.length, tilt) };
      }).sort((a, b) => a.p.z - b.p.z);

      projected.forEach(({ pl, p }) => {
        const px = cx + p.x;
        const py = cy + p.y;
        const rad = 44 * p.scale;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        const pGrad = ctx.createRadialGradient(px - rad * 0.32, py - rad * 0.32, rad * 0.12, px, py, rad);
        pGrad.addColorStop(0, pl.colorA);
        pGrad.addColorStop(1, pl.colorB);
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
        if (pl.ring) {
          ctx.strokeStyle = 'rgba(220, 244, 255, 0.55)';
          ctx.lineWidth = Math.max(1, 2.2 * p.scale);
          ctx.beginPath();
          ctx.ellipse(px, py, rad * 1.65, rad * 0.38, -0.24, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(11 + 3 * p.scale)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(pl.name, px, py + rad + 15);
        ctx.restore();
      });
    } else if (state.demo === 'shards') {
      const amount = state.slider;
      ctx.save();
      ctx.translate(cx, cy);
      state.shards.forEach((sh) => {
        const disp = computeShardDispersion(sh, state.pointerX, state.pointerY, amount);
        ctx.save();
        ctx.translate(sh.cx + disp.tx, sh.cy + disp.ty);
        ctx.rotate((disp.rotDeg * Math.PI) / 180);
        ctx.translate(-sh.cx, -sh.cy);
        ctx.beginPath();
        sh.points.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.closePath();
        ctx.fillStyle = `rgba(116, 217, 255, ${0.08 + disp.glint * 0.18})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(225, 248, 255, ${0.35 + disp.glint * 0.55})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BROKEN BY DESIGN', 0, 8);
      ctx.restore();
    } else if (state.demo === 'dragon') {
      const amp = 0.4 + state.slider * 1.1;
      const autoX = cx + Math.sin(state.time * 1.45) * 165 * amp;
      const autoY = cy + Math.sin(state.time * 2.9) * 72 * amp;
      const tx = Math.abs(state.pointerX) + Math.abs(state.pointerY) > 0.05 ? state.pointerPx : autoX;
      const ty = Math.abs(state.pointerX) + Math.abs(state.pointerY) > 0.05 ? state.pointerPy : autoY;
      state.spine = stepInkSpine(state.spine, tx, ty, state.time, 11);

      // Traînée d'encre humide puis vertèbres
      for (let i = state.spine.length - 1; i >= 0; i--) {
        const s = state.spine[i];
        const alpha = clamp(1 - i / state.spine.length, 0.12, 0.92);
        ctx.fillStyle = `rgba(34, 29, 26, ${alpha * 0.22})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 1.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = i === 0 ? '#9b1d47' : '#241e1a';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
        if (i === 4 || i === 5) {
          ctx.strokeStyle = 'rgba(34, 29, 26, 0.75)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x + Math.cos(s.angle + 1.2) * 34, s.y + Math.sin(s.angle + 1.2) * 34);
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x + Math.cos(s.angle - 1.2) * 34, s.y + Math.sin(s.angle - 1.2) * 34);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#9b1d47';
      ctx.fillRect(w - 34, h - 34, 20, 20);
      ctx.fillStyle = '#f5ede0';
      ctx.font = 'bold 12px serif';
      ctx.textAlign = 'center';
      ctx.fillText('龍', w - 24, h - 20);
    } else if (state.demo === 'bloom') {
      const total = 320;
      const morph = state.slider;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < total; i++) {
        const pt = sampleBloomParticle(i, total, state.time, morph);
        const r = 1.4 + pt.energy * 2.2;
        ctx.fillStyle = morph > 0.55
          ? `rgba(255, 205, 110, ${0.35 + pt.energy * 0.5})`
          : `rgba(116, 217, 255, ${0.32 + pt.energy * 0.5})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      const pose = computePaperFoldState(state.slider);
      ctx.save();
      ctx.translate(cx + pose.launchLift * 85, cy - pose.launchLift * 52);
      ctx.rotate(pose.pitchRad);
      const halfSpan = 105 * pose.wingSpread;
      const noseX = 72 * pose.noseLength;
      const tailX = -80;
      ctx.fillStyle = '#f4efe6';
      ctx.strokeStyle = '#ff6d3b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(noseX, 0);
      ctx.lineTo(tailX, -halfSpan);
      ctx.lineTo(tailX + 20 * pose.centerCrease, -8 * (1 - pose.centerCrease));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e5dac8';
      ctx.beginPath();
      ctx.moveTo(noseX, 0);
      ctx.lineTo(tailX + 20 * pose.centerCrease, 8 * (1 - pose.centerCrease));
      ctx.lineTo(tailX, halfSpan);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#9b1d47';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('JOANNA PAPER', -14, 4);
      ctx.restore();
    }
  }

  function renderVault() {
    const isVideos = state.vaultSub === 'videos';
    const isRepos = state.vaultSub === 'repos';
    const isSim = state.vaultSub === 'sim';

    subVideosBtn.setAttribute('aria-pressed', String(isVideos));
    subReposBtn.setAttribute('aria-pressed', String(isRepos));
    subInfBtn.setAttribute('aria-pressed', String(isSim));
    filterBar.classList.toggle('hidden', isSim);
    vaultGrid.classList.toggle('hidden', isSim);
    infSimBox.classList.toggle('hidden', !isSim);

    const q = searchInput.value.trim().toLowerCase();
    const shelf = shelfFilter.value;

    if (isVideos) {
      const filtered = videos.filter((v) => {
        if (shelf !== 'all' && v.rayonnage !== shelf) return false;
        if (!q) return true;
        return `${v.id} ${v.filename} ${v.categorie} ${v.resume_visuel} ${v.piste_inter_intelligences}`.toLowerCase().includes(q);
      });
      vaultCount.textContent = `${filtered.length} / ${videos.length} vidéos (${stats.inedits_uniques ?? 88} inédites, ${stats.doublons_exact_sha256 ?? 11} doublons)`;
      vaultGrid.replaceChildren();
      filtered.forEach((v) => {
        const card = el('article', 'item-card');
        const head = el('div');
        head.appendChild(el('span', `badge qual-${v.qualification}`, v.qualification));
        head.appendChild(el('span', 'badge qual-observe', v.rayonnage));
        card.appendChild(head);
        card.appendChild(el('h4', null, `${v.id} · ${v.categorie}`));
        card.appendChild(el('div', 'mono', `${v.duration_sec}s · ${v.resolution}@${v.fps}fps · ${v.filename.slice(0, 62)}`));
        card.appendChild(el('p', null, v.resume_visuel));
        card.appendChild(el('p', null, `Apport : ${v.piste_inter_intelligences}`));
        vaultGrid.appendChild(card);
      });
    } else if (isRepos) {
      const filtered = depots.filter((d) => {
        if (!q) return true;
        return `${d.full_name} ${d.axe} ${d.role_kami} ${d.license || ''}`.toLowerCase().includes(q);
      });
      vaultCount.textContent = `${filtered.length} / ${depots.length} dépôts GitHub vérifiés`;
      vaultGrid.replaceChildren();
      filtered.forEach((d) => {
        const card = el('article', 'item-card');
        const head = el('div');
        head.appendChild(el('span', 'badge qual-verifie', `★ ${d.stars.toLocaleString('fr-FR')}`));
        head.appendChild(el('span', 'badge qual-observe', d.license || 'Non spécifiée'));
        card.appendChild(head);
        card.appendChild(el('h4', null, d.full_name));
        card.appendChild(el('div', 'mono', `${d.axe} · ${(d.videos_sources || []).join(', ')}`));
        card.appendChild(el('p', null, d.role_kami));
        card.appendChild(el('div', 'mono', d.url));
        vaultGrid.appendChild(card);
      });
    } else {
      renderSimBox();
    }
  }

  function renderSimBox() {
    infSimBox.replaceChildren();
    const wrap = el('div', 'ctrl-grid');

    const c1 = el('label', 'ctrl', `Nombre total d'agents (${state.infAgents.toLocaleString('fr-FR')})`);
    const r1 = el('input');
    r1.type = 'range'; r1.min = '1000'; r1.max = '100000'; r1.step = '1000'; r1.value = String(state.infAgents);
    r1.addEventListener('input', () => { state.infAgents = Number(r1.value); renderSimBox(); });
    c1.appendChild(r1);

    const c2 = el('label', 'ctrl', `Part active simultanée (${Math.round(state.infActiveRatio * 100)} %)`);
    const r2 = el('input');
    r2.type = 'range'; r2.min = '1'; r2.max = '100'; r2.step = '1'; r2.value = String(Math.round(state.infActiveRatio * 100));
    r2.addEventListener('input', () => { state.infActiveRatio = Number(r2.value) / 100; renderSimBox(); });
    c2.appendChild(r2);

    const c3 = el('label', 'ctrl', `Filtrés par règles sans LLM (${Math.round(state.cascadeRules * 100)} %)`);
    const r3 = el('input');
    r3.type = 'range'; r3.min = '0'; r3.max = '95'; r3.step = '5'; r3.value = String(Math.round(state.cascadeRules * 100));
    r3.addEventListener('input', () => { state.cascadeRules = Number(r3.value) / 100; renderSimBox(); });
    c3.appendChild(r3);

    wrap.append(c1, c2, c3);
    infSimBox.appendChild(wrap);

    const inf = estimateInfinityRamMB(state.infAgents, state.infActiveRatio);
    const cas = estimateCascadeCost(10000, { handledByRulesRatio: state.cascadeRules, handledByClassifierRatio: 0.25 });

    const grid = el('div', 'kpi-row');
    [
      ['RAM naïve résidente', `${(inf.naiveRamMb / 1024).toFixed(1)} Go`],
      ['RAM Infinity hibernée', `${(inf.activeFootprintMb / 1024).toFixed(2)} Go`],
      ['Économie RAM', `${inf.ramReductionRatio}x`],
      ['Disque tranches 100Ko', `${(inf.hibernatedDiskMb / 1024).toFixed(2)} Go`],
      ['Coût brut 10k tâches LLM', `$${cas.baselineCostUsd}`],
      ['Coût cascade H24', `$${cas.cascadeCostUsd} (${cas.savingsFactor}x)`],
    ].forEach(([l, val]) => {
      const k = el('div', 'kpi');
      k.appendChild(el('span', null, l));
      k.appendChild(el('strong', null, val));
      grid.appendChild(k);
    });
    infSimBox.appendChild(grid);
  }

  tabReaderBtn.addEventListener('click', () => { state.tab = 'reader'; persist(); renderTabs(); });
  tabVaultBtn.addEventListener('click', () => { state.tab = 'vault'; persist(); renderTabs(); renderVault(); });
  resetBtn.addEventListener('click', () => {
    clearAtlasBookmark();
    state.page = 0; state.demo = 'orbit'; state.tab = 'reader';
    renderTabs(); renderChapter(); updateLabLabels(); drawLabFrame(1 / 60);
  });

  prevBtn.addEventListener('click', () => { if (state.page > 0) { state.page--; persist(); renderChapter(); } });
  nextBtn.addEventListener('click', () => { if (state.page < book.chapitres.length - 1) { state.page++; persist(); renderChapter(); } });

  labModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.demo = btn.dataset.demo;
      persist();
      updateLabLabels();
      drawLabFrame(1 / 60);
    });
  });

  mainSlider.addEventListener('input', () => {
    state.slider = Number(mainSlider.value) / 100;
    renderKpis();
    if (reducedMotion) drawLabFrame(1 / 60);
  });

  document.getElementById('step-prev-planet').addEventListener('click', () => { state.orbit.target -= 1; });
  document.getElementById('step-next-planet').addEventListener('click', () => { state.orbit.target += 1; });

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.pointerPx = ((e.clientX - r.left) / Math.max(1, r.width)) * canvas.width;
    state.pointerPy = ((e.clientY - r.top) / Math.max(1, r.height)) * canvas.height;
    state.pointerX = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    state.pointerY = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    if (reducedMotion) drawLabFrame(1 / 60);
  });

  subVideosBtn.addEventListener('click', () => { state.vaultSub = 'videos'; renderVault(); });
  subReposBtn.addEventListener('click', () => { state.vaultSub = 'repos'; renderVault(); });
  subInfBtn.addEventListener('click', () => { state.vaultSub = 'sim'; renderVault(); });
  searchInput.addEventListener('input', renderVault);
  shelfFilter.addEventListener('change', renderVault);

  renderTabs();
  renderChapter();
  updateLabLabels();
  renderVault();
  drawLabFrame(1 / 60);

  if (!reducedMotion && typeof requestAnimationFrame === 'function') {
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      state.time += dt;
      if (state.tab === 'reader') {
        drawLabFrame(dt);
        if (state.demo === 'orbit' && Math.round(state.time * 10) !== Math.round((state.time - dt) * 10)) {
          renderKpis();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
