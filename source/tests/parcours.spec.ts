import { test, expect } from '@playwright/test';

// JOA-013 : mêmes garanties métier, appliquées aux deux entrées unifiées.
test('Filtres, feuille de score et provenance sans exemples', async ({page})=>{
  await page.goto('/#offres');
  await expect(page.locator('.offer-panel')).toHaveCount(12);
  await expect(page.locator('.offer-panel .sample-label')).toHaveCount(12);
  await page.getByRole('searchbox',{name:'Rechercher',exact:true}).fill('Moho');
  await expect(page.locator('.offer-panel')).toHaveCount(1);
  await page.getByRole('link',{name:/Comprendre le score/}).click();
  await expect(page.getByRole('heading',{name:'Pourquoi ce score ?'})).toBeVisible();
  await expect(page.locator('.exposure article')).toHaveCount(5);
  await expect(page.getByRole('link',{name:'Voir l’annonce',exact:true})).toHaveCount(0);
  await page.getByRole('link',{name:'Retour aux offres',exact:true}).click();
  await page.locator('.advanced > summary').click();
  await page.getByRole('button',{name:'Réinitialiser'}).click();
  await page.getByLabel('Provenance',{exact:true}).selectOption('reelle');
  await expect(page.getByRole('heading',{name:'Aucune offre dans cette sélection'})).toBeVisible();
});

test('Import, contact publié, statut persistant, doublon refusé et aucun réseau externe',async({page,baseURL})=>{
  const externes:string[]=[];
  page.on('request',r=>{if(!r.url().startsWith(baseURL!)&&!r.url().startsWith('data:'))externes.push(r.url());});
  const remplir=async()=>{
    await page.getByLabel('Lien de l’annonce').fill('https://studio.invalid/jobs/qa');
    await page.getByLabel('Intitulé du poste').fill('Animatrice 2D cut-out QA');
    await page.getByLabel('Studio ou entreprise').fill('Studio QA');
    await page.getByLabel('Texte complet de l’annonce').fill('Animation cut-out sous Toon Boom Harmony à Paris. CDD. Contact publié : qa@example.invalid. Pas de télétravail.');
    await page.getByRole('button',{name:'Analyser le texte'}).click();
  };
  await page.goto('/#ajouter');await remplir();
  await page.getByRole('button',{name:'Enregistrer l’annonce localement'}).click();
  await expect(page.getByRole('heading',{name:'Votre suivi local'})).toBeVisible();
  await page.getByLabel('Statut de l’offre').selectOption('postule');
  await page.reload();await expect(page.getByLabel('Statut de l’offre')).toHaveValue('postule');
  await expect(page.locator('.contacts-list strong').first()).toHaveText('qa@example.invalid');
  await page.locator('header .add-link').click();await remplir();
  await page.getByRole('button',{name:'Enregistrer l’annonce localement'}).click();
  await expect(page.getByRole('alert')).toContainText('déjà présente');
  await page.goto('/constellation.html#offres');
  await expect(page.locator('.offer-panel')).toHaveCount(13);
  expect(externes).toEqual([]);
});

test('Données invalides : erreur visible et exemples utilisables',async({page})=>{
  await page.route('**/data/offres.json',r=>r.fulfill({contentType:'application/json',body:'{"cassé":true}'}));
  await page.goto('/#offres');await expect(page.getByRole('alert')).toContainText('invalide');
  await expect(page.locator('.offer-panel')).toHaveCount(12);
});

test('Clavier, lien d’évitement et mode réduit',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Aller au contenu'})).toBeFocused();
  await page.keyboard.press('Enter');await expect(page.getByRole('heading',{level:1})).toBeFocused();
  await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Explorer les opportunités'})).toBeFocused();
});

test('La planète filtre les métiers et permet de revenir à toutes les offres',async({page})=>{
  await page.goto('/');
  const mapping=page.locator('.orbit-offer').filter({hasText:'Vidéo mapping'});
  await mapping.click();await expect(mapping).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.offer-panel')).toHaveCount(3);
  await mapping.click();await expect(mapping).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('.offer-panel')).toHaveCount(5);
});
