import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(new URL('../package.json',import.meta.url));
const {chromium}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
const base=process.env.KAMI_QA_URL||'http://127.0.0.1:5193';
const out=process.env.KAMI_QA_OUT||'design/captures/observatoire';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={date:new Date().toISOString(),browser:browser.version(),pages:[],parcours:[],erreurs:[],externes:[]};
const watch=page=>{page.on('pageerror',e=>report.erreurs.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))report.externes.push(r.url());});};
try{
 for(const width of [1440,390])for(const theme of ['dark','light']){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900},deviceScaleFactor:1,isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'});
  await context.addInitScript(theme=>localStorage.setItem('kami-theme',theme),theme);
  const page=await context.newPage();watch(page);
  for(const route of ['today','offres','detail','contacts','profil','ajouter','sources']){
   await page.goto(`${base}/#${route==='detail'?'offres':route}`,{waitUntil:'networkidle'});
   await page.evaluate(()=>document.fonts.ready);
   if(route==='detail'){await page.locator('.offer-panel h3 a').first().click();await page.getByRole('heading',{name:'Pourquoi ce score ?'}).waitFor();}
   await page.screenshot({path:`${out}/${width}-${theme}-${route}.png`,fullPage:true});
   const metrics=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,smallTargets:[...document.querySelectorAll('a,button,input,select,textarea,summary')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&(r.width<43.5||r.height<43.5)&&getComputedStyle(el).visibility!=='hidden'&&!el.classList.contains('skip');}).map(el=>({tag:el.tagName,text:el.textContent.trim().slice(0,55),width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})),renderer:document.querySelector('.observatory')?.getAttribute('data-render')}));
   const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
   report.pages.push({width,theme,route,...metrics,axe:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
   console.log(`${width} ${theme} ${route}: overflow=${metrics.overflow}, axe=${axe.violations.length}, cibles=${metrics.smallTargets.length}`);
  }
  await context.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900}});watch(page);
 await page.goto(`${base}/#offres`,{waitUntil:'networkidle'});
 assert.equal(await page.locator('.offer-panel').count(),12);
 await page.getByRole('searchbox',{name:'Rechercher',exact:true}).fill('Moho');assert.equal(await page.locator('.offer-panel').count(),1);
 await page.locator('.open-offer').first().click();await page.getByRole('heading',{name:'Pourquoi ce score ?'}).waitFor();assert.equal(await page.locator('.exposure article').count(),5);assert.equal(await page.getByRole('link',{name:'Voir l’annonce',exact:true}).count(),0);
 await page.getByRole('link',{name:'Retour aux offres',exact:true}).click();await page.getByRole('searchbox',{name:'Rechercher',exact:true}).fill('');
 await page.getByRole('button',{name:'Garder dans ma sélection'}).first().click();await page.getByRole('button',{name:/Ma sélection/}).click();assert.equal(await page.locator('.offer-panel').count(),1);
 await page.reload();await page.getByRole('button',{name:/Ma sélection/}).click();assert.equal(await page.locator('.offer-panel').count(),1);report.parcours.push('recherche, détail 5 critères, exemple sans lien réel, sélection persistante');
 await page.getByRole('button',{name:'Retirer de ma sélection'}).click();await page.getByRole('heading',{name:'Aucune offre dans cette sélection'}).waitFor();report.parcours.push('sélection vide et suppression');
 const fill=async()=>{await page.goto(`${base}/#ajouter`);await page.getByLabel('Lien de l’annonce').fill('https://studio.invalid/jobs/qa-observatoire');await page.getByLabel('Intitulé du poste').fill('Animatrice 2D cut-out QA');await page.getByLabel('Studio ou entreprise').fill('Studio QA');await page.getByLabel('Texte complet de l’annonce').fill('Animation cut-out sous Toon Boom Harmony à Paris. CDD. Contact publié : qa@example.invalid. Pas de télétravail.');await page.getByRole('button',{name:'Analyser le texte'}).click();};
 await fill();await page.getByRole('button',{name:'Enregistrer l’annonce localement'}).click();await page.getByRole('heading',{name:'Votre suivi local'}).waitFor();await page.getByLabel('Statut de l’offre').selectOption('postule');await page.reload();assert.equal(await page.getByLabel('Statut de l’offre').inputValue(),'postule');assert.equal(await page.locator('.contacts-list strong').first().textContent(),'qa@example.invalid');
 await fill();await page.getByRole('button',{name:'Enregistrer l’annonce localement'}).click();assert.match(await page.getByRole('alert').textContent(),/déjà présente/);report.parcours.push('import, contact publié, statut persistant, doublon refusé');
 await page.goto(`${base}/#today`);await page.reload();await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').textContent(),'Aller au contenu');await page.keyboard.press('Enter');assert.equal(await page.locator(':focus').evaluate(e=>e.tagName),'H1');report.parcours.push('lien d’évitement clavier');
 await page.locator('.orbit-offer').filter({hasText:'Vidéo mapping'}).click();assert.equal(await page.locator('.offer-panel').count(),3);assert.equal(await page.locator('.orbit-offer[aria-pressed=true]').count(),1);await page.locator('.orbit-offer[aria-pressed=true]').click();assert.equal(await page.locator('.offer-panel').count(),5);report.parcours.push('planète : catégories filtrantes et retour à toutes les offres');
 await page.goto(`${base}/constellation.html#offres`);assert.equal(await page.locator('.offer-panel').count(),13);report.parcours.push('seconde entrée et stockage partagé');
 await page.close();
 const motion=await browser.newPage({viewport:{width:1440,height:900}});watch(motion);
 await motion.addInitScript(()=>{window.__frames=0;const draw=WebGLRenderingContext.prototype.drawArrays;WebGLRenderingContext.prototype.drawArrays=function(...args){window.__frames++;return draw.apply(this,args);};});
 await motion.goto(base,{waitUntil:'networkidle'});await motion.waitForTimeout(500);const moving=await motion.evaluate(()=>window.__frames);await motion.waitForTimeout(400);assert.ok(await motion.evaluate(()=>window.__frames)>moving);
 await motion.getByRole('button',{name:'Mettre la scène en pause'}).click();await motion.waitForTimeout(150);const paused=await motion.evaluate(()=>window.__frames);await motion.waitForTimeout(400);assert.equal(await motion.evaluate(()=>window.__frames),paused);
 await motion.getByRole('button',{name:'Animer la scène'}).click();await motion.emulateMedia({reducedMotion:'reduce'});await motion.waitForTimeout(150);const reduced=await motion.evaluate(()=>window.__frames);await motion.waitForTimeout(400);assert.equal(await motion.evaluate(()=>window.__frames),reduced);
 await motion.emulateMedia({reducedMotion:'no-preference'});await motion.locator('.site-footer').scrollIntoViewIfNeeded();await motion.waitForTimeout(200);const offscreen=await motion.evaluate(()=>window.__frames);await motion.waitForTimeout(400);assert.equal(await motion.evaluate(()=>window.__frames),offscreen);report.parcours.push('WebGL animé, pause, reduced-motion à chaud, arrêt hors écran');await motion.close();
 const fallback=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});watch(fallback);
 await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return /webgl/.test(kind)?null:get.call(this,kind,...args);};});
 await fallback.goto(base,{waitUntil:'networkidle'});assert.equal(await fallback.locator('.observatory').getAttribute('data-render'),'fallback');assert.equal(await fallback.locator('.offer-panel').count(),5);await fallback.screenshot({path:`${out}/390-webgl-indisponible.png`,fullPage:true});report.parcours.push('WebGL indisponible : repli et offres utilisables');await fallback.close();
 const errors=await browser.newPage();watch(errors);await errors.route('**/data/offres.json',r=>r.fulfill({contentType:'application/json',body:'{"invalide":true}'}));await errors.goto(`${base}/#offres`,{waitUntil:'networkidle'});assert.match(await errors.getByRole('alert').textContent(),/invalide/);assert.equal(await errors.locator('.offer-panel').count(),12);report.parcours.push('fichier de données invalide : erreur et repli');await errors.close();
 const storage=await browser.newPage();watch(storage);await storage.addInitScript(()=>localStorage.setItem('kami-local-v1','{"invalide":true}'));await storage.goto(`${base}/#offres`,{waitUntil:'networkidle'});assert.match(await storage.getByRole('alert').textContent(),/illisibles/);await storage.getByRole('button',{name:'Garder dans ma sélection'}).first().click();assert.match(await storage.getByRole('status').textContent(),/bloqué/);assert.equal(await storage.evaluate(()=>localStorage.getItem('kami-local-v1')),'{"invalide":true}');report.parcours.push('stockage invalide préservé, enregistrement bloqué');await storage.close();
}catch(e){report.echec=String(e);console.error(e);process.exitCode=1;}finally{
 await writeFile(`${out}/mesures.json`,JSON.stringify(report,null,2));await browser.close();
}
if(report.pages.some(p=>p.overflow||p.axe.length||p.smallTargets.length)||report.erreurs.length||report.externes.length){process.exitCode=1;console.error('Anomalies à corriger : voir mesures.json');}
console.log(`Recette : ${report.pages.length} pages, ${report.parcours.length} parcours, ${report.erreurs.length} erreurs, ${report.externes.length} requêtes externes.`);
