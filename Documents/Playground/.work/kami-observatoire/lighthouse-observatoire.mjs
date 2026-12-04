/** Audit du build local. Aucun résultat historique n'est écrasé.
 * KAMI_QA_URL / KAMI_QA_OUT permettent de changer la destination de recette. */
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const base=process.env.KAMI_QA_URL||'http://127.0.0.1:5194';
const out=resolve(process.env.KAMI_QA_OUT||'design/captures/observatoire','lighthouse');
await mkdir(out,{recursive:true});
const resultats=[];
for(const theme of ['dark','light'])for(const route of ['today','offres']){
  const profile=resolve('tmp',`lighthouse-observatoire-${theme}-${route}-${Date.now()}`);
  await mkdir(profile,{recursive:true});
  const chrome=await launch({chromePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',userDataDir:profile,chromeFlags:['--headless=new','--no-first-run']});
  let browser;
  try{
    browser=await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
    const page=await browser.contexts()[0].newPage();await page.goto(base);
    await page.evaluate(t=>localStorage.setItem('kami-theme',t),theme);
    const result=await lighthouse(`${base}/#${route}`,{port:chrome.port,output:['html','json'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices'],disableStorageReset:true,formFactor:'mobile',screenEmulation:{mobile:true,width:390,height:844,deviceScaleFactor:1,disabled:false}});
    await writeFile(`${out}/${theme}-${route}.html`,result.report[0]);
    await writeFile(`${out}/${theme}-${route}.json`,result.report[1]);
    const r={theme,route,performance:result.lhr.categories.performance.score*100,accessibilite:result.lhr.categories.accessibility.score*100,bonnesPratiques:result.lhr.categories['best-practices'].score*100,cls:result.lhr.audits['cumulative-layout-shift'].numericValue,lcp:result.lhr.audits['largest-contentful-paint'].numericValue};
    resultats.push(r);console.log(JSON.stringify(r));
  }finally{if(browser)await browser.close();await chrome.kill();}
}
await writeFile(`${out}/resume.json`,JSON.stringify({date:new Date().toISOString(),resultats},null,2));
if(resultats.some(r=>r.performance<95||r.accessibilite!==100||r.bonnesPratiques<95||r.cls>=.05))process.exitCode=1;
