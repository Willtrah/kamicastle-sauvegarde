const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,vp] of [['bureau',{width:1440,height:900}],['tel',{width:390,height:844}]]){
const p=await b.newPage({viewport:vp,hasTouch:n==='tel'});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+__dirname+'/index.html?test=1');await p.waitForTimeout(500);
await p.screenshot({path:`${__dirname}/rendu/pc-${n}-debut.png`});
// glisser le bras droit
const box=await p.locator('.piece[data-id="avbrasD"]').boundingBox();
await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x-80,box.y-60,{steps:8});await p.mouse.up();
await p.waitForTimeout(200);await p.screenshot({path:`${__dirname}/rendu/pc-${n}-glisse.png`});
console.log(n,'justes',await p.textContent('#justes'));
for(let i=0;i<3;i++){await p.evaluate(()=>{window.__poser();document.getElementById('valider').click()});await p.waitForTimeout(i===0?300:1500);if(i===0)await p.screenshot({path:`${__dirname}/rendu/pc-${n}-posecle.png`});await p.waitForTimeout(1200);}
await p.waitForTimeout(900);await p.screenshot({path:`${__dirname}/rendu/pc-${n}-scene.png`});
console.log(n,'total',await p.textContent('#total'),await p.textContent('#bilan'),errs);await p.close();}
await b.close();})();
