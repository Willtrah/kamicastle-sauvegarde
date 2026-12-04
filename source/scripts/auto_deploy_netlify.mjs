import { chromium } from '@playwright/test';
import { resolve } from 'node:path';

const zipPath = resolve('C:/Users/jawad/Desktop/SAUVEGARDE_KAMI_JOANNA/SITE_WEB_EN_LIGNE_DIST.zip');

console.log('Demarrage du deploieur automatique Netlify Drop...');
const browser = await chromium.launch({ channel: 'chrome', headless: false }); // Mode visible pour verifier
const context = await browser.newContext();
const page = await context.newPage();

try {
  console.log('Chargement de https://app.netlify.com/drop ...');
  await page.goto('https://app.netlify.com/drop', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3000);

  const fileInput = await page.$('input[type="file"]');
  if (fileInput) {
    console.log('Depot du fichier ZIP...');
    await fileInput.setInputFiles(zipPath);
    console.log('Upload en cours, generation du lien public...');
    
    // Attendre que la page change d'URL (vers le site deploye ou le dashboard)
    try {
      await page.waitForURL(url => !url.href.includes('/drop'), { timeout: 40000 });
      console.log('DEPLOIEMENT REUSSI ! URL :', page.url());
    } catch {
      console.log('URL apres upload :', page.url());
    }
    await page.waitForTimeout(5000);
  } else {
    console.log('Champ de depot non trouve.');
  }
} catch (err) {
  console.log('Erreur :', err.message);
} finally {
  console.log('Termine.');
}
