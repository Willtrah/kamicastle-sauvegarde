// Recette du build de la branche, sans publier ni envoyer de formulaire.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
const racine=path.resolve('../verif-essai/dist');
assert(fs.existsSync(path.join(racine,'index.html')), 'Le build de la branche doit exister avant la recette.');
fs.mkdirSync('captures',{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const serveur=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const fichier=path.resolve(racine,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!fichier.startsWith(racine+path.sep)||fichier.endsWith('.php')){res.writeHead(404);res.end();return;}try{res.setHeader('Content-Type',mime[path.extname(fichier)]||'application/octet-stream');res.end(fs.readFileSync(fichier));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>serveur.listen(8765,'127.0.0.1',r));
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const report={build:fs.readFileSync('../verif-essai/build.txt','utf8').slice(-3000),pages:[],checks:[],erreurs:[]};
const save=()=>fs.writeFileSync('captures/recette.json',JSON.stringify(report,null,2));
const routes=[['accueil','#today'],['offres','#offres'],['atelier','#atelier'],['profil','#profil'],['contacts','#contacts'],['chambre','#chambre'],['sources','#sources'],['ajouter','#ajouter'],['table','#atelier/table'],['commissions','#atelier/commissions'],['apropos','#atelier/apropos'],['constellation','constellation.html']];
async function capture(page,nom,full=false){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'captures/'+nom+'.jpg',type:'jpeg',quality:83,fullPage:full,timeout:20000});}
async function measure(page,nom){const m=await page.evaluate(()=>({debordement:document.documentElement.scrollWidth>innerWidth,largeur:innerWidth,titre:document.querySelector('h1')?.textContent,imagesManquantes:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')),ciblesCourtes:[...document.querySelectorAll('button,a,summary,input:not([type="checkbox"]):not([type="range"]),select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&(r.height<43||r.width<43)}).map(e=>({texte:(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,60),classe:e.className,largeur:Math.round(e.getBoundingClientRect().width),hauteur:Math.round(e.getBoundingClientRect().height)}))}));report.pages.push({nom,...m});save();}
try{
 for(const [format,width,height] of [['bureau',1440,1000],['mobile',390,844]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:format==='mobile',deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.addInitScript(()=>{localStorage.setItem('kami-sound-v1','off');localStorage.setItem('kami-cosmos-v5','dark');});
  await context.route('**/*.php*',async route=>{if(route.request().method()!=='GET'){await route.fulfill({status:403,contentType:'application/json',body:'{"error":"Écriture désactivée pendant la recette"}'});return;}try{const u=new URL(route.request().url());const response=await route.fetch({url:'https://kamicastle.art'+u.pathname+u.search,timeout:12000});await route.fulfill({response});}catch{await route.fulfill({status:503,contentType:'application/json',body:'{}'});}});
  const page=await context.newPage();page.setDefaultTimeout(12000);page.on('pageerror',e=>{report.erreurs.push({format,message:e.message});save();});
  for(const [nom,route] of routes){try{await page.goto('http://127.0.0.1:8765/'+route,{waitUntil:'domcontentloaded'});await page.waitForTimeout(1000);await page.evaluate(()=>window.scrollTo(0,0));await capture(page,format+'-'+nom);await measure(page,format+'-'+nom);
   if(nom==='accueil'){await capture(page,format+'-accueil-entier',true);}
   if(nom==='table'){await page.locator('.atelier-onglets').scrollIntoViewIfNeeded();await capture(page,format+'-table-outils');}
  }catch(e){report.erreurs.push({format,page:nom,message:e.message});save();}}
  try{
   await page.goto('http://127.0.0.1:8765/#today');await page.waitForTimeout(700);
   await page.locator('.ambiance-menu summary').click();assert.equal(await page.locator('.ambiance-menu').getAttribute('open'),'');
   await capture(page,format+'-ambiance');
   await page.getByRole('switch',{name:/Papier clair/}).click();await page.locator('.ambiance-menu summary').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
   for(const [nom,route] of [['accueil','#today'],['offres','#offres'],['atelier','#atelier']]){await page.goto('http://127.0.0.1:8765/'+route);await page.waitForTimeout(500);await page.evaluate(()=>window.scrollTo(0,0));await capture(page,format+'-'+nom+'-clair');await measure(page,format+'-'+nom+'-clair');}
   await page.goto('http://127.0.0.1:8765/#today');await page.locator('.ambiance-menu summary').click();await page.getByRole('switch',{name:/Papier clair/}).click();await page.getByRole('switch',{name:/Mode Nexus/}).click();await page.locator('.ambiance-menu summary').click();await page.waitForTimeout(2000);assert.equal(await page.locator('html').getAttribute('data-nexus'),'true');await capture(page,format+'-nexus');await measure(page,format+'-nexus');
   await page.locator('.ambiance-menu summary').click();await page.getByRole('switch',{name:/Dimension de Glace/}).click();await page.locator('.ambiance-menu summary').click();await page.waitForTimeout(2000);assert.equal(await page.locator('html').getAttribute('data-ice'),'true');await capture(page,format+'-glace');await measure(page,format+'-glace');
   await page.locator('.ambiance-menu summary').click();await page.getByRole('switch',{name:/Dimension de Glace/}).click();await page.locator('.ambiance-menu summary').click();
   const story=page.locator('.story-medallion').first();await story.click();assert.equal(await story.getAttribute('aria-pressed'),'true');await story.click();assert.equal(await story.getAttribute('aria-pressed'),'false');
   const search=page.getByRole('searchbox',{name:'Rechercher un studio, poste ou logiciel'});await search.fill('zzzzzz-audit-introuvable');assert.equal(await page.locator('.offers .offer-panel').count(),0);await page.getByRole('button',{name:'Tout afficher',exact:true}).click();assert((await page.locator('.offers .offer-panel').count())>0);
   const link=page.locator('.constellation-hud-pill').first();if(await link.count()){await link.click();await page.waitForTimeout(500);assert((await page.locator('.detail-summary').count())>0);await page.evaluate(()=>window.scrollTo(0,0));await capture(page,format+'-detail');await measure(page,format+'-detail');}
   report.checks.push({format,menu:true,themes:true,nexus:true,glace:true,filtres:true,recherche:true,detail:true});
  }catch(e){report.erreurs.push({format,parcours:true,message:e.message});}
  if(format==='mobile'){for(const w of [320,360,768]){await page.setViewportSize({width:w,height:844});await page.goto('http://127.0.0.1:8765/#today');await page.waitForTimeout(500);await page.evaluate(()=>window.scrollTo(0,0));await measure(page,'largeur-'+w);await capture(page,'largeur-'+w);}}
  await context.close();save();
 }
}finally{save();await browser.close();await new Promise(r=>serveur.close(r));}
if(report.erreurs.length||report.pages.some(p=>p.debordement||p.imagesManquantes.length))process.exitCode=1;
