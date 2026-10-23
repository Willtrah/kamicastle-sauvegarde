import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const sortie = new URL('../../Playground/SITE_JOANNA/06_CONTROLES/JOA_012_RELAIS_1/', import.meta.url);
await mkdir(sortie, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const mesures = [];
try {
  for (const largeur of [390, 1440]) {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({ viewport: { width: largeur, height: largeur === 390 ? 844 : 900 }, reducedMotion });
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      // L’avatar tiers préexistant est bloqué : recette locale sans divulgation.
      await page.route('https://ui-avatars.com/**', route => route.abort());
      await page.addInitScript(() => {
        window.__kpi = [];
        new MutationObserver(() => {
          const valeurs = [...document.querySelectorAll('.stat-value > span')].map(e => Number(e.textContent));
          if (valeurs.length) window.__kpi.push(valeurs);
        }).observe(document, { subtree: true, characterData: true, childList: true });
      });
      await page.goto('http://127.0.0.1:5181/constellation.html');
      await page.locator('.agency-card').first().waitFor();
      await page.waitForTimeout(1100);
      const kpi = await page.evaluate(() => ({ historique: window.__kpi, fin: [...document.querySelectorAll('.stat-value')].map(e => ({ cible: Number(e.getAttribute('aria-label')), valeur: Number(e.textContent) })) }));
      assert(kpi.fin.every(k => k.cible === k.valeur));
      if (reducedMotion === 'no-preference') {
        assert(kpi.historique.some(l => l[0] === 0), 'Départ compteur à zéro');
        assert(kpi.historique.some(l => l[0] > 0 && l[0] < kpi.fin[0].cible), 'Paliers intermédiaires');
      } else assert(kpi.historique.every(l => l.every((v, i) => v === kpi.fin[i].cible)), 'Valeurs finales immédiates');
      const carte = page.locator('.agency-card').first();
      await carte.hover();
      const frames = await carte.locator('.dopesheet-frame').evaluateAll(es => es.map(e => {
        const s = getComputedStyle(e, '::after');
        return { animation: s.animationName, delai: s.animationDelay, cadence: s.animationTimingFunction };
      }));
      assert.equal(frames.length, 24);
      assert(frames.every(f => f.animation === (reducedMotion === 'reduce' ? 'none' : 'studio-frame')));
      if (reducedMotion !== 'reduce') assert.equal(new Set(frames.map(f => f.delai)).size, 24);
      const ouvrir = carte.getByRole('button', { name: 'Analyse Détaillée' });
      await ouvrir.focus();
      await page.keyboard.press('Enter');
      const modal = page.getByRole('dialog');
      await modal.waitFor();
      const animations = await modal.evaluate(e => ({ feuille: getComputedStyle(e).animationName, voile: getComputedStyle(e.parentElement).animationName }));
      assert.equal(animations.feuille, reducedMotion === 'reduce' ? 'none' : 'studio-feuille');
      await page.waitForTimeout(250);
      await page.screenshot({ path: fileURLToPath(new URL(`${largeur}-${reducedMotion}-fiche.png`, sortie)) });
      await page.keyboard.press('Shift+Tab');
      assert(await modal.evaluate(e => e.contains(document.activeElement)), 'Focus retenu dans la fiche');
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('dialog').count(), 0);
      assert(await ouvrir.evaluate(e => document.activeElement === e), 'Focus restitué');
      await page.mouse.move(0, 0);
      await page.waitForTimeout(1200);
      const animationsActives = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
      assert.equal(animationsActives, 0);
      await page.screenshot({ path: fileURLToPath(new URL(`${largeur}-${reducedMotion}-dashboard.png`, sortie)) });
      assert.equal(erreurs.length, 0);
      mesures.push({ largeur, reducedMotion, kpi, frames, animations, animationsActives, erreurs });
      await page.close();
    }
  }
} finally { await browser.close(); }
await writeFile(new URL('mesures.json', sortie), JSON.stringify({ date: new Date().toISOString(), mesures }, null, 2));
console.log('4 scénarios motion validés ; 8 captures ; aucune animation permanente.');
