import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const ARTIFACT_DIR = process.env.OUT_DIR || path.resolve('./captures-renaissance-ii');
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';

const FIXTURES_OFFRES = {
  version: 1,
  origine: 'reelle',
  genereLe: '2026-12-02T12:00:00Z',
  offres: [
    {
      id: 'demo-fortiche-2d',
      origine: 'reelle',
      titre: '[DÉMO FICTIVE] Animateur·rice 2D hybride volume & trait',
      entreprise: 'Fortiche Production (fictif)',
      lieu: { ville: 'Paris', pays: 'France', codePays: 'FR' },
      teletravail: 'sur_site',
      contrat: 'CDDU',
      dureeLibelle: null,
      experienceLibelle: null,
      datePublication: '2026-12-01',
      dateCollecte: '2026-12-02T12:00:00Z',
      description: 'Annonce fictive de démonstration pour Écho Studio : animation 2D, poses nettes, Toon Boom Harmony.',
      urlOrigine: 'https://forticheprod.com/fr/become-a-forticher/',
      sources: [
        {
          sourceId: 'demo-fixture',
          nom: 'Fixture publique démo',
          url: 'https://forticheprod.com/fr/become-a-forticher/',
          vuLe: '2026-12-02',
        },
      ],
      contacts: [],
      contactsNote: 'Fixture publique sans coordonnées privées.',
    },
    {
      id: 'demo-xilam-posecle',
      origine: 'reelle',
      titre: '[DÉMO FICTIVE] Animateur·rice 2D Cut-Out — Toon Boom Harmony',
      entreprise: 'Xilam Animation (fictif)',
      lieu: { ville: 'Lyon', pays: 'France', codePays: 'FR' },
      teletravail: 'hybride',
      contrat: 'CDDU',
      dureeLibelle: null,
      experienceLibelle: null,
      datePublication: '2026-12-01',
      dateCollecte: '2026-12-02T12:00:00Z',
      description: 'Annonce fictive : animation cut-out et acting 24 images par seconde sous Toon Boom Harmony.',
      urlOrigine: 'https://www.toonboom.com/twilight-of-the-gods-quand-xilam-releve-de-nouveaux-defis-2',
      sources: [
        {
          sourceId: 'demo-fixture',
          nom: 'Fixture publique démo',
          url: 'https://www.toonboom.com/twilight-of-the-gods-quand-xilam-releve-de-nouveaux-defis-2',
          vuLe: '2026-12-02',
        },
      ],
      contacts: [],
      contactsNote: null,
    },
    {
      id: 'demo-autre-arcane',
      origine: 'reelle',
      titre: '[DÉMO FICTIVE] Animateur·rice 2D série (inspirations multiples)',
      entreprise: 'Studio Horizon Nord (fictif)',
      lieu: { ville: 'Lille', pays: 'France', codePays: 'FR' },
      teletravail: 'total',
      contrat: 'CDD',
      dureeLibelle: null,
      experienceLibelle: null,
      datePublication: '2026-12-01',
      dateCollecte: '2026-12-02T12:00:00Z',
      description: 'Nous aimons les références visuelles d’Arcane et Wakfu pour nourrir notre série originale.',
      urlOrigine: 'https://example.org/demo-horizon',
      sources: [
        {
          sourceId: 'demo-fixture',
          nom: 'Fixture publique démo',
          url: 'https://example.org/demo-horizon',
          vuLe: '2026-12-02',
        },
      ],
      contacts: [],
      contactsNote: null,
    },
  ],
};

const FIXTURES_SOURCES = {
  version: 1,
  origine: 'reelle',
  genereLe: '2026-12-02T12:00:00Z',
  sources: [
    {
      id: 'demo-fixture',
      nom: 'Fixtures Renaissance II',
      acces: 'page_publique',
      couverture: 'Démonstration sans données privées',
      statut: 'ok',
      derniereVerification: '2026-12-02T12:00:00Z',
      nbOffres: 3,
      message: 'Jeu de démonstration fictif pour recette UX.',
      prerequis: [],
    },
  ],
};

const FIXTURES_HIST = {
  version: 1,
  origine: 'reelle',
  genereLe: '2026-12-02T12:00:00Z',
  offres: [],
};

const DESSIN_EXISTANT = JSON.stringify({
  v: 1,
  titre: 'Planche personnage 01',
  ips: 24,
  images: [
    {
      id: 'img-existante-1',
      traits: [{ outil: 'stylo', couleur: '#35304d', taille: 5, points: [{ x: 120, y: 120, p: 0.7 }, { x: 240, y: 160, p: 0.7 }] }],
    },
  ],
  date: '2026-12-01',
});

async function verifierRoutes(page, masquerOffres = false) {
  await page.route('**/data/offres.json*', r =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(masquerOffres ? { ...FIXTURES_OFFRES, offres: [] } : FIXTURES_OFFRES),
    }),
  );
  await page.route('**/data/historique_initial.json*', r =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURES_HIST) }),
  );
  await page.route('**/data/sources_status.json*', r =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURES_SOURCES) }),
  );
  await page.route('**/veille/veille.php*', r =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false }) }),
  );
  await page.route('**/chambre/api.php*', r =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false }) }),
  );
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {}),
  });
  const errors = [];
  const report = {};

  // 1. Parcours Desktop 1440x900 : Fiche -> Atelier Table -> Reload -> Dessin intact -> Retour fiche
  {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`desktop pageerror: ${e.message}`));
    page.on('console', m => {
      if (m.type() === 'error') errors.push(`desktop console error: ${m.text()}`);
    });
    await verifierRoutes(page);
    await page.addInitScript(dessin => {
      if (!localStorage.getItem('kami-table-lumineuse-v1')) {
        localStorage.setItem('kami-table-lumineuse-v1', dessin);
      }
      localStorage.setItem('kami-cosmos-v5', 'dark');
    }, DESSIN_EXISTANT);

    await page.goto(`${BASE_URL}/#offres`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.fiche-echo-toggle');

    // Vérifie R2 sur la carte Studio Horizon (mentionne Arcane sans devenir Fortiche)
    const horizonToggle = page.locator('.fiche', { hasText: 'Studio Horizon Nord' }).locator('.fiche-echo-toggle');
    await horizonToggle.click();
    const horizonTexte = await page.locator('.fiche', { hasText: 'Studio Horizon Nord' }).innerText();
    report.desktopHorizonPasFortiche =
      horizonTexte.includes('Studio non répertorié') && !horizonTexte.includes('Fortiche Production');

    // Ouvre la fiche Fortiche et capture Desktop Fiche
    await page.locator('.fiche', { hasText: 'Fortiche Production' }).locator('.fiche-echo-toggle').click();
    await page.waitForSelector('.echo-panneau');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'recette_desktop_fiche_echo.png'), fullPage: false });

    // Va vers la fiche détaillée puis Atelier Table
    await page.locator('.fiche', { hasText: 'Fortiche Production' }).locator('.fiche-ouvrir').click();
    await page.waitForSelector('.detail-main .echo-panneau');
    await page.locator('.detail-main .echo-btn-atelier').click();
    await page.waitForSelector('[data-testid="brief-dock"]');
    await page.waitForSelector('.table-plan canvas');

    // Coche 1 étape et vérifie persistance sous kami-fil-carriere-v1: sans écraser le dessin existant
    await page.locator('.brief-dock-etape-label input[type="checkbox"]').first().check();
    await page.waitForFunction(() =>
      Object.keys(localStorage).some(k => k.startsWith('kami-fil-carriere-v1:')),
    );
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'recette_desktop_atelier_table.png'), fullPage: false });

    // Vérifie non-chevauchement brief vs canvas
    const dockBox = await page.locator('[data-testid="brief-dock"]').boundingBox();
    const canvasBox = await page.locator('.table-plan canvas').boundingBox();
    report.desktopNoOverlap = Boolean(dockBox && canvasBox && dockBox.y + dockBox.height <= canvasBox.y + 1);

    // Rechargement complet : la progression et le dessin existant restent intacts
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="brief-dock"]');
    const stepCheckedAfterReload = await page
      .locator('.brief-dock-etape-label input[type="checkbox"]')
      .first()
      .isChecked();
    const tableSaveAfterReload = await page.evaluate(() => localStorage.getItem('kami-table-lumineuse-v1'));
    report.desktopReloadProgressionOk = stepCheckedAfterReload;
    report.desktopDessinIntact = tableSaveAfterReload === DESSIN_EXISTANT;

    // Retour à la fiche exacte
    await page.getByRole('link', { name: 'Retour à la fiche' }).click();
    await page.waitForSelector('.detail-main .echo-panneau');
    report.desktopRetourHref = await page.evaluate(() => location.hash);
    const detailBtnText = await page.locator('.detail-main .echo-btn-atelier').innerText();
    report.desktopResumeLabel = detailBtnText;
    report.desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await ctx.close();
  }

  // 2. Parcours Mobile 360x800 + reducedMotion + clavier + Pose clé + repli + thème clair
  {
    const ctx = await browser.newContext({
      serviceWorkers: 'block', viewport: { width: 360, height: 800 },
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`mobile360 pageerror: ${e.message}`));
    await verifierRoutes(page);
    await page.addInitScript(() => {
      localStorage.setItem('kami-cosmos-v5', 'light');
    });

    await page.goto(`${BASE_URL}/#offre/demo-xilam-posecle`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.detail-main .echo-btn-atelier');

    // Navigation clavier jusqu'au bouton Atelier + Entrée
    const btnAtelier = page.locator('.detail-main .echo-btn-atelier');
    await btnAtelier.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-testid="brief-dock"]');
    await page.waitForSelector('.pose-cle');

    const overflowPoseOpen = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'recette_mobile360_posecle_clair.png'), fullPage: false });

    // Vérifie que Plier le brief fonctionne au clavier et ne recouvre pas Pose clé
    const togglePli = page.getByRole('button', { name: 'Plier le brief' });
    await togglePli.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('button:has-text("Déplier le brief")');
    const dockBox = await page.locator('[data-testid="brief-dock"]').boundingBox();
    const plateauBox = await page.locator('.pose-cle').boundingBox();
    report.mobile360NoOverlap = Boolean(dockBox && plateauBox && dockBox.y + dockBox.height <= plateauBox.y + 1);
    report.mobile360Overflow = overflowPoseOpen;
    report.mobile360ReducedMotionOk = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    await ctx.close();
  }

  // 3. Mobile 390x844 + Offre disparue : brief reste lisible et retour pointe vers #offres
  {
    const ctx = await browser.newContext({
      serviceWorkers: 'block', viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`mobile390 pageerror: ${e.message}`));
    // Offre présente au départ
    await page.route('**/data/historique_initial.json*', r =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURES_HIST) }),
    );
    await page.route('**/data/sources_status.json*', r =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURES_SOURCES) }),
    );
    await page.route('**/veille/veille.php*', r =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false }) }),
    );
    await page.route('**/chambre/api.php*', r =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false }) }),
    );
    let disparue = false;
    await page.route('**/data/offres.json*', r =>
      r.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(disparue ? { ...FIXTURES_OFFRES, offres: [] } : FIXTURES_OFFRES),
      }),
    );

    await page.goto(`${BASE_URL}/#atelier/table?offre=demo-fortiche-2d`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="brief-dock"]');

    // L'offre disparaît ensuite et l'utilisateur recharge la page
    disparue = true;
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.brief-dock-avertissement');
    const fallbackHref = await page.getByRole('link', { name: 'Retour aux offres' }).getAttribute('href');
    report.mobile390FallbackHref = fallbackHref;
    report.mobile390Overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'recette_mobile390_offre_disparue.png'), fullPage: false });
    await ctx.close();
  }

  await browser.close();
  console.log(JSON.stringify({ report, errors }, null, 2));
  if (errors.length > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
