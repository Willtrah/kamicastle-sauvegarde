(async () => {
  // 1. Identification de la conversation
  const urlMatch = window.location.pathname.match(/\/c\/([a-f0-9-]+)/);
  const convId = urlMatch ? urlMatch[1] : '6af9d721-8320-83ed-9f11-236430023bc4';

  console.log("🚀 Lancement de l'Archiver Kami pour :", convId);

  // Bannière visuelle de statut
  const overlay = document.createElement('div');
  overlay.id = 'kami-loading-status';
  overlay.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: #0f172a; color: #f8fafc; z-index: 2147483647;
    display: flex; flex-direction: column; justify-content: center; align-items: center;
    font-family: system-ui, -apple-system, sans-serif; padding: 20px; text-align: center;
  `;
  overlay.innerHTML = `
    <div style="font-size: 24px; margin-bottom: 15px;">⚡ KAMI AUTO-ARCHIVER</div>
    <div id="kami-step" style="font-size: 16px; color: #38bdf8; margin-bottom: 20px;">Recherche des données en mémoire...</div>
    <div style="width: 80%; max-width: 300px; height: 6px; background: #334155; border-radius: 3px; overflow: hidden;">
      <div id="kami-bar" style="width: 20%; height: 100%; background: #22c55e; transition: width 0.3s;"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const stepEl = document.getElementById('kami-step');
  const barEl = document.getElementById('kami-bar');

  // 2. Vérification localStorage d'abord
  let rawText = localStorage.getItem('KAMI_TXT_' + convId) || localStorage.getItem('KAMI_BACK_' + convId);

  if (!rawText) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('KAMI_TXT_') || k.startsWith('KAMI_BACK_'))) {
        rawText = localStorage.getItem(k);
        break;
      }
    }
  }

  // 3. Si non présent dans localStorage, extraction directe via l'API OpenAI
  if (!rawText || rawText.length < 1000) {
    stepEl.innerText = "Téléchargement complet depuis l'API OpenAI (patientez ~15s)...";
    barEl.style.width = "40%";

    try {
      // Récupération de la session
      let token = "";
      let accountId = "";
      try {
        const sessRes = await fetch('/api/auth/session');
        if (sessRes.ok) {
          const sessData = await sessRes.json();
          token = sessData.accessToken || "";
          accountId = sessData.account?.id || "";
        }
      } catch (e) {}

      const headers = { 'Accept': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      if (accountId) headers['ChatGPT-Account-Id'] = accountId;

      barEl.style.width = "60%";
      const convRes = await fetch(`/backend-api/conversation/${convId}`, {
        headers,
        credentials: 'include'
      });

      if (!convRes.ok) throw new Error(`HTTP ${convRes.status}`);
      const convData = await convRes.json();

      barEl.style.width = "80%";
      stepEl.innerText = "Formatage de la discussion intégrale...";

      // Parsing complet des messages
      const mapping = convData.mapping || {};
      const messages = [];

      for (const id in mapping) {
        const node = mapping[id];
        if (node && node.message && node.message.content) {
          const m = node.message;
          const role = (m.author && m.author.role) ? m.author.role : 'system';
          const createTime = m.create_time ? new Date(m.create_time * 1000).toLocaleString('fr-FR') : '';
          
          let textParts = [];
          if (m.content.parts && Array.isArray(m.content.parts)) {
            m.content.parts.forEach(p => {
              if (typeof p === 'string') textParts.push(p);
              else if (typeof p === 'object' && p !== null) textParts.push(JSON.stringify(p, null, 2));
            });
          } else if (m.content.text) {
            textParts.push(m.content.text);
          }

          const fullText = textParts.join('\n').trim();
          if (fullText.length > 0) {
            messages.push({
              id: m.id,
              role: role.toUpperCase(),
              time: createTime,
              createTimestamp: m.create_time || 0,
              content: fullText
            });
          }
        }
      }

      // Tri chronologique
      messages.sort((a, b) => a.createTimestamp - b.createTimestamp);

      // Construction du Markdown / TXT
      const title = convData.title || "Archive ChatGPT Kami";
      let md = `# 🏛️ ARCHIVE COMPLÈTE CHATGPT : ${title}\n`;
      md += `- **ID Conversation** : \`${convId}\`\n`;
      md += `- **Date d'export** : ${new Date().toLocaleString('fr-FR')}\n`;
      md += `- **Total Messages** : ${messages.length}\n\n---\n\n`;

      messages.forEach((msg, idx) => {
        const isUser = msg.role === 'USER';
        const icon = isUser ? '👤' : '🤖';
        md += `### [${idx + 1}] ${icon} ${msg.role} (${msg.time})\n\n`;
        md += `${msg.content}\n\n---\n\n`;
      });

      rawText = md;

      // Sauvegarde sécurisée dans localStorage
      try {
        localStorage.setItem('KAMI_TXT_' + convId, rawText);
      } catch (e) {}

    } catch (err) {
      console.error(err);
      stepEl.innerHTML = `<span style="color:#ef4444;">❌ Erreur : ${err.message}</span><br><br>Assurez-vous d'être connecté à chatgpt.com.`;
      return;
    }
  }

  barEl.style.width = "100%";
  stepEl.innerText = `Prêt ! (${rawText.length.toLocaleString()} caractères). Génération du document...`;

  // 4. Génération Base64 pour Data-URI
  function utf8ToBase64(str) {
    return window.btoa(unescape(encodeURIComponent(str)));
  }
  const base64Content = utf8ToBase64(rawText);
  const dataUriTxt = `data:text/plain;charset=utf-8;base64,${base64Content}`;
  const dataUriOctet = `data:application/octet-stream;charset=utf-8;base64,${base64Content}`;

  // 5. Remplacement complet de la page pour créer un document imprimable / PDF direct
  setTimeout(() => {
    document.title = `Archive_ChatGPT_${convId.slice(0, 8)}`;
    document.body.innerHTML = `
      <style>
        @media print {
          #kami-action-bar { display: none !important; }
          body { background: #fff !important; color: #000 !important; font-size: 11pt !important; margin: 0 !important; }
          pre { white-space: pre-wrap !important; word-break: break-word !important; }
        }
        body {
          margin: 0; padding: 16px; padding-top: 80px;
          background: #0f172a; color: #e2e8f0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
          line-height: 1.5;
        }
        #kami-action-bar {
          position: fixed; top: 0; left: 0; right: 0; height: 65px;
          background: #1e293b; border-bottom: 2px solid #38bdf8;
          display: flex; align-items: center; justify-content: space-around;
          padding: 8px; box-sizing: border-box; z-index: 99999999;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        }
        .kami-btn {
          padding: 10px 14px; font-weight: bold; font-size: 13px;
          border-radius: 6px; border: none; cursor: pointer; text-decoration: none;
          display: inline-flex; align-items: center; justify-content: center;
        }
      </style>

      <div id="kami-action-bar">
        <a id="kami-download-link" href="${dataUriOctet}" download="Archive_Kami_${convId.slice(0, 8)}.txt" class="kami-btn" style="background: #22c55e; color: #0f172a;">
          📥 TÉLÉCHARGER (.TXT)
        </a>
        <button id="kami-print-btn" class="kami-btn" style="background: #38bdf8; color: #0f172a;">
          📄 SAUVEGARDER EN PDF
        </button>
      </div>

      <pre style="white-space: pre-wrap; word-break: break-word; font-family: monospace; font-size: 12px;">${rawText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
    `;

    // Déclenchement automatique du téléchargement TXT
    const dlLink = document.getElementById('kami-download-link');
    try {
      dlLink.click();
    } catch (e) {}

    // Écouteur pour le bouton PDF
    document.getElementById('kami-print-btn').addEventListener('click', () => {
      window.print();
    });

  }, 600);

})();
