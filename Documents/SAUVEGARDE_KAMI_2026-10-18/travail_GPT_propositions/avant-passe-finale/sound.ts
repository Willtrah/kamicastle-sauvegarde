/**
 * Synthétiseur Audio Cryogénique & Hologramme 999Hz — Web Audio API pur
 * Zéro fichier externe. Bruit physique de frigorification :
 * souffle d'azote, craquements de banquise, givre cristallin Diamond Dust.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) sharedCtx = new AudioCtx();
  if (sharedCtx.state === 'suspended') void sharedCtx.resume().catch(() => {});
  return sharedCtx;
}

/** Buffer de bruit blanc — durée en secondes */
function mkNoise(ctx: AudioContext, dur: number): AudioBuffer {
  const n = Math.ceil(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  return buf;
}

/**
 * Joue le son physique de glaciation (ou dégel) au clic sur "❄️ Glacer le site".
 *
 * Entrée en glace  → souffle azote cryogénique · salve de craquements de banquise (18–24) ·
 *                    Diamond Dust shimmer stéréo · résonance cristalline 999 Hz
 * Sortie de glace  → sub-swell chaud montant · balayage inverse · tintement de cristaux ·
 *                    queue vaporeuse
 */
export function playFreezeShockwaveSound(enteringIce: boolean): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (enteringIce) {
      // ────────────────────────────────────────────────────────────────
      // 1. SUB-DROP DIMENSIONNEL — impact de masse cryogénique
      // ────────────────────────────────────────────────────────────────
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(148, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.78);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.18, now + 0.038);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.88);
      sub.connect(subG); subG.connect(ctx.destination);
      sub.start(now); sub.stop(now + 0.92);

      // ────────────────────────────────────────────────────────────────
      // 2. SOUFFLE CRYOGÉNIQUE / DÉTENTE D'AZOTE
      //    Bruit blanc filtré — balayage 3200 Hz → 280 Hz → 1800 Hz
      // ────────────────────────────────────────────────────────────────
      const blastBuf = mkNoise(ctx, 0.12);
      const blast = ctx.createBufferSource();
      blast.buffer = blastBuf; blast.loop = true;

      const blastBP = ctx.createBiquadFilter();
      blastBP.type = 'bandpass'; blastBP.Q.value = 5.5;
      blastBP.frequency.setValueAtTime(3200, now);
      blastBP.frequency.linearRampToValueAtTime(280, now + 0.30);
      blastBP.frequency.exponentialRampToValueAtTime(1800, now + 0.58);
      blastBP.frequency.exponentialRampToValueAtTime(380, now + 0.84);

      const blastHP = ctx.createBiquadFilter();
      blastHP.type = 'highpass'; blastHP.frequency.value = 88;

      const blastG = ctx.createGain();
      blastG.gain.setValueAtTime(0.0001, now);
      blastG.gain.linearRampToValueAtTime(0.26, now + 0.025);
      blastG.gain.setValueAtTime(0.26, now + 0.18);
      blastG.gain.exponentialRampToValueAtTime(0.0001, now + 0.88);

      blast.connect(blastBP); blastBP.connect(blastHP); blastHP.connect(blastG);
      blastG.connect(ctx.destination);
      // JOA-014 — réflexions de cavité : aucun ConvolverNode ni fichier audio.
      // Les taps prennent le souffle APRÈS son enveloppe, jamais le bruit en boucle brut.
      const delays=[.08,.18,.34,.56],levels=[.22,.14,.08,.04],pans=[-.45,.3,-.2,.15];
      const echoes:AudioNode[]=[];
      delays.forEach((seconds,i)=>{
        const delay=ctx.createDelay(.6),gain=ctx.createGain(),pan=ctx.createStereoPanner();
        delay.delayTime.value=seconds;gain.gain.value=levels[i]!;pan.pan.value=pans[i]!;
        blastG.connect(delay);delay.connect(gain);gain.connect(pan);pan.connect(ctx.destination);
        echoes.push(delay,gain,pan);
      });
      // Préserver la dernière réflexion (0,92 + 0,56 s) avant déconnexion.
      window.setTimeout(()=>{echoes.forEach(node=>node.disconnect());blastG.disconnect();},1600);
      blast.start(now); blast.stop(now + 0.92);

      // ────────────────────────────────────────────────────────────────
      // 3. SALVE ORGANIQUE DE CRAQUEMENTS DE GLACE (18–24 micro-impulsions)
      //    Transitoires percussives 6–22 ms + pitch-drops 950 Hz → 130 Hz
      // ────────────────────────────────────────────────────────────────
      const numCracks = 18 + Math.floor(Math.random() * 7);
      const crackWindow = 1.38;
      const crackBuf = mkNoise(ctx, 0.026);

      for (let k = 0; k < numCracks; k++) {
        // Densité forte au premier impact, puis dispersion organique
        const tOffset =
          k < 5
            ? now + k * 0.02 + Math.random() * 0.012
            : now + 0.08 + Math.random() * crackWindow;
        const crackDur = 0.006 + Math.random() * 0.016;

        const crk = ctx.createBufferSource();
        crk.buffer = crackBuf;

        const crkF = ctx.createBiquadFilter();
        crkF.type = 'bandpass';
        crkF.frequency.value = 1600 + Math.random() * 3200;
        crkF.Q.value = 3 + Math.random() * 5;

        const crkG = ctx.createGain();
        crkG.gain.setValueAtTime(0.0001, tOffset);
        crkG.gain.linearRampToValueAtTime(0.10 + Math.random() * 0.16, tOffset + 0.001);
        crkG.gain.exponentialRampToValueAtTime(0.0001, tOffset + crackDur + 0.004);

        crk.connect(crkF); crkF.connect(crkG); crkG.connect(ctx.destination);
        crk.start(tOffset); crk.stop(tOffset + crackDur + 0.01);

        // Pitch-snap physique : 950 Hz → 130 Hz en 15 ms (contracture de banquise)
        if (Math.random() > 0.32) {
          const snap = ctx.createOscillator();
          const snapG = ctx.createGain();
          snap.type = 'sawtooth';
          snap.frequency.setValueAtTime(900 + Math.random() * 200, tOffset);
          snap.frequency.exponentialRampToValueAtTime(120 + Math.random() * 40, tOffset + 0.015);
          snapG.gain.setValueAtTime(0.0001, tOffset);
          snapG.gain.linearRampToValueAtTime(0.055 + Math.random() * 0.04, tOffset + 0.002);
          snapG.gain.exponentialRampToValueAtTime(0.0001, tOffset + 0.024);
          snap.connect(snapG); snapG.connect(ctx.destination);
          snap.start(tOffset); snap.stop(tOffset + 0.028);
        }
      }

      // ────────────────────────────────────────────────────────────────
      // 4. DIAMOND DUST SHIMMER — nuage granulaire haute fréquence en stéréo
      //    Sensation tactile du givre qui recouvre la vitre (2 600–6 800 Hz)
      // ────────────────────────────────────────────────────────────────
      const shimBuf = mkNoise(ctx, 0.15);
      const shimStart = now + 0.28;
      const shimDur = 1.35;

      ([false, true] as const).forEach((isRight) => {
        const sh = ctx.createBufferSource();
        sh.buffer = shimBuf; sh.loop = true;

        const shF = ctx.createBiquadFilter();
        shF.type = 'bandpass';
        shF.frequency.value = isRight ? 4400 : 2600;
        shF.Q.value = isRight ? 5.8 : 4.2;

        const shPan = ctx.createStereoPanner();
        shPan.pan.value = isRight ? 0.72 : -0.72;

        const shG = ctx.createGain();
        shG.gain.setValueAtTime(0.0001, shimStart);
        shG.gain.linearRampToValueAtTime(0.038, shimStart + 0.22);
        shG.gain.setValueAtTime(0.038, shimStart + 0.55);
        shG.gain.exponentialRampToValueAtTime(0.0001, shimStart + shimDur);

        sh.connect(shF); shF.connect(shPan); shPan.connect(shG);
        shG.connect(ctx.destination);
        sh.start(shimStart); sh.stop(shimStart + shimDur + 0.04);
      });

      // ────────────────────────────────────────────────────────────────
      // 5. RÉSONANCE CRISTALLINE 999 Hz — signature de la Dimension de Glace
      // ────────────────────────────────────────────────────────────────
      [999, 1498, 1998].forEach((freq, idx) => {
        const t0 = now + 0.85 + idx * 0.08;
        const osc = ctx.createOscillator();
        const oscG = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        oscG.gain.setValueAtTime(0.0001, t0);
        oscG.gain.linearRampToValueAtTime(0.030 / (1 + idx * 0.4), t0 + 0.04);
        oscG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
        osc.connect(oscG); oscG.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + 0.60);
      });

      // Battement 996 / 1002 Hz qui se verrouille sur 999 Hz après 300 ms.
      ([{frequency:996,type:'triangle',weight:.6},{frequency:1002,type:'sine',weight:.4}] as const).forEach(voice=>{
        const t0=now+.85,osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=voice.type;osc.frequency.setValueAtTime(voice.frequency,t0);
        osc.frequency.exponentialRampToValueAtTime(999,t0+.3);
        gain.gain.setValueAtTime(.0001,t0);gain.gain.linearRampToValueAtTime(.03*voice.weight,t0+.04);
        gain.gain.exponentialRampToValueAtTime(.0001,t0+.55);
        osc.connect(gain);gain.connect(ctx.destination);osc.start(t0);osc.stop(t0+.6);
        osc.onended=()=>{osc.disconnect();gain.disconnect();};
      });

    } else {
      // ════════════════════════════════════════════════════════════════
      // DÉGEL — chaleur qui revient, cristaux qui s'effritent
      // ════════════════════════════════════════════════════════════════

      // 1. Sub-swell chaud montant (inverse du freeze)
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(36, now);
      sub.frequency.exponentialRampToValueAtTime(130, now + 0.72);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.12, now + 0.06);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.80);
      sub.connect(subG); subG.connect(ctx.destination);
      sub.start(now); sub.stop(now + 0.84);

      // 2. Balayage de dégel inverse : 280 Hz → 3 200 Hz (chaleur montante)
      const thawBuf = mkNoise(ctx, 0.10);
      const thaw = ctx.createBufferSource();
      thaw.buffer = thawBuf; thaw.loop = true;

      const thawF = ctx.createBiquadFilter();
      thawF.type = 'bandpass'; thawF.Q.value = 4;
      thawF.frequency.setValueAtTime(280, now);
      thawF.frequency.exponentialRampToValueAtTime(3200, now + 0.68);

      const thawG = ctx.createGain();
      thawG.gain.setValueAtTime(0.0001, now);
      thawG.gain.linearRampToValueAtTime(0.18, now + 0.04);
      thawG.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);

      thaw.connect(thawF); thawF.connect(thawG); thawG.connect(ctx.destination);
      thaw.start(now); thaw.stop(now + 0.78);

      // 3. Tintement de cristaux en dégel (triangle haute fréquence — glace qui fond)
      const tingleCount = 8 + Math.floor(Math.random() * 5);
      for (let k = 0; k < tingleCount; k++) {
        const t0 = now + 0.10 + Math.random() * 0.92;
        const osc = ctx.createOscillator();
        const oscG = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200 + Math.random() * 3600, t0);
        osc.frequency.exponentialRampToValueAtTime(800 + Math.random() * 800, t0 + 0.11);
        oscG.gain.setValueAtTime(0.0001, t0);
        oscG.gain.linearRampToValueAtTime(0.042 + Math.random() * 0.032, t0 + 0.01);
        oscG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        osc.connect(oscG); oscG.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + 0.16);
      }

      // 4. Queue vaporeuse — bruit haute fréquence qui se sublime
      const vaporBuf = mkNoise(ctx, 0.12);
      const vapor = ctx.createBufferSource();
      vapor.buffer = vaporBuf; vapor.loop = true;

      const vaporF = ctx.createBiquadFilter();
      vaporF.type = 'highpass'; vaporF.frequency.value = 2400; vaporF.Q.value = 2;

      const vaporG = ctx.createGain();
      const vStart = now + 0.28;
      vaporG.gain.setValueAtTime(0.0001, vStart);
      vaporG.gain.linearRampToValueAtTime(0.048, vStart + 0.18);
      vaporG.gain.exponentialRampToValueAtTime(0.0001, vStart + 0.94);

      vapor.connect(vaporF); vaporF.connect(vaporG); vaporG.connect(ctx.destination);
      vapor.start(vStart); vapor.stop(vStart + 0.98);
    }
  } catch {
    // Silencieux si l'autoplay audio est restreint par le navigateur
  }
}

/**
 * Micro-crack de cristal — clic discret pour les interactions en mode Glace.
 * Durée ~100 ms. À appeler sur les clics de cartes/boutons en mode ice.
 */
export function playIceCrackClickSound(): void {
  playIceCrack(.13);
}

let lastHover=-Infinity;
/** Survol discret, seulement après un geste ayant déjà ouvert l'audio.
 * Aucun déverrouillage automatique au survol ; limite les rafales entre cartes. */
export function playIceCrackHoverSound():void {
  if(!sharedCtx||sharedCtx.state!=='running'||document.hidden)return;
  if(!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches)return;
  const now=performance.now();if(now-lastHover<180)return;lastHover=now;
  playIceCrack(.04);
}

function playIceCrack(volume:number):void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const buf = mkNoise(ctx, 0.012);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2200 + Math.random() * 1800;
    f.Q.value = 5.5;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + 0.02);

    // Snap : pitch-drop 800 Hz → 95 Hz en 12 ms
    const snap = ctx.createOscillator();
    const snapG = ctx.createGain();
    snap.type = 'sawtooth';
    snap.frequency.setValueAtTime(780 + Math.random() * 140, now);
    snap.frequency.exponentialRampToValueAtTime(90 + Math.random() * 30, now + 0.012);
    snapG.gain.setValueAtTime(0.0001, now);
    snapG.gain.linearRampToValueAtTime(0.046*(volume/.13), now + 0.001);
    snapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
    snap.connect(snapG); snapG.connect(ctx.destination);
    snap.start(now); snap.stop(now + 0.022);
  } catch {
    // Silencieux en environnement restreint
  }
}

/**
 * Impulsion harmonique 999 Hz — activation ou montée en fusion de l'Hologramme Neural.
 */
export function playHologramPulseSound(fusionPercent = 87): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreq = 499.5 + (fusionPercent / 100) * 499.5;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(999, now + 0.32);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
    osc2.frequency.exponentialRampToValueAtTime(1998, now + 0.32);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
    osc1.start(now); osc2.start(now);
    osc1.stop(now + 0.45); osc2.stop(now + 0.45);
  } catch {
    // Silencieux en environnement restreint
  }
}

/**
 * Son d'activation du Mode Nexus — portail quantique électrique 999Hz.
 * Entrée : swell électronique montant + buzz digital + résonance 999Hz.
 * Sortie : descente digitale + queue éthérée.
 */
export function playNexusActivationSound(entering: boolean): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (entering) {
      // 1. Buzz électronique sawtooth — montée rapide 180Hz → 999Hz
      const buzz = ctx.createOscillator();
      const buzzG = ctx.createGain();
      buzz.type = 'sawtooth';
      buzz.frequency.setValueAtTime(180, now);
      buzz.frequency.exponentialRampToValueAtTime(999, now + 0.28);
      buzzG.gain.setValueAtTime(0.0001, now);
      buzzG.gain.linearRampToValueAtTime(0.055, now + 0.04);
      buzzG.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      buzz.connect(buzzG); buzzG.connect(ctx.destination);
      buzz.start(now); buzz.stop(now + 0.40);

      // 2. Bruit digital filtré (bit-crush simulation) — bandpass 800→4000Hz
      const nBuf = mkNoise(ctx, 0.08);
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = nBuf; nSrc.loop = true;
      const nF = ctx.createBiquadFilter();
      nF.type = 'bandpass'; nF.Q.value = 3.5;
      nF.frequency.setValueAtTime(800, now);
      nF.frequency.exponentialRampToValueAtTime(4200, now + 0.22);
      const nG = ctx.createGain();
      nG.gain.setValueAtTime(0.0001, now);
      nG.gain.linearRampToValueAtTime(0.12, now + 0.018);
      nG.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      nSrc.connect(nF); nF.connect(nG); nG.connect(ctx.destination);
      nSrc.start(now); nSrc.stop(now + 0.42);

      // 3. Résonance 999Hz signature — sinewave avec chorus ±3Hz
      [999, 996, 1002].forEach((freq, i) => {
        const t0 = now + 0.18 + i * 0.02;
        const osc = ctx.createOscillator();
        const oscG = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.5, t0);
        osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.12);
        oscG.gain.setValueAtTime(0.0001, t0);
        oscG.gain.linearRampToValueAtTime(0.038 / (1 + i * 0.3), t0 + 0.06);
        oscG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
        osc.connect(oscG); oscG.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + 0.76);
      });

      // 4. Sub-pulse grave dimensionnel — 55Hz montée
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(55, now);
      sub.frequency.linearRampToValueAtTime(110, now + 0.32);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.14, now + 0.05);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      sub.connect(subG); subG.connect(ctx.destination);
      sub.start(now); sub.stop(now + 0.52);

    } else {
      // Sortie Nexus — descente digitale 999Hz → 180Hz
      const buzz = ctx.createOscillator();
      const buzzG = ctx.createGain();
      buzz.type = 'sawtooth';
      buzz.frequency.setValueAtTime(999, now);
      buzz.frequency.exponentialRampToValueAtTime(140, now + 0.32);
      buzzG.gain.setValueAtTime(0.0001, now);
      buzzG.gain.linearRampToValueAtTime(0.042, now + 0.02);
      buzzG.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      buzz.connect(buzzG); buzzG.connect(ctx.destination);
      buzz.start(now); buzz.stop(now + 0.42);

      // Queue éthérée haute fréquence
      const ethBuf = mkNoise(ctx, 0.10);
      const eth = ctx.createBufferSource();
      eth.buffer = ethBuf; eth.loop = true;
      const ethF = ctx.createBiquadFilter();
      ethF.type = 'highpass'; ethF.frequency.value = 3200;
      const ethG = ctx.createGain();
      const et0 = now + 0.12;
      ethG.gain.setValueAtTime(0.0001, et0);
      ethG.gain.linearRampToValueAtTime(0.032, et0 + 0.08);
      ethG.gain.exponentialRampToValueAtTime(0.0001, et0 + 0.72);
      eth.connect(ethF); ethF.connect(ethG); ethG.connect(ctx.destination);
      eth.start(et0); eth.stop(et0 + 0.78);
    }
  } catch {
    // Silencieux en environnement restreint
  }
}

/** Souffle doux : le nuage de l'idée s'envole vers la boîte. */
export function playSouffleNuageSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = mkNoise(ctx, 0.9);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(380, now);
    f.frequency.exponentialRampToValueAtTime(2100, now + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + 0.9);
  } catch { /* silencieux */ }
}

/** Tintement : l'idée tombe dans la boîte (trois notes cristallines). */
export function playTintementBoiteSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [784, 1175, 1568].forEach((hz, i) => {
      const t = now + i * 0.085;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i === 2 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.6);
    });
  } catch { /* silencieux */ }
}

/** Porte de la chambre qui s'ouvre : léger grincement de bois puis un tintement chaleureux. */
export function playPorteChambreSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(96, now);
    o.frequency.linearRampToValueAtTime(132, now + 0.5);
    f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 5;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.03, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    o.connect(f); f.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.65);
    [523.25, 783.99].forEach((hz, i) => {
      const t = now + 0.42 + i * 0.12;
      const c = ctx.createOscillator();
      const cg = ctx.createGain();
      c.type = 'sine'; c.frequency.value = hz;
      cg.gain.setValueAtTime(0.0001, t);
      cg.gain.linearRampToValueAtTime(0.05, t + 0.02);
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      c.connect(cg); cg.connect(ctx.destination);
      c.start(t); c.stop(t + 0.95);
    });
  } catch { /* silencieux */ }
}
