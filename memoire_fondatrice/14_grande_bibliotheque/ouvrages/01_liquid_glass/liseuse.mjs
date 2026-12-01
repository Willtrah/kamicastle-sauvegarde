import {
  clamp,
  roundBoxSurfaceNormal,
  refract3D,
  fresnelSchlick,
  dispersionEtas,
  VERTEX_SHADER_GL2,
  FRAGMENT_SHADER_GL2,
} from './glass-engine.mjs';

const STORAGE_KEY = 'kami_biblio_ouvrage_01_v1';

export function readBookmark(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return { page: 0, mode: 'shelf', level: 3, savedOk: false };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { page: 0, mode: 'shelf', level: 3, savedOk: true };
    const parsed = JSON.parse(raw);
    const page = Number.isInteger(parsed?.page) && parsed.page >= 0 && parsed.page <= 20 ? parsed.page : 0;
    const mode = parsed?.mode === 'reader' ? 'reader' : 'shelf';
    const level = [1, 2, 3].includes(parsed?.level) ? parsed.level : 3;
    return { page, mode, level, savedOk: true };
  } catch {
    return { page: 0, mode: 'shelf', level: 3, savedOk: false };
  }
}

export function writeBookmark(state, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({
      v: 1,
      page: state.page,
      mode: state.mode,
      level: state.level,
      at: new Date().toISOString(),
    }));
    return true;
  } catch {
    return false;
  }
}

export function clearBookmark(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try { storage?.removeItem(STORAGE_KEY); } catch {}
}

/** Génère la toile de fond riche (grille typographique, cristal Sakura/Glace/Nuit) pour tester la réfraction. */
export function drawOpticalBackdrop(bgCanvas, dimension = 'glace') {
  const w = bgCanvas.width;
  const h = bgCanvas.height;
  const ctx = bgCanvas.getContext('2d');
  if (!ctx) return;

  const palettes = {
    glace: { a: '#061224', b: '#0e3654', c: '#2cd4e8', d: '#b8f3ff', text: '#e8fbff' },
    nuit: { a: '#090717', b: '#221548', c: '#9c85ff', d: '#ff5c86', text: '#f4f0ff' },
    sakura: { a: '#211022', b: '#522241', c: '#ff7da8', d: '#ffd6e6', text: '#fff5f8' },
  };
  const pal = palettes[dimension] || palettes.glace;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, pal.a);
  grad.addColorStop(0.55, pal.b);
  grad.addColorStop(1, pal.a);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Grille fine architecturale (idéale pour visualiser la courbure de Snell-Descartes)
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  const step = 28;
  for (let x = 0; x < w; x += step) {
    ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
  }

  // Orbes prismatiques contrastés
  const orb1 = ctx.createRadialGradient(w * 0.28, h * 0.35, 8, w * 0.28, h * 0.35, w * 0.34);
  orb1.addColorStop(0, pal.d);
  orb1.addColorStop(0.45, pal.c);
  orb1.addColorStop(1, 'transparent');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  const orb2 = ctx.createRadialGradient(w * 0.74, h * 0.68, 8, w * 0.74, h * 0.68, w * 0.3);
  orb2.addColorStop(0, '#ffffff');
  orb2.addColorStop(0.3, pal.c);
  orb2.addColorStop(1, 'transparent');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, w, h);

  // Lignes diagonales + caractères optiques haute fréquence (rendent la dispersion RGB immédiatement visible)
  ctx.strokeStyle = pal.d;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, h - 30);
  ctx.lineTo(w - 20, 30);
  ctx.stroke();

  ctx.fillStyle = pal.text;
  ctx.font = 'bold 26px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('n1·sin(θ1) = n2·sin(θ2)', 22, 56);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.fillText('KAMI · GRANDE BIBLIOTHÈQUE · VERRE VIVANT', 22, h - 26);
}

/** Initialise le moteur WebGL2 s'il est disponible, sinon retourne null (bascule propre vers Canvas 2D). */
export function createWebGL2GlassRenderer(canvas, bgCanvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(`Shader error: ${log}`);
    }
    return sh;
  };

  let prog;
  try {
    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER_GL2);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_GL2);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog));
    }
  } catch {
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const loc = {
    aPos: gl.getAttribLocation(prog, 'aPos'),
    uBg: gl.getUniformLocation(prog, 'uBg'),
    uRes: gl.getUniformLocation(prog, 'uRes'),
    uLensPos: gl.getUniformLocation(prog, 'uLensPos'),
    uLensHalf: gl.getUniformLocation(prog, 'uLensHalf'),
    uRadius: gl.getUniformLocation(prog, 'uRadius'),
    uBevel: gl.getUniformLocation(prog, 'uBevel'),
    uIor: gl.getUniformLocation(prog, 'uIor'),
    uDisp: gl.getUniformLocation(prog, 'uDisp'),
    uBlur: gl.getUniformLocation(prog, 'uBlur'),
    uCalm: gl.getUniformLocation(prog, 'uCalm'),
  };

  const uploadBg = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bgCanvas);
  };
  uploadBg();

  return {
    backend: 'webgl2',
    uploadBg,
    render(params) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc.uBg, 0);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height);
      gl.uniform2f(loc.uLensPos, params.lensX, params.lensY);
      gl.uniform2f(loc.uLensHalf, params.halfW, params.halfH);
      gl.uniform1f(loc.uRadius, params.radius);
      gl.uniform1f(loc.uBevel, params.bevel);
      gl.uniform1f(loc.uIor, params.ior);
      gl.uniform1f(loc.uDisp, params.disp);
      gl.uniform1f(loc.uBlur, params.blur);
      gl.uniform1f(loc.uCalm, params.calm ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

/**
 * Niveau 2 : Moteur Canvas 2D pur utilisant exactement les équations SDF + Snell-Descartes + Fresnel
 * de glass-engine.mjs (zéro shader requis, portable partout).
 */
export function renderCanvas2DSnellLens(outCanvas, bgCanvas, params) {
  const w = outCanvas.width;
  const h = outCanvas.height;
  const ctx = outCanvas.getContext('2d');
  const bgCtx = bgCanvas.getContext('2d');
  if (!ctx || !bgCtx) return;

  ctx.drawImage(bgCanvas, 0, 0);
  const x0 = Math.max(0, Math.floor(params.lensX - params.halfW - 2));
  const y0 = Math.max(0, Math.floor(params.lensY - params.halfH - 2));
  const x1 = Math.min(w, Math.ceil(params.lensX + params.halfW + 2));
  const y1 = Math.min(h, Math.ceil(params.lensY + params.halfH + 2));
  const lw = x1 - x0;
  const lh = y1 - y0;
  if (lw <= 0 || lh <= 0) return;

  const srcData = bgCtx.getImageData(0, 0, w, h).data;
  const patch = ctx.getImageData(x0, y0, lw, lh);
  const dst = patch.data;
  const etas = dispersionEtas(params.ior, params.disp);
  const f0 = Math.pow((1 - params.ior) / (1 + params.ior), 2);
  const dispScale = (params.calm ? 0.5 : 1) * Math.max(8, params.bevel * 1.4);

  const sampleRGB = (sx, sy, ch) => {
    const ix = clamp(Math.round(sx), 0, w - 1);
    const iy = clamp(Math.round(sy), 0, h - 1);
    return srcData[(iy * w + ix) * 4 + ch];
  };

  for (let py = 0; py < lh; py++) {
    const gy = y0 + py;
    for (let px = 0; px < lw; px++) {
      const gx = x0 + px;
      const n = roundBoxSurfaceNormal(gx - params.lensX, gy - params.lensY, params.halfW, params.halfH, params.radius, params.bevel, 0.9);
      if (!n.inside) continue;

      const idx = (py * lw + px) * 4;
      const rR = refract3D(0, 0, -1, n.nx, n.ny, n.nz, etas.r);
      const rG = refract3D(0, 0, -1, n.nx, n.ny, n.nz, etas.g);
      const rB = refract3D(0, 0, -1, n.nx, n.ny, n.nz, etas.b);

      const cr = sampleRGB(gx + rR.rx * dispScale, gy + rR.ry * dispScale, 0);
      const cg = sampleRGB(gx + rG.rx * dispScale, gy + rG.ry * dispScale, 1);
      const cb = sampleRGB(gx + rB.rx * dispScale, gy + rB.ry * dispScale, 2);

      const F = clamp(fresnelSchlick(n.nz, f0) * 1.35 + (n.edgeFactor > 0.92 ? 0.25 : 0), 0, 0.78);
      dst[idx] = Math.round(cr * (1 - F) + 195 * F);
      dst[idx + 1] = Math.round(cg * (1 - F) + 230 * F);
      dst[idx + 2] = Math.round(cb * (1 - F) + 255 * F);
      dst[idx + 3] = 255;
    }
  }
  ctx.putImageData(patch, x0, y0);
}

/** Monte toute la liseuse interactive + rayonnage + laboratoire optique à 3 niveaux. */
export function mountBookReader(bookData) {
  const qs = (id) => document.getElementById(id);
  const elShelfView = qs('view-shelf');
  const elReaderView = qs('view-reader');
  const elBookCoverBtn = qs('open-book-btn');
  const elBackShelfBtn = qs('back-shelf-btn');
  const elChapterNav = qs('chapter-nav');
  const elChapterView = qs('chapter-view');
  const elPrevBtn = qs('prev-page-btn');
  const elNextBtn = qs('next-page-btn');
  const elPageBadge = qs('page-badge');
  const elBookmarkNote = qs('bookmark-note');
  const elForgetBtn = qs('forget-bookmark-btn');
  const elSourcesList = qs('sources-list');

  // Lab controls
  const elStage = qs('optical-stage');
  const elCanvas = qs('glass-canvas');
  const elCssLens = qs('css-lens-overlay');
  const elLevelBtns = Array.from(document.querySelectorAll('[data-level]'));
  const elDimBtns = Array.from(document.querySelectorAll('[data-dim]'));
  const elIor = qs('ctrl-ior');
  const elBevel = qs('ctrl-bevel');
  const elDisp = qs('ctrl-disp');
  const elBlur = qs('ctrl-blur');
  const elCalmToggle = qs('ctrl-calm');
  const elBackendBadge = qs('backend-badge');

  const reducedMq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: () => {} };

  const totalPages = bookData.chapitres.length + 2; // 0: Couverture, 1..6: Chapitres, 7: Sources & Gate of Babylon
  const restored = readBookmark();
  const state = {
    mode: restored.mode,
    page: Math.min(totalPages - 1, restored.page),
    level: restored.level,
    dim: 'glace',
    ior: 1.52,
    bevel: 24,
    disp: 0.45,
    blur: 0.3,
    calm: Boolean(reducedMq.matches),
    lensX: 280,
    lensY: 165,
  };
  if (elCalmToggle) elCalmToggle.checked = state.calm;

  // Préparation toile de fond hors-écran
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = elCanvas.width;
  bgCanvas.height = elCanvas.height;
  drawOpticalBackdrop(bgCanvas, state.dim);

  let webglRenderer = createWebGL2GlassRenderer(elCanvas, bgCanvas);

  const syncBookmarkUi = (savedOk) => {
    elBookmarkNote.textContent = savedOk
      ? `Marque-page local : page ${state.page + 1}/${totalPages} · Niveau ${state.level}`
      : 'Stockage navigateur indisponible : lecture en mémoire uniquement.';
  };

  const renderSources = () => {
    elSourcesList.innerHTML = bookData.sources.map((s) => `
      <li>
        <span class="badge qual-${s.qualification}">${s.qualification.toUpperCase()}</span>
        <strong>${s.titre}</strong> — <em>${s.createur || ''}</em>
        ${s.doublon_de ? `<span class="badge dup">Doublon détecté : ${s.doublon_de}</span>` : ''}
        <div class="prov">${s.provenance}</div>
      </li>`).join('');
  };

  const renderPage = () => {
    const saved = writeBookmark(state);
    syncBookmarkUi(saved);
    elPageBadge.textContent = `Page ${state.page + 1} / ${totalPages}`;
    elPrevBtn.disabled = state.page === 0;
    elNextBtn.disabled = state.page === totalPages - 1;

    elChapterNav.querySelectorAll('button').forEach((b, i) => {
      b.setAttribute('aria-current', i === state.page ? 'page' : 'false');
    });

    if (state.page === 0) {
      elChapterView.innerHTML = `
        <div class="cover-card">
          <span class="badge qual-verifie">RAYONNAGE : MATIÈRES &amp; LUMIÈRE · v${bookData.version}</span>
          <h2>${bookData.titre}</h2>
          <p class="lead">${bookData.sous_titre}</p>
          <p><strong>Droits &amp; provenance :</strong> ${bookData.droits.resume}</p>
          <div class="uses-grid">
            ${bookData.usages_chateau.map((u) => `<div class="use-pill"><strong>${u.lieu}</strong><span>${u.fichier}</span></div>`).join('')}
          </div>
          <p class="hint">Utilisez « Suivant → » ou les flèches du clavier pour feuilleter les 6 chapitres, et manipulez le laboratoire optique ci-contre.</p>
        </div>`;
    } else if (state.page <= bookData.chapitres.length) {
      const ch = bookData.chapitres[state.page - 1];
      const eqHtml = ch.equations?.length
        ? `<div class="eq-box">${ch.equations.map((e) => `<code>${e}</code>`).join('')}</div>`
        : '';
      const ptsHtml = ch.points_cles?.length
        ? `<ul>${ch.points_cles.map((p) => `<li>${p}</li>`).join('')}</ul>`
        : '';
      elChapterView.innerHTML = `
        <article class="chapter-card">
          <span class="badge qual-${ch.qualification}">CHAPITRE ${ch.numero} · ${ch.qualification.toUpperCase()}</span>
          <h3>${ch.titre}</h3>
          <p>${ch.resume}</p>
          ${eqHtml}
          ${ptsHtml}
        </article>`;
    } else {
      elChapterView.innerHTML = `
        <article class="chapter-card">
          <span class="badge qual-verifie">INDEX &amp; INVENTIONS DÉRIVÉES</span>
          <h3>Traçabilité Gate of Babylon</h3>
          <p>Toutes les sources vérifiées, doublons signalés et inventions dérivées issues de cet ouvrage :</p>
          <ul>
            ${bookData.inventions_derivees.map((inv) => `<li><strong>${inv.nom}</strong> → ${inv.destination} <em>(${inv.statut})</em></li>`).join('')}
          </ul>
          <p class="hint">Consultez la liste complète des ${bookData.sources.length} sources ci-dessous.</p>
        </article>`;
    }
  };

  const renderOptical = () => {
    const activeLevel = state.calm && state.level === 3 ? 1 : state.level;
    elLevelBtns.forEach((b) => {
      const lv = Number(b.dataset.level);
      b.setAttribute('aria-pressed', lv === state.level ? 'true' : 'false');
    });

    qs('val-ior').textContent = state.ior.toFixed(2);
    qs('val-bevel').textContent = `${state.bevel} px`;
    qs('val-disp').textContent = `${Math.round(state.disp * 100)} %`;
    qs('val-blur').textContent = `${Math.round(state.blur * 100)} %`;

    const halfW = 115;
    const halfH = 68;
    const radius = 26;

    if (activeLevel === 1) {
      const ctx = elCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(bgCanvas, 0, 0);
      } else {
        // If canvas currently holds WebGL2 context, show pure CSS stage background fallback
        elStage.dataset.cssOnly = 'true';
      }
      elCssLens.hidden = false;
      elCssLens.style.left = `${(state.lensX / elCanvas.width) * 100}%`;
      elCssLens.style.top = `${(state.lensY / elCanvas.height) * 100}%`;
      elCssLens.style.backdropFilter = `blur(${Math.round(state.blur * 26)}px) saturate(150%)`;
      elBackendBadge.textContent = state.calm && state.level === 3
        ? 'Repli Calme actif -> Niveau 1 (CSS + Biseau 1 px)'
        : 'Actif : Niveau 1 — CSS verre-vivant + Biseau mask-composite';
      return;
    }

    elStage.dataset.cssOnly = 'false';
    elCssLens.hidden = true;

    const params = {
      lensX: state.lensX,
      lensY: state.lensY,
      halfW,
      halfH,
      radius,
      bevel: state.bevel,
      ior: state.ior,
      disp: state.disp,
      blur: state.blur,
      calm: state.calm,
    };

    if (activeLevel === 3 && webglRenderer) {
      webglRenderer.render(params);
      elBackendBadge.textContent = 'Actif : Niveau 3 — Shader WebGL2 GLSL (SDF + Snell + Fresnel Schlick)';
    } else {
      // Note : si canvas était déjà WebGL2, on utilise un canvas 2D superposé dédié pour Niveau 2 !
      const c2d = qs('glass-canvas-2d');
      c2d.hidden = false;
      elCanvas.hidden = true;
      renderCanvas2DSnellLens(c2d, bgCanvas, params);
      elBackendBadge.textContent = activeLevel === 3
        ? 'WebGL2 indisponible -> Repli Niveau 2 (Canvas 2D Snell-Descartes)'
        : 'Actif : Niveau 2 — Canvas 2D (Normales SDF + Snell + Dispersion RGB)';
      return;
    }
    qs('glass-canvas-2d').hidden = true;
    elCanvas.hidden = false;
  };

  // Switch cleanly between WebGL2 canvas and 2D fallback for Level 1/2
  const ensureVisibleCanvas = () => {
    const activeLevel = state.calm && state.level === 3 ? 1 : state.level;
    const c2d = qs('glass-canvas-2d');
    if (activeLevel === 3 && webglRenderer) {
      elCanvas.hidden = false;
      c2d.hidden = true;
    } else if (activeLevel === 2) {
      elCanvas.hidden = true;
      c2d.hidden = false;
    } else {
      elCanvas.hidden = true;
      c2d.hidden = false;
      c2d.getContext('2d')?.drawImage(bgCanvas, 0, 0);
    }
    renderOptical();
  };

  const setViewMode = (mode) => {
    state.mode = mode;
    elShelfView.hidden = mode !== 'shelf';
    elReaderView.hidden = mode !== 'reader';
    writeBookmark(state);
    if (mode === 'reader') ensureVisibleCanvas();
  };

  // Navigation chapitres
  const labels = ['Couv.', ...bookData.chapitres.map((c) => `Ch.${c.numero}`), 'Sources'];
  elChapterNav.innerHTML = labels.map((lb, idx) => `<button type="button" data-page="${idx}">${lb}</button>`).join('');
  elChapterNav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-page]');
    if (!btn) return;
    state.page = Number(btn.dataset.page);
    renderPage();
  });

  elBookCoverBtn.addEventListener('click', () => setViewMode('reader'));
  elBackShelfBtn.addEventListener('click', () => setViewMode('shelf'));
  elPrevBtn.addEventListener('click', () => { if (state.page > 0) { state.page--; renderPage(); } });
  elNextBtn.addEventListener('click', () => { if (state.page < totalPages - 1) { state.page++; renderPage(); } });
  elForgetBtn.addEventListener('click', () => {
    clearBookmark();
    state.page = 0;
    state.level = 3;
    setViewMode('shelf');
    renderPage();
  });

  document.addEventListener('keydown', (e) => {
    if (state.mode !== 'reader') return;
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === 'ArrowRight' && state.page < totalPages - 1) { state.page++; renderPage(); }
    if (e.key === 'ArrowLeft' && state.page > 0) { state.page--; renderPage(); }
  });

  elLevelBtns.forEach((b) => b.addEventListener('click', () => {
    state.level = Number(b.dataset.level);
    writeBookmark(state);
    ensureVisibleCanvas();
  }));

  elDimBtns.forEach((b) => b.addEventListener('click', () => {
    state.dim = b.dataset.dim;
    elDimBtns.forEach((x) => x.setAttribute('aria-pressed', x.dataset.dim === state.dim ? 'true' : 'false'));
    drawOpticalBackdrop(bgCanvas, state.dim);
    webglRenderer?.uploadBg();
    ensureVisibleCanvas();
  }));

  const bindRange = (el, key, parse = parseFloat) => {
    el.addEventListener('input', () => {
      state[key] = parse(el.value);
      ensureVisibleCanvas();
    });
  };
  bindRange(elIor, 'ior');
  bindRange(elBevel, 'bevel', (v) => parseInt(v, 10));
  bindRange(elDisp, 'disp');
  bindRange(elBlur, 'blur');

  elCalmToggle.addEventListener('change', () => {
    state.calm = elCalmToggle.checked;
    ensureVisibleCanvas();
  });

  reducedMq.addEventListener?.('change', () => {
    state.calm = Boolean(reducedMq.matches);
    elCalmToggle.checked = state.calm;
    ensureVisibleCanvas();
  });

  const moveLensFromEvent = (e) => {
    const rect = elStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.lensX = clamp(((e.clientX - rect.left) / rect.width) * elCanvas.width, 90, elCanvas.width - 90);
    state.lensY = clamp(((e.clientY - rect.top) / rect.height) * elCanvas.height, 55, elCanvas.height - 55);
    ensureVisibleCanvas();
  };
  elStage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !state.calm) moveLensFromEvent(e);
  });
  elStage.addEventListener('pointerdown', moveLensFromEvent);

  renderSources();
  renderPage();
  setViewMode(state.mode);
  ensureVisibleCanvas();
}
