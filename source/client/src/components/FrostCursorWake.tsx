import { useEffect, useRef } from 'react';

/** JOA-014 — atlas local de facettes et brume, pool borné, physique en delta temps.
 * Aucun canvas/gradient/objet particule créé dans RAF. Montage unique ; la prop
 * est lue par ref. Aucun RAF au repos, ni trace tactile pendant un défilement. */
const CAPACITY=96, TAU=Math.PI*2;
interface Point {x:number;y:number;}
interface Shard {x:number;y:number;vx:number;vy:number;size:number;angle:number;spin:number;life:number;maxLife:number;sprite:number;mist:boolean;alive:boolean;}
const cross=(a:Point,b:Point,c:Point)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);

// La coque convexe garantit que les rayons aléatoires ne font pas une étoile concave.
function crystalHull():Point[]{
  for(let attempt=0;attempt<16;attempt++){
    const n=5+Math.floor(Math.random()*4),points:Point[]=[];
    for(let i=0;i<n;i++){const a=i/n*TAU,r=20*(.7+Math.random()*.6);points.push({x:Math.cos(a)*r,y:Math.sin(a)*r});}
    points.sort((a,b)=>a.x-b.x||a.y-b.y);
    const lower:Point[]=[],upper:Point[]=[];
    for(const p of points){while(lower.length>=2&&cross(lower[lower.length-2]!,lower[lower.length-1]!,p)<=0)lower.pop();lower.push(p);}
    for(let i=points.length-1;i>=0;i--){const p=points[i]!;while(upper.length>=2&&cross(upper[upper.length-2]!,upper[upper.length-1]!,p)<=0)upper.pop();upper.push(p);}
    lower.pop();upper.pop();const hull=lower.concat(upper);if(hull.length>=5)return hull;
  }
  return Array.from({length:6},(_,i)=>({x:Math.cos(i/6*TAU)*21,y:Math.sin(i/6*TAU)*17}));
}

function makeSprites():HTMLCanvasElement[]{
  return Array.from({length:20},(_,index)=>{
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const ctx=cv.getContext('2d')!;ctx.translate(64,64);
    if(index<12){
      const points=crystalHull(),gradient=ctx.createLinearGradient(-24,-24,24,24);
      gradient.addColorStop(0,'#fff');gradient.addColorStop(.4,'#67e8f9');gradient.addColorStop(.85,'#0e7490');gradient.addColorStop(1,'rgba(14,116,144,.2)');
      ctx.beginPath();points.forEach((p,i)=>{if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);});ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
      ctx.strokeStyle='rgba(224,250,255,.8)';ctx.lineWidth=.7;ctx.stroke();
      for(let i=0;i<points.length;i++){
        const a=points[i]!,b=points[(i+1)%points.length]!;
        ctx.beginPath();ctx.moveTo(-3,2);ctx.lineTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.closePath();
        ctx.fillStyle=i%2?'rgba(5,65,90,.2)':'rgba(255,255,255,.2)';ctx.fill();
      }
      const lit=points.reduce((best,p)=>p.x+p.y<best.x+best.y?p:best,points[0]!);
      ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(lit.x+2,lit.y+3);ctx.quadraticCurveTo(lit.x+9,lit.y+1,lit.x+13,lit.y+8);ctx.stroke();
    }else{
      const outer=ctx.createRadialGradient(0,0,24,0,0,57.6);
      outer.addColorStop(0,'rgba(186,230,253,.06)');outer.addColorStop(.6,'rgba(103,232,249,.04)');outer.addColorStop(1,'rgba(103,232,249,0)');ctx.fillStyle=outer;ctx.fillRect(-64,-64,128,128);
      for(let lobe=0;lobe<3;lobe++){
        const a=Math.random()*TAU,x=Math.cos(a)*6.4,y=Math.sin(a)*6.4;
        const fog=ctx.createRadialGradient(x,y,0,x,y,32);
        fog.addColorStop(0,'rgba(224,250,255,.18)');fog.addColorStop(.45,'rgba(186,230,253,.10)');fog.addColorStop(1,'rgba(103,232,249,0)');ctx.fillStyle=fog;ctx.fillRect(-64,-64,128,128);
      }
    }return cv;
  });
}

export function FrostCursorWake({active}:{active:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null),activeRef=useRef(active);activeRef.current=active;
  useEffect(()=>{
    const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
    const sprites=makeSprites();
    const pool:Shard[]=Array.from({length:CAPACITY},()=>({x:0,y:0,vx:0,vy:0,size:0,angle:0,spin:0,life:0,maxLife:1,sprite:0,mist:false,alive:false}));
    let dpr=1,w=0,h=0,raf=0,previousTime=0,cursor=0,lastX=-999,lastY=-999,lastSpawn=0;
    const clear=()=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,el.width,el.height);};
    const stop=()=>{cancelAnimationFrame(raf);raf=0;previousTime=0;for(let i=0;i<CAPACITY;i++)pool[i]!.alive=false;clear();el.dataset.particles='0';};
    const resize=()=>{if(w&&innerWidth===w&&innerHeight<=h)return;dpr=Math.min(devicePixelRatio||1,1.5);h=innerWidth===w?Math.max(h,innerHeight):innerHeight;w=innerWidth;el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);el.style.width=`${w}px`;el.style.height=`${h}px`;stop();};
    const tick=(now:number)=>{
      raf=0;if(!activeRef.current||reduced.matches||document.hidden){stop();return;}
      const step=previousTime?Math.min(2.4,(now-previousTime)/16.667):1;previousTime=now;clear();
      let remaining=0;
      for(let i=0;i<CAPACITY;i++){
        const s=pool[i]!;if(!s.alive)continue;
        s.life+=step;if(s.life>=s.maxLife){s.alive=false;continue;}
        s.x+=s.vx*step;s.y+=s.vy*step;s.vy+=(s.mist?.008:.04)*step;s.vx*=Math.pow(.97,step);s.angle+=s.spin*step;
        const alpha=Math.pow(1-s.life/s.maxLife,1.5),radius=s.size*(s.mist?1+s.life/s.maxLife*.3:1);
        ctx.setTransform(dpr,0,0,dpr,0,0);
        if(!s.mist){
          // Smear fuselé : pointe vide derrière, largeur du cristal à l'avant.
          const length=Math.hypot(s.vx,s.vy)||1,nx=-s.vy/length*radius*.45,ny=s.vx/length*radius*.45;
          ctx.globalAlpha=alpha*.15;ctx.fillStyle='#bae6fd';ctx.beginPath();ctx.moveTo(s.x-s.vx*3,s.y-s.vy*3);ctx.lineTo(s.x+nx,s.y+ny);ctx.lineTo(s.x-nx,s.y-ny);ctx.closePath();ctx.fill();
        }
        const c=Math.cos(s.angle),sine=Math.sin(s.angle);ctx.setTransform(dpr*c,dpr*sine,-dpr*sine,dpr*c,dpr*s.x,dpr*s.y);ctx.globalAlpha=alpha*(s.mist?.72:.9);
        // Cristaux définis à r=20 ; brume à r=32 + halo à 1,8r.
        const extent=radius*(s.mist?2:3.2);ctx.drawImage(sprites[s.sprite]!, -extent,-extent,extent*2,extent*2);remaining++;
      }
      ctx.globalAlpha=1;el.dataset.particles=String(remaining);
      if(remaining)raf=requestAnimationFrame(tick);else previousTime=0;
    };
    const particle=(x:number,y:number,mist:boolean,size:number,burst:boolean,large=false)=>{
      const s=pool[cursor]!;cursor=(cursor+1)%CAPACITY;
      s.x=x+(Math.random()-.5)*12;s.y=y+(Math.random()-.5)*12;
      s.vx=(Math.random()-.5)*(burst?5:1.8);s.vy=-.6-Math.random()*(burst?3:1.6);
      s.size=size;s.angle=Math.random()*TAU;s.spin=(Math.random()-.5)*(large?.08:mist?.012:.18);s.life=0;s.maxLife=large||mist&&burst?55+Math.random()*25:mist?38+Math.random()*18:25+Math.random()*22;
      s.mist=mist;s.sprite=mist?12+Math.floor(Math.random()*8):Math.floor(Math.random()*12);s.alive=true;
    };
    const spawn=(x:number,y:number,burst:boolean)=>{
      if(!activeRef.current||reduced.matches||document.hidden)return;
      const count=burst?12+Math.floor(Math.random()*7):2;
      for(let i=0;i<count;i++){const mist=!burst&&Math.random()>.65;particle(x,y,mist,mist?12+Math.random()*23:3+Math.random()*7,burst);}
      if(burst){const fogCount=3+Math.floor(Math.random()*2);for(let i=0;i<fogCount;i++)particle(x,y,true,40+Math.random()*30,true,true);for(let i=0;i<2;i++)particle(x,y,false,14+Math.random()*6,true,true);}
      if(!raf)raf=requestAnimationFrame(tick);
    };
    const move=(e:PointerEvent)=>{if(document.documentElement.dataset.leger==='true')return;/* mode léger : pas de traînée */if(!fine.matches&&!activeRef.current)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;const minDist=e.pointerType==='touch'?100:64;if(dx*dx+dy*dy<minDist||e.timeStamp-lastSpawn<18)return;lastSpawn=e.timeStamp;lastX=e.clientX;lastY=e.clientY;spawn(lastX,lastY,false);};
    const down=(e:PointerEvent)=>{if(e.isPrimary)spawn(e.clientX,e.clientY,true);};
    const visibility=()=>{if(document.hidden)stop();};
    resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerdown',down,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',stop);
    return()=>{stop();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',down);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',stop);sprites.forEach(s=>{s.width=s.height=0;});};
  },[]);
  return <canvas ref={canvas} data-frost="wake" aria-hidden="true" style={{position:'fixed',inset:0,zIndex:95,pointerEvents:'none',display:'block'}}/>;
}
