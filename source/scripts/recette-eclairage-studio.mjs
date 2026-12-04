// Recette du build : npm run preview -- --port 5182 --strictPort
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const out = new URL('../../Playground/SITE_JOANNA/06_CONTROLES/JOA_012_RELAIS_2/', import.meta.url);
const url = 'http://127.0.0.1:5182/constellation.html';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { date: new Date().toISOString(), browser: browser.version(), scenarios: [] };
const capture = (p, nom) => p.screenshot({ path: fileURLToPath(new URL(nom + '.png', out)) });
const etat = p => p.evaluate(() => {
  const scene = document.querySelector('.studio-light-stage');
  const card = document.querySelector('.card-light-glow[data-active]');
  return { scene: !!scene?.hasAttribute('data-active'), moving: document.querySelectorAll('[data-moving]').length,
    mx: scene?.style.getPropertyValue('--mx'), my: scene?.style.getPropertyValue('--my'),
    cardX: card?.style.getPropertyValue('--mx'), cardY: card?.style.getPropertyValue('--my'),
    reads: window.__lightReads, raf: window.__rafCount,
    display: getComputedStyle(scene).display, cards: document.querySelectorAll('.agency-card').length };
});
async function idle(p) {
  await p.waitForFunction(() => !document.querySelector('[data-moving]'));
  const a = await etat(p); await p.waitForTimeout(250); const b = await etat(p);
  assert.equal(a.raf, b.raf, 'Aucun nouveau RAF au repos');
  return b;
}
async function init(options) {
  const ctx = await browser.newContext(options);
  await ctx.route('https://ui-avatars.com/**', r => r.abort());
  await ctx.addInitScript(() => {
    window.__lightReads = 0; window.__rafCount = 0;
    const rect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function() {
      if (this.matches('.content-area,.agency-card')) window.__lightReads++;
      return rect.call(this);
    };
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = function(cb) { window.__rafCount++; return raf.call(window, cb); };
  });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForTimeout(1200);
  return { p, ctx, errors };
}

try {
  const { p, ctx, errors } = await init({ viewport: { width: 1440, height: 900 } });
  await capture(p, 'desktop-repos');
  const axeAvant = await new AxeBuilder({ page: p }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  const rect = await p.locator('.agency-card').first().boundingBox();
  await p.mouse.move(rect.x + 45, rect.y + 30);
  const debut = await etat(p);
  await p.waitForTimeout(80);
  const milieu = await etat(p);
  assert(milieu.scene && milieu.moving > 0, 'Interpolation active');
  const gauche = await idle(p);
  assert(parseFloat(gauche.cardX) < 20, 'Reflet dirigé vers la gauche');
  assert.equal(gauche.reads, debut.reads, 'Aucune lecture géométrique dans la boucle');
  await capture(p, 'desktop-reflet-gauche');
  await p.mouse.move(rect.x + rect.width - 40, rect.y + 40, { steps: 12 });
  const droite = await idle(p);
  assert(parseFloat(droite.cardX) > 80, 'Reflet dirigé vers la droite');
  assert.equal(droite.reads, gauche.reads, 'Géométrie réutilisée entre mouvements');
  assert([droite.mx, droite.my, droite.cardX, droite.cardY].every(v => parseFloat(v) >= 0 && parseFloat(v) <= 100));
  await capture(p, 'desktop-reflet-droite');
  const axeApres = await new AxeBuilder({ page: p }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  const signatures = r => r.violations.flatMap(v => v.nodes.map(n => `${v.id}:${n.target.join('|')}`));
  const nouvelles = signatures(axeApres).filter(s => !signatures(axeAvant).includes(s));
  assert.equal(nouvelles.length, 0, 'Pas de nouvelle violation Axe avec éclairage');

  await p.mouse.move(rect.x + 10, rect.y + 20);
  await p.mouse.move(100, 100);
  const sortie = await etat(p); assert(!sortie.scene && !sortie.moving);
  await idle(p);

  // Préférence changée pendant la poursuite, puis réactivation sans rechargement.
  await p.mouse.move(rect.x + 60, rect.y + 30);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForTimeout(80);
  const reduit = await idle(p); assert(!reduit.scene && reduit.display === 'none');
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.mouse.move(rect.x + 90, rect.y + 30); assert((await etat(p)).scene);
  await idle(p);
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable:true, get:()=>true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert(!(await etat(p)).scene, 'Suspension onglet masqué');
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await p.locator('.agency-card .preview').first().click();
  assert(!(await etat(p)).scene, 'Suspension sous le dialogue');
  await p.keyboard.press('Escape');

  await p.locator('.page-container').evaluate(e => { e.scrollTop += 180; });
  await p.waitForTimeout(80); assert(!(await etat(p)).scene, 'Invalidation au scroll');
  const nouvelle = await p.locator('.agency-card').nth(2).boundingBox();
  await p.mouse.move(nouvelle.x + 80, nouvelle.y + 30);
  await idle(p);
  await p.setViewportSize({ width: 1380, height: 860 });
  await p.waitForTimeout(80); assert(!(await etat(p)).scene, 'Invalidation au resize');
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.locator('.page-container').evaluate(e => { e.scrollTop = 0; });
  await p.waitForTimeout(100);

  // Benchmark indicatif du même trajet : calques masqués puis affichés.
  // Le contrôleur et la dopesheet restent actifs dans les deux cas.
  const benchmark = [];
  for (const masque of [true, false, true, false]) {
    await p.evaluate(h => {
      document.querySelectorAll('.studio-light-stage,.card-light-glow').forEach(e => { e.style.visibility = h ? 'hidden' : ''; });
      cancelAnimationFrame(window.__sampleRaf ?? 0);
      window.__intervals = []; window.__collect = true; let last = 0;
      function sample(t) { if (!window.__collect) return; if (last) window.__intervals.push(t-last); last=t; window.__sampleRaf=requestAnimationFrame(sample); }
      window.__sampleRaf=requestAnimationFrame(sample);
    }, masque);
    // Synthetic pointer moves avoid network/driver scheduling cost inside each frame.
    await p.evaluate(async () => {
      const c = document.querySelector('.agency-card'); const r = c.getBoundingClientRect();
      for(let i=0;i<150;i++) {
        c.dispatchEvent(new PointerEvent('pointermove', { bubbles:true, pointerType:'mouse', clientX:r.x+20+(r.width-40)*(Math.sin(i/14)+1)/2, clientY:r.y+30 }));
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      window.__collect=false;
      cancelAnimationFrame(window.__sampleRaf);
    });
    const valeurs = await p.evaluate(() => window.__intervals);
    assert(valeurs.length >= 145 && valeurs.length <= 151, 'Un seul échantillonneur actif');
    const sorted = [...valeurs].sort((a,b)=>a-b);
    benchmark.push({ calquesMasques: masque, images: valeurs.length, medianeMs: sorted[Math.floor(sorted.length/2)], p95Ms: sorted[Math.floor(sorted.length*.95)], auDela25Ms: valeurs.filter(n=>n>25).length });
  }
  await p.mouse.move(100,100); await idle(p);
  report.scenarios.push({ nom:'desktop-interactif', debut, milieu, gauche, droite, sortie, reduit, benchmark, erreurs:errors, axeAvant: axeAvant.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})), axeApres: axeApres.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})), nouvelles });
  assert.equal(errors.length,0);
  await ctx.close();

  for (const config of [
    { nom:'desktop-reduit', viewport:{width:1440,height:900}, reducedMotion:'reduce' },
    { nom:'mobile-tactile', viewport:{width:390,height:844}, isMobile:true, hasTouch:true },
    { nom:'mobile-reduit', viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce' },
  ]) {
    const {nom,...options}=config; const {p,ctx,errors}=await init(options);
    await p.locator('.agency-card').first().scrollIntoViewIfNeeded();
    const b=await p.locator('.agency-card').first().boundingBox();
    await p.mouse.move(b.x+30,b.y+30);
    await p.waitForTimeout(1200);
    const state=await idle(p);
    assert(!state.scene && state.display==='none');
    await p.locator('.agency-card .preview').first().click();
    await p.getByRole('dialog').waitFor();
    await capture(p,nom+'-fiche');
    await p.keyboard.press('Escape');
    await capture(p,nom);
    assert.equal(errors.length,0);
    report.scenarios.push({nom,state,erreurs:errors}); await ctx.close();
  }
} finally {
  await browser.close();
  await writeFile(new URL('mesures.json',out),JSON.stringify(report,null,2));
}
console.log(JSON.stringify(report.scenarios.map(s=>({nom:s.nom,benchmark:s.benchmark,nouvelles:s.nouvelles})),null,2));
