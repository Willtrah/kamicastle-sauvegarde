import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { chromium } from '@playwright/test';
import { mkdir,writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const out=new URL('../design/captures/application/lighthouse/',import.meta.url);
await mkdir(out,{recursive:true});await mkdir(new URL('../tmp/lighthouse-profile/',import.meta.url),{recursive:true});
const resultats=[];
for(const theme of ['light','dark'])for(const route of ['today','offres']) {
  const profile=new URL(`../tmp/lighthouse-${theme}-${route}-${Date.now()}/`,import.meta.url);await mkdir(profile,{recursive:true});
  const chrome=await launch({chromePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',userDataDir:fileURLToPath(profile),chromeFlags:['--headless=new','--disable-gpu','--no-first-run']});
  let browser;
  try {
    browser=await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
    const page=await browser.contexts()[0].newPage();await page.goto('http://127.0.0.1:4173/');await page.evaluate(t=>localStorage.setItem('kami-theme',t),theme);
    const result=await lighthouse(`http://127.0.0.1:4173/#${route}`,{port:chrome.port,output:['html','json'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices'],disableStorageReset:true,formFactor:'mobile',screenEmulation:{mobile:true,width:390,height:844,deviceScaleFactor:1,disabled:false}});
    await writeFile(new URL(`${theme}-${route}.html`,out),result.report[0]);await writeFile(new URL(`${theme}-${route}.json`,out),result.report[1]);
    const r={theme,route,performance:result.lhr.categories.performance.score*100,accessibilite:result.lhr.categories.accessibility.score*100,bonnesPratiques:result.lhr.categories['best-practices'].score*100,cls:result.lhr.audits['cumulative-layout-shift'].numericValue,lcp:result.lhr.audits['largest-contentful-paint'].numericValue};resultats.push(r);console.log(JSON.stringify(r));
  } finally {if(browser)await browser.close();await chrome.kill();}
}
await writeFile(new URL('resume.json',out),JSON.stringify({date:new Date().toISOString(),resultats},null,2));
if(resultats.some(r=>r.performance<95||r.accessibilite!==100||r.bonnesPratiques<95||r.cls>=.05))process.exitCode=1;
