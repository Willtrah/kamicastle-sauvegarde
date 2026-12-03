import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const $ = (id) => document.getElementById(id);
const canvas = $("viewport");
const loader = new GLTFLoader();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03090b);
scene.fog = new THREE.FogExp2(0x071215, 0.021);

const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.04, 135);
camera.position.set(0, 0, 0);
const yawRoot = new THREE.Object3D();
const pitchRoot = new THREE.Object3D();
yawRoot.position.set(4, 1.65, -5);
yawRoot.rotation.y = -Math.PI / 2;
pitchRoot.add(camera);
yawRoot.add(pitchRoot);
scene.add(yawRoot);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

scene.add(new THREE.HemisphereLight(0x6da7a9, 0x071014, 0.64));
scene.add(new THREE.AmbientLight(0x2d4a4b, 0.42));
const flashlight = new THREE.SpotLight(0xc9f2ee, 150, 24, Math.PI / 7.5, 0.52, 1.35);
flashlight.castShadow = true;
flashlight.shadow.mapSize.set(1024, 1024);
flashlight.shadow.bias = -0.0007;
const flashlightTarget = new THREE.Object3D();
flashlight.position.set(0, 0, 0);
flashlightTarget.position.set(0, 0, -1);
camera.add(flashlight);
camera.add(flashlightTarget);
flashlight.target = flashlightTarget;
const lanternFill = new THREE.PointLight(0x84b9c1, 1.6, 7, 2);
camera.add(lanternFill);
lanternFill.position.set(0, -0.1, 0);

const ambientLights = [];
function addPoint(name, x, y, z, color, intensity, distance, radius=1.2) {
  const light = new THREE.PointLight(color, intensity, distance, 2);
  light.name = name;
  light.position.set(x, y, z);
  light.castShadow = false;
  scene.add(light);
  ambientLights.push(light);
  return light;
}
addPoint("Balise rouge · entrée", 4, 2.9, -8, 0xff351f, 16, 11, 2.2);
addPoint("Galerie de casiers", 18, 2.8, -5, 0x47aeb1, 7, 13, 2.8);
addPoint("Alerte · salle des pompes", 34.5, 5.3, -2.5, 0xe4432d, 25, 16, 2.8);
addPoint("Pompes · froide", 42, 4.7, -7, 0x39859a, 18, 20, 3.2);
addPoint("Réfectoire · urgence", 53, 2.8, -12, 0xdc3728, 12, 15, 2.2);
addPoint("Réfectoire · froide", 61, 2.7, -5, 0x377c8d, 10, 13, 2.4);
addPoint("Archives · veille", 39, 2.8, -25, 0xa62e24, 9, 15, 2.2);
addPoint("Chambre des marées", 21, 4.8, -28.5, 0x45b7bc, 28, 17, 3.0);
addPoint("Rouge · émetteur", 15.3, 2.7, -33.2, 0xc83223, 8, 12, 2.0);

const worldMeshes = [];
const colliders = [];
const interactables = new Map();
const pickups = new Map();
const relayRoots = new Map();
const relaysTuned = new Set();
const logsRead = new Set();
const PLAYER_RADIUS = 0.28;
const NAV_SCALE = 2, MAP_W = 132, MAP_H = 74;
let navGrid = [];
let monsterRoot = null, monsterArmature = null, monsterMixer = null, monsterActions = {};
let monsterAnimation = "";
let state = "loading", pausedState = "playing";
let hasFuse = false, hasKeycard = false, torchOn = true, battery = 82, crouching = false;
let breath = 4, breathCooldown = 0, mapVisible = true;
let tide = 270, elapsed = 0, timerStarted = false;
let tune = null, activeConsole = null;
let subtitleTime = 0, warningTime = 0, flashCooldown = 0, stepClock = 0, heartClock = 0, dripClock = 0;
let message = "";
let audio = null;
const keys = Object.create(null);
const player = { x: 4, z: -5, yaw: -Math.PI/2, pitch: 0, bob: 0, moveAmount: 0, noise: 0 };
const enemy = { x: 45, z: -8, active: false, alertUntil: 0, nextPathAt: 0, path: [], patrol: 0, frozen: 0, speed: .82 };
const patrolPoints = [
  {x:45,z:-8}, {x:48,z:-7}, {x:57,z:-7}, {x:59,z:-12}, {x:58,z:-18},
  {x:49,z:-20}, {x:44,z:-23}, {x:38,z:-25}, {x:32,z:-24}, {x:23,z:-28}
];
let lastFrame = performance.now();
let hasModel = false;
let raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);
const audioMessages = [
  "— ENREGISTREMENT 01 — La capitaine dit que la porte écoute.",
  "— ENREGISTREMENT 02 — J’ai entendu des pas au plafond.",
  "— ENREGISTREMENT 03 — Ne réponds pas si la radio parle avant toi."
];

function showMessage(text, seconds=3.8) {
  message = text;
  $("subtitle").textContent = text;
  $("subtitle").classList.add("visible");
  subtitleTime = seconds;
}
function showWarning(text, seconds=2.7) {
  $("warning").textContent = text;
  $("warning").classList.add("visible");
  warningTime = seconds;
}
function setLoad(text) { $("load-status").textContent = text; }
function clamp(v,a,b) { return Math.max(a,Math.min(b,v)); }
function distanceXZ(a,b) { return Math.hypot(a.x-b.x,a.z-b.z); }
function updateCamera() {
  yawRoot.position.set(player.x, crouching ? 1.12 : 1.65, player.z);
  yawRoot.rotation.y = player.yaw;
  pitchRoot.rotation.x = player.pitch;
  const bob = Math.sin(player.bob) * player.moveAmount * (crouching ? .018 : .036);
  camera.position.set(0, bob, 0);
}
function meshName(obj) { return (obj.name || "").toUpperCase(); }

function pointBlocked(x,z,radius=PLAYER_RADIUS) {
  const mapY = -z;
  if(x < .4 || x > 64 || mapY < .4 || mapY > 34) return true;
  for(const c of colliders) {
    if(x+radius > c.minX && x-radius < c.maxX && mapY+radius > c.minY && mapY-radius < c.maxY) return true;
  }
  return false;
}
function createNavGrid() {
  navGrid = Array.from({length:MAP_H},(_,y)=>Array.from({length:MAP_W},(_,x)=>!pointBlocked(x/NAV_SCALE+.25,-(y/NAV_SCALE+.25),.12)));
}
function mapCoordFromWorld(x,z) {
  return {x:clamp(Math.floor(x*NAV_SCALE),0,MAP_W-1),y:clamp(Math.floor(-z*NAV_SCALE),0,MAP_H-1)};
}
function findPath(sx,sy,tx,ty) {
  sx=clamp(Math.floor(sx*NAV_SCALE),0,MAP_W-1);sy=clamp(Math.floor(sy*NAV_SCALE),0,MAP_H-1);
  tx=clamp(Math.floor(tx*NAV_SCALE),0,MAP_W-1);ty=clamp(Math.floor(ty*NAV_SCALE),0,MAP_H-1);
  const key=(x,y)=>y*MAP_W+x, start=key(sx,sy), goal=key(tx,ty);
  if(!navGrid[sy]?.[sx] || !navGrid[ty]?.[tx]) return [];
  const q=[[sx,sy]], visited=new Set([start]), first=new Map(), dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let i=0;i<q.length;i++) {
    const [x,y]=q[i], here=key(x,y);
    if(here===goal) {
      const path=[];let k=goal;
      while(k!==start){const px=k%MAP_W,py=Math.floor(k/MAP_W);path.push({x:px/NAV_SCALE+.25,z:-(py/NAV_SCALE+.25)});k=first.get(k);if(k==null)break;}
      return path.reverse();
    }
    for(const [dx,dy] of dirs) {
      const nx=x+dx,ny=y+dy,k=key(nx,ny);
      if(nx<0||nx>=MAP_W||ny<0||ny>=MAP_H||visited.has(k)||!navGrid[ny][nx])continue;
      visited.add(k);first.set(k,here);q.push([nx,ny]);
    }
  }
  return [];
}

function updateMission() {
  const mainCount=(relaysTuned.has("RELAY_PUMP_01")?1:0)+(relaysTuned.has("RELAY_MESS_02")?1:0);
  const finalCount=["RELAY_SIGNAL_1","RELAY_SIGNAL_2","RELAY_SIGNAL_3"].filter(n=>relaysTuned.has(n)).length;
  const p=$("progress");p.innerHTML="";
  for(let i=0;i<2;i++){const dot=document.createElement("i");dot.className=i<mainCount?"on":"";p.appendChild(dot);}
  p.appendChild(Object.assign(document.createElement("i"),{style:"width:5px;background:transparent"}));
  for(let i=0;i<3;i++){const dot=document.createElement("i");dot.className=i<finalCount?"on":"";p.appendChild(dot);}
  if(!hasFuse){$("objective").textContent="Récupérer le fusible de secours";$("mission-text").textContent="Une armoire de maintenance est ouverte, dans la galerie des casiers.";}
  else if(!relaysTuned.has("RELAY_PUMP_01")){$("objective").textContent="Réveiller la balise des pompes";$("mission-text").textContent="Le premier relais attend un fusible, au nord de la galerie.";}
  else if(!hasKeycard){$("objective").textContent="Trouver la carte des archives";$("mission-text").textContent="Passe par le connecteur nord. La radio indique une salle à l’est.";}
  else if(!relaysTuned.has("RELAY_MESS_02")){$("objective").textContent="Réveiller la balise du réfectoire";$("mission-text").textContent="La carte ouvre le second relais, dans la salle noyée.";}
  else if(finalCount<3){$("objective").textContent="Accorder les transducteurs";$("mission-text").textContent="Archives à l’ouest. La chambre des marées attend trois impulsions.";}
  else {$("objective").textContent="Liaison de surface établie";$("mission-text").textContent="Décide ce qui remontera jusqu’à la surface.";}
}
function rootPosition(root) {
  root.updateWorldMatrix(true,false);
  const p=new THREE.Vector3();root.getWorldPosition(p);return p;
}
function nearbyInteractable() {
  let best=null, nearest=2.15;
  for(const [name,obj] of interactables) {
    if(!obj.visible)continue;
    if(name.startsWith("RELAY_")&&relaysTuned.has(name))continue;
    if(name.startsWith("PICKUP_")&&pickups.get(name)===false)continue;
    const p=rootPosition(obj), d=distanceXZ({x:p.x,z:p.z},player);
    if(d<nearest){nearest=d;best={name,obj,d};}
  }
  return best;
}
function interactionPrompt(target) {
  if(!target){$("interaction").classList.remove("visible");return;}
  let text="";
  if(target.name==="PICKUP_FUSE_MAIN")text="E  ·  RÉCUPÉRER LE FUSIBLE";
  else if(target.name==="PICKUP_ARCHIVE_KEY")text="E  ·  CARTE D’ACCÈS ARCHIVES";
  else if(target.name.startsWith("PICKUP_BATTERY"))text="E  ·  CELLULE DE LAMPE";
  else if(target.name.startsWith("PICKUP_LOG")||target.name==="PICKUP_TAPE_FINAL")text="E  ·  ÉCOUTER L’ENREGISTREMENT";
  else if(target.name==="RELAY_PUMP_01")text=hasFuse?"E  ·  ACCORDER LA BALISE":"FUSIBLE MANQUANT";
  else if(target.name==="RELAY_MESS_02")text=hasKeycard?"E  ·  ACCORDER LA BALISE":"CARTE D’ARCHIVES REQUISE";
  else if(target.name.startsWith("RELAY_SIGNAL_"))text=hasKeycard?"E  ·  ACCORDER LE TRANSDUCTEUR":"CARTE D’ARCHIVES REQUISE";
  $("interaction").textContent=text;
  $("interaction").classList.toggle("visible",!!text);
}

function beginTuning(root) {
  activeConsole=root;
  tune={phase:.02,hits:0,misses:0};
  state="tuning";
  $("tuning").classList.remove("hidden");
  $("tuning-name").textContent=root.name.replaceAll("_"," ").replace("RELAY ","").replace("SIGNAL","TRANSDUCTEUR").toLocaleUpperCase("fr");
  $("tuning-feedback").textContent="Écoute le rythme…";
  $("pips").querySelectorAll("i").forEach(i=>i.classList.remove("on"));
  tone(126,.65,"sine",.044,-35);
}
function onInteract() {
  const target=nearbyInteractable();
  if(!target){showWarning("Rien à portée de main.");return;}
  const name=target.name;
  if(name==="PICKUP_FUSE_MAIN"){
    pickups.set(name,false);target.obj.visible=false;hasFuse=true;updateMission();tone(520,.25,"triangle",.04,140);
    showMessage("Fusible de secours récupéré. Quelqu’un a laissé la porte ouverte.",3.5);return;
  }
  if(name==="PICKUP_ARCHIVE_KEY"){
    pickups.set(name,false);target.obj.visible=false;hasKeycard=true;updateMission();tone(380,.2,"sine",.035,120);
    showMessage("Carte d’archives récupérée. Le réfectoire est déverrouillé.",3.2);return;
  }
  if(name.startsWith("PICKUP_BATTERY")){
    pickups.set(name,false);target.obj.visible=false;battery=Math.min(100,battery+40);tone(460,.15,"sine",.035,100);
    showMessage("Cellule sèche. La lampe reprend.",2.4);return;
  }
  if(name.startsWith("PICKUP_LOG")||name==="PICKUP_TAPE_FINAL"){
    pickups.set(name,false);target.obj.visible=false;const index=logsRead.size;logsRead.add(name);
    showMessage(audioMessages[Math.min(index,audioMessages.length-1)],4.6);tone(155,.42,"triangle",.024,-38);return;
  }
  if(name==="RELAY_PUMP_01"&&!hasFuse){showMessage("Sans fusible, le relais ne répondra pas.",2.8);return;}
  if((name==="RELAY_MESS_02"||name.startsWith("RELAY_SIGNAL_"))&&!hasKeycard){showMessage("La serrure refuse la carte de la galerie.",2.8);return;}
  beginTuning(target.obj);
}
function hitSignal() {
  if(!tune||!activeConsole)return;
  if(tune.phase>.418&&tune.phase<.582){
    tune.hits++;tune.misses=0;radioChord(tune.hits);
    const pip=$("pips").querySelectorAll("i")[tune.hits-1];if(pip)pip.classList.add("on");
    $("tuning-feedback").textContent=["Impulsion reçue","Phase verrouillée","Signal stable"][tune.hits-1]||"Signal stable";
    if(tune.hits>=3)finishTuning();
  }else{
    tune.misses++;$("tuning-feedback").textContent=tune.misses>=3?"La porteuse dérive — réessaie.":"Trop tôt. Attends la prochaine pulsation.";
    tone(86,.14,"triangle",.025,-32);
    enemy.alertUntil=Math.max(enemy.alertUntil,performance.now()/1000+2.2);
    if(tune.misses>=3){tune.hits=0;tune.misses=0;$("pips").querySelectorAll("i").forEach(i=>i.classList.remove("on"));}
  }
}
function finishTuning() {
  const name=activeConsole.name;
  relaysTuned.add(name);
  state="playing";$("tuning").classList.add("hidden");activeConsole=null;tune=null;
  updateMission();radioChord(3);tone(194,.65,"sine",.055,165);
  if(name==="RELAY_PUMP_01"){
    timerStarted=true;elapsed=.01;enemy.active=true;enemy.alertUntil=performance.now()/1000+7;
    if(monsterRoot)monsterRoot.visible=true;
    showMessage("Une seconde voix entre dans la radio : « Je t’ai entendue descendre. »",5.5);
    showWarning("UN PAS RÉSONNE DANS LA SALLE DES POMPES",3.3);
  }else if(name==="RELAY_MESS_02"){
    showMessage("Le réfectoire se rallume. Au-dessus, quelque chose marche à rebours.",4.5);
    enemy.alertUntil=performance.now()/1000+5;
  }else{
    const count=["RELAY_SIGNAL_1","RELAY_SIGNAL_2","RELAY_SIGNAL_3"].filter(n=>relaysTuned.has(n)).length;
    if(count===3){state="ending";$("ending-screen").classList.remove("hidden");document.exitPointerLock?.();showMessage("Le signal remonte. Quelque chose remonte avec lui.",4.4);}
    else showMessage("Un transducteur tient la fréquence. Deux autres restent muets.",3.8);
  }
}

function initAudio() {
  if(audio){audio.ctx.resume();return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ctx=new AC(),master=ctx.createGain(),drone=ctx.createGain(),low=ctx.createBiquadFilter();
  master.gain.value=.55;low.type="lowpass";low.frequency.value=310;drone.gain.value=.12;
  low.connect(drone);drone.connect(master);master.connect(ctx.destination);
  const o1=ctx.createOscillator(),o2=ctx.createOscillator();o1.type="sine";o1.frequency.value=36.8;o2.type="triangle";o2.frequency.value=53.1;o2.detune.value=-8;o1.connect(low);o2.connect(low);o1.start();o2.start();
  const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.52;
  const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),noiseGain=ctx.createGain();
  noise.buffer=buffer;noise.loop=true;filter.type="lowpass";filter.frequency.value=360;noiseGain.gain.value=.065;
  noise.connect(filter);filter.connect(noiseGain);noiseGain.connect(master);noise.start();
  audio={ctx,master,drone,low,noiseGain};
}
function tone(freq,duration=.18,wave="sine",volume=.045,slide=0) {
  if(!audio)return;
  const c=audio.ctx,o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(freq,c.currentTime);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(32,freq+slide),c.currentTime+duration);
  g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);
  o.connect(g);g.connect(audio.master);o.start();o.stop(c.currentTime+duration+.03);
}
function radioChord(n) {
  [147,220,294].forEach((f,i)=>setTimeout(()=>tone(f+(n%3)*7,.42,"sine",.031),i*140));
}
function soundUpdate(dt,danger) {
  if(!audio)return;
  const d=enemy.active?distanceXZ(enemy,player):99;
  const proximity=enemy.active?clamp((8-d)/8,0,1):0;
  audio.drone.gain.setTargetAtTime(.085+proximity*.1,audio.ctx.currentTime,.7);
  audio.low.frequency.setTargetAtTime(285-proximity*110,audio.ctx.currentTime,.6);
  audio.noiseGain.gain.setTargetAtTime(.055+proximity*.024,audio.ctx.currentTime,.8);
  heartClock+=dt;if(proximity>.23&&heartClock>1.3-proximity*.68){heartClock=0;tone(49,.24,"sine",.035+proximity*.03,-14);}
  dripClock+=dt;if(dripClock>4.5+Math.random()*4.5){dripClock=0;if(!danger)tone(1200+Math.random()*700,.10,"sine",.012,-480);}
}

function canMove(x,z) { return !pointBlocked(x,z); }
function movePlayer(dt) {
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  const sideways=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);
  const rx=Math.cos(player.yaw),rz=-Math.sin(player.yaw);
  let dx=fx*forward+rx*sideways,dz=fz*forward+rz*sideways;
  const mag=Math.hypot(dx,dz);if(mag>0){dx/=mag;dz/=mag;}
  const moving=mag>0,running=moving&&(keys.ShiftLeft||keys.ShiftRight)&&!crouching;
  const holding=keys.KeyG&&breath>0&&breathCooldown<=0;
  if(holding){breath=Math.max(0,breath-dt);if(breath<=0)breathCooldown=12;}
  else{breath=Math.min(4,breath+dt*.3);breathCooldown=Math.max(0,breathCooldown-dt);}
  const speed=crouching?1.15:(running?3.7:2.12);
  const nx=player.x+dx*speed*dt,nz=player.z+dz*speed*dt;
  if(canMove(nx,player.z))player.x=nx;
  if(canMove(player.x,nz))player.z=nz;
  player.moveAmount=moving?1:0;player.noise=running?1.08:(moving?(crouching ? .08 : .27):.035);
  if(moving){player.bob+=dt*(running?10.7:crouching?4.1:7.0);stepClock+=dt;if(!crouching&&stepClock>(running ? .31 : .57)){stepClock=0;tone(running?75:58,.06,"triangle",running ? .03 : .014,-14);}}
  if(torchOn&&battery>0){battery=Math.max(0,battery-dt*(running ? .25 : .16));flashlight.intensity=battery<18?150*(.72+Math.random()*.28):150*clamp(battery/35,.68,1);if(battery===0){torchOn=false;flashlight.intensity=0;lanternFill.intensity=0;showWarning("BATTERIE DE LA LAMPE ÉPUISÉE");tone(110,.35,"sine",.045,-65);}}
  if(holding) $("breath").textContent="SOUFFLE RETENU";
  else if(breathCooldown>0) $("breath").textContent="RÉCUPÉRATION";
  else $("breath").textContent=crouching?"ACCROUPIE":"";
  updateCamera();
}

function monsterSeesPlayer() {
  if(!monsterRoot)return false;
  const eye=monsterRoot.position.clone().add(new THREE.Vector3(0,1.9,0));
  const target=new THREE.Vector3(player.x,1.2,player.z);
  const d=eye.distanceTo(target);if(d>18)return false;
  const direction=target.clone().sub(eye).normalize();
  raycaster.set(eye,direction);raycaster.far=d-.25;
  const hits=raycaster.intersectObjects(worldMeshes,false);
  return hits.length===0;
}
function monsterInBeam() {
  if(!monsterRoot||!torchOn||battery<=0)return false;
  const d=distanceXZ(enemy,player);if(d>11)return false;
  const fwd=new THREE.Vector3();camera.getWorldDirection(fwd);fwd.y=0;fwd.normalize();
  const toward=new THREE.Vector3(enemy.x-player.x,0,enemy.z-player.z).normalize();
  if(fwd.dot(toward)<.93)return false;
  return monsterSeesPlayer();
}
function setMonsterAnimation(name) {
  if(!monsterMixer||monsterAnimation===name)return;
  const next=monsterActions[name];
  if(!next)return;
  const previous=monsterActions[monsterAnimation];
  next.reset().fadeIn(.28).play();
  if(previous)previous.fadeOut(.22);
  monsterAnimation=name;
}
function updateMonster(dt) {
  if(!enemy.active||!monsterRoot)return;
  const now=performance.now()/1000,d=distanceXZ(enemy,player);
  const seen=monsterSeesPlayer(),beam=monsterInBeam();
  const loud=player.noise>(keys.KeyG ? .22 : .32)&&d<13;
  const flashlightAttract=torchOn&&d<9&&seen;
  if(loud||flashlightAttract)enemy.alertUntil=now+7;
  if(beam){enemy.frozen=now+1.15;enemy.alertUntil=Math.max(enemy.alertUntil,now+1.1);showWarning("LE VEILLEUR RECULE DANS LA LUMIÈRE",.9);}
  if(now>enemy.nextPathAt){
    enemy.nextPathAt=now+.65;
    let target;
    if(now<enemy.alertUntil)target={x:player.x,z:player.z};
    else {
      target=patrolPoints[enemy.patrol%patrolPoints.length];
      if(distanceXZ(enemy,target)<1.1)enemy.patrol=(enemy.patrol+1)%patrolPoints.length;
      target=patrolPoints[enemy.patrol%patrolPoints.length];
    }
    enemy.path=findPath(Math.floor(enemy.x),Math.floor(-enemy.z),Math.floor(target.x),Math.floor(-target.z));
  }
  if(now>=enemy.frozen&&enemy.path.length){
    const waypoint=enemy.path[0],vx=waypoint.x-enemy.x,vz=waypoint.z-enemy.z,len=Math.hypot(vx,vz);
    if(len<.38){enemy.path.shift();}
    else {
      const speed=now<enemy.alertUntil?1.27:.66;
      const nx=enemy.x+vx/len*speed*dt,nz=enemy.z+vz/len*speed*dt;
      if(canMove(nx,enemy.z))enemy.x=nx;
      if(canMove(enemy.x,nz))enemy.z=nz;
    }
  }
  monsterRoot.position.set(enemy.x,0,enemy.z);
  const dx=player.x-enemy.x,dz=player.z-enemy.z;
  monsterRoot.rotation.y=Math.atan2(-dz,dx);
  if(d<2.1&&seen&&!beam){showDeath();return;}
  if(beam)setMonsterAnimation("Search");
  else if(d<9&&now<enemy.alertUntil)setMonsterAnimation("Hunt");
  else if(enemy.path.length)setMonsterAnimation("Walk");
  else setMonsterAnimation("Idle");
  if(d<5&&seen){$("warning").textContent="LE VEILLEUR EST PROCHE";$("warning").classList.add("visible");$("damage").classList.toggle("hot",d<3);}
  else $("damage").classList.remove("hot");
}
function showDeath() {
  if(state==="dead")return;
  state="dead";document.exitPointerLock?.();$("flash").classList.remove("hidden");$("flash").classList.add("show");
  setTimeout(()=>{$("flash").classList.add("hidden");$("flash").classList.remove("show");$("result-kicker").textContent="ENREGISTREMENT INTERROMPU";$("result-title").textContent="Quelque chose a pris ta main."; $("result-copy").textContent="Dans le noir, la radio répète le dernier son que tu as fait. Puis une voix répond, avec ton propre souffle."; $("restart").textContent="RECOMMENCER LA PLONGÉE";$("result-screen").classList.remove("hidden");},450);
}
function updateTuning(dt) {
  if(!tune)return;
  tune.phase=(tune.phase+dt*.57)%1;
  $("needle").style.left=(tune.phase*100)+"%";
}

function updateHUD() {
  $("battery-label").textContent=Math.round(battery)+"%";
  $("battery-fill").style.width=battery+"%";
  $("battery-fill").style.opacity=torchOn?"1":".32";
  if(timerStarted){
    const left=Math.max(0,tide-elapsed),m=Math.floor(left/60),s=Math.floor(left%60);
    $("timer").textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
    $("tide-fill").style.width=((elapsed/tide)*100)+"%";
  }else{$("timer").textContent="— — : — —";$("tide-fill").style.width="0%";}
  if(state==="playing")interactionPrompt(nearbyInteractable());
  else $("interaction").classList.remove("visible");
  drawMap();
}
function drawMap() {
  const c=$("map"),g=c.getContext("2d"),w=c.width,h=c.height,s=2.55,ox=12,oy=9;
  g.clearRect(0,0,w,h);g.fillStyle="rgba(2,8,10,.88)";g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=11){g.strokeStyle="rgba(167,198,182,.06)";g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  for(let y=0;y<h;y+=11){g.strokeStyle="rgba(167,198,182,.06)";g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  function room(x1,y1,x2,y2,color){
    g.fillStyle=color;g.fillRect(ox+x1*s,h-oy-y2*s,(x2-x1)*s,(y2-y1)*s);
  }
  room(0,0,8,10,"rgba(116,155,145,.31)");
  room(8,3.5,32,6.5,"rgba(115,155,145,.22)");
  room(32,0,50,16,"rgba(116,155,145,.27)");
  room(50,1,64,13,"rgba(116,155,145,.23)");
  room(32,18,48,28,"rgba(116,155,145,.26)");
  room(14,22,28,34,"rgba(116,155,145,.30)");
  room(38,16,42,18,"rgba(115,155,145,.22)");
  room(57,13,60,20,"rgba(115,155,145,.22)");
  room(48,17.5,60,20.5,"rgba(115,155,145,.22)");
  room(28,22.5,32,25.5,"rgba(115,155,145,.22)");
  const markers=[
    {x:23.5,y:4.2,color:hasFuse?"#50e4ca":"#d4ad6e"},
    {x:35.3,y:8.1,color:relaysTuned.has("RELAY_PUMP_01")?"#6de0bd":"#ce765f"},
    {x:60.7,y:7.1,color:relaysTuned.has("RELAY_MESS_02")?"#6de0bd":"#ce765f"},
    {x:36.8,y:25.9,color:hasKeycard?"#50e4ca":"#d4ad6e"},
    {x:21,y:23.5,color:relaysTuned.has("RELAY_SIGNAL_1")?"#6de0bd":"#ce765f"},
    {x:25.33,y:31,color:relaysTuned.has("RELAY_SIGNAL_2")?"#6de0bd":"#ce765f"},
    {x:16.67,y:31,color:relaysTuned.has("RELAY_SIGNAL_3")?"#6de0bd":"#ce765f"}
  ];
  for(const m of markers){if(!m.color)continue;g.fillStyle=m.color;g.beginPath();g.arc(ox+m.x*s,h-oy-m.y*s,2.4,0,Math.PI*2);g.fill();}
  if(enemy.active){g.fillStyle="#e95d48";g.beginPath();g.arc(ox+enemy.x*s,h-oy+enemy.z*s,2.3,0,Math.PI*2);g.fill();}
  const px=ox+player.x*s,py=h-oy+player.z*s;
  g.save();g.translate(px,py);g.rotate(-player.yaw);g.fillStyle="#e2f4dc";g.beginPath();g.moveTo(5,0);g.lineTo(-3,-2.4);g.lineTo(-1.6,0);g.lineTo(-3,2.4);g.closePath();g.fill();g.restore();
}

function setGameState(next) {
  state=next;
  $("title-screen").classList.toggle("hidden",next!=="menu");
  $("pause-screen").classList.toggle("hidden",next!=="paused");
  $("ending-screen").classList.toggle("hidden",next!=="ending");
  $("result-screen").classList.toggle("hidden",next!=="result"&&next!=="dead");
  $("hud").classList.toggle("hidden",next==="loading"||next==="menu");
  $("help").classList.toggle("hidden",next!=="playing"&&next!=="tuning");
}
function beginGame() {
  if(!hasModel)return;
  initAudio();setGameState("playing");canvas.requestPointerLock?.();showMessage("Le câble est encore chaud. Quelqu’un vient de passer ici.",4.5);
  updateMission();
}
function pauseGame() {
  if(state!=="playing"&&state!=="tuning")return;
  pausedState=state;Object.keys(keys).forEach(k=>keys[k]=false);
  setGameState("paused");document.exitPointerLock?.();if(audio)audio.ctx.suspend();
}
function resumeGame() {
  if(state!=="paused")return;
  setGameState(pausedState);if(audio)audio.ctx.resume();canvas.requestPointerLock?.();
}
function resetGame() {
  player.x=4;player.z=-5;player.yaw=-Math.PI/2;player.pitch=0;player.bob=0;player.moveAmount=0;
  hasFuse=false;hasKeycard=false;torchOn=true;battery=82;crouching=false;breath=4;breathCooldown=0;
  timerStarted=false;elapsed=0;relaysTuned.clear();logsRead.clear();tide=270;
  for(const [name,obj] of pickups){pickups.set(name,true);obj.visible=true;}
  for(const [name,obj] of relayRoots){relaysTuned.delete(name);obj.visible=true;setRelayGlow(obj,false);}
  enemy.x=45;enemy.z=-8;enemy.active=false;enemy.alertUntil=0;enemy.nextPathAt=0;enemy.path=[];enemy.patrol=0;enemy.frozen=0;
  if(monsterRoot){monsterRoot.visible=false;monsterRoot.position.set(enemy.x,0,enemy.z);}
  if(monsterMixer){monsterMixer.stopAllAction();monsterAnimation="";setMonsterAnimation("Idle");}
  $("restart").textContent="RECOMMENCER LA PLONGÉE";$("result-kicker").textContent="ENREGISTREMENT TERMINÉ";
  setGameState("playing");if(audio)audio.ctx.resume();canvas.requestPointerLock?.();updateMission();showMessage("Le câble est encore chaud. Quelqu’un vient de passer ici.",4);
}
function setRelayGlow(root,on) {
  root.traverse(o=>{if(meshName(o).includes("SCREEN_GLOW"))o.material?.color?.set(on?0x57dbb0:0xc38b58);});
}
function finish(which) {
  if(state!=="ending")return;
  setGameState("result");document.exitPointerLock?.();
  if(which==="broadcast"){
    $("result-kicker").textContent="TRANSMISSION TERMINÉE · 02:24";
    $("result-title").textContent="La surface répond.";
    $("result-copy").textContent="Les voix sortent de la tempête, une à une. Dans le casque, celle de la capitaine murmure ton nom avant que la liaison se coupe. Au-dessus, les feux du port s’allument.";
    tone(330,1,"sine",.05,-100);
  }else{
    $("result-kicker").textContent="ÉMETTEUR COUPÉ · 02:24";
    $("result-title").textContent="La mer garde le silence.";
    $("result-copy").textContent="Le grondement s’arrête. L’eau retombe contre les vitres. Alors, depuis la radio muette, trois coups frappent la coque. À l’intérieur.";
    tone(74,1,"triangle",.05,-30);
  }
}

function handleKeyDown(e) {
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(e.code==="Escape"){if(state==="playing"||state==="tuning")pauseGame();else if(state==="paused")resumeGame();return;}
  if(state==="menu"){if(e.code==="Enter")beginGame();return;}
  if(state==="paused"){if(e.code==="Enter")resumeGame();return;}
  if(state==="ending"){if(e.code==="Digit1"||e.code==="Numpad1")finish("broadcast");if(e.code==="Digit2"||e.code==="Numpad2")finish("silence");return;}
  if(state==="tuning"){if(e.code==="KeyE"||e.code==="Space")hitSignal();return;}
  if(state!=="playing")return;
  if(e.code==="KeyE"&&!e.repeat)onInteract();
  if(e.code==="KeyF"&&!e.repeat){
    torchOn=!torchOn&&battery>0;flashlight.intensity=torchOn?150*clamp(battery/35,.68,1):0;lanternFill.intensity=torchOn?1.6:0;
    tone(torchOn?310:160,.12,"sine",.025,torchOn?35:-50);
  }
  if(e.code==="KeyC"&&!e.repeat)crouching=!crouching;
  if(e.code==="KeyM"&&!e.repeat){mapVisible=!mapVisible;$("map-panel").classList.toggle("hidden",!mapVisible);}
  keys[e.code]=true;
}
window.addEventListener("keydown",handleKeyDown);
window.addEventListener("keyup",e=>{keys[e.code]=false;});
window.addEventListener("blur",()=>{Object.keys(keys).forEach(k=>keys[k]=false);if(state==="playing"||state==="tuning")pauseGame();});
document.addEventListener("pointerlockchange",()=>{if(document.pointerLockElement!==canvas&&state==="playing")pauseGame();});
document.addEventListener("mousemove",e=>{
  if(state!=="playing")return;
  if(document.pointerLockElement===canvas){player.yaw-=e.movementX*.0022;player.pitch=clamp(player.pitch-e.movementY*.0019,-1.28,1.28);}
  else if(e.buttons===1){player.yaw-=e.movementX*.004;player.pitch=clamp(player.pitch-e.movementY*.003,-1.28,1.28);}
});
$("start").addEventListener("click",beginGame);
$("resume").addEventListener("click",resumeGame);
$("restart").addEventListener("click",resetGame);
document.querySelectorAll(".choice").forEach(b=>b.addEventListener("click",()=>finish(b.dataset.ending)));

function loadWorld() {
  setLoad("Chargement des matériaux générés");
  Promise.all([
    loader.loadAsync("./assets/la-chambre-des-marees.glb"),
    fetch("./assets/colliders.json").then(r=>r.json())
  ]).then(([gltf,data])=>{
    setLoad("Assemblage de la station Saint-Lazare");
    colliders.push(...data.colliders.map(c=>({minX:c.minX,maxX:c.maxX,minY:c.minY,maxY:c.maxY,tag:c.tag})));
    scene.add(gltf.scene);gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(obj=>{
      if(obj.isMesh){
        obj.castShadow=!obj.name.includes("ENVIRONMENT_STATIC_MERGED");
        obj.receiveShadow=true;
        if(obj.material){
          const mats=Array.isArray(obj.material)?obj.material:[obj.material];
          for(const m of mats){if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}m.needsUpdate=true;}
        }
        if(obj.name==="ENVIRONMENT_STATIC_MERGED")worldMeshes.push(obj);
      }
      const name=obj.name||"";
      if(name==="VEILLEUR_ROOT")monsterRoot=obj;
      else if(name==="VEILLEUR_ARMATURE")monsterArmature=obj;
      if(name.startsWith("RELAY_")&&!name.includes("_CABINET")&&!name.includes("_SCREEN")&&!name.includes("_DIAL")&&!name.includes("_BUTTON")&&!name.includes("_PLINTH")){
        interactables.set(name,obj);relayRoots.set(name,obj);
      }
      if(name.startsWith("PICKUP_")&&!name.endsWith("_CASE")&&!name.endsWith("_CORE")&&!name.endsWith("_RING")){
        interactables.set(name,obj);pickups.set(name,true);
      }
      if(name==="RELAY_SIGNAL_1"||name==="RELAY_SIGNAL_3")setRelayGlow(obj,false);
    });
    if(monsterRoot){monsterRoot.position.set(enemy.x,0,enemy.z);monsterRoot.visible=false;}
    if(monsterArmature){
      monsterMixer=new THREE.AnimationMixer(monsterRoot||gltf.scene);
      for(const clip of gltf.animations){
        const key=clip.name.includes("Idle")?"Idle":clip.name.includes("Walk")?"Walk":clip.name.includes("Search")?"Search":clip.name.includes("Hunt")?"Hunt":clip.name;
        monsterActions[key]=monsterMixer.clipAction(clip);
      }
      setMonsterAnimation("Idle");
    }
    createNavGrid();
    gltf.scene.updateMatrixWorld(true);
    hasModel=true;setLoad("Carte 3D prête · sons générés en temps réel");$("start").disabled=false;$("start").textContent="DESCENDRE";
    scene.updateMatrixWorld(true);updateMission();drawMap();
  }).catch(err=>{
    console.error(err);setLoad("Erreur de chargement : "+err.message);
    $("start").textContent="RECHARGER";$("start").disabled=false;
  });
}

function frame(now) {
  const dt=Math.min(.04,(now-lastFrame)/1000||0);lastFrame=now;
  if(state==="playing"){
    movePlayer(dt);
    updateMonster(dt);
    if(timerStarted){elapsed+=dt;if(elapsed>=tide){state="dead";$("result-kicker").textContent="PRESSION DE COQUE CRITIQUE";$("result-title").textContent="La marée a gagné."; $("result-copy").textContent="Les balises s’éteignent dans l’ordre inverse. La radio garde une dernière fréquence ouverte — mais personne ne répond."; $("result-screen").classList.remove("hidden");document.exitPointerLock?.();}}
  }else if(state==="tuning"){updateTuning(dt);}
  if(monsterMixer)monsterMixer.update(dt);
  if(subtitleTime>0){subtitleTime-=dt;if(subtitleTime<=0)$("subtitle").classList.remove("visible");}
  if(warningTime>0){warningTime-=dt;if(warningTime<=0)$("warning").classList.remove("visible");}
  soundUpdate(dt,enemy.active&&distanceXZ(enemy,player)<6);
  updateHUD();
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.setSize(innerWidth,innerHeight,false);
});
loadWorld();
requestAnimationFrame(frame);
