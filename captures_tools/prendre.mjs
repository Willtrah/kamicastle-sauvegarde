import { chromium } from 'playwright';
import fs from 'node:fs';
fs.mkdirSync('captures', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const log = [];
const attendre = (p, ms) => p.waitForTimeout(ms);

for (const [nom, w, h] of [['bureau', 1440, 900], ['mobile', 390, 844]]) {
 try {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: nom === 'mobile' });
  // Repartir d'un navigateur neuf, mode glace éteint, son coupé (pas de geste utilisateur en test).
  await ctx.addInitScript(() => { try { localStorage.setItem('kami-sound-v1', 'off'); } catch {} });
  const p = await ctx.newPage();
  p.on('pageerror', e => log.push(`${nom} ERREUR PAGE: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.push(`${nom} console ${m.type()}: ${m.text().slice(0, 300)}`); });
  await p.goto('https://kamicastle.art/', { waitUntil: 'networkidle' });
  await attendre(p, 2000);
  const film = p.locator('.pellicule');
  if (await film.count()) { await film.scrollIntoViewIfNeeded(); await attendre(p, 800); await film.screenshot({ path: `captures/${nom}-pellicule.png` }); }

  // Dimension de Glace → l'igloo des offres.
  await p.evaluate(() => window.scrollTo(0, 0));
  const glace = p.getByRole('switch', { name: /Dimension de Glace/ }).first();
  log.push(`${nom} interrupteur glace=${await glace.count()}`);
  if (await glace.count()) {
    await glace.click();
    const igloo = p.locator('.igloo');
    await igloo.first().waitFor({ timeout: 20000 }).catch(() => log.push(`${nom} igloo absent`));
    await igloo.first().scrollIntoViewIfNeeded().catch(() => {});
    await attendre(p, 900);
    await igloo.first().screenshot({ path: `captures/${nom}-igloo-assemblage.png` }).catch(e => log.push(`${nom} capture: ${e.message}`));
    await attendre(p, 6000);
    await igloo.first().screenshot({ path: `captures/${nom}-igloo.png` }).catch(e => log.push(`${nom} capture: ${e.message}`));
    const repli = await p.locator('.igloo-repli').count();
    log.push(`${nom} repli=${repli} canvas=${await p.locator('.igloo canvas').count()}`);
    // Survol d'un bloc-offre : on balaie le mur jusqu'à voir la bulle.
    const box = await igloo.first().boundingBox();
    if (box && nom === 'bureau') {
      let vu = false;
      for (let yy = 0.48; yy <= 0.8 && !vu; yy += 0.04) {
        for (let xx = 0.36; xx <= 0.68 && !vu; xx += 0.03) {
          await p.mouse.move(box.x + box.width * xx, box.y + box.height * yy);
          await attendre(p, 120);
          vu = (await p.locator('.igloo-bulle.est-visible').count()) > 0;
        }
      }
      log.push(`${nom} bulle visible=${vu}`);
      await attendre(p, 400);
      await igloo.first().screenshot({ path: `captures/${nom}-igloo-survol.png` });
      await p.mouse.move(5, 5);
    }
    const bouton = p.locator('.igloo-bouton');
    if (await bouton.count()) {
      await bouton.click();
      await attendre(p, 4200);
      await igloo.first().screenshot({ path: `captures/${nom}-igloo-ouvert.png` });
    }
    // Mesure : images par seconde pendant 3 s.
    const ips = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)); }; requestAnimationFrame(f); }));
    log.push(`${nom} images/s (logiciel, sans carte graphique)=${ips}`);
  }
  await p.screenshot({ path: `captures/${nom}-page.png` });
  await ctx.close();
 } catch (e) { log.push(`${nom} EXCEPTION: ${e && e.stack ? e.stack.slice(0, 900) : e}`); }
 fs.writeFileSync('captures/log.txt', log.join('\n'));
}
fs.writeFileSync('captures/log.txt', log.join('\n'));
await b.close();
