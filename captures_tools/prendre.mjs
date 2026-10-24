import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
fs.mkdirSync('captures', { recursive: true });
const resultats = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const artPage = await browser.newPage();
await artPage.goto('https://d8j0ntlcm91z4.cloudfront.net/user_3L8pZ8siVy6lAQVb69d6MhujxWJ/hf_20261024_170933_3311e471-efb4-4c5b-86ab-c85f56be2ded.png', { waitUntil: 'load', timeout: 45000 });
const artData = await artPage.evaluate(async () => { const img = document.querySelector('img'); await img.decode(); const c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(img.naturalHeight * 1600 / img.naturalWidth); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .84).split(',')[1]; });
fs.writeFileSync('captures/theatre-papier.webp', Buffer.from(artData, 'base64'));
await artPage.close();
try {
  for (const [format, width, height] of [['bureau', 1440, 1000], ['mobile', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: format === 'mobile', reducedMotion: 'reduce' });
    await context.addInitScript(() => { localStorage.setItem('kami-sound-v1', 'off'); });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', e => resultats.push({ format, erreur: e.message }));
    for (const [nom, route] of [['accueil', '#today'], ['offres', '#offres'], ['atelier', '#atelier'], ['profil', '#profil'], ['contacts', '#contacts'], ['chambre', '#chambre'], ['sources', '#sources'], ['ajouter', '#ajouter'], ['table', '#atelier/table'], ['commissions', '#atelier/commissions'], ['apropos', '#atelier/apropos'], ['constellation', 'constellation.html']]) {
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
