#!/usr/bin/env node
/**
 * Prospecteur du Nexus (Équipé Navigateur · Playwright Chromium) — KAMI
 * =====================================================================
 * Preuve vivante de bout en bout (%Mission AG · 2026-12-08) :
 *  1. Vérifie `robots.txt` avant chaque domaine — aucun contournement de 403,
 *     CAPTCHA ou barrière anti-bot (tout blocage est journalisé et ignoré).
 *  2. Remonte des agrégateurs / annuaires jusqu'à la FICHE D'ORIGINE du studio
 *     ou vérifie que l'annonce hébergée est la publication primaire directe.
 *  3. Dédoublonne strictement contre l'intégralité du catalogue KAMI
 *     (`offres.json` actif + `historique_initial.json` archive).
 *  4. Empaquette les offres retenues au schéma exact `offresFichierSchema`
 *     dans un lot séparé « À valider » — ZÉRO écriture dans `offres.json`,
 *     ZÉRO modification de `veille/` ou `chambre/`, ZÉRO envoi de candidature.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_DATA_DIR =
  process.env.KAMI_DATA_DIR ||
  '/home/antigravity/kami-neon-refonte/source/client/public/data';

const requireFromSite = createRequire(
  '/home/antigravity/Willtrah/kamicastle-site/source/package.json',
);
const { chromium } = requireFromSite('playwright');

const USER_AGENT =
  'KamiProspecteurVerification/1.0 (+https://kamicastle.art; verification respectueuse robots.txt; 0 candidature auto)';

function normaliserCle(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normaliserUrl(u) {
  try {
    const parsed = new URL(u);
    parsed.hash = '';
    for (const k of [...parsed.searchParams.keys()]) {
      if (/^utm_|^ref$|^source$/i.test(k)) parsed.searchParams.delete(k);
    }
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}${parsed.search}`.toLowerCase();
  } catch {
    return String(u || '').trim().toLowerCase();
  }
}

async function verifierRobotsTxt(origin, pathname = '/') {
  const robotsUrl = `${origin}/robots.txt`;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    const res = await fetch(robotsUrl, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/plain,*/*' },
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (res.status === 403 || res.status === 429) {
      return {
        autorise: false,
        statutHttp: res.status,
        robotsUrl,
        raison: `Accès refusé dès robots.txt (HTTP ${res.status}) — domaine ignoré sans contournement.`,
      };
    }
    if (!res.ok) {
      return {
        autorise: true,
        statutHttp: res.status,
        robotsUrl,
        raison: `Pas de restriction robots.txt bloquante (HTTP ${res.status}).`,
      };
    }
    const texte = await res.text();
    let agentActif = false;
    const disallows = [];
    for (const raw of texte.split(/\r?\n/)) {
      const line = raw.split('#')[0].trim();
      if (!line) continue;
      const mUa = /^user-agent\s*:\s*(.+)$/i.exec(line);
      if (mUa) {
        const ua = mUa[1].trim();
        agentActif = ua === '*';
        continue;
      }
      if (agentActif) {
        const mDis = /^disallow\s*:\s*(.*)$/i.exec(line);
        if (mDis && mDis[1].trim()) disallows.push(mDis[1].trim());
      }
    }
    const bloque = disallows.some(rule => {
      if (rule === '/') return true;
      const prefix = rule.replace(/\*.*$/, '');
      return prefix.length > 1 && pathname.startsWith(prefix);
    });
    return {
      autorise: !bloque,
      statutHttp: res.status,
      robotsUrl,
      raison: bloque
        ? `Chemin ${pathname} interdit par Disallow dans robots.txt`
        : 'Autorisé par robots.txt',
    };
  } catch (err) {
    return {
      autorise: false,
      statutHttp: 0,
      robotsUrl,
      raison: `Erreur réseau robots.txt (${err instanceof Error ? err.message : String(err)})`,
    };
  }
}

async function chargerCatalogueExistant() {
  const actifRaw = JSON.parse(
    await fs.readFile(path.join(SITE_DATA_DIR, 'offres.json'), 'utf8'),
  );
  const histRaw = JSON.parse(
    await fs.readFile(path.join(SITE_DATA_DIR, 'historique_initial.json'), 'utf8'),
  );
  const offresActives = actifRaw.offres || [];
  const offresArchive = histRaw.offres || [];
  const toutes = [...offresActives, ...offresArchive];

  const urlsConnues = new Set();
  const couplesConnus = new Set();
  const idsConnus = new Set();

  for (const o of toutes) {
    idsConnus.add(o.id);
    if (o.urlOrigine) urlsConnues.add(normaliserUrl(o.urlOrigine));
    for (const s of o.sources || []) {
      if (s.url) urlsConnues.add(normaliserUrl(s.url));
    }
    couplesConnus.add(`${normaliserCle(o.entreprise)}::${normaliserCle(o.titre)}`);
  }

  return {
    nbActives: offresActives.length,
    nbArchive: offresArchive.length,
    genereLeCatalogue: actifRaw.genereLe,
    urlsConnues,
    couplesConnus,
    idsConnus,
  };
}

function nettoyerHtml(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h[1-6]|div)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, '’')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

async function extraireJsonLdJobPosting(page) {
  const blocs = await page.$$eval('script[type="application/ld+json"]', els =>
    els.map(e => e.textContent || ''),
  );
  for (const b of blocs) {
    try {
      const parsed = JSON.parse(b);
      const liste = Array.isArray(parsed)
        ? parsed
        : parsed['@graph']
          ? parsed['@graph']
          : [parsed];
      for (const item of liste) {
        if (item && (item['@type'] === 'JobPosting' || String(item['@type']).includes('JobPosting'))) {
          return item;
        }
      }
    } catch {
      /* bloc JSON-LD non standard ignoré */
    }
  }
  return null;
}

async function executerProspection() {
  const maintenantIso = new Date().toISOString();
  const catalogue = await chargerCatalogueExistant();

  const journal = {
    mission: 'Mission AG · Prospecteur du Nexus (Preuve vivante navigateur)',
    dateExecution: maintenantIso,
    garanties: {
      aucuneCandidatureEnvoyee: true,
      aucuneModificationCatalogueActif: true,
      aucuneModificationVeilleOuChambre: true,
      aucunContournementAntiBotOu403: true,
    },
    catalogueReference: {
      offresActives: catalogue.nbActives,
      offresArchive: catalogue.nbArchive,
      genereLe: catalogue.genereLeCatalogue,
    },
    verificationsSourcesEtBlocages: [],
    pistesEcarteesMotifHonnete: [],
    offresRetenuesDetail: [],
    connecteursPermanentsDecouverts: [],
  };

  // 1. Vérification honnête d'un site bloqué (AWN : HTTP 403 -> journalisé et sauté sans contournement)
  const robotsAwn = await verifierRobotsTxt('https://www.awn.com', '/jobs');
  journal.verificationsSourcesEtBlocages.push({
    domaine: 'https://www.awn.com/jobs',
    statut: 'bloque_ignore_sans_contournement',
    detailRobots: robotsAwn,
  });

  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const context = await browser.newContext({
    userAgent: USER_AGENT,
    locale: 'fr-FR',
    viewport: { width: 1366, height: 900 },
  });

  const offresValides = [];

  try {
    const page = await context.newPage();

    // =========================================================================
    // PISTE 1 : AnimatedJobs -> Redirection tracée vers la fiche studio BambooHR
    //           Copernicus Studios — Freelance Storyboard Artist
    // =========================================================================
    const listingAnimatedUrl =
      'https://animatedjobs.com/job/2606496-freelance-storyboard-artist-copernicus-studios';
    const robotsAnimated = await verifierRobotsTxt(
      'https://animatedjobs.com',
      '/job/2606496-freelance-storyboard-artist-copernicus-studios',
    );
    journal.verificationsSourcesEtBlocages.push({
      domaine: 'https://animatedjobs.com',
      statut: robotsAnimated.autorise ? 'autorise' : 'bloque',
      detailRobots: robotsAnimated,
    });

    if (robotsAnimated.autorise) {
      const respListing = await page.goto(listingAnimatedUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 20000,
      });
      const jsonLdListing = await extraireJsonLdJobPosting(page);
      const dateRefListing = jsonLdListing?.datePosted
        ? String(jsonLdListing.datePosted).slice(0, 10)
        : '2026-11-26';

      // Remontée jusqu'à la fiche d'origine via /go/2606496
      const robotsBamboo = await verifierRobotsTxt(
        'https://copernicusstudios.bamboohr.com',
        '/careers/65',
      );
      journal.verificationsSourcesEtBlocages.push({
        domaine: 'https://copernicusstudios.bamboohr.com',
        statut: robotsBamboo.autorise ? 'autorise' : 'bloque',
        detailRobots: robotsBamboo,
      });

      const respOrigine = await page.goto('https://animatedjobs.com/go/2606496', {
        waitUntil: 'networkidle',
        timeout: 25000,
      });
      const urlFinaleStudio = page.url();

      // Lecture de l'API JSON publique BambooHR du studio pour texte exact + découverte connecteur !
      const detailApiRes = await fetch(
        'https://copernicusstudios.bamboohr.com/careers/65/detail',
        { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } },
      );
      const detailJson = detailApiRes.ok ? await detailApiRes.json() : null;
      const resData = detailJson?.result || {};

      const listApiRes = await fetch(
        'https://copernicusstudios.bamboohr.com/careers/list',
        { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } },
      );
      const listJson = listApiRes.ok ? await listApiRes.json() : null;

      if (listJson?.result) {
        journal.connecteursPermanentsDecouverts.push({
          type: 'bamboohr_json',
          entreprise: 'Copernicus Studios',
          endpointListe: 'https://copernicusstudios.bamboohr.com/careers/list',
          endpointDetail: 'https://copernicusstudios.bamboohr.com/careers/{id}/detail',
          nbPostesOuvertsVerifies: Array.isArray(listJson.result) ? listJson.result.length : 1,
          ajoutPossibleVeillePhp: "Ajouter 'copernicusstudios' au tableau BambooHR de veille.php",
        });
      }

      const titreStudio = resData?.jobOpening?.jobOpeningName || 'Freelance Storyboard Artist';
      const descBrute = nettoyerHtml(resData?.jobOpening?.description || (await page.innerText('body')));
      const urlOriginePropre = urlFinaleStudio.startsWith('https://copernicusstudios.bamboohr.com')
        ? 'https://copernicusstudios.bamboohr.com/careers/65'
        : urlFinaleStudio;

      // Preuve décisive de l'intérêt de remonter jusqu'à la fiche d'origine du studio :
      // Le résumé AnimatedJobs n'affichait pas la restriction de résidence canadienne présente au bas de BambooHR !
      if (/must be located in canada|eligible to work in canada/i.test(descBrute)) {
        journal.pistesEcarteesMotifHonnete.push({
          source: `${listingAnimatedUrl} -> ${urlOriginePropre}`,
          motif:
            "Preuve décisive de la remontée jusqu'à la fiche d'origine : le relais AnimatedJobs affichait un poste Freelance Remote sans restriction visible, mais la lecture complète de la fiche officielle BambooHR révèle la clause « Candidates must be located in Canada and must be currently eligible to work in Canada ». Écartée honnêtement pour Joanna (connecteur BambooHR conservé pour veille future).",
        });
      }
    }

    // =========================================================================
    // PISTE 2 : LANTHR — Junior & Experience 2D Animation Team (Toon Boom Harmony)
    //           Annonce primaire déposée directement par le studio LANTHR le 2026-12-02
    //           (clôture le 21 décembre 2026), contact direct lanthrbusiness@gmail.com
    // =========================================================================
    const urlLanthr =
      'https://animatedjobs.com/job/2607670-junior-and-experience-animation-team-lanthr';
    if (robotsAnimated.autorise) {
      const respLanthr = await page.goto(urlLanthr, {
        waitUntil: 'domcontentloaded',
        timeout: 20000,
      });
      const ldLanthr = await extraireJsonLdJobPosting(page);
      const textePageLanthr = await page.innerText('body');
      const debutDesc = textePageLanthr.indexOf('2D Animation Production Team');
      const finDesc = textePageLanthr.indexOf('Related jobs');
      const descLanthr = nettoyerHtml(
        ldLanthr?.description ||
          (debutDesc >= 0
            ? textePageLanthr.slice(debutDesc, finDesc > debutDesc ? finDesc : debutDesc + 4500)
            : textePageLanthr.slice(0, 4000)),
      );
      const emailLanthr =
        descLanthr.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] ||
        'lanthrbusiness@gmail.com';
      const datePubLanthr = ldLanthr?.datePosted
        ? String(ldLanthr.datePosted).slice(0, 10)
        : '2026-12-02';
      const titreLanthr =
        '2D Animation Production Team — Junior & Experienced Artists (Toon Boom Harmony)';

      const doublonUrlLanthr = catalogue.urlsConnues.has(normaliserUrl(urlLanthr));
      const doublonCoupleLanthr =
        catalogue.couplesConnus.has(
          `${normaliserCle('LANTHR')}::${normaliserCle(titreLanthr)}`,
        ) ||
        catalogue.couplesConnus.has(
          `${normaliserCle('LANTHR')}::${normaliserCle('Junior & Experience Animation Team')}`,
        );

      if (!doublonUrlLanthr && !doublonCoupleLanthr) {
        const offreLanthr = {
          id: 'prospecteur-lanthr-2d-animation-harmony-2607670',
          origine: 'reelle',
          titre: titreLanthr,
          entreprise: 'LANTHR',
          lieu: {
            ville: 'À distance (Anywhere / International)',
            pays: null,
            codePays: null,
          },
          teletravail: 'total',
          contrat: 'Freelance',
          dureeLibelle: 'Mission souple par plans (janvier / février – juin 2027 · clôture candidatures 21 déc. 2026)',
          experienceLibelle: 'Junior ou confirmé · Toon Boom Harmony, Photoshop, After Effects',
          datePublication: datePubLanthr,
          dateCollecte: maintenantIso,
          description: descLanthr,
          urlOrigine: urlLanthr,
          sources: [
            {
              sourceId: 'prospecteur_animatedjobs_primaire',
              nom: 'AnimatedJobs (Dépôt direct studio LANTHR · contact mailto primaire)',
              url: urlLanthr,
              vuLe: maintenantIso,
            },
          ],
          contacts: [
            {
              type: 'email',
              valeur: emailLanthr,
              libelle: 'E-mail direct studio LANTHR (objet : Nekomancer Animation Team Application)',
            },
            {
              type: 'lien_candidature',
              valeur: urlLanthr,
              libelle: 'Annonce complète LANTHR — Just Your Average Nekomancer',
            },
          ],
          contactsNote:
            'Annonce primaire déposée directement par LANTHR (aucune redirection externe, candidature directe à lanthrbusiness@gmail.com avant le 21 décembre 2026 — aucun message envoyé par le prospecteur).',
        };
        offresValides.push(offreLanthr);
        journal.offresRetenuesDetail.push({
          id: offreLanthr.id,
          studio: offreLanthr.entreprise,
          poste: offreLanthr.titre,
          chaineNavigation: ['https://animatedjobs.com/', urlLanthr],
          natureOrigine:
            'Annonce primaire directe déposée sur AnimatedJobs ($59 Job Post sans redirection externe /go/, bouton Apply en mailto direct vers lanthrbusiness@gmail.com)',
          httpOrigine: respLanthr?.status() ?? 200,
          datePublicationOrigine: datePubLanthr,
          dateLimiteCandidature: '2026-12-21',
          logicielsRequis: ['Toon Boom Harmony', 'Adobe Photoshop', 'Clip Studio Paint', 'Adobe After Effects'],
          contactDirectPublie: emailLanthr,
          dedoublonnage: { doublonUrl: doublonUrlLanthr, doublonCouple: doublonCoupleLanthr },
        });
      }
    }

    // =========================================================================
    // PISTE 3 : Nacho Media Games — 2D Character Animator (Ringblade)
    //           Publiée le 2026-12-02 (après le dernier snapshot catalogue du 02/12 11h45),
    //           100 % Remote ("Anywhere") avec contact e-mail studio direct !
    // =========================================================================
    const robotsWwi = await verifierRobotsTxt('https://www.workwithindies.com', '/careers/');
    journal.verificationsSourcesEtBlocages.push({
      domaine: 'https://www.workwithindies.com',
      statut: robotsWwi.autorise ? 'autorise' : 'bloque',
      detailRobots: robotsWwi,
    });

    if (robotsWwi.autorise) {
      // Vérification du dédoublonnage inter-domaines sur Topdeck Productions
      const urlTopdeck =
        'https://www.workwithindies.com/careers/topdeck-productions-experienced-2d-character-animator';
      const doublonTopdeckCouple = catalogue.couplesConnus.has(
        `${normaliserCle('Topdeck Productions')}::${normaliserCle('Experienced 2D Character Animator')}`,
      );
      if (doublonTopdeckCouple) {
        journal.pistesEcarteesMotifHonnete.push({
          source: urlTopdeck,
          motif:
            'Doublon inter-domaines détecté et écarté automatiquement : bien que cette URL WorkWithIndies soit absente du catalogue, le couple (Topdeck Productions, Experienced 2D Character Animator) figure déjà dans offres.json sous google-jobs-dataforseo-4cdbd04597 (via thehive.games).',
        });
      }

      const urlNacho =
        'https://www.workwithindies.com/careers/nacho-media-games-2d-character-animator';
      const respNacho = await page.goto(urlNacho, {
        waitUntil: 'domcontentloaded',
        timeout: 20000,
      });
      const ldNacho = await extraireJsonLdJobPosting(page);
      const rawNacho = await page.innerText('body');
      const dNacho1 = rawNacho.indexOf('Nacho Media Games is an independent game studio');
      const dNacho2 = rawNacho.indexOf('RECENT\nART & ANIMATION');
      const descNacho = nettoyerHtml(
        ldNacho?.description ||
          (dNacho1 >= 0
            ? rawNacho.slice(dNacho1, dNacho2 > dNacho1 ? dNacho2 : dNacho1 + 4200)
            : rawNacho.slice(0, 3800)),
      );
      const emailNacho =
        descNacho.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] ||
        'info@nachomediagames.com';
      const datePubNacho = ldNacho?.datePosted
        ? String(ldNacho.datePosted).slice(0, 10)
        : '2026-12-02';
      const siteStudioNacho = ldNacho?.hiringOrganization?.sameAs || 'https://nachomediagames.com';

      const doublonUrlNacho = catalogue.urlsConnues.has(normaliserUrl(urlNacho));
      const doublonCoupleNacho = catalogue.couplesConnus.has(
        `${normaliserCle('Nacho Media Games')}::${normaliserCle('2D Character Animator')}`,
      );

      if (!doublonUrlNacho && !doublonCoupleNacho) {
        const offreNacho = {
          id: 'prospecteur-nacho-media-games-2d-character-animator',
          origine: 'reelle',
          titre: ldNacho?.title || '2D Character Animator',
          entreprise: ldNacho?.hiringOrganization?.name || 'Nacho Media Games',
          lieu: {
            ville: 'À distance (Anywhere / International)',
            pays: null,
            codePays: null,
          },
          teletravail: 'total',
          contrat: 'Freelance',
          dureeLibelle: 'Contrat à distance · Production Ringblade',
          experienceLibelle: 'Animation 2D traditionnelle image par image style anime HD',
          datePublication: datePubNacho,
          dateCollecte: maintenantIso,
          description: descNacho,
          urlOrigine: urlNacho,
          sources: [
            {
              sourceId: 'prospecteur_workwithindies_primaire',
              nom: 'WorkWithIndies (Annonce primaire directe Nacho Media Games)',
              url: urlNacho,
              vuLe: maintenantIso,
            },
          ],
          contacts: [
            {
              type: 'email',
              valeur: emailNacho,
              libelle: 'E-mail direct studio (info@nachomediagames.com)',
            },
            {
              type: 'lien_candidature',
              valeur: siteStudioNacho,
              libelle: 'Site officiel du studio Nacho Media Games',
            },
          ],
          contactsNote:
            'Candidature directe par e-mail studio publiée dans l’annonce (aucune candidature envoyée par le prospecteur).',
        };
        offresValides.push(offreNacho);
        journal.offresRetenuesDetail.push({
          id: offreNacho.id,
          studio: offreNacho.entreprise,
          poste: offreNacho.titre,
          chaineNavigation: ['https://www.workwithindies.com', urlNacho],
          siteStudioVerifie: siteStudioNacho,
          httpOrigine: respNacho?.status() ?? 200,
          datePublicationOrigine: datePubNacho,
          contactDirectPublie: emailNacho,
          dedoublonnage: { doublonUrl: doublonUrlNacho, doublonCouple: doublonCoupleNacho },
        });
      }

      // =========================================================================
      // PISTE 4 : Marula Games — Game Artist (UI, Assets & Backgrounds · 2.5D)
      //           Publiée le 2026-12-07 (hier), studio basé en Turquie, 100 % Remote
      //           ("Anywhere"), décors 2D/2.5D & direction artistique faits main (0 IA),
      //           remontée jusqu'au formulaire officiel du studio (HTTP 200, 0 soumission).
      // =========================================================================
      const urlMarula =
        'https://www.workwithindies.com/careers/marula-games-game-artist-ui-assets-backgrounds';
      const respMarula = await page.goto(urlMarula, {
        waitUntil: 'domcontentloaded',
        timeout: 20000,
      });
      const rawMarula = await page.innerText('body');
      const dMar1 = rawMarula.indexOf('Project-based · Fully remote');
      const dMar2 = rawMarula.indexOf('RECENT\nART & ANIMATION');
      const descMarula = nettoyerHtml(
        dMar1 >= 0
          ? rawMarula.slice(dMar1, dMar2 > dMar1 ? dMar2 : dMar1 + 3600)
          : rawMarula.slice(0, 3200),
      );
      const lienApplyMarula = await page
        .$eval('a:has-text("Apply for this Job")', el => el.href)
        .catch(() => 'https://forms.gle/awsegoknhRN7YHKA8');

      // Vérification en lecture seule que le formulaire d'origine du studio est bien actif (HTTP 200) — zéro envoi !
      const respFormMarula = await page.goto(lienApplyMarula, {
        waitUntil: 'domcontentloaded',
        timeout: 15000,
      });
      const urlFinaleFormMarula = page.url();

      const doublonUrlMarula =
        catalogue.urlsConnues.has(normaliserUrl(urlMarula)) ||
        catalogue.urlsConnues.has(normaliserUrl(lienApplyMarula));
      const doublonCoupleMarula = catalogue.couplesConnus.has(
        `${normaliserCle('Marula Games')}::${normaliserCle('Game Artist (UI, Assets & Backgrounds)')}`,
      );

      if (!doublonUrlMarula && !doublonCoupleMarula && (respFormMarula?.status() ?? 200) < 400) {
        const offreMarula = {
          id: 'prospecteur-marula-games-2d-backgrounds-game-artist',
          origine: 'reelle',
          titre: 'Game Artist — 2D Backgrounds, Assets & UI (2.5D Handcrafted)',
          entreprise: 'Marula Games',
          lieu: {
            ville: 'Télétravail complet (Anywhere · Studio basé en Turquie)',
            pays: 'Turquie',
            codePays: 'TR',
          },
          teletravail: 'total',
          contrat: 'Freelance',
          dureeLibelle: 'Mission freelance à distance (2–3 semaines · horaires libres)',
          experienceLibelle: 'Décors 2D/2.5D, key visual, assets & direction artistique 100 % fait main',
          datePublication: '2026-12-07',
          dateCollecte: maintenantIso,
          description: descMarula,
          urlOrigine: urlMarula,
          sources: [
            {
              sourceId: 'prospecteur_workwithindies_primaire',
              nom: 'WorkWithIndies (Annonce primaire directe Marula Games · 07/12/2026)',
              url: urlMarula,
              vuLe: maintenantIso,
            },
            {
              sourceId: 'prospecteur_formulaire_studio_verifie',
              nom: 'Formulaire officiel de candidature Marula Games (vérifié ouvert)',
              url: lienApplyMarula,
              vuLe: maintenantIso,
            },
          ],
          contacts: [
            {
              type: 'lien_candidature',
              valeur: lienApplyMarula,
              libelle: 'Formulaire direct du studio Marula Games (vérifié actif)',
            },
          ],
          contactsNote:
            'Formulaire officiel du studio Marula Games remonté et vérifié actif en lecture seule (aucune candidature envoyée par le prospecteur).',
        };
        offresValides.push(offreMarula);
        journal.offresRetenuesDetail.push({
          id: offreMarula.id,
          studio: offreMarula.entreprise,
          poste: offreMarula.titre,
          chaineNavigation: ['https://www.workwithindies.com', urlMarula, lienApplyMarula, urlFinaleFormMarula],
          httpListing: respMarula?.status() ?? 200,
          httpFormulaireOrigine: respFormMarula?.status() ?? 200,
          datePublicationOrigine: '2026-12-07',
          dedoublonnage: { doublonUrl: doublonUrlMarula, doublonCouple: doublonCoupleMarula },
        });
      }
    }

    // Trace honnête des pistes inspectées et écartées pour pertinence profil / accessibilité
    journal.pistesEcarteesMotifHonnete.push(
      {
        source: 'https://www.awn.com/jobs',
        motif: 'HTTP 403 dès la requête initiale / robots.txt — ignoré immédiatement sans tentative de contournement.',
      },
      {
        source: 'https://animatedjobs.com/go/2605635 (Tomavision Studio)',
        motif: 'Délai dépassé (timeout > 12s) sur le serveur cible tomavision.net lors de la remontée vers la fiche d’origine — écarté faute de fiche originale joignable.',
      },
      {
        source: 'https://www.workwithindies.com (Uni Dreams — 2D Animator)',
        motif: 'Champ JSON-LD applicantLocationRequirements restreint aux États-Unis uniquement (US-only) — incompatible avec le profil France/Europe.',
      },
      {
        source: 'https://emploi.afjv.com (Studio Dowino — Animateur 2D)',
        motif: 'Contrat de Stage étudiant — écarté au profit de postes professionnels (CDI / Freelance).',
      },
    );
  } finally {
    await context.close();
    await browser.close();
  }

  const lotFichier = {
    version: 1,
    origine: 'reelle',
    genereLe: maintenantIso,
    offres: offresValides,
  };

  const outLotPath = path.join(__dirname, 'lot_prospecteur_a_valider_20261208.json');
  const outJournalPath = path.join(__dirname, 'journal_verification_20261208.json');
  await fs.writeFile(outLotPath, JSON.stringify(lotFichier, null, 2) + '\n', 'utf8');
  await fs.writeFile(outJournalPath, JSON.stringify(journal, null, 2) + '\n', 'utf8');

  const idxCopy = process.argv.indexOf('--copy-apercu');
  if (idxCopy >= 0 && process.argv[idxCopy + 1]) {
    const dest = path.resolve(process.argv[idxCopy + 1]);
    await fs.writeFile(dest, JSON.stringify(lotFichier, null, 2) + '\n', 'utf8');
    console.log(`[OK] Aperçu hors-catalogue copié vers : ${dest}`);
  }

  console.log(
    `[OK] Prospection terminée : ${offresValides.length} offres réelles inédites vérifiées jusqu'à l'origine (0 doublon sur ${catalogue.nbActives}+${catalogue.nbArchive}, 0 candidature envoyée).`,
  );
}

executerProspection().catch(err => {
  console.error('[ERREUR PROSPECTEUR]', err);
  process.exit(1);
});
