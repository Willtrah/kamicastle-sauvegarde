import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  clamp,
  smoothstep,
  evaluateCinemaCamera,
  createSmoothstep24fpsCounter,
} from '../composants_reutilisables/studio-motion-primitives.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// 1. Tests unitaires purs Node
assert.equal(clamp(1.5), 1);
assert.equal(clamp(-0.2), 0);
assert.equal(smoothstep(0, 1, 0.5), 0.5);

const st0 = evaluateCinemaCamera(0);
const stMid = evaluateCinemaCamera(0.55);
const stEnd = evaluateCinemaCamera(1);
const stMob = evaluateCinemaCamera(0.55, { mobile: true });
assert.equal(st0.chapter, 0);
assert.equal(stEnd.paper, 1);
assert.ok(stMid.explode > 0.5, 'explode envelope active around p=0.55');
assert.ok(stMob.z > stMid.z, 'mobile camera compensation increases z');

let last = -1;
const c = createSmoothstep24fpsCounter({
  onUpdate: (v) => { last = v; },
  prefersReducedMotion: () => true,
});
c.animateTo(833);
assert.equal(last, 833);
console.log('UNIT_TESTS_OK: clamp, smoothstep, evaluateCinemaCamera, counter reduced-motion');

// 2. Vérification navigateur réelle (Playwright + Chrome) si disponible
const playwrightMod = await import('playwright').catch(() => null);
if (!playwrightMod) {
  console.log('PLAYWRIGHT_SKIPPED');
  process.exit(0);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = http.createServer((req, res) => {
  const clean = (req.url || '/').split('?')[0].replace(/^\/+/, '');
  const fp = path.resolve(rootDir, clean);
  if (!fp.startsWith(rootDir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const { chromium } = playwrightMod;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(`http://127.0.0.1:${port}/demo_isolee/archeologie_studio_demo.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1050);
  const countText = await page.textContent('#counter-value');
  assert.equal(countText?.trim(), '166', '24fps counter must reach 166 after 900ms');

  // Test mouse hover -> volumetric spotlight CSS vars
  const box = await page.locator('.studio-card').first().boundingBox();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4);
  await page.waitForTimeout(150);
  const stageActive = await page.getAttribute('#studio-surface', 'data-active');
  const lightX = await page.evaluate(() => document.getElementById('studio-surface').style.getPropertyValue('--light-x'));
  assert.equal(stageActive, 'true', 'stage data-active must become true on pointer move');
  assert.ok(lightX.endsWith('px'), 'spotlight --light-x must update in px');

  // Test cinema range slider -> paper envelope at 100%
  await page.locator('#progress').fill('100');
  await page.locator('#progress').dispatchEvent('input');
  const cinemaJson = JSON.parse(await page.textContent('#cinema-out'));
  assert.equal(cinemaJson.paper, 1);

  assert.equal(errors.length, 0, 'No JS/console errors expected: ' + errors.join('; '));
  console.log('BROWSER_TEST_OK:', { countText, stageActive, lightX, cinemaJson });
} finally {
  await browser.close();
  server.close();
}
