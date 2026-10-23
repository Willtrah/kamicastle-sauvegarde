// Orchestration progressive de la séquence Ninja. La boutique ne dépend pas de la 3D.
// Storyboard et reprise : ../docs/CINEMA.md. Voir cinema-state.mjs pour les cadrages.
import { clamp,lerp,sceneState } from './cinema-state.mjs';
import { PRODUCT_MAP,money } from './store.mjs';

const section=document.querySelector('#ninja');
const stage=section.querySelector('.cinema-stage');
const host=section.querySelector('.cinema-render');
const chapters=[...section.querySelectorAll('.cinema-chapter')];
const viewButtons=[...section.querySelectorAll('[data-scene-view]')];
const progressBar=section.querySelector('.cinema-progress span');
const current=section.querySelector('.cinema-current');
const toggle=section.querySelector('#cinema-toggle');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
const header=document.querySelector('.site-header');
section.querySelector('[data-ninja-price]').textContent=money(PRODUCT_MAP.get('tee-ninja').price);

let scene=null,epoch=0,frame=0,inView=false,manualStill=false;
let manualRotation=0,targetRotation=0,lastProgress=0;
let pointer={x:0,y:0},targetPointer={x:0,y:0};
let observer=null,resizeObserver=null,lastChapter=-1;
const paper=[241,240,233],ink=[22,23,20];

function resetPresentation(){
  section.classList.remove('cinema-active','cinema-pending');
  section.style.removeProperty('--scene-paper');section.style.removeProperty('--scene-ink');
  section.style.removeProperty('--scene-light');section.style.removeProperty('--word-shift');
  section.style.removeProperty('--scene-progress');
  chapters.forEach((chapter,i)=>{chapter.classList.toggle('is-current',i===0);});
  current.textContent='01';progressBar.style.transform='scaleX(0)';
  viewButtons.forEach(button=>{button.disabled=true;button.setAttribute('aria-pressed',String(button.dataset.sceneView==='front'));});
  lastChapter=-1;
}
function teardown(){
  epoch++;observer?.disconnect();resizeObserver?.disconnect();
  cancelAnimationFrame(frame);frame=0;scene?.dispose();scene=null;
  resetPresentation();
}
function readProgress(){
  const distance=section.offsetHeight-stage.offsetHeight;
  return distance>0?clamp((header.offsetHeight-section.getBoundingClientRect().top)/distance):0;
}
function schedule(){if(scene && !frame && inView && !document.hidden) frame=requestAnimationFrame(update);}
function update(){
  frame=0;
  if(!scene || !inView || document.hidden)return;
  // Arrêter aussi le rendu derrière un dialogue : une transaction n'a pas besoin du GPU.
  if(document.querySelector('dialog[open]'))return;
  const p=readProgress();
  if(Math.abs(p-lastProgress)>.004){targetRotation=0;viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sceneView==='front')));}
  lastProgress=p;
  manualRotation=lerp(manualRotation,targetRotation,.12);
  pointer.x=lerp(pointer.x,targetPointer.x,.13);pointer.y=lerp(pointer.y,targetPointer.y,.13);
  const state=sceneState(p,innerWidth<960);
  const rgb=ink.map((c,i)=>Math.round(lerp(c,paper[i],state.paper)));
  const fg=paper.map((c,i)=>Math.round(lerp(c,ink[i],state.paper)));
  section.style.setProperty('--scene-paper',`rgb(${rgb.join(' ')})`);
  section.style.setProperty('--scene-ink',`rgb(${fg.join(' ')})`);
  section.style.setProperty('--scene-light',1-state.paper);
  section.style.setProperty('--word-shift',`${lerp(4,-7,p)}%`);
  progressBar.style.transform=`scaleX(${p})`;
  if(state.chapter!==lastChapter){
    chapters.forEach((chapter,i)=>chapter.classList.toggle('is-current',i===state.chapter));
    current.textContent=String(state.chapter+1).padStart(2,'0');lastChapter=state.chapter;
  }
  const metrics=scene.render(p,pointer,manualRotation);
  // Données de diagnostic locales, sans télémétrie ni contenu personnel.
  section.dataset.progress=p.toFixed(4);
  section.dataset.drawCalls=metrics.calls;section.dataset.triangles=metrics.triangles;
  section.dataset.frames=String(Number(section.dataset.frames||0)+1);
  if(Math.abs(manualRotation-targetRotation)>.001 || Math.abs(pointer.x-targetPointer.x)>.001 || Math.abs(pointer.y-targetPointer.y)>.001)schedule();
}
async function loadScene(){
  const ticket=epoch;
  section.dataset.scene='loading';
  try{
    const {createScene}=await import('./cinema-renderer.js');
    if(ticket!==epoch)return;
    const candidate=await createScene(host,()=>{teardown();section.dataset.scene='fallback';toggle.hidden=true;});
    if(ticket!==epoch){candidate.dispose();return;}
    scene=candidate;
    section.classList.add('cinema-active');section.classList.remove('cinema-pending');section.dataset.scene='ready';
    scene.resize();inView=true;
    viewButtons.forEach(button=>button.disabled=false);
    resizeObserver=new ResizeObserver(()=>{scene?.resize();schedule();});resizeObserver.observe(host);
    observer?.disconnect();
    observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)schedule();else{cancelAnimationFrame(frame);frame=0;}},{threshold:0});
    observer.observe(section);
    toggle.hidden=false;schedule();
  }catch(error){
    if(ticket!==epoch)return;
    teardown();section.dataset.scene='fallback';toggle.hidden=true;
    // Le poster et le bouton d'achat restent disponibles ; pas d'écran d'erreur.
  }
}
function setup(){
  teardown();manualRotation=targetRotation=0;pointer={x:0,y:0};targetPointer={x:0,y:0};
  toggle.textContent=manualStill?'Activer la 3D':'Vue fixe';
  toggle.setAttribute('aria-pressed',String(manualStill || reduced.matches));
  toggle.hidden=reduced.matches;
  if(reduced.matches || manualStill){section.dataset.scene='static';return;}
  // Réserver la durée avant le chargement différé : un rechargement au milieu
  // doit restaurer le bon scroll même quand le moteur n'est pas encore en cache.
  section.classList.add('cinema-pending');section.dataset.scene='pending';
  observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();loadScene();}
  },{rootMargin:'650px 0px'});
  observer.observe(section);
}
viewButtons.forEach(button=>button.addEventListener('click',()=>{
  targetRotation=button.dataset.sceneView==='back'?Math.PI:0;
  viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  schedule();
}));
toggle.addEventListener('click',()=>{
  const visible=section.getBoundingClientRect().top<innerHeight && section.getBoundingClientRect().bottom>0;
  manualStill=!manualStill;setup();
  if(visible)section.scrollIntoView({behavior:'instant',block:'start'});
});
stage.addEventListener('pointermove',event=>{
  if(!finePointer.matches || !scene)return;
  const box=stage.getBoundingClientRect();
  targetPointer={x:clamp((event.clientX-box.left)/box.width,0,1)-.5,y:clamp((event.clientY-box.top)/box.height,0,1)-.5};schedule();
});
stage.addEventListener('pointerleave',()=>{targetPointer={x:0,y:0};schedule();});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{scene?.resize();schedule();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();});
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',schedule));
reduced.addEventListener('change',()=>{
  const visible=section.getBoundingClientRect().top<header.offsetHeight && section.getBoundingClientRect().bottom>innerHeight;
  setup();if(visible)section.scrollIntoView({behavior:'instant',block:'start'});
});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;});
window.addEventListener('pageshow',schedule);
setup();
