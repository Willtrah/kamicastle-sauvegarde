import { chromium } from 'playwright';
import fs from 'node:fs';
fs.mkdirSync('captures', { recursive: true });
const b = await chromium.launch();
const log = [];
for (const [nom, w, h, clair] of [['bureau-sombre', 1440, 900, false], ['bureau-clair', 1440, 900, true], ['mobile-sombre', 390, 844, false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => log.push(`${nom} ERREUR PAGE: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') log.push(`${nom} console: ${m.text()}`); });
  await p.goto('https://kamicastle.art/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  if (clair) {
    const t = p.getByText('Papier clair').first();
    if (await t.count()) { await t.click({ force: true }).catch(() => {}); await p.waitForTimeout(1200); }
    log.push(`${nom} theme=${await p.evaluate(() => document.documentElement.dataset.theme)}`);
  }
  const film = p.locator('.pellicule');
  log.push(`${nom} pellicule=${await film.count()} images=${await p.locator('.pellicule-image').count()}`);
  if (await film.count()) {
    await film.scrollIntoViewIfNeeded();
    await p.waitForTimeout(1500);
    await film.screenshot({ path: `captures/${nom}-pellicule.png` });
  }
  await p.screenshot({ path: `captures/${nom}-page.png`, fullPage: false });
  await ctx.close();
}
fs.writeFileSync('captures/log.txt', log.join('\n'));
await b.close();
