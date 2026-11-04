import { useEffect, useRef } from 'react';
import { dprDecor } from '../utils/sobriete';

/** JOA-014 — Glace sur verre, Canvas 2D uniquement.
 * Matière en 3 couches, flocons et barbes précalculés dans un atlas de poses.
 * RAF : temps + drawImage ; aucun path, gradient ou tableau construit par frame.
 * 20 racines, générations 0..5, cristallisation à 1100 ms, fondu 650 ms.
 */
const STEPS=24, PAD=32, TILE_H=84, SPEED=520, COMPLETE=1100, TAU=Math.PI*2;
interface Branch {x:number;y:number;cos:number;sin:number;stretch:number;gen:number;birth:number;duration:number;}
interface Frost {branches:Branch[];atlas:HTMLCanvasElement;veil:HTMLCanvasElement;window:HTMLCanvasElement;widths:number[];rows:number[];flash:CanvasGradient;}

function buildDendrites(w:number,h:number,ctx:CanvasRenderingContext2D):Frost {
  const lengths=[.52,.29,.16,.092,.053,.031].map(v=>Math.max(9,Math.min(w,h,820)*v));
  const widths=lengths.map(l=>Math.ceil(l+PAD*2));
  const rows=lengths.map((_,i)=>i*4*TILE_H);
  const atlas=document.createElement('canvas');
  atlas.width=widths[0]!*6;atlas.height=6*4*TILE_H;
  const paint=atlas.getContext('2d')!;
  let seed=721;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let gen=0;gen<6;gen++){
    const len=lengths[gen]!;
    const barbs:Array<{x:number;y:number;dx:number}>=[];
    for(let x=15;x<len;x+=20+random()*20)barbs.push({x,y:(4+random()*4)*(barbs.length%2?-1:1),dx:3+random()*4});
    for(let frame=0;frame<STEPS;frame++){
      const progress=(frame+1)/STEPS,grown=len*progress;
      const ox=(frame%6)*widths[gen]!+PAD,oy=rows[gen]!+Math.floor(frame/6)*TILE_H+TILE_H/2;
      paint.setTransform(1,0,0,1,ox,oy);
      const half=[5.5,3.7,2.6,1.8,1.2,.7][gen]!;
      const prism=paint.createLinearGradient(0,0,len,0);
      if(gen===0){prism.addColorStop(0,'#fff');prism.addColorStop(.35,'#00ffe1');prism.addColorStop(.65,'#67e8f9');prism.addColorStop(1,'rgba(103,232,249,.3)');}
      else if(gen===1){prism.addColorStop(0,'#e0f2fe');prism.addColorStop(.4,'#bae6fd');prism.addColorStop(1,'#67e8f9');}
      else{prism.addColorStop(0,'#fff');prism.addColorStop(1,'rgba(186,230,253,.8)');}
      // A — halo 24 px, calculé une fois par pose et réutilisé par chaque branche.
      paint.shadowBlur=24;paint.shadowColor='#00ffe1';paint.globalAlpha=.46;
      paint.strokeStyle='#67e8f9';paint.lineWidth=Math.max(1,half*.6);
      paint.beginPath();paint.moveTo(0,0);paint.lineTo(grown,0);paint.stroke();paint.shadowBlur=0;
      // B — volume fuselé (14 px à la racine principale) et facette éclairée.
      const bulk=gen===0?7:half*1.3;
      paint.globalAlpha=.19;paint.fillStyle=prism;
      paint.beginPath();paint.moveTo(0,-bulk);paint.quadraticCurveTo(grown*.45,-bulk*.7,grown,-.5);
      paint.lineTo(grown,.5);paint.quadraticCurveTo(grown*.45,bulk*.7,0,bulk);paint.closePath();paint.fill();
      paint.globalAlpha=.48;paint.beginPath();paint.moveTo(0,-half);paint.lineTo(grown,0);paint.lineTo(0,.8);paint.closePath();paint.fill();
      // Plaquettes translucides : épaissir la fronde plutôt que multiplier des fils.
      // Elles apparaissent avec le front de croissance, et gardent une arête éclairée.
      for(const b of barbs){
        if(b.x>grown-4)break;
        const wing=b.y*(gen<2?2.8:1.5),base=b.x-12;
        paint.globalAlpha=gen<2?.25:.16;paint.fillStyle=prism;
        paint.beginPath();paint.moveTo(base,0);paint.lineTo(b.x-5,wing);paint.lineTo(b.x+3,wing*.52);paint.lineTo(b.x+9,0);paint.closePath();paint.fill();
        paint.globalAlpha=.5;paint.strokeStyle='#e0f2fe';paint.lineWidth=.6;
        paint.beginPath();paint.moveTo(base,0);paint.lineTo(b.x-5,wing);paint.lineTo(b.x+3,wing*.52);paint.stroke();
      }
      // C — cœur prismatique et ramifications secondaires de surface.
      paint.globalAlpha=.82;paint.strokeStyle=prism;paint.lineWidth=gen<2?1.3:.65;
      paint.beginPath();paint.moveTo(0,0);paint.lineTo(grown,0);paint.stroke();
      paint.globalAlpha=.65;paint.lineWidth=.65;paint.beginPath();
      for(const b of barbs){if(b.x>grown-2)break;paint.moveTo(b.x,0);paint.lineTo(b.x-b.dx,b.y);paint.moveTo(b.x-b.dx*.55,b.y*.55);paint.lineTo(b.x-b.dx*1.4,b.y*.58);}paint.stroke();
      // Nœud Bentley : six bras, trois paires de barbules par bras.
      if(gen<5&&progress>=.5){
        const radius=[14,8,5,3.4,2.2][gen]!*Math.min(1,(progress-.5)*6),joint=len*.5;
        paint.globalAlpha=.72;paint.lineWidth=gen<2?.85:.55;paint.beginPath();
        for(let arm=0;arm<6;arm++){
          const a=arm*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
          paint.moveTo(joint,0);paint.lineTo(joint+c*radius,s*radius);
          for(let j=1;j<=3;j++){
            const r=radius*(.24+j*.18),bx=joint+c*r,by=s*r,side=radius*.2;
            paint.moveTo(bx,by);paint.lineTo(bx+Math.cos(a+2.2)*side,by+Math.sin(a+2.2)*side);
            paint.moveTo(bx,by);paint.lineTo(bx+Math.cos(a-2.2)*side,by+Math.sin(a-2.2)*side);
          }
        }paint.stroke();paint.fillStyle='rgba(224,250,255,.5)';paint.beginPath();
        for(let j=0;j<6;j++){const a=j*Math.PI/3,x=joint+Math.cos(a)*radius*.23,y=Math.sin(a)*radius*.23;if(j===0)paint.moveTo(x,y);else paint.lineTo(x,y);}paint.closePath();paint.fill();
      }
      if(gen<2&&frame<STEPS-1){paint.globalAlpha=.9;paint.fillStyle='#fff';paint.beginPath();paint.arc(grown,0,gen===0?2.2:1.3,0,TAU);paint.fill();}
    }
  }
  const branches:Branch[]=[];
  const add=(x:number,y:number,angle:number,gen:number,birth:number)=>{
    const stretch=.8+random()*.4,len=lengths[gen]!*stretch,cos=Math.cos(angle),sin=Math.sin(angle),duration=len/SPEED*1000;
    branches.push({x,y,cos,sin,stretch,gen,birth,duration});
    if(gen<5){const nx=x+cos*len*.5,ny=y+sin*len*.5;add(nx,ny,angle+Math.PI/3+(random()-.5)*.07,gen+1,birth+duration*.5);add(nx,ny,angle-Math.PI/3+(random()-.5)*.07,gen+1,birth+duration*.5);}
  };
  const seeds:Array<[number,number,number]>=[[0,0,Math.PI/4],[w,0,Math.PI*.75],[0,h,-Math.PI/4],[w,h,-Math.PI*.75]];
  for(const f of [.125,.375,.625,.875])seeds.push([w*f,0,Math.PI/2],[w*f,h,-Math.PI/2],[0,h*f,0],[w,h*f,Math.PI]);
  seeds.forEach(([x,y,a],i)=>add(x,y,a+(random()-.5)*.12,0,i*6));
  const finish=branches.reduce((max,b)=>Math.max(max,b.birth+b.duration),0),scale=COMPLETE/finish;
  branches.forEach(b=>{b.birth*=scale;b.duration*=scale;});
  // Dépôt mat sur le verre : les dendrites s'inscrivent dans une couche de givre,
  // pas sur un fond totalement transparent. L'ouverture centrale reste plus claire.
  const veil=document.createElement('canvas');veil.width=Math.ceil(w*.5);veil.height=Math.ceil(h*.5);
  const glass=veil.getContext('2d')!;
  glass.setTransform(veil.width/2,0,0,veil.height/2,veil.width/2,veil.height/2);
  const film=glass.createRadialGradient(0,0,0,0,0,1.42);
  film.addColorStop(0,'rgba(186,230,253,0)');film.addColorStop(.45,'rgba(186,230,253,0)');
  film.addColorStop(.6,'rgba(186,230,253,.10)');film.addColorStop(.8,'rgba(210,245,255,.22)');film.addColorStop(1,'rgba(224,250,255,.4)');
  glass.fillStyle=film;glass.fillRect(-1,-1,2,2);glass.setTransform(1,0,0,1,0,0);
  glass.globalCompositeOperation='source-atop';
  for(let i=0;i<7000;i++){glass.fillStyle=i%2?'rgba(255,255,255,.24)':'rgba(14,116,144,.10)';glass.fillRect(random()*veil.width,random()*veil.height,.4+random()*.8,.4+random()*.8);}
  const flash=ctx.createRadialGradient(w*.5,h*.48,0,w*.5,h*.48,Math.hypot(w,h)*.6);
  flash.addColorStop(0,'rgba(255,255,255,.35)');flash.addColorStop(.45,'rgba(186,250,255,.12)');flash.addColorStop(1,'rgba(103,232,249,0)');
  // Fenêtre de lecture : une fois la glace posée, le givre se retire vers les bords de l'écran
  // (comme sur une vitre) pour que les offres restent lisibles. Alpha = bande horizontale × bande verticale.
  const pane=document.createElement('canvas');pane.width=Math.max(2,Math.ceil(w*.5));pane.height=Math.max(2,Math.ceil(h*.5));
  const cut=pane.getContext('2d')!;
  const bx=Math.min(.18,Math.max(18,Math.min(w*.06,110))/w),by=Math.min(.18,Math.max(40,Math.min(h*.08,110))/h);
  const across=cut.createLinearGradient(0,0,pane.width,0);
  across.addColorStop(0,'rgba(0,0,0,0)');across.addColorStop(bx,'#000');across.addColorStop(1-bx,'#000');across.addColorStop(1,'rgba(0,0,0,0)');
  cut.fillStyle=across;cut.fillRect(0,0,pane.width,pane.height);
  const down=cut.createLinearGradient(0,0,0,pane.height);
  down.addColorStop(0,'rgba(0,0,0,0)');down.addColorStop(by,'#000');down.addColorStop(1-by*.5,'#000');down.addColorStop(1,'rgba(0,0,0,.4)');
  cut.globalCompositeOperation='destination-in';cut.fillStyle=down;cut.fillRect(0,0,pane.width,pane.height);
  return {branches,atlas,veil,window:pane,widths,rows,flash};
}

export function FrostDendrites({freezing, ice = false}:{freezing:boolean; ice?:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null),freezingRef=useRef(freezing),iceRef=useRef(ice);
  freezingRef.current=freezing;
  iceRef.current=ice;
  useEffect(()=>{
    const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let w=0,h=0,dpr=1,raf=0,frost:Frost|null=null,started=0,fade=-1,lastDraw=-1,previous=false,active=false,openedAt=-1,figee=false;
    const clear=()=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,el.width,el.height);};
    const resize=()=>{if(frost&&w&&innerWidth===w&&innerHeight<=h)return;/* barre d'adresse du téléphone : ne pas tout reconstruire */h=innerWidth===w?Math.max(h,innerHeight):innerHeight;w=innerWidth;dpr=dprDecor(1.5);el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);el.style.width=`${w}px`;el.style.height=`${h}px`;frost=reduced.matches?null:buildDendrites(w,h,ctx);el.dataset.branches=String(frost?.branches.length??0);lastDraw=-1;};
    const drawAll=(elapsed:number,alpha:number,open:number)=>{
      if(!frost)return;clear();ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.globalAlpha=alpha*Math.pow(Math.min(1,elapsed/COMPLETE),1.8);ctx.drawImage(frost.veil,0,0,w,h);ctx.globalAlpha=alpha;
      for(let i=0;i<frost.branches.length;i++){
        const b=frost.branches[i]!,p=Math.min(1,(elapsed-b.birth)/b.duration);if(p<=0)continue;
        const frame=Math.min(STEPS-1,Math.floor(p*STEPS)),width=frost.widths[b.gen]!;
        ctx.setTransform(dpr*b.cos*b.stretch,dpr*b.sin*b.stretch,-dpr*b.sin,dpr*b.cos,dpr*b.x,dpr*b.y);
        ctx.drawImage(frost.atlas,(frame%6)*width,frost.rows[b.gen]!+Math.floor(frame/6)*TILE_H,width,TILE_H,-PAD,-TILE_H/2,width,TILE_H);
      }
      const seal=(elapsed-COMPLETE)/280;
      if(seal>0&&seal<1){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=alpha*Math.sin(seal*Math.PI);ctx.fillStyle=frost.flash;ctx.fillRect(0,0,w,h);}
      if(open>0){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=open;ctx.drawImage(frost.window,0,0,w,h);ctx.globalCompositeOperation='source-over';}
      ctx.globalAlpha=1;
    };
    const tick=(now:number)=>{
      raf=0;if(document.hidden)return;
      const cur=freezingRef.current || iceRef.current;
      if(reduced.matches){if(el.dataset.phase!=='reduced'){clear();active=false;el.dataset.phase='reduced';}previous=cur;raf=requestAnimationFrame(tick);return;}
      // Front montant. Seule une vraie entrée en Glace (freezing) fait pousser le givre ; un remontage,
      // une reprise après pause ou un retour d'onglet alors que la Glace est déjà installée restaure le givre
      // déjà formé (fenêtre de lecture ouverte, aucun flash), sans relancer la cristallisation.
      if(cur&&!previous){
        if(freezingRef.current){started=now;openedAt=-1;}
        else{started=now-COMPLETE-400;openedAt=now-900;}
        fade=-1;lastDraw=-1;active=true;figee=false;
      }
      if(!cur&&previous&&active)fade=now;
      previous=cur;
      if(active){
        const elapsed=now-started;
        // Une fois la fenêtre ouverte, le givre est fixe : une seule image, puis plus aucun dessin (0 calcul).
        const pose=openedAt>=0&&now-openedAt>=900&&fade<0&&!freezingRef.current;
        const targetAlpha = freezingRef.current ? 1 : (iceRef.current ? (pose ? 0.8 : 0.77 + 0.09 * Math.sin(now * 0.0024)) : 0);
        const alpha=fade<0?targetAlpha:Math.max(0,targetAlpha-(now-fade)/650);
        // Glace installée (gel fini) : on ouvre la fenêtre de lecture en 0,9 s et la toile passe sous le contenu (main.shell est à 1).
        if(!freezingRef.current&&iceRef.current&&elapsed>=COMPLETE+280&&openedAt<0)openedAt=now;
        const open=openedAt<0?0:Math.min(1,(now-openedAt)/900);
        const z=open>0?'0':'88';if(el.style.zIndex!==z)el.style.zIndex=z;
        if(alpha===0){clear();active=false;openedAt=-1;el.style.zIndex='88';el.dataset.phase='idle';}
        else if(pose&&figee&&lastDraw>=0){/* givre posé : rien à redessiner */}
        else if(now-lastDraw>=1000/24){drawAll(elapsed,alpha,open);figee=pose;lastDraw=lastDraw<0?now:now-(now-lastDraw)%(1000/24);el.dataset.phase=fade>=0?'fading':elapsed<COMPLETE?'growing':'sealed';}
      }
      // Toujours monté. Au repos : zéro appel de dessin ou allocation de géométrie.
      raf=requestAnimationFrame(tick);
    };
    const preference=()=>{clear();active=false;previous=freezingRef.current;el.dataset.phase=reduced.matches?'reduced':'idle';if(!reduced.matches&&!frost)resize();};
    const visibility=()=>{cancelAnimationFrame(raf);raf=0;if(document.hidden){clear();active=false;previous=freezingRef.current;}else raf=requestAnimationFrame(tick);};
    resize();el.dataset.phase=reduced.matches?'reduced':'idle';raf=requestAnimationFrame(tick);
    window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',preference);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',preference);clear();if(frost){frost.atlas.width=0;frost.atlas.height=0;frost.veil.width=0;frost.veil.height=0;frost.window.width=0;frost.window.height=0;}frost=null;};
  },[]);
  return <canvas ref={canvas} data-frost="dendrites" aria-hidden="true" style={{position:'fixed',inset:0,zIndex:88,pointerEvents:'none',display:'block'}}/>;
}
