import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.KAMI_QA_URL||'http://127.0.0.1:5193';
const out=process.env.KAMI_QA_OUT||'design/captures/glace';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const report={date:new Date().toISOString(),browser:browser.version(),scenarios:[],errors:[]};
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,deviceScaleFactor:1});
  page.on('pageerror',e=>report.errors.push(String(e)));
  await page.addInitScript(()=>{
    localStorage.removeItem('kami-ice-v1');
    window.__ice={draws:0,gradients:0,delays:[],frequencies:[],gains:[],contexts:0};
    const p=CanvasRenderingContext2D.prototype;
    for(const method of ['drawImage','clearRect','createLinearGradient','createRadialGradient']){
      const original=p[method];p[method]=function(...args){if(this.canvas.dataset?.frost==='dendrites')window.__ice[method.startsWith('create')?'gradients':'draws']++;return original.apply(this,args);};
    }
    const a=AudioContext.prototype;
    const delay=a.createDelay;a.createDelay=function(...args){const node=delay.apply(this,args);window.__ice.delays.push(node);return node;};
    const gain=a.createGain;a.createGain=function(...args){const node=gain.apply(this,args),ramp=node.gain.linearRampToValueAtTime.bind(node.gain);node.gain.linearRampToValueAtTime=(value,time)=>{window.__ice.gains.push(value);return ramp(value,time);};return node;};
    const osc=a.createOscillator;a.createOscillator=function(...args){const node=osc.apply(this,args),set=node.frequency.setValueAtTime.bind(node.frequency),ramp=node.frequency.exponentialRampToValueAtTime.bind(node.frequency);node.frequency.setValueAtTime=(value,time)=>{window.__ice.frequencies.push({value,kind:'set',time});return set(value,time);};node.frequency.exponentialRampToValueAtTime=(value,time)=>{window.__ice.frequencies.push({value,kind:'ramp',time});return ramp(value,time);};return node;};
  });
  await page.clock.install({time:new Date('2030-01-01T00:00:00Z')});await page.clock.pauseAt(new Date('2030-01-01T00:00:01Z'));
  await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.clock.runFor(64);
  const freeze=page.locator('.ice-mode-btn');await freeze.waitFor();
  await page.screenshot({path:`${out}/${width}-cosmos.png`});
  await freeze.click({force:true});await page.clock.runFor(300);await page.screenshot({path:`${out}/${width}-gel-0300.png`});
  await page.clock.runFor(450);await page.screenshot({path:`${out}/${width}-gel-0750.png`});
  await page.clock.runFor(470);await page.screenshot({path:`${out}/${width}-gel-1220.png`});
  await page.clock.runFor(430);await page.screenshot({path:`${out}/${width}-gel-1650.png`});
  const peak=await page.locator('[data-frost=dendrites]').evaluate(c=>{const ctx=c.getContext('2d'),data=ctx.getImageData(0,0,c.width,c.height).data;let occupied=0;for(let i=3;i<data.length;i+=4)if(data[i]>16)occupied++;return {branches:c.dataset.branches,phase:c.dataset.phase,coverage:occupied/(c.width*c.height)};});
  assert.equal(peak.branches,'1260');assert.equal(peak.phase,'sealed');
  console.log(JSON.stringify({width,peak}));
  const audio=await page.evaluate(()=>({delays:window.__ice.delays.map(n=>n.delayTime.value),frequencies:window.__ice.frequencies,gains:window.__ice.gains}));
  assert.equal(audio.delays.length,4);assert.ok(audio.frequencies.some(f=>f.kind==='set'&&f.value===996));assert.ok(audio.frequencies.some(f=>f.kind==='set'&&f.value===1002));
  await page.clock.runFor(1050);assert.equal(await page.locator('[data-frost=dendrites]').getAttribute('data-phase'),'idle');
  const idle=await page.evaluate(()=>window.__ice.draws);await page.clock.runFor(500);assert.equal(await page.evaluate(()=>window.__ice.draws),idle);
  await page.screenshot({path:`${out}/${width}-glace-stable.png`});
  // Une vraie interaction produit une gerbe ; son pool est borné puis vidé.
  await page.mouse.click(width*.55,420);await page.clock.runFor(80);
  const particles=Number(await page.locator('[data-frost=wake]').getAttribute('data-particles'));assert.ok(particles>=17&&particles<=96);
  await page.screenshot({path:`${out}/${width}-eclats.png`});
  await page.clock.runFor(1800);assert.equal(await page.locator('[data-frost=wake]').getAttribute('data-particles'),'0');
  if(width===1440){
    const card=page.locator('.offer-panel').first();await card.scrollIntoViewIfNeeded();await page.clock.runFor(200);
    const before=await page.evaluate(()=>window.__ice.gains.length);await card.hover();await page.clock.runFor(200);
    const hover=await page.evaluate(n=>window.__ice.gains.slice(n),before);assert.ok(hover.some(v=>Math.abs(v-.04)<.00001));
    const after=await page.evaluate(()=>window.__ice.gains.length);await card.locator('h3').hover();assert.equal(await page.evaluate(()=>window.__ice.gains.length),after);
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.clock.runFor(100);
  const reduced=await page.evaluate(()=>window.__ice.draws);await page.clock.runFor(400);assert.equal(await page.evaluate(()=>window.__ice.draws),reduced);
  await page.locator('.ice-mode-btn').scrollIntoViewIfNeeded();await freeze.click();await freeze.click();await page.clock.runFor(300);
  assert.equal(await page.locator('[data-frost=dendrites]').getAttribute('data-phase'),'reduced');assert.equal(await page.locator('[data-frost=wake]').getAttribute('data-particles'),'0');
  await page.screenshot({path:`${out}/${width}-reduced.png`});
  report.scenarios.push({width,peak,particles,delays:audio.delays,checks:['trois temps de croissance + scellement','idle sans dessin','pool borné, fin sans particules','reduced à chaud','réverbération 4 taps, chorus 996/1002','hover unique par carte sur desktop']});
  console.log(JSON.stringify(report.scenarios.at(-1)));await page.close();
 }
}catch(error){report.failure=String(error);console.error(error);process.exitCode=1;}finally{await writeFile(`${out}/mesures.json`,JSON.stringify(report,null,2));await browser.close();}
if(report.errors.length)process.exitCode=1;
