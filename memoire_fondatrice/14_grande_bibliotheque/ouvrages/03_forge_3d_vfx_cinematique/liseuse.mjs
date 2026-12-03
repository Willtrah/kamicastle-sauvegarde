import {
  clamp,
  terrainHeight2D,
  deriveNormalFromHeight,
  deriveRoughnessFromHeight,
  retimeFrame24To120,
  flipbookCellUV,
  stepNyoiboExtension,
  resolveCircleAabb,
  spotlightAttenuation,
  stepBreathStamina,
  sampleHorrorWalkBob,
} from './forge3d-engine.mjs';

const STORAGE_KEY_03 = 'kami_biblio_ouvrage_03_v1';

export function readForgeBookmark(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return { page: 0, demo: 'terrain', tab: 'reader', savedOk: false };
  try {
    const raw = storage.getItem(STORAGE_KEY_03);
    if (!raw) return { page: 0, demo: 'terrain', tab: 'reader', savedOk: true };
    const p = JSON.parse(raw);
    const page = Number.isInteger(p?.page) && p.page >= 0 && p.page <= 20 ? p.page : 0;
    const demo = ['terrain', 'flipbook', 'spotlight', 'nyoibo'].includes(p?.demo) ? p.demo : 'terrain';
    const tab = ['reader', 'vault'].includes(p?.tab) ? p.tab : 'reader';
    return { page, demo, tab, savedOk: true };
  } catch {
    return { page: 0, demo: 'terrain', tab: 'reader', savedOk: false };
  }
}

export function writeForgeBookmark(state, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY_03, JSON.stringify({
      v: 1,
      page: state.page ?? 0,
      demo: state.demo ?? 'terrain',
      tab: state.tab ?? 'reader',
      at: new Date().toISOString(),
    }));
    return true;
  } catch {
    return false;
  }
}

export function clearForgeBookmark(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try { storage?.removeItem(STORAGE_KEY_03); } catch {}
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

export function mountOuvrage03(payload) {
  const book = payload.ouvrage;
  const arsenal = payload.arsenal || [];
  const saved = readForgeBookmark();

  const state = {
    page: Math.min(saved.page, book.chapitres.length - 1),
    demo: saved.demo,
    tab: saved.tab,
    slider: 0.48,
    variant: 0,
    pointerX: 280,
    pointerY: 170,
    time: 0,
    nyoibo: { currentTopExt: 0, currentBotExt: 0, targetTopExt: 6.5, targetBotExt: 1.5 },
    breath: { breath: 4.0, cooldown: 0 },
  };

  const chapterNav = document.getElementById('chapter-nav');
  const pageBadges = document.getElementById('page-badges');
  const pageTitle = document.getElementById('page-title');
  const pageBody = document.getElementById('page-body');
  const pageExtra = document.getElementById('page-extra');
  const pageIndicator = document.getElementById('page-indicator');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const tabReaderBtn = document.getElementById('tab-reader-btn');
  const tabVaultBtn = document.getElementById('tab-vault-btn');
  const readerView = document.getElementById('reader-view');
  const vaultView = document.getElementById('vault-view');
  const sliderEl = document.getElementById('main-slider');
  const simKpis = document.getElementById('sim-kpis');
  const canvas = document.getElementById('lab-canvas');
  const ctx = canvas.getContext('2d');
  const vaultSearch = document.getElementById('vault-search');
  const vaultPillar = document.getElementById('vault-pillar-filter');
  const vaultGrid = document.getElementById('vault-grid');
  const vaultCount = document.getElementById('vault-count');

  const reducedMotion = typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function persist() { writeForgeBookmark(state); }

  function renderChapter() {
    const chap = book.chapitres[state.page];
    chapterNav.innerHTML = '';
    book.chapitres.forEach((c, idx) => {
      const b = el('button', '', `Ch.${c.numero}`);
      b.type = 'button';
      if (idx === state.page) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => { state.page = idx; persist(); renderChapter(); });
      chapterNav.appendChild(b);
    });

    pageBadges.innerHTML = '';
    pageBadges.appendChild(el('span', `badge qual-${chap.qualification}`, chap.qualification.toUpperCase()));
    pageBadges.appendChild(el('span', 'badge qual-observe', book.rayonnage));

    pageTitle.textContent = `${chap.numero}. ${chap.titre}`;
    pageBody.textContent = chap.resume;
    pageExtra.innerHTML = '';

    if (chap.equations?.length) {
      const eqBox = el('div', 'eq-box');
      chap.equations.forEach((eq) => eqBox.appendChild(el('code', '', eq)));
      pageExtra.appendChild(eqBox);
    }
    if (chap.points_cles?.length) {
      const ul = document.createElement('ul');
      ul.style.paddingLeft = '18px';
      chap.points_cles.forEach((pt) => ul.appendChild(el('li', '', pt)));
      pageExtra.appendChild(ul);
    }

    pageIndicator.textContent = `Chapitre ${state.page + 1} / ${book.chapitres.length}`;
    prevBtn.disabled = state.page === 0;
    nextBtn.disabled = state.page === book.chapitres.length - 1;
  }

  function setTab(tab) {
    state.tab = tab;
    tabReaderBtn.setAttribute('aria-pressed', String(tab === 'reader'));
    tabVaultBtn.setAttribute('aria-pressed', String(tab === 'vault'));
    readerView.classList.toggle('hidden', tab !== 'reader');
    vaultView.classList.toggle('hidden', tab !== 'vault');
    if (tab === 'vault') renderVault();
    persist();
  }

  function renderVault() {
    const q = (vaultSearch.value || '').trim().toLowerCase();
    const pil = vaultPillar.value;
    const filtered = arsenal.filter((a) => {
      if (pil !== 'all' && a.pilier !== pil) return false;
      if (!q) return true;
      return `${a.nom} ${a.pilier} ${a.chemin} ${a.role} ${a.origine}`.toLowerCase().includes(q);
    });
    vaultCount.textContent = `${filtered.length} / ${arsenal.length} modules`;
    vaultGrid.innerHTML = '';
    filtered.forEach((a) => {
      const card = el('article', 'item-card');
      card.appendChild(el('h4', '', a.nom));
      const row = el('div');
      row.appendChild(el('span', 'badge qual-verifie', a.pilier.toUpperCase()));
      row.appendChild(el('span', 'badge qual-observe', a.statut));
      card.appendChild(row);
      card.appendChild(el('p', '', a.role));
      card.appendChild(el('p', 'mono', a.chemin));
      vaultGrid.appendChild(card);
    });
  }

  function setKpis(items) {
    simKpis.innerHTML = '';
    items.forEach(([label, value]) => {
      const box = el('div', 'kpi');
      box.appendChild(el('span', '', label));
      box.appendChild(el('strong', '', value));
      simKpis.appendChild(box);
    });
  }

  function drawLab(dt) {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#040812';
    ctx.fillRect(0, 0, W, H);

    if (state.demo === 'terrain') {
      const seed = 7319 + state.variant * 137;
      const scale = 1.0 + state.slider * 1.4;
      const cell = 14;
      let minH = 999, maxH = -999;
      for (let py = 0; py < H; py += cell) {
        for (let px = 0; px < W; px += cell) {
          const wx = ((px - W / 2) / W) * 240 * scale;
          const wz = ((py - H / 2) / H) * 240 * scale;
          const h = terrainHeight2D(wx, wz, seed);
          if (h < minH) minH = h;
          if (h > maxH) maxH = h;
          const t = clamp((h + 2) / 22, 0, 1);
          const isRiver = h < 1.3;
          ctx.fillStyle = isRiver
            ? `rgb(18, ${Math.round(90 + t * 90)}, ${Math.round(170 + t * 70)})`
            : `rgb(${Math.round(28 + t * 90)}, ${Math.round(70 + t * 140)}, ${Math.round(48 + t * 70)})`;
          ctx.fillRect(px, py, cell, cell);
        }
      }
      const nrm = deriveNormalFromHeight(0.45, 0.58, 0.48, 0.52, 8);
      const rough = deriveRoughnessFromHeight(state.slider);
      setKpis([
        ['Seed Britannia', String(seed)],
        ['Alt. min / max', `${minH.toFixed(1)} / ${maxH.toFixed(1)} m`],
        ['Normale Sobel', `(${nrm.rgb.join(',')})`],
        ['Roughness PBR', rough.toFixed(2)],
      ]);
    } else if (state.demo === 'flipbook') {
      const frame24 = 1 + Math.floor(state.slider * 63);
      const frame120 = retimeFrame24To120(frame24, 24, 120);
      const cellIdx = (frame24 - 1 + state.variant) % 16;
      const uv = flipbookCellUV(cellIdx, 4, 4);

      const gridSize = 220;
      const gx = 32;
      const gy = 58;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const i = r * 4 + c;
          const active = i === cellIdx;
          ctx.fillStyle = active ? 'rgba(52, 211, 153, 0.25)' : 'rgba(255,255,255,0.04)';
          ctx.strokeStyle = active ? '#34d399' : 'rgba(255,255,255,0.16)';
          ctx.fillRect(gx + c * (gridSize / 4), gy + r * (gridSize / 4), gridSize / 4 - 4, gridSize / 4 - 4);
          ctx.strokeRect(gx + c * (gridSize / 4), gy + r * (gridSize / 4), gridSize / 4 - 4, gridSize / 4 - 4);
          ctx.fillStyle = active ? '#fff' : '#94a3b8';
          ctx.font = '12px monospace';
          ctx.fillText(`f${i}`, gx + c * (gridSize / 4) + 14, gy + r * (gridSize / 4) + 32);
        }
      }

      const cx = 415;
      const cy = 170;
      const pulse = (state.time * 1.4 + state.slider) % 1;
      for (let k = 0; k < 3; k++) {
        const rad = ((pulse + k * 0.33) % 1) * 95;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${1 - rad / 95})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      setKpis([
        ['Frame 24→120 i/s', `${frame24} → ${frame120}`],
        ['Cellule Flipbook', `${cellIdx} (${uv.col},${uv.row})`],
        ['UV u0..u1', `${uv.u0.toFixed(2)}..${uv.u1.toFixed(2)}`],
        ['Atlas Pack', '40 VFX @ 120 FPS'],
      ]);
    } else if (state.demo === 'spotlight') {
      const box = { minX: 220, maxX: 330, minZ: 115, maxZ: 220 };
      const px = clamp(state.pointerX, 30, W - 30);
      const pz = clamp(state.pointerY, 30, H - 30);
      const res = resolveCircleAabb(px, pz, 14, box);
      const aimAngle = (state.slider - 0.5) * Math.PI * 2;
      const dirX = Math.cos(aimAngle);
      const dirZ = Math.sin(aimAngle);
      const target = { x: 460, z: 170 };
      const att = spotlightAttenuation(target.x - res.x, target.z - res.z, dirX, dirZ, 380, Math.PI / 6);
      state.breath = stepBreathStamina(state.breath, dt, state.variant % 2 === 1);

      ctx.fillStyle = 'rgba(226, 232, 240, 0.09)';
      ctx.fillRect(box.minX, box.minZ, box.maxX - box.minX, box.maxZ - box.minZ);
      ctx.strokeStyle = res.collided ? '#f43f5e' : '#38bdf8';
      ctx.strokeRect(box.minX, box.minZ, box.maxX - box.minX, box.maxZ - box.minZ);

      const grad = ctx.createRadialGradient(res.x, res.z, 6, res.x, res.z, 340);
      grad.addColorStop(0, 'rgba(201, 242, 238, 0.48)');
      grad.addColorStop(1, 'rgba(201, 242, 238, 0.0)');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(res.x, res.z);
      ctx.arc(res.x, res.z, 340, aimAngle - Math.PI / 6, aimAngle + Math.PI / 6);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(res.x, res.z, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#34d399';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(target.x, target.z, 10, 0, Math.PI * 2);
      ctx.fillStyle = att > 0.15 ? '#f43f5e' : '#334155';
      ctx.fill();

      setKpis([
        ['Collision AABB', res.collided ? 'Repoussé' : 'Libre'],
        ['Éclairement Veilleur', `${Math.round(att * 100)} %`],
        ['Souffle (G)', `${state.breath.breath.toFixed(1)} / 4.0 s`],
        ['Mode Moteur', 'Spot + PCFShadow'],
      ]);
    } else {
      state.nyoibo.targetTopExt = state.slider * 15.0;
      state.nyoibo.targetBotExt = (state.variant % 3) * 1.5;
      state.nyoibo = stepNyoiboExtension(state.nyoibo, dt);
      const bob = sampleHorrorWalkBob(state.time * 0.85);

      const cx = 140;
      const cy = 220 + bob.torsoBobStuds * 120;
      const poleLenPx = 50 + state.nyoibo.currentTopExt * 14 + state.nyoibo.currentBotExt * 14;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cx, cy - poleLenPx * 0.65, 16, poleLenPx);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx, cy - poleLenPx * 0.65, 16, 6);
      ctx.fillRect(cx, cy - poleLenPx * 0.65 + poleLenPx - 6, 16, 6);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= 260; x += 6) {
        const ph = (x / 260) + state.time * 0.5;
        const s = sampleHorrorWalkBob(ph);
        const y = 170 - s.torsoBobStuds * 420;
        if (x === 0) ctx.moveTo(250 + x, y);
        else ctx.lineTo(250 + x, y);
      }
      ctx.stroke();

      setKpis([
        ['Extension +Y', `${state.nyoibo.currentTopExt.toFixed(2)} m`],
        ['Capsule Height', `${state.nyoibo.capsuleHeight.toFixed(2)} m`],
        ['Pitch Torse', `${bob.torsoPitchDeg.toFixed(1)} °`],
        ['Scan Tête', `${bob.headScanYawDeg.toFixed(1)} °`],
      ]);
    }
  }

  document.querySelectorAll('#lab-mode-nav button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.demo = btn.dataset.demo;
      document.querySelectorAll('#lab-mode-nav button').forEach((b) =>
        b.setAttribute('aria-pressed', String(b === btn))
      );
      persist();
      drawLab(1 / 60);
    });
  });

  sliderEl.addEventListener('input', () => {
    state.slider = Number(sliderEl.value) / 100;
    drawLab(1 / 60);
  });
  document.getElementById('action-a-btn').addEventListener('click', () => { state.variant = Math.max(0, state.variant - 1); drawLab(1 / 60); });
  document.getElementById('action-b-btn').addEventListener('click', () => { state.variant += 1; drawLab(1 / 60); });

  canvas.addEventListener('pointermove', (ev) => {
    const r = canvas.getBoundingClientRect();
    state.pointerX = ((ev.clientX - r.left) / (r.width || 1)) * canvas.width;
    state.pointerY = ((ev.clientY - r.top) / (r.height || 1)) * canvas.height;
    if (reducedMotion) drawLab(1 / 60);
  });

  prevBtn.addEventListener('click', () => { if (state.page > 0) { state.page--; persist(); renderChapter(); } });
  nextBtn.addEventListener('click', () => { if (state.page < book.chapitres.length - 1) { state.page++; persist(); renderChapter(); } });
  tabReaderBtn.addEventListener('click', () => setTab('reader'));
  tabVaultBtn.addEventListener('click', () => setTab('vault'));
  vaultSearch.addEventListener('input', renderVault);
  vaultPillar.addEventListener('change', renderVault);
  document.getElementById('reset-bookmark-btn').addEventListener('click', () => {
    clearForgeBookmark();
    state.page = 0; state.demo = 'terrain'; state.tab = 'reader';
    renderChapter(); setTab('reader'); drawLab(1 / 60);
  });

  renderChapter();
  document.querySelectorAll('#lab-mode-nav button').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.demo === state.demo))
  );
  setTab(state.tab);
  drawLab(1 / 60);

  if (!reducedMotion && typeof requestAnimationFrame !== 'undefined') {
    let last = performance.now();
    const tick = (now) => {
      const dt = clamp((now - last) / 1000, 1 / 240, 0.05);
      last = now;
      state.time += dt;
      drawLab(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
