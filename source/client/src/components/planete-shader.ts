/**
 * Shader de la planète orbitale des offres (Édition Exoplanète Impériale 3D).
 * Sphère volumétrique haute-définition (bandes atmosphériques, anticyclones, aurores polaires,
 * couronne de Rayleigh, villes bioluminescentes côté nuit) entourée d'un système d'anneaux
 * concentriques multi-bandes (divisions de Cassini, cristaux scintillants, ombre portée).
 * La géométrie (anneau R=0.91, sphère r²=0.32, caméra) reste strictement identique à
 * planete-geometrie.ts pour poser les satellites au pixel près.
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
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p*=2.04;a*=.5;}return s;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*resolution)/resolution.y;
 // 1. Fond Nébuleuse Cosmique & Champ Stellaire Profond
 vec3 col=mix(vec3(.028,.025,.075),vec3(.018,.075,.165),ice);
 col+=mix(vec3(.11,.16,.38),vec3(.15,.52,.86),ice)*exp(-length(uv-center-vec2(.16,.1))*2.1);
 col+=mix(vec3(.22,.06,.28),vec3(.09,.38,.72),ice)*exp(-length(uv-center-vec2(-.28,-.14))*2.5);
 col+=mix(vec3(.18,.13,.06),vec3(.22,.62,.88),ice)*exp(-length(uv-center)*1.45)*.45;
 for(int k=0;k<3;k++){
  float d=float(k)+1.;vec2 q=uv*(38.+d*22.)+pointer*d*.42;
  vec2 cell=floor(q),f=fract(q)-.5;float h=hash(cell+d);
  float star=step(.985-ice*.008,h)*exp(-length(f)*(92.-ice*26.)/d)*(.38+d*.22);
  col+=mix(vec3(.78,.88,1.),vec3(.88,.98,1.),ice)*star*(.65+.35*sin(time*1.6+h*40.));
 }

 // 2. Raytracing Caméra, Sphère (r²=0.32) & Plan des Anneaux
 vec2 p=(uv-center)/zoom-pointer*.024;
 vec3 ro=vec3(pointer.x*.13,pointer.y*.1,4.0);
 vec3 rd=normalize(vec3(p,-2.55));
 vec3 normal=normalize(vec3(.25+pointer.x*.06,.77,-.6));
 float t=-dot(ro,normal)/dot(rd,normal);vec3 hit=ro+t*rd;
 float ringR=length(hit);
 float angle=atan(hit.z,hit.x);
 float b=dot(ro,rd);float disc=b*b-dot(ro,ro)+.32;
 float sphereT=disc>0.?-b-sqrt(disc):100.;
 vec3 l=normalize(vec3(-.82,1.05,1.18));

 // Couronne atmosphérique externe (Rayleigh Halo autour du limbe)
 float limbDist=max(0.,-disc);
 float outerGlow=exp(-limbDist*22.)*(1.-step(0.,disc));
 vec3 haloCol=mix(vec3(.38,.68,1.)+vec3(.35,.12,.28)*smoothstep(-.2,.4,p.x),vec3(.55,.92,1.),ice);
 col+=haloCol*outerGlow*.72;

 // 3. Système d'Anneaux Concentriques Multi-Bandes (0.68 -> 1.24)
 float mainTrack=exp(-pow((ringR-.91)*32.,2.));
 float innerHalo=exp(-pow((ringR-.74)*46.,2.))*.68;
 float midBand=exp(-pow((ringR-.83)*55.,2.))*.78;
 float outerBand=exp(-pow((ringR-1.03)*48.,2.))*.74;
 float outerOrbit=exp(-pow((ringR-1.20)*75.,2.))*.48;
 // Sillons harmoniques façon Saturne & division de Cassini
 float ringlets=.55+.45*sin(ringR*145.-time*.4)*cos(ringR*62.);
 float cassini=1.-.78*exp(-pow((ringR-.965)*110.,2.));
 float ringDensity=(mainTrack*1.15+innerHalo+midBand+outerBand+outerOrbit)*ringlets*cassini;

 float arcs=.32+.68*pow(.5+.5*sin(angle*2.0-time*.08+ringR*4.),4.);
 float glitter=step(.965,hash(vec2(floor(angle*90.+time*1.2),floor(ringR*160.))))*mainTrack*1.4;
 float phase=fract(angle/6.28318+.5+time*.012);
 float sector=phase<shares.x?0.:(phase<shares.x+shares.y?1.:2.);
 vec3 baseRing=sector<.5?vec3(.98,.85,.58):(sector<1.5?vec3(.24,.78,1.):vec3(.98,.38,.64));
 vec3 iceRing=sector<.5?vec3(.82,.96,1.):(sector<1.5?vec3(.38,.88,1.):vec3(.72,.84,1.));
 vec3 ringColor=mix(baseRing,iceRing,ice*.75);
 float edge=min(min(abs(phase-shares.x),abs(phase-shares.x-shares.y)),min(phase,1.-phase));
 float separation=smoothstep(.001,.007,edge);
 float emphasis=selected<-.5?1.08:(abs(sector-selected)<.1?1.65:.38);

 // Ombre de la planète portée sur la partie arrière de l'anneau
 float ringShadow=1.-.62*smoothstep(.58,.42,length(hit-l*dot(hit,l)))*step(0.,-dot(hit,l));
 vec3 ringLight=ringColor*(ringDensity*(.48+arcs*.95)*separation*emphasis+glitter*vec3(1.,.98,.92))*ringShadow;

 // 4. Sphère de l'Exoplanète 3D
 if(disc>0.){
  vec3 q3=ro+sphereT*rd;vec3 n=normalize(q3);vec3 v=-rd;
  float ang=time*.045;float cs=cos(ang),sn=sin(ang);
  vec3 sp=vec3(cs*q3.x-sn*q3.z,q3.y,sn*q3.x+cs*q3.z);
  float lat=clamp(sp.y/.566,-1.,1.);
  float warp=fbm(sp*3.4+vec3(time*.02,time*.015,-time*.018));
  float warp2=fbm(sp*6.2-vec3(warp*1.4));
  float bands=sin((lat+warp*.52)*12.5+warp2*1.8)*.5+.5;
  float cont=fbm(sp*2.45+vec3(4.3,1.7,2.9));

  // Palette planétaire riche et lumineuse
  vec3 deep=mix(vec3(.07,.12,.38),vec3(.05,.24,.48),ice);
  vec3 mid=mix(vec3(.26,.38,.82),vec3(.28,.68,.94),ice);
  vec3 warm=mix(vec3(.96,.48,.74),vec3(.72,.92,1.),ice);
  vec3 gold=mix(vec3(.98,.84,.56),vec3(.92,.98,1.),ice);

  vec3 base=mix(deep,mid,smoothstep(.15,.85,bands));
  base=mix(base,warm,smoothstep(.44,.78,cont)*.72*(1.-abs(lat)*.28));
  base=mix(base,gold,smoothstep(.66,.92,warp2*bands)*.55);

  // Tempête anticyclonique (Grand Vortex Doré/Sakura)
  vec2 stormPos=vec2( fract(atan(sp.z,sp.x)/6.28318+.5)-.52, lat+.22 );
  float storm=exp(-dot(stormPos*vec2(4.5,8.5),stormPos*vec2(4.5,8.5)));
  base=mix(base,mix(vec3(1.,.78,.52),vec3(.88,.98,1.),ice),storm*.78);

  // Calottes glaciaires & Aurores Polaires boréales/australes
  base=mix(base,vec3(.92,.96,1.),smoothstep(.76,.96,abs(lat))*.75);
  float auroraBand=exp(-pow((abs(lat)-.78)*14.,2.))*fbm(vec3(sp.x*8.+time*.4,sp.z*8.,time*.2));
  vec3 auroraCol=mix(vec3(.25,.95,.78),vec3(.45,.92,1.),ice);

  float dif=max(dot(n,l),0.);
  float wrapDif=max(dot(n,l)+.28,0.)/1.28;
  // Ombre douce des anneaux sur l'équateur
  float eqShadow=1.-.22*exp(-pow((lat-.08)*9.,2.))*step(0.,dif);
  vec3 c=base*(.26+1.18*wrapDif*eqShadow);

  // Atmosphère de Rayleigh & Rim-Light
  float fres=pow(1.-max(dot(n,v),0.),2.35);
  vec3 atmo=mix(vec3(.38,.74,1.)+vec3(.42,.14,.32)*fres,vec3(.68,.96,1.),ice);
  c+=atmo*fres*(.42+.98*wrapDif);
  c+=auroraCol*auroraBand*1.35*(.5+.5*fres);

  // Reflet spéculaire océanique / cristallin
  vec3 h2=normalize(l+v);float spec=pow(max(dot(n,h2),0.),52.);
  c+=vec3(1.,.97,.9)*spec*.64*(1.-smoothstep(.52,.76,cont));

  // Constellations de cités bioluminescentes côté nuit
  float nightMask=smoothstep(.18,-.24,dot(n,l));
  float cityGrid=vnoise(sp*36.);
  float city=step(.915,cityGrid)*nightMask*smoothstep(.38,.62,cont);
  float cityArcs=smoothstep(.86,.93,cityGrid)*nightMask*smoothstep(.44,.65,cont)*.45;
  c+=mix(vec3(1.,.82,.42),vec3(.48,.94,1.),ice)*(city*1.25+cityArcs);
  col=c;
 }

 // 5. Superposition des Anneaux (devant la planète ou autour de la sphère)
 if(t>0.&&t<sphereT){
  col+=ringLight;
 }

 // 6. Sillon bleu signature Men-in-Black qui file vers la droite
 float cycle=mod(time+1.5,6.5);float run=clamp(cycle/1.25,0.,1.);
 vec2 head=center+vec2(-.75+run*1.55,.18+run*.14);vec2 delta=uv-head;
 float along=dot(delta,normalize(vec2(-1.55,-.14))),across=abs(dot(delta,normalize(vec2(-.14,1.55))));
 float meteor=exp(-across*720.)*exp(-max(along,0.)*11.)*step(0.,along)*step(cycle,1.25);
 col+=mix(vec3(.28,.78,1.),vec3(.82,.98,1.),ice)*meteor*.88;

 float grain=(hash(gl_FragCoord.xy)-.5)/255.;col+=grain;
 col*=1.-smoothstep(.58,1.35,length(uv))*.36;
 gl_FragColor=vec4(col,1.);
}`;
