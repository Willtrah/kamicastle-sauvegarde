// Progression pure : scroll avant/arrière et restauration produisent le même cadrage.
export const clamp = (n, min=0, max=1) => Math.min(max, Math.max(min,n));
export const lerp = (a,b,t) => a+(b-a)*t;
export const smooth = (start,end,p) => { const t=clamp((p-start)/(end-start)); return t*t*(3-2*t); };

const SHOTS = [
  {p:0,    x:.78, y:0,   z:6.5, ry:-.32, rx:.06, rz:-.06, focus:.04},
  {p:.25,  x:.90, y:.03, z:6.1, ry:.16,  rx:0,   rz:.025, focus:.04},
  {p:.49,  x:.78, y:.02, z:3.6, ry:-.18, rx:.04, rz:-.045,focus:.12},
  {p:.65,  x:.78, y:.02, z:3.8, ry:.22,  rx:.03, rz:.03,  focus:.06},
  {p:.85,  x:.80, y:0,   z:6.5, ry:6.06, rx:0,   rz:-.035,focus:.04},
  {p:1,    x:.82, y:0,   z:6.5, ry:6.12, rx:0,   rz:-.025,focus:.04},
];
export function sceneState(progress, mobile=false) {
  const p=clamp(Number.isFinite(progress)?progress:0);
  const i=Math.max(0,SHOTS.findIndex((shot,index)=>index<SHOTS.length-1 && p>=shot.p && p<=SHOTS[index+1].p));
  const a=SHOTS[i],b=SHOTS[i+1],t=smooth(a.p,b.p,p);
  const state=Object.fromEntries(['x','y','z','ry','rx','rz','focus'].map(key=>[key,lerp(a[key],b[key],t)]));
  if(mobile){state.x=0;state.z*=1.08;state.rz*=.7;}
  state.chapter=p<.32?0:p<.7?1:2;
  state.paper=smooth(.87,1,p);
  return state;
}
