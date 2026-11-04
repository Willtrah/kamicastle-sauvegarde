import { useEffect, useMemo, useRef, useState } from 'react';
import { dprScene } from '../utils/sobriete';
import { SPECIALITES, type OffreAnalysee, type Specialite } from '../../../shared/types';

const vertex = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
// Sphère analytique 3D & anneau orbital proportionnel aux disciplines :
// Noir stylé profond ("Men in Black / Indestructibles"), reflets plongeants sur le noir,
// et sillons bleus signatures qui filent vers la droite.
const fragment = `precision highp float;
uniform vec2 resolution;uniform vec2 pointer;uniform float time;uniform float light;uniform float ice;
uniform vec3 shares;uniform float selected;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*resolution)/resolution.y;
 // Noir vivant stylé avec reflets plongeants saphir & obsidienne (ou Dimension de Glace Kaguya)
 vec3 col=mix(vec3(.022,.022,.05),vec3(.018,.065,.14),ice);
 col+=mix(vec3(.04,.09,.22),vec3(.12,.46,.78),ice)*exp(-length(uv-vec2(.16,.08))*2.9);
 col+=mix(vec3(.07,.025,.14),vec3(.08,.32,.62),ice)*exp(-length(uv-vec2(-.32,-.16))*3.6);
 // Reflet plongeant sous la sphère
 float plunge=exp(-pow(uv.x*2.4,2.))*smoothstep(.05,-.48,uv.y)*exp(-abs(uv.y+.24)*4.5);
 col+=mix(vec3(.12,.38,.78),vec3(.38,.86,1.),ice)*plunge*(.38+ice*.28);
 for(int k=0;k<3;k++){
  float d=float(k)+1.;vec2 p=uv*(42.+d*21.)+pointer*d*.42;
  vec2 cell=floor(p),f=fract(p)-.5;float h=hash(cell+d);
  float star=step(.988-ice*.008,h)*exp(-length(f)*(100.-ice*28.)/d)*(.3+d*.17);
  col+=mix(vec3(.68,.82,.99),vec3(.86,.97,1.),ice)*star;
 }
 vec2 p=uv-vec2(.01,.02)-pointer*.024;
 vec3 ro=vec3(pointer.x*.13,pointer.y*.1,4.0);
 vec3 rd=normalize(vec3(p,-2.55));
 vec3 normal=normalize(vec3(.25+pointer.x*.06,.77,-.6));
 float t=-dot(ro,normal)/dot(rd,normal);vec3 hit=ro+t*rd;
 float ringR=length(hit);float band=exp(-pow((ringR-.91)*42.,2.));
 float fine=exp(-pow((ringR-1.04)*230.,2.));
 float angle=atan(hit.z,hit.x);float arcs=.2+.8*pow(.5+.5*sin(angle*1.4-time*.06),6.);
 float b=dot(ro,rd);float disc=b*b-dot(ro,ro)+.32;
 float sphereT=disc>0.?-b-sqrt(disc):100.;
 float phase=fract(angle/6.28318+.5+time*.012);
 float sector=phase<shares.x?0.:(phase<shares.x+shares.y?1.:2.);
 // Secteurs : Or Champagne / Bleu Saphir Signature / Rose Cramoisi (cristallisés en mode glace)
 vec3 baseRing=sector<.5?vec3(.95,.83,.61):(sector<1.5?vec3(.22,.74,.98):vec3(.96,.36,.58));
 vec3 iceRing=sector<.5?vec3(.78,.95,1.):(sector<1.5?vec3(.32,.86,1.):vec3(.62,.78,1.));
 vec3 ringColor=mix(baseRing,iceRing,ice*.75);
 float edge=min(min(abs(phase-shares.x),abs(phase-shares.x-shares.y)),min(phase,1.-phase));
 float separation=smoothstep(.001,.008,edge);
 float emphasis=selected<-.5?1.:(abs(sector-selected)<.1?1.5:.42);
 if(disc>0.){
  vec3 q=ro+sphereT*rd;vec3 n=normalize(q);vec3 v=-rd;
  vec3 l=normalize(vec3(-.85,1.25,1.1));
  float diffuse=max(dot(n,l),0.);float fresnel=pow(1.-max(dot(n,v),0.),3.4-ice*.8);
  vec3 h=normalize(l+v);float spec=pow(max(dot(n,h),0.),95.+ice*45.);
  float lines=pow(.5+.5*sin((q.y+sin(q.x*5.)*.025)*210.),14.);
  float marble=sin(q.y*31.+sin(q.x*13.+time*.055)*1.7+sin(q.z*21.)*.6);
  float frostVeins=pow(abs(sin(q.x*24.+sin(q.y*19.)*2.2)*cos(q.z*22.+q.y*14.)),8.);
  vec3 c=mix(vec3(.015,.016,.038),vec3(.04,.16,.32),ice)+diffuse*mix(mix(vec3(.06,.09,.21),vec3(.18,.12,.34),marble*.5+.5),vec3(.28,.72,.96),ice*.82);
  c+=mix(vec3(.24,.72,.98),vec3(.72,.96,1.),ice)*fresnel*(.38+.68*diffuse+ice*.35);
  c+=vec3(.92,.98,1.)*spec*(.92+ice*.55);
  c+=vec3(.32,.58,.92)*lines*.08*diffuse;
  c+=vec3(.85,.98,1.)*frostVeins*ice*.42;
  float arc=exp(-pow((n.x+n.y*.5+.19)*34.,2.))*pow(max(n.z,0.),2.);
  c+=mix(vec3(.22,.68,.98),vec3(.82,.97,1.),ice)*arc*(.32+ice*.28);
  col=c;
 }
 if(t>0.&&t<sphereT){col+=ringColor*(band*(.42+arcs)*1.28*separation*emphasis+fine*.28);}
 // Tâche / sillon bleu signature qui file vers la droite (->)
 float cycle=mod(time+1.5,6.5);float run=clamp(cycle/1.25,0.,1.);
 vec2 head=vec2(-.75+run*1.55,.18+run*.14);vec2 delta=uv-head;
 float along=dot(delta,normalize(vec2(-1.55,-.14))),across=abs(dot(delta,normalize(vec2(-.14,1.55))));
 float meteor=exp(-across*720.)*exp(-max(along,0.)*11.)*step(0.,along)*step(cycle,1.25);
 col+=mix(vec3(.28,.78,1.),vec3(.82,.98,1.),ice)*meteor*.88;
 float grain=(hash(gl_FragCoord.xy)-.5)/255.;col+=grain;
 col*=1.-smoothstep(.46,1.18,length(uv))*.52;
 if(light>.5&&ice<.5){col=mix(vec3(.95,.93,.98),vec3(.24,.36,.62),clamp(length(col)*1.3,0.,1.));}
 gl_FragColor=vec4(col,1.);
}`;

export function SigneKami({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 2v28M2 16h28" stroke="currentColor" strokeWidth="1.2"/><path d="m16 7 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" stroke="currentColor" strokeWidth="1.2"/><circle cx="16" cy="16" r="2" fill="currentColor"/></svg>;
}

export function Observatoire({ offres, dark, ice = false, selected, onSelect }: { offres: OffreAnalysee[]; dark: boolean; ice?: boolean; selected?: Specialite; onSelect:(s:Specialite)=>void }) {
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [paused,setPaused]=useState(false);
  const categories=useMemo(()=>SPECIALITES.map((id,i)=>({id,label:['Cut-out 2D','Layout & Posing','Vidéo Mapping'][i],count:offres.filter(o=>o.analyse.specialites.includes(id)).length})),[offres]);
  const total=categories.reduce((n,c)=>n+c.count,0);
  const parameters=useRef({shares:[1/3,1/3,1/3],selected:-1});
  const redraw=useRef<(()=>void)|null>(null);
  useEffect(()=>{parameters.current={shares:categories.map(c=>total?c.count/total:1/3),selected:selected?SPECIALITES.indexOf(selected):-1};redraw.current?.();},[categories,total,selected]);
  useEffect(()=>{
    const el=canvas.current, zone=wrap.current;if(!el||!zone)return;
    const gl=el.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
    if(!gl){zone.dataset.render='fallback';return;}
    const shaders:WebGLShader[]=[];
    const shader=(type:number,source:string)=>{const s=gl.createShader(type);if(!s)throw Error('shader');shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('compilation');return s;};
    const program=gl.createProgram();if(!program)return;
    let buffer:WebGLBuffer|null=null;
    try{gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('liaison');buffer=gl.createBuffer();}
    catch{shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);zone.dataset.render='fallback';return;}
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const r=gl.getUniformLocation(program,'resolution'),p=gl.getUniformLocation(program,'pointer'),t=gl.getUniformLocation(program,'time'),l=gl.getUniformLocation(program,'light'),iceLoc=gl.getUniformLocation(program,'ice'),s=gl.getUniformLocation(program,'shares'),active=gl.getUniformLocation(program,'selected');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
    let raf=0,inside=true,lost=false,rect:DOMRect|null=null,last=0,clock=4;
    let x=0,y=0,tx=0,ty=0;
    const draw=(now:number)=>{
      raf=0;if(lost||document.hidden||!inside)return;
      const frozen=reduce.matches||paused;
      const dt=last?Math.min(40,now-last):16.67;last=now;
      if(!frozen){clock+=dt/1000;const k=1-Math.pow(.9,dt/16.67);x+=(tx-x)*k;y+=(ty-y)*k;}else{x=y=0;}
      gl.viewport(0,0,el.width,el.height);gl.uniform2f(r,el.width,el.height);gl.uniform2f(p,x,y);gl.uniform1f(t,frozen?4:clock);gl.uniform1f(l,dark?0:1);gl.uniform1f(iceLoc,ice?1:0);gl.uniform3fv(s,parameters.current.shares);gl.uniform1f(active,parameters.current.selected);gl.drawArrays(gl.TRIANGLES,0,6);
      zone.dataset.render='webgl';if(!frozen)raf=requestAnimationFrame(draw);
    };
    const start=()=>{cancelAnimationFrame(raf);raf=0;last=0;if(inside&&!document.hidden&&!lost)raf=requestAnimationFrame(draw);};
    redraw.current=start;
    const resize=()=>{rect=null;const dpr=dprScene(1.5);el.width=Math.round(zone.clientWidth*dpr);el.height=Math.round(zone.clientHeight*dpr);start();};
    const move=(e:PointerEvent)=>{if(!fine.matches||reduce.matches||paused||e.pointerType==='touch')return;rect??=zone.getBoundingClientRect();tx=(e.clientX-rect.left)/rect.width*2-1;ty=1-(e.clientY-rect.top)/rect.height*2;};
    const leave=()=>{tx=ty=0;rect=null;};
    const scroll=()=>{rect=null;};
    const lostContext=(e:Event)=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);zone.dataset.render='fallback';};
    const restored=()=>{zone.dataset.render='fallback';};
    const ro=new ResizeObserver(resize);ro.observe(zone);
    const io=new IntersectionObserver(([entry])=>{inside=Boolean(entry?.isIntersecting);start();},{threshold:.01});io.observe(zone);
    zone.addEventListener('pointermove',move,{passive:true});zone.addEventListener('pointerleave',leave,{passive:true});
    document.addEventListener('visibilitychange',start);window.addEventListener('scroll',scroll,{passive:true});reduce.addEventListener('change',start);
    el.addEventListener('webglcontextlost',lostContext);el.addEventListener('webglcontextrestored',restored);resize();
    return()=>{redraw.current=null;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();zone.removeEventListener('pointermove',move);zone.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',start);window.removeEventListener('scroll',scroll);reduce.removeEventListener('change',start);el.removeEventListener('webglcontextlost',lostContext);el.removeEventListener('webglcontextrestored',restored);gl.deleteBuffer(buffer);shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);};
  },[dark,ice,paused]);
  return <div className="observatory-planet-stage" ref={wrap} data-render="fallback">
    <div className="orb-fallback" aria-hidden="true"><i/><b/></div>
    <canvas ref={canvas} aria-hidden="true"/>
    <svg className="orbit-lines" viewBox="0 0 640 320" aria-hidden="true"><path d="M90 88 320 160 530 225M320 160 510 56"/><circle cx="320" cy="160" r="3"/><circle cx="320" cy="160" r="126" strokeDasharray="1 14"/></svg>
    <p id="orbit-description" className="sr-only">Les segments d’anneau sont proportionnels au nombre d’offres liées à chaque discipline. Choisissez un repère pour filtrer la liste.</p>
    <div className="orbit-pills-layer">
      {categories.map((c,i)=><button key={c.id} type="button" className={`orbit-offer orbit-offer-${i} ${c.id}`} aria-pressed={selected===c.id} aria-describedby="orbit-description" onClick={()=>onSelect(c.id)}><span className="orbit-dot"/><span><small>Discipline</small><strong>{c.label}</strong></span><b>{c.count}<span>{c.count>1?'offres':'offre'}</span></b></button>)}
    </div>
    <div className="observatory-caption"><span aria-live="polite">{selected?`${categories.find(c=>c.id===selected)?.label} · filtre actif`:'Anneaux proportionnels aux spécialités · WebGL 3D'}</span><button type="button" className="motion-control" aria-pressed={paused} onClick={()=>setPaused(v=>!v)} aria-label={paused?'Animer la scène':'Mettre la scène en pause'}><span aria-hidden="true">{paused?'▷':'Ⅱ'}</span></button></div>
  </div>;
}
