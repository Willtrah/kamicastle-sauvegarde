const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,vp,dsf] of [['bureau',{width:1440,height:900},1],['tel',{width:390,height:844},2]]){
 for(const t of [150,500,900,2600]){const p=await b.newPage({viewport:vp,deviceScaleFactor:dsf});await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(t);
  await p.screenshot({path:__dirname+`/rendu/${n}-${t}ms.png`});if(t===2600)await p.screenshot({path:__dirname+`/rendu/${n}-plein.png`,fullPage:true});await p.close();}}
await b.close();})();
