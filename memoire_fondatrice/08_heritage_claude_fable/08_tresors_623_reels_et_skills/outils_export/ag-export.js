"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const rlm = require("readline");
const HOME = os.homedir();
const ROOTS = [process.argv[2]].filter(Boolean).concat([
  path.join(HOME, ".gemini", "antigravity", "brain"),
  path.join(HOME, ".gemini", "antigravity-ide", "brain"),
  path.join(HOME, ".gemini", "antigravity-cli", "brain"),
  path.join(HOME, ".gemini", "jetski", "brain"),
]);
const uniq = (a) => [...new Set(a)];
function ls(d) { try { return fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return []; } }
function find(root) {
  const out = [];
  (function w(d, depth) {
    if (depth > 6) return;
    for (const e of ls(d)) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) w(p, depth + 1);
      else if (/^transcript(_full)?\.jsonl$/i.test(e.name)) out.push(p);
    }
  })(root, 0);
  return out;
}
const TEXTKEYS = ["text", "content", "message", "response", "user_input", "userInput", "prompt", "output", "parts", "summary"];
function flat(v, d) {
  d = d || 0;
  if (v == null || d > 4) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map((x) => flat(x, d + 1)).filter(Boolean).join("\n");
  if (typeof v === "object") {
    for (const k of TEXTKEYS) if (k in v) { const t = flat(v[k], d + 1); if (t) return t; }
  }
  return "";
}
function roleOf(o) {
  const s = [o.type, o.role, o.source, o.author, o.step_type, o.kind, o.event].filter((x) => typeof x === "string").join(" ").toUpperCase();
  if (/USER/.test(s)) return "VOUS";
  if (/MODEL|ASSISTANT|AGENT|PLANNER|RESPONSE|AI\b/.test(s)) return "ANTIGRAVITY";
  return null;
}
async function parse(file) {
  const msgs = []; let total = 0, bad = 0;
  const rl = rlm.createInterface({ input: fs.createReadStream(file, { encoding: "utf8" }), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.trim()) continue;
    total++;
    let o; try { o = JSON.parse(line); } catch (e) { bad++; continue; }
    const body = o.payload && typeof o.payload === "object" ? Object.assign({}, o, o.payload) : o;
    const r = roleOf(body);
    if (!r) continue;
    const t = flat(body).trim();
    if (!t) continue;
    const ts = o.timestamp || o.created_at || o.time || "";
    msgs.push({ r, t, ts });
  }
  return { msgs, total, bad };
}
const oneLine = (s, n) => { s = s.replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
async function main() {
  const files = uniq(ROOTS.flatMap(find)).map((f) => ({ f, t: fs.statSync(f).mtimeMs, s: fs.statSync(f).size }));
  // un seul fichier par conversation : transcript_full prioritaire
  const byConv = new Map();
  for (const x of files) {
    const k = path.dirname(path.dirname(path.dirname(x.f)));
    const cur = byConv.get(k);
    if (!cur || (/full/i.test(x.f) && !/full/i.test(cur.f))) byConv.set(k, x);
  }
  const list = [...byConv.entries()].map(([dir, x]) => Object.assign({ dir }, x)).sort((a, b) => b.t - a.t);
  console.log("Dossiers cherchés :\n  " + ROOTS.join("\n  "));
  if (!list.length) {
    console.log("\nAucun transcript.jsonl trouvé.");
    console.log("Les fichiers .pb de ...\\conversations sont binaires et ne se lisent pas directement.");
    console.log("Envoie-moi le résultat de :  dir $HOME\\.gemini -Recurse -Depth 2 | select FullName");
    process.exit(1);
  }
  console.log("\nConversations trouvées : " + list.length + "\n");
  const shown = list.slice(0, 40), info = [];
  for (let i = 0; i < shown.length; i++) {
    const r = await parse(shown[i].f);
    info.push(r);
    const first = r.msgs.find((m) => m.r === "VOUS");
    console.log(String(i + 1).padStart(3) + ". " + new Date(shown[i].t).toLocaleString() + " | " + Math.round(shown[i].s / 1024) + " Ko | " +
      r.msgs.length + " msg | " + (first ? oneLine(first.t, 60) : path.basename(shown[i].dir)));
  }
  const rl = rlm.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await new Promise((r) => rl.question("\nNuméro (ex: 3 | 1,4 | 2-5 | tout) : ", r));
  rl.close();
  const a = ans.trim().toLowerCase(), pick = new Set();
  if (["tout", "t", "all"].includes(a)) shown.forEach((_, i) => pick.add(i));
  else for (const p of a.split(/[\s,;]+/).filter(Boolean)) {
    const m = p.match(/^(\d+)-(\d+)$/);
    if (m) for (let i = +m[1]; i <= +m[2]; i++) { if (i >= 1 && i <= shown.length) pick.add(i - 1); }
    else if (/^\d+$/.test(p) && +p >= 1 && +p <= shown.length) pick.add(+p - 1);
  }
  if (!pick.size) { console.log("Choix invalide."); process.exit(1); }
  for (const i of pick) {
    const r = info[i], id = path.basename(shown[i].dir);
    const out = ["ANTIGRAVITY — export de conversation", "ID : " + id, "Source : " + shown[i].f, "Messages : " + r.msgs.length, ""];
    for (const m of r.msgs) {
      out.push("===== " + m.r + (m.ts ? " (" + m.ts + ")" : "") + " =====");
      out.push(m.t, "");
    }
    // artefacts .md de la conversation (plans, walkthrough...)
    for (const e of ls(shown[i].dir)) {
      if (e.isFile() && /\.md$/i.test(e.name)) {
        out.push("##### ARTEFACT : " + e.name + " #####");
        try { out.push(fs.readFileSync(path.join(shown[i].dir, e.name), "utf8"), ""); } catch (x) {}
      }
    }
    const name = "antigravity_" + id.slice(0, 8) + ".txt";
    const p = path.resolve(process.cwd(), name);
    fs.writeFileSync(p, "\ufeff" + out.join("\n"), "utf8");
    console.log("OK #" + (i + 1) + " : " + r.msgs.length + " messages (" + r.total + " lignes lues, " + r.bad + " illisibles) -> " + p +
      (r.msgs.length === 0 ? "  ATTENTION : 0 message, format inconnu" : ""));
  }
}
main().catch((e) => { console.error("Erreur :", e && e.message ? e.message : e); process.exit(1); });
