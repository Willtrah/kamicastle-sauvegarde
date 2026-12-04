import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const out=new URL('../design/captures/application/',import.meta.url);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const mesures=[];
try {
  for(const taille of [{nom:'mobile',width:390,height:844},{nom:'ordinateur',width:1440,height:900}]) {
    for(const theme of ['light','dark']) {
      const context=await browser.newContext({viewport:{width:taille.width,height:taille.height},colorScheme:theme,reducedMotion:'reduce'});
      await context.addInitScript(t=>{localStorage.setItem('kami-theme',t);},theme);
      const page=await context.newPage();const erreurs=[],externes=[];
      page.on('pageerror',e=>erreurs.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:5173'))externes.push(r.url());});
      for(const route of ['today','offres','offre/exemple-3','contacts','profil','ajouter','sources']) {
        await page.goto(`http://127.0.0.1:5173/#${route}`);await page.getByText('Mode démonstration',{exact:true}).waitFor();await page.evaluate(()=>document.fonts.ready);
        const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
        const dimensions=await page.evaluate(()=>({largeur:innerWidth,contenu:document.documentElement.scrollWidth,cibles:[...document.querySelectorAll('button,a,input,select,textarea,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&!e.classList.contains('skip');}).map(e=>{const r=e.getBoundingClientRect();return{nom:(e.textContent||e.getAttribute('aria-label')||e.tagName).trim().slice(0,70),w:r.width,h:r.height};}).filter(r=>r.w<44||r.h<44)}));
        const fichier=`${taille.nom}-${theme}-${route.replaceAll('/','-')}.png`;
        await page.screenshot({path:new URL(fichier,out).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:false});
        mesures.push({taille,theme,route,fichier,dimensions,accessibilite:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,message:n.failureSummary}))})),erreurs:[...erreurs],ressourcesExternes:[...new Set(externes)]});
        if(route==='offres'){
          await page.locator('.offer-panel').first().scrollIntoViewIfNeeded();
          const liste=`${taille.nom}-${theme}-offres-liste.png`;
          await page.screenshot({path:new URL(liste,out).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:false});
        }
      }
      await context.close();
    }
  }
} finally {await browser.close();}
await writeFile(new URL('mesures.json',out),JSON.stringify({date:new Date().toISOString(),mesures},null,2));
const problemes=mesures.filter(m=>m.accessibilite.length||m.erreurs.length||m.dimensions.contenu>m.dimensions.largeur||m.dimensions.cibles.length||m.ressourcesExternes.length);
console.log(JSON.stringify({captures:mesures.length+4,combinaisonsAuditees:mesures.length,problemes:problemes.map(m=>({route:m.route,taille:m.taille.nom,theme:m.theme,axe:m.accessibilite.map(v=>v.id),dimensions:m.dimensions,erreurs:m.erreurs}))},null,2));
if(problemes.length) process.exitCode=1;
