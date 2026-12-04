/**
 * Shader de la planète des offres.
 * Une vraie planète lumineuse (bandes, nuages, atmosphère, lumières côté nuit) et son anneau,
 * dont les secteurs sont proportionnels au nombre d'offres de chaque discipline.
 * La géométrie (anneau, sphère, caméra) est reprise à l'identique en JavaScript
 * (planete-geometrie.ts) pour poser les satellites exactement sur l'anneau.
 */
export const SOMMET = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

export const FRAGMENT = `precision highp float;
uniform vec2 resolution;uniform vec2 pointer;uniform float time;uniform float ice;
uniform vec3 shares;uniform float selected;uniform vec2 center;uniform float zoom;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vnoise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1.,0.,0.)),f.x),mix(hash3(i+vec3(0.,1.,0.)),hash3(i+vec3(1.,1.,0.)),f.x),f.y),
            mix(mix(hash3(i+vec3(0.,0.,1.)),hash3(i+vec3(1.,0.,1.)),f.x),mix(hash3(i+vec3(0.,1.,1.)),hash3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p*=2.03;a*=.5;}return s;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*resolution)/resolution.y;
 // Fond : nuit profonde, halos doux, trois couches d'étoiles
 vec3 col=mix(vec3(.022,.022,.05),vec3(.018,.065,.14),ice);
 col+=mix(vec3(.05,.1,.24),vec3(.12,.46,.78),ice)*exp(-length(uv-center-vec2(.2,.12))*2.6);
 col+=mix(vec3(.09,.03,.17),vec3(.08,.32,.62),ice)*exp(-length(uv-center-vec2(-.34,-.18))*3.2);
 for(int k=0;k<3;k++){
  float d=float(k)+1.;vec2 q=uv*(42.+d*21.)+pointer*d*.42;
  vec2 cell=floor(q),f=fract(q)-.5;float h=hash(cell+d);
  float star=step(.988-ice*.008,h)*exp(-length(f)*(100.-ice*28.)/d)*(.3+d*.17);
  col+=mix(vec3(.68,.82,.99),vec3(.86,.97,1.),ice)*star*(.6+.4*sin(time*1.3+h*40.));
 }
 vec2 p=(uv-center)/zoom-pointer*.024;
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
 vec3 baseRing=sector<.5?vec3(.95,.83,.61):(sector<1.5?vec3(.22,.74,.98):vec3(.96,.36,.58));
 vec3 iceRing=sector<.5?vec3(.78,.95,1.):(sector<1.5?vec3(.32,.86,1.):vec3(.62,.78,1.));
 vec3 ringColor=mix(baseRing,iceRing,ice*.75);
 float edge=min(min(abs(phase-shares.x),abs(phase-shares.x-shares.y)),min(phase,1.-phase));
 float separation=smoothstep(.001,.008,edge);
 float emphasis=selected<-.5?1.:(abs(sector-selected)<.1?1.5:.42);
 if(disc>0.){
  vec3 q3=ro+sphereT*rd;vec3 n=normalize(q3);vec3 v=-rd;
  float ang=time*.03;float cs=cos(ang),sn=sin(ang);
  vec3 sp=vec3(cs*q3.x-sn*q3.z,q3.y,sn*q3.x+cs*q3.z);
  float lat=sp.y/.566;
  float warp=fbm(sp*3.1+vec3(0.,time*.015,0.));
  float bands=sin((lat+warp*.6)*10.5)*.5+.5;
  float cont=fbm(sp*2.2+4.3);
  vec3 deep=mix(vec3(.05,.07,.3),vec3(.05,.2,.4),ice);
  vec3 mid=mix(vec3(.3,.22,.7),vec3(.34,.66,.9),ice);
  vec3 hi=mix(vec3(.98,.55,.78),vec3(.84,.96,1.),ice);
  vec3 base=mix(deep,mid,smoothstep(.2,.8,bands));
  base=mix(base,hi,smoothstep(.52,.82,cont)*.62*(1.-abs(lat)*.35));
  base=mix(base,vec3(.88,.92,1.),smoothstep(.8,.98,abs(lat))*.6);
  vec3 l=normalize(vec3(-.85,1.1,1.1));
  float dif=max(dot(n,l),0.);
  vec3 c=base*(.2+1.1*dif);
  float fres=pow(1.-max(dot(n,v),0.),2.5);
  vec3 atmo=mix(vec3(.4,.68,1.),vec3(.72,.96,1.),ice);
  c+=atmo*fres*(.3+.95*dif);
  vec3 h2=normalize(l+v);float spec=pow(max(dot(n,h2),0.),64.);
  c+=vec3(1.,.97,.9)*spec*.5*(1.-smoothstep(.55,.78,cont));
  float city=step(.935,vnoise(sp*40.))*smoothstep(.12,-.25,dot(n,l))*smoothstep(.42,.62,cont);
  c+=vec3(1.,.78,.36)*city*.95;
  col=c;
 }
 if(t>0.&&t<sphereT){col+=ringColor*(band*(.42+arcs)*1.28*separation*emphasis+fine*.28);}
 // Sillon bleu signature qui file vers la droite
 float cycle=mod(time+1.5,6.5);float run=clamp(cycle/1.25,0.,1.);
 vec2 head=center+vec2(-.75+run*1.55,.18+run*.14);vec2 delta=uv-head;
 float along=dot(delta,normalize(vec2(-1.55,-.14))),across=abs(dot(delta,normalize(vec2(-.14,1.55))));
 float meteor=exp(-across*720.)*exp(-max(along,0.)*11.)*step(0.,along)*step(cycle,1.25);
 col+=mix(vec3(.28,.78,1.),vec3(.82,.98,1.),ice)*meteor*.88;
 float grain=(hash(gl_FragCoord.xy)-.5)/255.;col+=grain;
 col*=1.-smoothstep(.55,1.3,length(uv))*.42;
 gl_FragColor=vec4(col,1.);
}`;
