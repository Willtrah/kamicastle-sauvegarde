(function () {
  "use strict";
  // ===== KAMI EXPORT v1 — export d'une conversation web en TXT / PDF =====
  // Sans eval, sans réseau, sans jeton. Tout reste dans le navigateur.
  var MAX_MS = 10 * 60 * 1000; // arrêt dur : 10 minutes
  var WAIT = 350;              // pause après chaque défilement (ms)
  var KEY = "kami_export_v1:" + location.pathname;

  var old = document.getElementById("kami-exp");
  if (old) old.remove();

  var acc = [];        // lignes accumulées, dans l'ordre
  var running = false, stop = false;

  // ---------- Interface ----------
  var panel = document.createElement("div");
  panel.id = "kami-exp";
  panel.style.cssText = "position:fixed;left:0;right:0;bottom:0;top:25%;z-index:2147483647;" +
    "background:#101522;color:#fff;padding:10px;display:flex;flex-direction:column;" +
    "gap:8px;font:14px sans-serif;border-top:3px solid #2563eb;";
  var status = document.createElement("div");
  status.textContent = "KAMI EXPORT — prêt. Appuie sur DEMARRER.";
  var bar = document.createElement("div");
  bar.style.cssText = "height:8px;background:#334;border-radius:4px;overflow:hidden;";
  var fill = document.createElement("div");
  fill.style.cssText = "height:100%;width:0;background:#22c55e;";
  bar.appendChild(fill);
  var area = document.createElement("textarea");
  area.style.cssText = "flex:1;width:100%;background:#fff;color:#000;font-size:12px;";
  var row = document.createElement("div");
  row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;";
  panel.appendChild(status); panel.appendChild(bar); panel.appendChild(area); panel.appendChild(row);
  document.body.appendChild(panel);

  function btn(label, fn) {
    var b = document.createElement("button");
    b.textContent = label;
    b.style.cssText = "flex:1;min-width:30%;padding:12px;background:#2563eb;color:#fff;" +
      "border:0;border-radius:8px;font-size:14px;";
    b.onclick = fn;
    row.appendChild(b);
    return b;
  }
  function say(t) { status.textContent = t; }

  // ---------- Recherche du conteneur défilant de la conversation ----------
  function findScroller() {
    var best = null, bestScore = 0;
    var all = document.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (panel.contains(el)) continue;
      var extra = el.scrollHeight - el.clientHeight;
      if (extra < 80 || el.clientHeight < 150) continue;
      var oy = getComputedStyle(el).overflowY;
      if (oy !== "auto" && oy !== "scroll" && oy !== "overlay") continue;
      var score = extra * Math.min(el.clientWidth, 1200); // grand ET large
      if (score > bestScore) { bestScore = score; best = el; }
    }
    return best; // null => on se rabat sur le défilement de la page
  }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function snapLines(el) {
    var txt = (el ? el.innerText : document.body.innerText) || "";
    var out = [], parts = txt.split("\n");
    for (var i = 0; i < parts.length; i++) {
      var l = parts[i].replace(/\s+$/, "");
      if (l.trim()) out.push(l);
    }
    return out;
  }

  // Fusion par recouvrement : plus long suffixe de acc == préfixe de snap.
  function merge(snap) {
    if (!acc.length) { acc = snap.slice(); return snap.length; }
    var max = Math.min(acc.length, snap.length), k = 0;
    for (var n = max; n >= 1; n--) {
      var ok = true;
      for (var j = 0; j < n; j++) {
        if (acc[acc.length - n + j] !== snap[j]) { ok = false; break; }
      }
      if (ok) { k = n; break; }
    }
    // Si snap est déjà entièrement présent dans les dernières lignes, rien à ajouter.
    if (k === 0 && snap.length && acc.length >= snap.length) {
      var tail = acc.slice(-Math.max(snap.length * 3, 60)).join("\n");
      if (tail.indexOf(snap.join("\n")) !== -1) return 0;
    }
    var added = snap.slice(k);
    for (var a = 0; a < added.length; a++) acc.push(added[a]);
    return added.length;
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), lines: acc })); } catch (e) {}
  }

  // ---------- Capture ----------
  async function capture() {
    if (running) return;
    running = true; stop = false; acc = [];
    var t0 = Date.now();
    var sc = findScroller();
    var elLabel = sc ? (sc.tagName + (sc.id ? "#" + sc.id : "")) : "page";
    var getTop = function () { return sc ? sc.scrollTop : (window.scrollY || document.documentElement.scrollTop); };
    var setTop = function (v) { if (sc) sc.scrollTop = v; else window.scrollTo(0, v); };
    var getH = function () { return sc ? sc.scrollHeight : document.documentElement.scrollHeight; };
    var getV = function () { return sc ? sc.clientHeight : window.innerHeight; };
    var reader = sc || null;

    try {
      // Phase 1 : remonter tout en haut (charge l'historique paresseux)
      say("Zone détectée : " + elLabel + " — remontée en haut…");
      var lastH = -1, same = 0, tries = 0;
      while (!stop && same < 3 && tries < 60 && Date.now() - t0 < MAX_MS) {
        setTop(0);
        await sleep(WAIT * 2);
        var h = getH();
        if (h === lastH && getTop() <= 2) same++; else same = 0;
        lastH = h; tries++;
        say("Remontée… hauteur " + h + "px (essai " + tries + ")");
      }

      // Phase 2 : descente par pas de 60 % de l'écran, capture à chaque pas
      var step = Math.max(80, Math.floor(getV() * 0.6));
      var stagnant = 0, steps = 0, atBottom = 0;
      while (!stop && Date.now() - t0 < MAX_MS) {
        await sleep(WAIT);
        var added = merge(snapLines(reader));
        steps++;
        var top = getTop(), total = Math.max(1, getH() - getV());
        var pct = Math.min(100, Math.round(top / total * 100));
        fill.style.width = pct + "%";
        var chars = acc.join("\n").length;
        say(pct + "% — " + acc.length + " lignes, " + chars.toLocaleString() + " car. (pas " + steps + ")");
        if (steps % 5 === 0) persist();
        if (getTop() + getV() >= getH() - 2) {
          atBottom++;
          if (atBottom >= 3 && added === 0) break; // fond atteint et stable
          if (atBottom >= 6) break;
        } else atBottom = 0;
        var before = getTop();
        setTop(before + step);
        await sleep(30);
        if (getTop() === before && added === 0) { stagnant++; if (stagnant >= 4) break; } else stagnant = 0;
      }
      merge(snapLines(reader));
      persist();
      fill.style.width = "100%";
      var text = acc.join("\n");
      area.value = text;
      var why = stop ? "ARRETE" : (Date.now() - t0 >= MAX_MS ? "DELAI MAX" : "TERMINE");
      say(why + " — " + acc.length + " lignes, " + text.length.toLocaleString() + " caractères. Télécharge ci-dessous.");
      if (text.length < 500) {
        say(status.textContent + " ATTENTION : très peu de texte, la mauvaise zone a peut-être été lue.");
      }
      if (text.length) downloadTxt(); // téléchargement direct (peut être bloqué : bouton de secours)
    } catch (e) {
      say("ERREUR : " + (e && e.message ? e.message : e));
    }
    running = false;
  }

  // ---------- Téléchargement ----------
  function stamp() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "_" + p(d.getHours()) + p(d.getMinutes());
  }

  function saveBlob(blob, name, mime) {
    // Méthode 1 : blob URL
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = name; a.style.display = "none";
      document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000);
      say("Téléchargement lancé : " + name + " (si rien : bouton COPIER).");
      return true;
    } catch (e) {}
    // Méthode 2 : data URL
    try {
      var fr = new FileReader();
      fr.onload = function () {
        var a2 = document.createElement("a");
        a2.href = fr.result; a2.download = name; a2.style.display = "none";
        document.body.appendChild(a2); a2.click(); setTimeout(function () { a2.remove(); }, 4000);
      };
      fr.readAsDataURL(blob);
      return true;
    } catch (e2) {}
    return false;
  }

  function getText() { return acc.length ? acc.join("\n") : area.value; }

  function downloadTxt() {
    var t = getText();
    if (!t) { say("Rien à exporter : lance d'abord DEMARRER."); return; }
    saveBlob(new Blob(["\ufeff" + t], { type: "text/plain;charset=utf-8" }), "conversation_" + stamp() + ".txt");
  }

  // PDF minimal fait main (Courier, WinAnsi) : aucune bibliothèque, compatible CSP.
  var CP = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136,
    8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142, 8216: 145, 8217: 146, 8220: 147, 8221: 148,
    8226: 149, 8211: 150, 8212: 151, 732: 152, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };
  function toCp(str) {
    var out = "";
    for (var ch of str) {
      var c = ch.codePointAt(0);
      if (c === 9) out += "    ";
      else if (c === 160) out += " ";
      else if (c >= 32 && c < 127) out += ch;
      else if (c >= 160 && c <= 255) out += ch;
      else if (CP[c]) out += String.fromCharCode(CP[c]);
      else out += "?";
    }
    return out;
  }
  function esc(s) { return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)"); }

  function buildPdf(text) {
    var COLS = 92, LPP = 62, FS = 9, LH = 12, X = 40, Y0 = 800;
    var lines = [], src = text.split("\n");
    for (var i = 0; i < src.length; i++) {
      var s = toCp(src[i]);
      if (!s.length) { lines.push(""); continue; }
      while (s.length > COLS) {
        var cut = s.lastIndexOf(" ", COLS);
        if (cut < COLS * 0.5) cut = COLS;
        lines.push(s.slice(0, cut)); s = s.slice(cut).replace(/^ /, "");
      }
      lines.push(s);
    }
    var pages = [];
    for (var p = 0; p < lines.length; p += LPP) pages.push(lines.slice(p, p + LPP));
    if (!pages.length) pages.push([""]);
    var objs = [];                    // index 0 => objet 1
    var nPages = pages.length;
    objs[0] = "<< /Type /Catalog /Pages 2 0 R >>";
    var kids = [];
    for (var k = 0; k < nPages; k++) kids.push((4 + k * 2) + " 0 R");
    objs[1] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + nPages + " >>";
    objs[2] = "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>";
    for (var q = 0; q < nPages; q++) {
      var cs = "BT /F1 " + FS + " Tf " + LH + " TL " + X + " " + Y0 + " Td\n";
      for (var r = 0; r < pages[q].length; r++) cs += "(" + esc(pages[q][r]) + ") Tj T*\n";
      cs += "ET";
      objs[3 + q * 2] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents " + (5 + q * 2) + " 0 R >>";
      objs[4 + q * 2] = "<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream";
    }
    var pdf = "%PDF-1.4\n", offs = [];
    for (var o = 0; o < objs.length; o++) {
      offs.push(pdf.length);
      pdf += (o + 1) + " 0 obj\n" + objs[o] + "\nendobj\n";
    }
    var xref = pdf.length;
    pdf += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n";
    for (var x = 0; x < offs.length; x++) pdf += ("0000000000" + offs[x]).slice(-10) + " 00000 n \n";
    pdf += "trailer\n<< /Size " + (objs.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
    var bytes = new Uint8Array(pdf.length);
    for (var b = 0; b < pdf.length; b++) bytes[b] = pdf.charCodeAt(b) & 255;
    return { bytes: bytes, pages: nPages };
  }

  function downloadPdf() {
    var t = getText();
    if (!t) { say("Rien à exporter : lance d'abord DEMARRER."); return; }
    try {
      var r = buildPdf(t);
      saveBlob(new Blob([r.bytes], { type: "application/pdf" }), "conversation_" + stamp() + ".pdf");
      say("PDF de " + r.pages + " pages généré.");
    } catch (e) { say("Erreur PDF : " + e.message + " — utilise TXT ou COPIER."); }
  }

  function copyAll() {
    area.value = getText();
    area.focus(); area.select(); area.setSelectionRange(0, area.value.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    say(ok ? "Copié dans le presse-papiers (" + area.value.length.toLocaleString() + " car.)." :
      "Copie refusée : le texte est sélectionné, fais Copier manuellement.");
  }

  function restore() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!d || !d.lines) { say("Aucune sauvegarde pour cette page."); return; }
      acc = d.lines; area.value = acc.join("\n");
      say("Sauvegarde restaurée : " + acc.length + " lignes (" + new Date(d.t).toLocaleString() + ").");
    } catch (e) { say("Restauration impossible : " + e.message); }
  }

  btn("DEMARRER", capture);
  btn("ARRETER", function () { stop = true; say("Arrêt demandé…"); });
  btn("TXT", downloadTxt);
  btn("PDF", downloadPdf);
  btn("COPIER", copyAll);
  btn("RESTAURER", restore);
  btn("FERMER", function () { stop = true; panel.remove(); });

  window.__kamiExport = { capture: capture, getText: getText, buildPdf: buildPdf, lines: function () { return acc; } };
})();
