import { chromium } from 'file:///C:/Users/jawad/Documents/joanna-albert-site/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
const out='C:/Users/jawad/Documents/Playground/SITE_JOANNA/06_CONTROLES/JOA_015_NEXUS/audit';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const findings=[];
for(const mobile of [false,true]) for(const dark of [true,false]) {
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.addInitScript(d=>{localStorage.setItem('kami-cosmos-v5',d?'dark':'light');localStorage.setItem('kami-ice-v1','false');localStorage.setItem('kami-nexus-v1','false');},dark);
 const page=await context.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5193/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 const stem=`${mobile?'mobile':'desktop'}-${dark?'dark':'light'}`;
 await page.screenshot({path:`${out}/${stem}.png`,fullPage:true});
 findings.push({stem,errors,metrics:await page.evaluate(()=>({width:innerWidth,docWidth:document.documentElement.scrollWidth,h1:document.querySelector('h1')?.innerText,cards:[...document.querySelectorAll('.offer-panel')].map(e=>({top:e.getBoundingClientRect().top,height:e.getBoundingClientRect().height})),buttons:[...document.querySelectorAll('button,a,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&(r.width<44||r.height<44)}).map(e=>({text:e.textContent?.trim().slice(0,80),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})),animations:[...document.getAnimations()].filter(a=>a.playState==='running').map(a=>({name:a.animationName,target:a.effect?.target?.className}))}))});
 if(dark) {await page.getByRole('button',{name:'Planète Orbitale',exact:false}).click();await page.screenshot({path:`${out}/${stem}-planet.png`,fullPage:false});await page.goto('http://127.0.0.1:5193/#atelier');await page.screenshot({path:`${out}/${stem}-atelier.png`,fullPage:false});}
 await context.close();
}
await fs.writeFile(`${out}/metrics.json`,JSON.stringify(findings,null,2));await browser.close();console.log(JSON.stringify(findings,null,2));
