import { createRequire } from 'node:module';
const require = createRequire('C:/Users/jawad/Documents/Playground/kami-candidatures-20261031/kamicastle-site-main/source/package.json');
const { chromium } = require('@playwright/test');
import path from 'node:path';

const DOSSIER_CAPTURES = 'C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/sources/captures';
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    colorScheme: 'dark',
  });
  await context.addInitScript(() => {
    localStorage.setItem('kami-chambre-cle', 'demo-film-super-kami');
  });
  await context.route('**/chambre/api.php*', async route => {
    const url = new URL(route.request().url());
    const action = url.searchParams.get('a');
    if (action === 'ouvrir' || action === 'contenu') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          contenu: {
            v: 1,
            maj: '2026-11-02T11:00:00Z',
            site: {
              nom: 'Kami',
              accroche: 'Animatrice 2D cut-out · Layout Posing · Vidéo Mapping',
              bio: '',
              dispo: '',
              liens: { instagram: 'https://www.instagram.com/kamikami_art_cos/', linkedin: '', email: 'joanna@kamicastle.art', reel: '', portfolio: 'https://www.kamicastle.art/' },
            },
            theme: { palette: 'nuit', mode: 'dark', nexus: 'rouge', perso: null, fond: 'ciel', photo: '' },
            textes: {},
            commissions: { ouvert: false, intro: '', tarifs: [], conditions: '', places: '' },
            mur: [],
          },
          carnet: { notes: [] },
          idees: [],
        }),
      });
      return;
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });

  const page = await context.newPage();
  await page.goto('https://www.kamicastle.art/#chambre', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2000);

  await page.getByRole('button', { name: 'Mes candidatures', exact: true }).click();
  await page.waitForTimeout(500);

  await page.getByRole('button', { name: /Préparer les lettres des offres éligibles/i }).click();
  await page.waitForTimeout(500);

  // Garder uniquement les 3 premières offres sélectionnées et ouvrir la première pour voir la lettre et le destinataire
  const tousDossiers = page.locator('.cg-dossier');
  const nbDossiers = await tousDossiers.count();
  for (let i = 0; i < nbDossiers; i++) {
    const d = tousDossiers.nth(i);
    const caseChoix = d.locator('.cg-ligne-titre input[type="checkbox"]');
    if (i < 3) {
      if (!(await caseChoix.isChecked())) await caseChoix.check();
      const det = d.locator('details');
      await det.locator('summary').click();
      const cr = det.locator('input[type="checkbox"]');
      if (!(await cr.isChecked())) await cr.check();
      if (i > 0) await det.locator('summary').click();
    } else {
      if (await caseChoix.isChecked()) await caseChoix.uncheck();
    }
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '05-candidatures-serie.png'), fullPage: false });
  console.log('OK: 05-candidatures-serie.png');

  // Ouvrir le récapitulatif final + offres externes et capturer le bas
  const btnRecap = page.getByRole('button', { name: /Voir le récapitulatif de/i });
  if (await btnRecap.count() > 0) {
    await btnRecap.click();
    await page.waitForTimeout(400);
  }
  // Replier les 2 premiers aperçus pour que tout le bloc de confirmation + le début des offres externes tiennent dans 1080p
  const detailsConfirm = page.locator('.cg-confirmation details');
  const nbConfirm = await detailsConfirm.count();
  for (let i = 0; i < nbConfirm - 1; i++) {
    await detailsConfirm.nth(i).locator('summary').click();
  }
  const detailsExternes = page.locator('.cg-externes summary');
  if (await detailsExternes.count() > 0) {
    await detailsExternes.click();
    await page.waitForTimeout(300);
  }
  await page.locator('.cg-confirmation').evaluate(el => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '06-candidatures-revue.png'), fullPage: false });
  console.log('OK: 06-candidatures-revue.png');

  await context.close();
} finally {
  await browser.close();
}
