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

try {
 for(const width of [320,360,390,430,1440]) {
  const context=await browser.newContext({viewport:{width,height:844},hasTouch:width<700,reducedMotion:'reduce'});
  await context.addInitScript(()=>{localStorage.setItem('kami-sound-v1','off');localStorage.setItem('kami-cosmos-v5','dark');});
  await context.route('**/*.php*',route=>route.fulfill({status:503,contentType:'application/json',body:'{}'}));
  const page=await context.newPage(); page.on('pageerror',e=>report.erreurs.push({width,message:e.message}));
  await page.goto('http://127.0.0.1:8765/#today',{waitUntil:'networkidle'});
  await page.evaluate(()=>window.scrollTo(0,0));
  await capture(page,'m01-'+width);
  await measure(page,'m01-'+width);
  const d=await page.evaluate(()=>{const dashboard=document.querySelector('.hero-outils'),hero=document.querySelector('.hero'),stats=document.querySelector('.day-sheet');return {largeur:innerWidth,hautTableau:dashboard.getBoundingClientRect().top,basIndicateurs:stats.getBoundingClientRect().bottom,hautPresentation:hero.getBoundingClientRect().top,hauteurEcran:innerHeight,ordreDOM:!!(dashboard.compareDocumentPosition(hero)&Node.DOCUMENT_POSITION_FOLLOWING)};});
  report.checks.push({mission:'M01',...d}); save();
  assert(d.ordreDOM && d.hautTableau<d.hautPresentation,'Tableau avant présentation');
  assert(d.basIndicateurs<d.hauteurEcran,'Indicateurs visibles au premier écran');
  if(width===390) {
   await page.locator('.ambiance-menu summary').click();
   await page.getByRole('switch',{name:/Papier clair/}).click();
   await page.locator('.ambiance-menu summary').click();
   await capture(page,'m01-390-clair');await measure(page,'m01-390-clair');
   await page.locator('.ambiance-menu summary').click();
   await page.getByRole('switch',{name:/Papier clair/}).click();
   await page.getByRole('switch',{name:/Mode Nexus/}).click();
   await page.locator('.ambiance-menu summary').click();
   await capture(page,'m01-390-nexus');await measure(page,'m01-390-nexus');
   await page.locator('.ambiance-menu summary').click();
   await page.getByRole('switch',{name:/Dimension de Glace/}).click();
   await page.locator('.ambiance-menu summary').click();
   await capture(page,'m01-390-glace');await measure(page,'m01-390-glace');
  }
  await context.close();
 }
} catch(e) { report.erreurs.push({message:e.message}); }
finally {save();await browser.close();await new Promise(r=>serveur.close(r));}
if(report.erreurs.length||report.pages.some(p=>p.debordement||p.imagesManquantes.length))process.exitCode=1;
