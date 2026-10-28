const { chromium } = require('playwright');
const F=__dirname+'/peint.html', O=__dirname+'/rendu/peint';
(async()=>{const b=await chromium.launch();
for(const [n,vp,dsf] of [['bureau',{width:1440,height:900},1],['tel',{width:390,height:844},2]]){
 const p=await b.newPage({viewport:vp,deviceScaleFactor:dsf});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file://'+F);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(2600);
 await p.screenshot({path:`${O}-${n}-nuit.png`});if(n==='tel')await p.screenshot({path:`${O}-${n}-plein.png`,fullPage:true});
 await p.click('#amb');await p.waitForTimeout(330);await p.screenshot({path:`${O}-${n}-change1.png`});
 await p.waitForTimeout(450);await p.screenshot({path:`${O}-${n}-change2.png`});
 await p.waitForTimeout(1200);await p.screenshot({path:`${O}-${n}-nexus.png`});
 console.log(n,errs);await p.close();}
await b.close();})();
