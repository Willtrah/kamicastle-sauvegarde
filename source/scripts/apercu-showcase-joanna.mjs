import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const outDesktop = 'C:/Users/jawad/Desktop/SAUVEGARDE_KAMI_JOANNA/POUR_JOANNA';
await mkdir(outDesktop, { recursive: true });

console.log('Demarrage du serveur de preview studio...');
const server = await createServer({
  server: { port: 5173, host: '127.0.0.1' },
  configFile: 'vite.config.ts'
});
await server.listen();
const port = server.config.server.port || 5173;
const mainUrl = `http://127.0.0.1:${port}/`;
const constellationUrl = `http://127.0.0.1:${port}/constellation.html`;
console.log(`Serveur actif sur ${mainUrl}`);

const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  // 1. Capture Main Atelier 3D Observatoire (/) Desktop Retina 2x
  const desktopContext = await browser.newContext({
    viewport: { width: 1560, height: 980 },
    deviceScaleFactor: 2,
    colorScheme: 'dark'
  });
  const desktopPage = await desktopContext.newPage();
  await desktopPage.goto(mainUrl, { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(1600);
  await desktopPage.mouse.move(780, 320);
  await desktopPage.waitForTimeout(400);

  await desktopPage.screenshot({
    path: join(outDesktop, '01_KAMI_ATELIER_3D_OBSERVATOIRE_DESKTOP.png'),
    fullPage: false
  });
  console.log('01_KAMI_ATELIER_3D_OBSERVATOIRE_DESKTOP.png genere !');

  // 2. Capture Constellation Studio 3D (/constellation.html) Desktop Retina 2x
  await desktopPage.goto(constellationUrl, { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(1600);
  await desktopPage.mouse.move(650, 420);
  await desktopPage.waitForTimeout(400);

  await desktopPage.screenshot({
    path: join(outDesktop, '02_CONSTELLATION_STUDIO_3D_DESKTOP.png'),
    fullPage: false
  });
  console.log('02_CONSTELLATION_STUDIO_3D_DESKTOP.png genere !');

  // 3. Capture Mobile Studio (iPhone 15 Pro, Retina 3x)
  const mobileContext = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 3,
    colorScheme: 'dark',
    isMobile: true,
    hasTouch: true
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto(mainUrl, { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(1600);

  await mobilePage.screenshot({
    path: join(outDesktop, '03_KAMI_ATELIER_3D_MOBILE.png'),
    fullPage: false
  });
  console.log('03_KAMI_ATELIER_3D_MOBILE.png genere !');

  await desktopContext.close();
  await mobileContext.close();
} finally {
  await browser.close();
  await server.close();
}

console.log('Toutes les captures Showcase sont pretes dans SAUVEGARDE_KAMI_JOANNA/POUR_JOANNA/ !');
