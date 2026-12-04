import { chromium } from 'file:///C:/Users/jawad/Documents/joanna-albert-site/node_modules/playwright/index.mjs';
import AxeBuilder from 'file:///C:/Users/jawad/Documents/joanna-albert-site/node_modules/@axe-core/playwright/dist/index.mjs';
import fs from 'node:fs/promises';
const out='C:/Users/jawad/Documents/Playground/SITE_JOANNA/06_CONTROLES/JOA_015_NEXUS/audit';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});const results=[];
for(const dark of [true,false]) {
const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
await c.addInitScript(d=>{localStorage.setItem('kami-cosmos-v5',d?'dark':'light');localStorage.setItem('kami-ice-v1','false');localStorage.setItem('kami-nexus-v1','false');},dark);
const p=await c.newPage();await p.goto('http://127.0.0.1:5193/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${out}/mobile-${dark?'dark':'light'}-viewport.png`});
const r=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa']).analyze();results.push({dark,violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});await c.close();
}await fs.writeFile(`${out}/axe.json`,JSON.stringify(results,null,2));await b.close();console.log(JSON.stringify(results,null,2));
