import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
fs.mkdirSync('captures', { recursive: true });
const resultats = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [format, width, height] of [['bureau', 1440, 1000], ['mobile', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: format === 'mobile', reducedMotion: 'reduce' });
    await context.addInitScript(() => { localStorage.setItem('kami-sound-v1', 'off'); });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', e => resultats.push({ format, erreur: e.message }));
    for (const [nom, route] of [['accueil', '#today'], ['offres', '#offres'], ['atelier', '#atelier'], ['profil', '#profil'], ['contacts', '#contacts'], ['chambre', '#chambre'], ['constellation', 'constellation.html']]) {
      try {
        await page.goto('https://kamicastle.art/' + route, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(1800);
        await page.screenshot({ path: 'captures/' + format + '-' + nom + '.jpg', type: 'jpeg', quality: 78, timeout: 15000 });
        resultats.push({ format, page: nom, url: page.url(), titre: await page.title(), debordement: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), texte: (await page.locator('body').innerText()).slice(0, 14000) });
      } catch (e) { resultats.push({ format, page: nom, echec: e.message }); }
      fs.writeFileSync('captures/audit.json', JSON.stringify(resultats, null, 2));
    }
    await context.close();
  }
} finally {
  await browser.close();
  fs.writeFileSync('captures/audit.json', JSON.stringify(resultats, null, 2));
}
