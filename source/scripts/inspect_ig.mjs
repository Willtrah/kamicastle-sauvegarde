import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1500 } });
const page = await context.newPage();
await page.goto('https://www.instagram.com/kamikami_art_cos/', { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
await page.waitForTimeout(2000);
try {
  await page.getByText('Autoriser tous les cookies').click({ timeout: 3000 });
  await page.waitForTimeout(1500);
} catch {}
try {
  const closeBtn = page.locator('[aria-label="Fermer"], [aria-label="Close"]').first();
  if (await closeBtn.isVisible({ timeout: 2000 })) await closeBtn.click();
  await page.waitForTimeout(1000);
} catch {}
await page.screenshot({ path: 'C:/Users/jawad/.gemini/antigravity/brain/c656acca-e7eb-4ffe-881b-d8d2cfd65edf/ig_kami_clean.png', fullPage: true });
await browser.close();
console.log('Clean screenshot saved!');
