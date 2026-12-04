import { chromium } from 'file:///C:/Users/jawad/Documents/joanna-albert-site/node_modules/playwright/index.mjs';
import ts from 'file:///C:/Users/jawad/Documents/joanna-albert-site/node_modules/typescript/lib/typescript.js';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='C:/Users/jawad/Documents/Playground/SITE_JOANNA/06_CONTROLES/JOA_015_NEXUS/audit';
const candidate=`${out}/NexusCanvas.tsx`;
const options={target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,jsx:ts.JsxEmit.ReactJSX,strict:true,skipLibCheck:true,esModuleInterop:true,noEmit:true,baseUrl:'C:/Users/jawad/Documents/joanna-albert-site/node_modules',typeRoots:['C:/Users/jawad/Documents/joanna-albert-site/node_modules/@types']};
options.paths={'react':['@types/react/index.d.ts'],'react/jsx-runtime':['@types/react/jsx-runtime.d.ts']};
const diagnostics=ts.getPreEmitDiagnostics(ts.createProgram([candidate],options));
assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:x=>x,getCurrentDirectory:()=>out,getNewLine:()=> '\n'}));
const source=await fs.readFile(candidate,'utf8');
let js=ts.transpileModule(source,{compilerOptions:options}).outputText.replaceAll('"react/jsx-runtime"','"/node_modules/.vite/deps/react_jsx-runtime.js"').replaceAll("'react'",'"/node_modules/.vite/deps/react.js"');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});const results=[];
for(const touch of [false,true]) {
 const c=await b.newContext({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,deviceScaleFactor:2});
 await c.route('**/src/components/NexusCanvas.tsx*',route=>route.fulfill({status:200,contentType:'application/javascript',body:js}));
 await c.addInitScript(()=>{
   localStorage.setItem('kami-ice-v1','false');localStorage.setItem('kami-nexus-v1','false');
   window.__draws=[];const clear=CanvasRenderingContext2D.prototype.clearRect;
   CanvasRenderingContext2D.prototype.clearRect=function(...a){if(this.canvas.dataset.nexus==='background')window.__draws.push(performance.now());return clear.apply(this,a);};
 });
 const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5193/',{waitUntil:'networkidle'});
 await p.getByRole('switch',{name:/Mode Nexus/}).click();await p.waitForTimeout(1500);
 const running=await p.evaluate(()=>({count:window.__draws.length,width:document.querySelector('[data-nexus=background]').width,height:document.querySelector('[data-nexus=background]').height,times:window.__draws.slice(-30)}));
 assert.ok(running.count>10);assert.equal(running.width,touch?390:2160);
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);const stopped=await p.evaluate(()=>window.__draws.length);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>window.__draws.length),stopped);
 await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(200);assert.ok(await p.evaluate(()=>window.__draws.length)>stopped);
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});const hidden=await p.evaluate(()=>window.__draws.length);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>window.__draws.length),hidden);
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await p.waitForTimeout(200);assert.ok(await p.evaluate(()=>window.__draws.length)>hidden);
 assert.deepEqual(errors,[]);results.push({touch,running,reducedHot:'PASS',hiddenSimulated:'PASS',errors});await c.close();
}
await b.close();await fs.writeFile(`${out}/nexus-lifecycle.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
