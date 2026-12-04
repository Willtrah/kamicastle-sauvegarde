import { createRequire } from 'node:module';
const require = createRequire('C:/Users/jawad/Documents/Playground/kami-candidatures-20261031/kamicastle-site-main/source/package.json');
const { chromium } = require('@playwright/test');
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const DOSSIER_CAPTURES = 'C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/sources/captures';

await mkdir(DOSSIER_CAPTURES, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  // 1. Capture 00-porte.png (Chambre verrouillée : "Et si Kami évoluait ?")
  {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      colorScheme: 'dark',
    });
    const page = await context.newPage();
    await page.goto('https://www.kamicastle.art/#chambre', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '00-porte.png'), fullPage: false });
    await context.close();
    console.log('OK: 00-porte.png');
  }

  // 2. Contexte déverrouillé (simulation locale sans secret ni envoi réel)
  {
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
                bio: 'Animatrice 2D cut-out (Toon Boom Harmony) et layout posing basée en France.',
                dispo: 'Disponible pour séries 2D, longs-métrages et projets hybrides',
                liens: {
                  instagram: 'https://www.instagram.com/kamikami_art_cos/',
                  linkedin: '',
                  email: 'joanna@kamicastle.art',
                  reel: '',
                  portfolio: 'https://www.kamicastle.art/',
                },
              },
              theme: { palette: 'sakura', mode: 'dark', nexus: 'rouge', perso: null, fond: 'sakura', photo: '' },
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
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    const page = await context.newPage();

    // Capture 04-lettre.png : Feuille de lettre personnalisée sur une offre réelle
    await page.goto('https://www.kamicastle.art/#offres', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);

    const boutonLettre = page.getByRole('button', { name: /Préparer ma lettre|Quelques mots|Lettre/i }).first();
    if (await boutonLettre.count() > 0) {
      await boutonLettre.click();
    } else {
      // Ouvrir la première offre puis cliquer sur le bouton de lettre
      const premiereOffre = page.locator('a[href^="#offre/"]').first();
      if (await premiereOffre.count() > 0) {
        await premiereOffre.click();
        await page.waitForTimeout(500);
        const btn = page.getByRole('button', { name: /lettre|candidature|Quelques mots/i }).first();
        if (await btn.count() > 0) await btn.click();
      }
    }
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '04-lettre.png'), fullPage: false });
    console.log('OK: 04-lettre.png');

    // Fermer la modale si ouverte
    const btnFermer = page.getByRole('button', { name: 'Fermer la lettre' });
    if (await btnFermer.count() > 0) {
      await btnFermer.click();
      await page.waitForTimeout(300);
    }

    // Aller dans #chambre -> Mes candidatures
    await page.goto('https://www.kamicastle.art/#chambre', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    // Si la scène d'évolution est affichée, attendre sa fin (1.6s)
    await page.waitForTimeout(1800);

    const btnCandidatures = page.getByRole('button', { name: 'Mes candidatures', exact: true });
    await btnCandidatures.click();
    await page.waitForTimeout(600);

    const btnPreparer = page.getByRole('button', { name: /Préparer les lettres des offres éligibles/i });
    if (await btnPreparer.count() > 0) {
      await btnPreparer.click();
      await page.waitForTimeout(600);
    }

    // Ouvrir le premier dossier <details> et cocher "J'ai relu cette lettre et son destinataire."
    const premierDetails = page.locator('.cg-dossier details').first();
    if (await premierDetails.count() > 0) {
      await premierDetails.locator('summary').click();
      await page.waitForTimeout(300);
      const caseRelu = premierDetails.locator('input[type="checkbox"]');
      if (await caseRelu.count() > 0) {
        await caseRelu.check();
      }
    }
    // Garder 3 offres sélectionnées et marquer leurs lettres comme relues pour ouvrir l'aperçu final
    const tousDossiers = page.locator('.cg-dossier');
    const nbDossiers = await tousDossiers.count();
    for (let i = 0; i < nbDossiers; i++) {
      const d = tousDossiers.nth(i);
      const caseChoix = d.locator('.cg-ligne-titre input[type="checkbox"]');
      if (i < 3) {
        if (!(await caseChoix.isChecked())) await caseChoix.check();
        const det = d.locator('details');
        if (i > 0) await det.locator('summary').click();
        const cr = det.locator('input[type="checkbox"]');
        if (!(await cr.isChecked())) await cr.check();
        if (i > 0) await det.locator('summary').click();
      } else {
        if (await caseChoix.isChecked()) await caseChoix.uncheck();
      }
    }
    await page.waitForTimeout(400);

    // Scroller vers l'entête de Mes candidatures pour 05-candidatures-serie.png
    await page.locator('.cg-entete'). evaluate(el => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '05-candidatures-serie.png'), fullPage: false });
    console.log('OK: 05-candidatures-serie.png');

    // Cliquer sur "Voir le récapitulatif de 3 candidatures" et ouvrir aussi la liste des offres à formulaire externe
    const btnRecap = page.getByRole('button', { name: /Voir le récapitulatif de/i });
    if (await btnRecap.count() > 0) {
      await btnRecap.click();
      await page.waitForTimeout(400);
    }
    // Replier les 2 premiers aperçus de lettres dans .cg-confirmation pour voir à la fois l'entête, 1 lettre, la case de confirmation et les offres externes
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
    const blocConfirmation = page.locator('.cg-confirmation');
    if (await blocConfirmation.count() > 0) {
      await blocConfirmation.evaluate(el => el.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(300);
    }
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '06-candidatures-revue.png'), fullPage: false });
    console.log('OK: 06-candidatures-revue.png');

    // Captures des univers vivants avec Super Kami (07-univers-sakura.png, 08-univers-glace.png, 09-univers-nexus.png)
    await page.goto('https://www.kamicastle.art/#today', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Sakura
    const btnSakura = page.getByRole('button', { name: /Sakura/i }).first();
    if (await btnSakura.count() > 0) await btnSakura.click();
    await page.waitForTimeout(900);
    // Cliquer sur KamiBaladeuse pour afficher sa bulle vivante et ses coeurs
    const kamiBaladeuse = page.locator('.kami-baladeuse');
    if (await kamiBaladeuse.count() > 0) {
      await kamiBaladeuse.click({ force: true });
      await page.waitForTimeout(350);
    }
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '07-univers-sakura.png'), fullPage: false });
    console.log('OK: 07-univers-sakura.png');

    // Glace
    const btnGlace = page.getByRole('button', { name: /Glacer le site|Glace/i }).first();
    if (await btnGlace.count() > 0) await btnGlace.click();
    await page.waitForTimeout(900);
    if (await kamiBaladeuse.count() > 0) {
      await kamiBaladeuse.click({ force: true });
      await page.waitForTimeout(350);
    }
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '08-univers-glace.png'), fullPage: false });
    console.log('OK: 08-univers-glace.png');

    // Nexus
    const btnNexus = page.getByRole('button', { name: /Nexus/i }).first();
    if (await btnNexus.count() > 0) await btnNexus.click();
    await page.waitForTimeout(900);
    if (await kamiBaladeuse.count() > 0) {
      await kamiBaladeuse.click({ force: true });
      await page.waitForTimeout(350);
    }
    await page.screenshot({ path: path.join(DOSSIER_CAPTURES, '09-univers-nexus.png'), fullPage: false });
    console.log('OK: 09-univers-nexus.png');

    await context.close();
  }
} finally {
  await browser.close();
}
