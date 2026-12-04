import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const baseURL = process.env.CONSTELLATION_URL ?? 'http://127.0.0.1:5173/constellation.html';
const out = new URL('../../Playground/SITE_JOANNA/06_CONTROLES/JOA_009_CONSTELLATION/', import.meta.url);
const outPath = fileURLToPath(out);
await mkdir(out, { recursive: true });

const tailles = [
  { nom: 'mobile-390x844', width: 390, height: 844, isMobile: true, hasTouch: true },
  { nom: 'desktop-1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false },
];

const navigateur = await chromium.launch({ channel: 'chrome', headless: true });
const resultats = [];

const capture = async (page, nom, fullPage = false) => {
  const chemin = fileURLToPath(new URL(nom, out));
  await page.screenshot({ path: chemin, fullPage, animations: 'disabled' });
  return nom;
};

const instrumentation = async page => {
  const erreurs = [];
  const externes = [];
  page.on('pageerror', erreur => erreurs.push(erreur.message));
  page.on('request', requete => {
    const url = requete.url();
    if (!url.startsWith('http://127.0.0.1:5173')) externes.push(url);
  });
  return { erreurs, externes };
};

try {
  for (const taille of tailles) {
    const contexte = await navigateur.newContext({
      viewport: { width: taille.width, height: taille.height },
      isMobile: taille.isMobile,
      hasTouch: taille.hasTouch,
      colorScheme: 'dark',
      reducedMotion: 'no-preference',
    });
    const page = await contexte.newPage();
    const journal = await instrumentation(page);
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const dimensions = await page.evaluate(() => ({
      viewport: { width: innerWidth, height: innerHeight },
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      petitesCibles: [...document.querySelectorAll('button,a,input,select,textarea,summary')]
        .filter(element => {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
        })
        .map(element => {
          const rect = element.getBoundingClientRect();
          return { nom: (element.textContent || element.getAttribute('aria-label') || element.tagName).trim().slice(0, 70), width: rect.width, height: rect.height };
        })
        .filter(cible => cible.width < 44 || cible.height < 44),
    }));

    const sommet = await capture(page, `${taille.nom}-sommet.png`);
    // Neutraliser le défilement fluide pour capturer l’état final de la section,
    // pas une image intermédiaire pendant le voyage cinématique.
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.querySelector('#offres')?.scrollIntoView({ block: 'start' });
    });
    await page.waitForTimeout(500);
    const offres = await capture(page, `${taille.nom}-offres.png`);

    const exemple = page.locator('.etat.discret').first();
    const styleExemple = await exemple.evaluate(element => {
      const style = getComputedStyle(element);
      const plaque = element.closest('.plaque');
      return {
        texte: element.textContent?.trim(),
        couleur: style.color,
        taille: style.fontSize,
        graisse: style.fontWeight,
        fondPlaque: plaque ? getComputedStyle(plaque).backgroundImage : null,
      };
    });

    resultats.push({
      scenario: 'affichage', taille: taille.nom, captures: [sommet, offres],
      dimensions,
      contrasteExemple: {
        ...styleExemple,
        violationsAxe: axe.violations.filter(v => v.id === 'color-contrast').flatMap(v => v.nodes).filter(n => n.target.some(t => t.includes('etat'))),
      },
      axe: axe.violations.map(v => ({ id: v.id, impact: v.impact, cibles: v.nodes.map(n => n.target) })),
      erreurs: journal.erreurs,
      ressourcesExternes: [...new Set(journal.externes)],
    });
    await contexte.close();
  }

  // Mouvement réduit : aucun cycle requestAnimationFrame ne doit continuer après stabilisation.
  {
    const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await contexte.addInitScript(() => {
      const original = window.requestAnimationFrame.bind(window);
      window.__joaRaf = 0;
      window.requestAnimationFrame = callback => {
        window.__joaRaf += 1;
        return original(callback);
      };
    });
    const page = await contexte.newPage();
    const journal = await instrumentation(page);
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const avant = await page.evaluate(() => window.__joaRaf);
    await page.waitForTimeout(500);
    const apres = await page.evaluate(() => window.__joaRaf);
    const styles = await page.evaluate(() => {
      const astre = document.querySelector('.astre-carte');
      const nebuleuse = document.querySelector('.nebuleuse');
      return {
        media: matchMedia('(prefers-reduced-motion: reduce)').matches,
        animationAstre: astre ? getComputedStyle(astre).animationName : null,
        transitionNebuleuse: nebuleuse ? getComputedStyle(nebuleuse).transitionDuration : null,
      };
    });
    const fichier = await capture(page, 'mobile-390x844-mouvement-reduit.png');
    resultats.push({ scenario: 'mouvement-reduit', styles, rafAvant: avant, rafApres: apres, rafStable: avant === apres, capture: fichier, erreurs: journal.erreurs });
    await contexte.close();
  }

  // Navigation clavier : lien d’évitement, ouverture/fermeture d’une fiche et restitution du focus.
  {
    const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await contexte.newPage();
    const journal = await instrumentation(page);
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const premierFocus = await page.evaluate(() => ({ texte: document.activeElement?.textContent?.trim(), classe: document.activeElement?.className }));
    await page.keyboard.press('Enter');
    const hashApresEvitement = await page.evaluate(() => location.hash);
    const titre = page.locator('.lien-titre').first();
    await titre.focus();
    await page.keyboard.press('Enter');
    await page.locator('[role="dialog"]').waitFor();
    const focusDialogue = await page.evaluate(() => ({ etiquette: document.activeElement?.getAttribute('aria-label'), dansDialogue: Boolean(document.activeElement?.closest('[role="dialog"]')) }));
    await page.keyboard.press('Escape');
    await page.locator('[role="dialog"]').waitFor({ state: 'detached' });
    const focusRestitue = await page.evaluate(() => ({ classe: document.activeElement?.className, texte: document.activeElement?.textContent?.trim().slice(0, 80) }));
    resultats.push({ scenario: 'clavier', premierFocus, hashApresEvitement, focusDialogue, focusRestitue, erreurs: journal.erreurs });
    await contexte.close();
  }

  // WebGL indisponible : la page doit rester lisible et la nébuleuse locale assurer le fond.
  {
    const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await contexte.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        if (type === 'webgl' || type === 'experimental-webgl') return null;
        return original.call(this, type, ...args);
      };
    });
    const page = await contexte.newPage();
    const journal = await instrumentation(page);
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    const repli = await page.evaluate(() => ({
      titre: document.querySelector('h1')?.textContent?.trim(),
      cartes: document.querySelectorAll('.plaque').length,
      canvasPresent: Boolean(document.querySelector('canvas.toile')),
      nebuleuse: getComputedStyle(document.querySelector('.nebuleuse')).backgroundImage,
    }));
    const fichier = await capture(page, 'desktop-1440x900-sans-webgl.png');
    resultats.push({ scenario: 'sans-webgl', repli, capture: fichier, erreurs: journal.erreurs, ressourcesExternes: [...new Set(journal.externes)] });
    await contexte.close();
  }
} finally {
  await navigateur.close();
}

const synthese = {
  date: new Date().toISOString(),
  url: baseURL,
  sortie: outPath,
  resultats,
};
await writeFile(new URL('mesures.json', out), JSON.stringify(synthese, null, 2));

const echecs = resultats.filter(r =>
  (r.erreurs?.length ?? 0) > 0 ||
  (r.ressourcesExternes?.length ?? 0) > 0 ||
  (r.axe?.length ?? 0) > 0 ||
  (r.dimensions && (r.dimensions.scrollWidth > r.dimensions.viewport.width || r.dimensions.petitesCibles.length > 0)) ||
  (r.scenario === 'mouvement-reduit' && (!r.styles.media || !r.rafStable)) ||
  (r.scenario === 'clavier' && (r.premierFocus.classe !== 'evitement' || r.hashApresEvitement !== '#offres' || !r.focusDialogue.dansDialogue || !String(r.focusRestitue.classe).includes('lien-titre'))) ||
  (r.scenario === 'sans-webgl' && (!r.repli.titre || r.repli.cartes < 1 || !r.repli.nebuleuse.includes('nebuleuse')))
);

console.log(JSON.stringify({ scenarios: resultats.length, echecs: echecs.map(e => e.scenario), sortie: outPath }, null, 2));
if (echecs.length) process.exitCode = 1;
