const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for(const k of ['A','B','C','D','E']){for(const tel of [0,1]){
const p=await b.newPage({viewport:tel?{width:390,height:1100}:{width:1440,height:1000},deviceScaleFactor:tel?2:1});
await p.goto('file://'+__dirname+'/planche.html?p='+k+(tel?'&tel=1':''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.screenshot({path:__dirname+`/rendu/${k}-${tel?'tel':'bureau'}.png`,fullPage:true});await p.close();}}
await b.close();})();
