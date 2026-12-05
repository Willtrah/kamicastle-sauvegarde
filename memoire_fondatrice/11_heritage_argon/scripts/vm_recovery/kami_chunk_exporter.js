(() => {
  // 1. Récupération du texte stocké dans localStorage
  const convId = '6af9d721-8320-83ed-9f11-236430023bc4';
  let rawText = localStorage.getItem('KAMI_TXT_' + convId) || 
                localStorage.getItem('KAMI_BACK_' + convId);

  if (!rawText) {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('KAMI_TXT_') || key.startsWith('KAMI_BACK_'))) {
        rawText = localStorage.getItem(key);
        break;
      }
    }
  }

  if (!rawText || rawText.length === 0) {
    alert("❌ Aucune archive Kami trouvée dans le localStorage !");
    return;
  }

  // 2. Découpage en blocs de 38 000 caractères (limite MIUI ~45 000)
  const CHUNK_SIZE = 38000;
  const totalLength = rawText.length;
  const totalChunks = Math.ceil(totalLength / CHUNK_SIZE);
  let currentChunk = 0;

  // 3. Suppression de l'ancienne modale si existante
  const oldModal = document.getElementById('kami-chunk-exporter');
  if (oldModal) oldModal.remove();

  // 4. Construction de l'interface
  const container = document.createElement('div');
  container.id = 'kami-chunk-exporter';
  container.style.cssText = `
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(10, 14, 23, 0.95);
    color: #e2e8f0;
    z-index: 2147483647;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    flex-direction: column;
    padding: 16px;
    box-sizing: border-box;
  `;

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
      <h3 style="margin:0; font-size:16px; color:#38bdf8;">📦 KAMI CHUNK EXPORTER (38k/bloc)</h3>
      <button id="btn-close" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕ Fermer</button>
    </div>

    <div style="margin: 12px 0; font-size: 13px; line-height: 1.4; color: #94a3b8;">
      Total : <strong style="color:#22c55e;">${totalLength.toLocaleString()} caractères</strong> découpés en <strong style="color:#f59e0b;">${totalChunks} morceaux</strong>.<br>
      <em>Chaque clic copie le morceau et prépare automatiquement le suivant.</em>
    </div>

    <div style="background:#1e293b; border-radius:8px; padding:12px; text-align:center; margin-bottom:12px;">
      <div id="chunk-status" style="font-size:15px; font-weight:bold; color:#f8fafc; margin-bottom:8px;">
        Morceau 1 / ${totalChunks}
      </div>
      <div style="background:#0f172a; border-radius:6px; height:8px; overflow:hidden; margin-bottom:12px;">
        <div id="chunk-progress-bar" style="width:${(1/totalChunks)*100}%; background:#22c55e; height:100%; transition:width 0.2s;"></div>
      </div>
      <button id="btn-copy-next" style="width:100%; padding:14px; font-size:16px; font-weight:bold; background:#22c55e; color:#0f172a; border:none; border-radius:8px; cursor:pointer; box-shadow: 0 4px 12px rgba(34,197,94,0.3);">
        📋 COPIER LE MORCEAU 1 / ${totalChunks}
      </button>
      <div id="copy-feedback" style="font-size:12px; color:#22c55e; margin-top:8px; min-height:16px;"></div>
    </div>

    <div style="display:flex; gap:8px; margin-bottom:12px;">
      <button id="btn-prev" style="flex:1; padding:8px; background:#334155; color:#f8fafc; border:none; border-radius:6px; font-size:13px; cursor:pointer;">◀ Précédent</button>
      <button id="btn-select-all" style="flex:1; padding:8px; background:#475569; color:#f8fafc; border:none; border-radius:6px; font-size:13px; cursor:pointer;">🔍 Sélectionner texte</button>
      <button id="btn-next" style="flex:1; padding:8px; background:#334155; color:#f8fafc; border:none; border-radius:6px; font-size:13px; cursor:pointer;">Suivant ▶</button>
    </div>

    <textarea id="chunk-preview" readonly style="flex:1; width:100%; background:#0f172a; color:#cbd5e1; border:1px solid #334155; border-radius:6px; padding:10px; font-size:11px; font-family:monospace; resize:none; box-sizing:border-box; outline:none;"></textarea>
  `;

  document.body.appendChild(container);

  // Éléments du DOM
  const btnClose = document.getElementById('btn-close');
  const btnCopyNext = document.getElementById('btn-copy-next');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnSelectAll = document.getElementById('btn-select-all');
  const statusEl = document.getElementById('chunk-status');
  const progressBar = document.getElementById('chunk-progress-bar');
  const feedbackEl = document.getElementById('copy-feedback');
  const previewEl = document.getElementById('chunk-preview');

  function getChunk(index) {
    const start = index * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, totalLength);
    return rawText.slice(start, end);
  }

  function updateView() {
    const chunkText = getChunk(currentChunk);
    previewEl.value = chunkText;
    statusEl.innerHTML = `Morceau ${currentChunk + 1} / ${totalChunks} <span style="font-size:12px; font-weight:normal; color:#94a3b8;">(${chunkText.length.toLocaleString()} car.)</span>`;
    progressBar.style.width = `${((currentChunk + 1) / totalChunks) * 100}%`;
    btnCopyNext.innerText = `📋 COPIER LE MORCEAU ${currentChunk + 1} / ${totalChunks}`;
    btnPrev.disabled = (currentChunk === 0);
    btnNext.disabled = (currentChunk === totalChunks - 1);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    previewEl.select();
    previewEl.setSelectionRange(0, 999999);
    try {
      document.execCommand('copy');
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(e);
    }
  }

  btnCopyNext.addEventListener('click', async () => {
    const textToCopy = getChunk(currentChunk);
    try {
      await copyText(textToCopy);
      feedbackEl.style.color = '#22c55e';
      feedbackEl.innerText = `✅ Morceau ${currentChunk + 1} copié dans le presse-papier !`;
      
      // Passage automatique au morceau suivant
      if (currentChunk < totalChunks - 1) {
        currentChunk++;
        setTimeout(() => {
          updateView();
          feedbackEl.innerText += ` 👉 Prêt pour le morceau ${currentChunk + 1}`;
        }, 300);
      } else {
        btnCopyNext.style.background = '#0284c7';
        btnCopyNext.innerText = `🎉 TOUS LES MORCEAUX SONT TERMINÉS !`;
        feedbackEl.innerText = `🏁 Vous avez atteint la fin de la discussion (Morceau ${totalChunks}/${totalChunks}).`;
      }
    } catch (err) {
      feedbackEl.style.color = '#ef4444';
      feedbackEl.innerText = `⚠️ Échec automatique : utilisez le bouton "Sélectionner texte" ci-dessous puis copier manuellement.`;
    }
  });

  btnPrev.addEventListener('click', () => {
    if (currentChunk > 0) {
      currentChunk--;
      feedbackEl.innerText = '';
      updateView();
    }
  });

  btnNext.addEventListener('click', () => {
    if (currentChunk < totalChunks - 1) {
      currentChunk++;
      feedbackEl.innerText = '';
      updateView();
    }
  });

  btnSelectAll.addEventListener('click', () => {
    previewEl.focus();
    previewEl.select();
    previewEl.setSelectionRange(0, 999999);
    feedbackEl.style.color = '#38bdf8';
    feedbackEl.innerText = `Texte sélectionné ! Cliquez sur "Copier" dans le menu Android.`;
  });

  btnClose.addEventListener('click', () => {
    container.remove();
  });

  updateView();
})();
