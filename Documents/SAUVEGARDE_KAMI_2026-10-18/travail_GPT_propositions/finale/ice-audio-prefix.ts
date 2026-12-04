/**
 * JOA-015 — Glace enregistrée, sans notes électroniques.
 * Source CC0 : kyles / Freesound 452645 ; montage et provenance dans docs/SON_GLACE.md.
 * Les autres sons du studio conservent leurs exports après ce bloc.
 */
let sharedCtx: AudioContext | null = null;
let soundEnabled = true;
try { soundEnabled = localStorage.getItem('kami-sound-v1') !== 'off'; } catch { /* mémoire seule */ }
export function isStudioSoundEnabled(): boolean { return soundEnabled; }
export function setStudioSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  try { localStorage.setItem('kami-sound-v1', enabled ? 'on' : 'off'); } catch { /* mémoire seule */ }
  if (!enabled) { stopIceSound(); void sharedCtx?.suspend().catch(() => {}); }
}
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !soundEnabled || document.hidden) return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  sharedCtx ??= new AudioCtx();
  if (sharedCtx.state === 'suspended') void sharedCtx.resume().catch(() => {});
  return sharedCtx;
}
function mkNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

let iceBytes: Promise<ArrayBuffer | null> | null = null;
let iceBuffer: AudioBuffer | null = null;
let decodePending: Promise<AudioBuffer | null> | null = null;
let iceGeneration = 0;
let voice: { source: AudioBufferSourceNode; gain: GainNode } | null = null;

/** Préchargement sans ouvrir AudioContext et sans aucun son au chargement. */
export function prepareIceSound(): Promise<ArrayBuffer | null> {
  if (!iceBytes) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    iceBytes = fetch(`${import.meta.env.BASE_URL}audio/ice-freeze.mp3`, { signal: controller.signal })
      .then(response => response.ok ? response.arrayBuffer() : null)
      .catch(() => null)
      .then(bytes => { if (!bytes) iceBytes = null; return bytes; })
      .finally(() => window.clearTimeout(timer));
  }
  return iceBytes;
}
async function decodeIce(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (iceBuffer) return iceBuffer;
  if (!decodePending) decodePending = prepareIceSound().then(bytes => bytes ? ctx.decodeAudioData(bytes.slice(0)) : null)
    .then(buffer => { iceBuffer = buffer; return buffer; }).catch(() => null).finally(() => { decodePending = null; });
  return decodePending;
}
/** Annule aussi une lecture encore en attente de décodage : pas de son après sortie. */
export function stopIceSound(): void {
  iceGeneration++;
  if (!voice || !sharedCtx) return;
  const current = voice; voice = null;
  const now = sharedCtx.currentTime;
  current.gain.gain.cancelScheduledValues(now);
  current.gain.gain.setTargetAtTime(0, now, .012);
  try { current.source.stop(now + .05); } catch { /* déjà terminé */ }
}
function playIceBuffer(ctx: AudioContext, buffer: AudioBuffer, volume: number, offset = 0, duration = buffer.duration): void {
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  const now = ctx.currentTime, length = Math.min(duration, buffer.duration - offset);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + .012);
  gain.gain.setValueAtTime(volume, now + Math.max(.015, length - .07));
  gain.gain.linearRampToValueAtTime(0, now + length);
  source.connect(gain); gain.connect(ctx.destination);
  const current = { source, gain }; voice = current;
  source.onended = () => { source.disconnect(); gain.disconnect(); if (voice === current) voice = null; };
  source.start(now, offset, length);
}
/** Un craquement qui se propage, puis le grain du gel ; aucun oscillateur 999 Hz. */
export function playFreezeShockwaveSound(enteringIce: boolean): void {
  stopIceSound();
  if (!enteringIce) return; // La sortie est silencieuse, sans nouveau jingle.
  const generation = iceGeneration;
  try {
    const ctx = getAudioContext(); if (!ctx) return;
    void decodeIce(ctx).then(buffer => {
      if (generation !== iceGeneration || !soundEnabled || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (buffer) playIceBuffer(ctx, buffer, .72);
      // Si la ressource manque, conserver le silence plutôt qu'un bip de remplacement.
    });
  } catch { /* audio optionnel, interface toujours disponible */ }
}
export function playIceCrackClickSound(): void {
  try { const ctx = getAudioContext(); if (ctx && iceBuffer && !voice) playIceBuffer(ctx, iceBuffer, .16, 1.02, .12); } catch { /* silence */ }
}
let lastHover = -Infinity;
export function playIceCrackHoverSound(): void {
  if (!soundEnabled || !sharedCtx || sharedCtx.state !== 'running' || !iceBuffer || voice || document.hidden) return;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  if (performance.now() - lastHover < 300) return;
  lastHover = performance.now();
  try { playIceBuffer(sharedCtx, iceBuffer, .045, 1.02, .09); } catch { /* silence */ }
}

