// Usage depuis la sauvegarde : node recette.cjs /chemin/kamicastle-site/source
// Le serveur de prévisualisation local doit écouter sur 127.0.0.1:4173.
const assert = require('node:assert/strict');
const path = require('node:path');
const { createRequire } = require('node:module');
const source = path.resolve(process.argv[2] || '.');
const { chromium, expect } = createRequire(path.join(source, 'package.json'))('@playwright/test');
const origine = 'http://127.0.0.1:4173';
const mondes = ['Nuit', 'Glace', 'Sakura', 'Nexus', 'Bureau'];
const tours = ['Vigie', 'Atelier', 'Univers', 'Galerie', 'Chambre'];
const erreurs = [];
async function essayer(webGL) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: webGL ? ['--enable-unsafe-swiftshader'] : ['--disable-webgl'],
  });
  try {
    const page = await browser.newPage({
      viewport: webGL ? { width: 390, height: 844 } : { width: 360, height: 623 },
      serviceWorkers: 'block', reducedMotion: 'reduce', isMobile: true, hasTouch: true,
    });
    page.on('pageerror', e => erreurs.push(e.message));
    await page.route('**/*', r => {
      const url = new URL(r.request().url());
      return url.origin === origine && !url.pathname.endsWith('.php') ? r.continue() : r.abort();
    });
    await page.addInitScript(() => localStorage.setItem('kami-cosmos-v5','dark'));
    await page.goto(origine, {waitUntil:'domcontentloaded'});
    await page.locator('.kc-billet').first().waitFor();
    if (!webGL) {
      await page.locator('[data-repli=true]').first().waitFor();
      await expect(page.locator('.kc-portes button')).toHaveCount(5);
      await page.tap('[data-porte=vigie]');
      await page.waitForURL(/#offres$/);
      console.log('Sans WebGL, cinq boutons et arrivée aux offres');
      return;
    }
    const pret = async () => {
      await page.locator('.pc-horizon[data-pret=true]').waitFor();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    };
    const choisir = async monde => {
      await page.locator('button[data-monde=' + monde.toLowerCase() + ']').click();
      await pret();
    };
    const verifier = async monde => {
      await expect(page.locator('.pc-nexus')).toHaveCount(monde === 'Nexus' ? 1 : 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    };
    for (const monde of mondes) {
      await choisir(monde);
      await verifier(monde);
      const box = await page.locator('.pc-maquette').boundingBox();
      assert.ok(box);
      // Un pointeur en survol permet de lire la destination du rayon sans changer de page.
      for (const [i, dx] of [-0.334, -0.172, 0, 0.172, 0.334].entries()) {
        await page.mouse.move(box.x + box.width / 2 + box.height * dx, box.y + box.height * 0.59);
        await expect(page.locator('.pc-pilote button').nth(1)).toHaveText(tours[i]);
      }
      console.log(monde, '5 zones');
    }
    for (const monde of mondes) {
      await choisir(monde);
      for (const autre of mondes.filter(x => x !== monde)) {
        await page.getByRole('button', {name: /^(Fusion|Délier)$/}).first().click();
        await page.locator('.pc-allier button').filter({hasText:autre}).first().click();
        const titre = monde + ' × ' + autre;
        await expect(page.locator('.pc-cartouche')).toHaveText(titre);
        await pret();
        await verifier(monde);
        console.log(titre, monde === 'Nexus' ? 'avec planètes' : 'sans planètes');
      }
    }
  } finally { await browser.close(); }
}
(async () => {
  await essayer(true);
  await essayer(false);
  assert.deepEqual(erreurs, []);
})().catch(err => { console.error(err); process.exitCode = 1; });
