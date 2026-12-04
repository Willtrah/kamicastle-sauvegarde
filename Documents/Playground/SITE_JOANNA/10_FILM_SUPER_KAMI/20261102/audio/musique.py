"""Super Kami — Aurora / original instrumental underscore.

No samples, external assets or API. Synthesized with NumPy; standard-library WAV.
Rebuild: python musique.py
The restrained transient design leaves room for the French voice-over.
"""
from pathlib import Path
import math
import wave
import numpy as np

OUT = Path(__file__).resolve().parent
SR = 48_000
DURATION = 80.0
BPM = 96
BEAT = 60 / BPM
N = int(SR * DURATION)
RNG = np.random.default_rng(240112)
dry = np.zeros((N, 2), dtype=np.float32)
air = np.zeros_like(dry)
rhythm = np.zeros_like(dry)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def add(bus, signal, start, gain=1.0, pan=0.0):
    """Equal-power panning; clipping outside the film is intentional."""
    first = max(0, int(start * SR))
    count = min(len(signal), N - first)
    if count <= 0:
        return
    angle = (pan + 1) * math.pi / 4
    bus[first:first+count, 0] += signal[:count] * (gain * math.cos(angle))
    bus[first:first+count, 1] += signal[:count] * (gain * math.sin(angle))


def felt(midi, duration=2.7, softness=1.0):
    """Damped, slightly inharmonic felt-piano/plucked-string timbre."""
    t = np.arange(int(duration * SR), dtype=np.float32) / SR
    f = hz(midi)
    tone = np.zeros_like(t)
    # Upper partials decay rapidly, avoiding a bright notification-like ping.
    for partial, level, decay in [(1, 1, 1.45), (2, .34, .75),
                                  (3, .13, .42), (4, .045, .24)]:
        tone += level * np.sin(2*np.pi*f*partial*(1 + .00022*partial)*t) * np.exp(-t/decay)
    hammer = RNG.normal(0, 1, len(t)).astype(np.float32)
    hammer = np.convolve(hammer, np.ones(23)/23, mode='same')
    tone += .025 * hammer * np.exp(-t/.035)
    attack = 1 - np.exp(-t/(.012*softness))
    tail = np.minimum(1, (duration-t)/.20)
    return (tone * attack * np.maximum(tail, 0)).astype(np.float32)


def pad(midi, duration):
    """Slow bowed/electric ensemble with two gently detuned voices."""
    t = np.arange(int(duration * SR), dtype=np.float32) / SR
    f = hz(midi)
    s = np.zeros_like(t)
    for detune, phase in [(-.0016, .5), (.0013, 1.8)]:
        vibrato = .0013*np.sin(2*np.pi*.21*t + phase)
        for harmonic, gain in [(1, 1), (2, .16), (3, .065)]:
            s += gain * np.sin(2*np.pi*f*(1+detune)*harmonic*t + vibrato*8)
    env = np.minimum(t/.90, 1) * np.minimum((duration-t)/1.8, 1)
    breath = .92 + .08*np.sin(2*np.pi*.16*t + .4)
    return (s * np.maximum(env, 0) * breath).astype(np.float32)


def bass(midi, duration=.85):
    t = np.arange(int(duration*SR), dtype=np.float32)/SR
    f = hz(midi)
    env = (1-np.exp(-t/.022))*np.exp(-t/.40)*np.minimum((duration-t)/.15, 1)
    return (np.sin(2*np.pi*f*t)+.16*np.sin(4*np.pi*f*t))*env


def kick():
    t = np.arange(int(.42*SR), dtype=np.float32)/SR
    # Soft, short cinematic pulse. No click and no extreme sub-drop.
    phase = 2*np.pi*(45*t + 33*.035*(1-np.exp(-t/.035)))
    return np.sin(phase)*(1-np.exp(-t/.004))*np.exp(-t/.10)


def brush(duration=.16):
    n = int(duration*SR)
    t = np.arange(n, dtype=np.float32)/SR
    noise = RNG.normal(0, 1, n).astype(np.float32)
    low = np.convolve(noise, np.ones(12)/12, mode='same')
    upper = low - np.convolve(noise, np.ones(80)/80, mode='same')
    return upper * (1-np.exp(-t/.008))*np.exp(-t/.045)


# Two bars per chord. Minor tonic with add9/sus colors, gradually resolving.
voicings = [([57,60,64,71],45), ([53,57,60,67],41),
            ([55,60,64,67],36), ([55,59,62,69],43)]
for block in range(15):
    start = block * 5.0
    notes, root = voicings[block % 4]
    if block == 14:
        notes, root = [57,60,64,71],45
    energy = .75 if start < 8 else (1.0 if start < 55 else 1.12)
    for j, note in enumerate(notes):
        add(air, pad(note, 6.8), max(0, start-.35), .038*energy,
            [-.64,.46,-.20,.72][j])
    # A lower, restrained octave makes the harmony warm without masking speech.
    add(air, pad(root, 6.8), max(0, start-.35), .028*energy, 0)

# Broken-chord figure: eighth notes with intentional gaps, not a perpetual alarm.
pattern = [0,2,1,3,2,1,None,2, 0,1,2,3,None,2,1,None]
step = BEAT / 2
for k in range(int(72/step)):
    at = k*step
    chord, _ = voicings[min(int(at/5),14)%4]
    p = pattern[k % len(pattern)]
    if p is None:
        continue
    note = chord[p] + (12 if k % 16 in (3,11) else 0)
    intro = .40 + .60*min(at/8,1)
    closing = min(max((74-at)/5,0),1)
    velocity = [1,.48,.66,.55,.72,.48,.4,.6][k%8]
    add(dry, felt(note, 2.6, 1.25), at, .082*velocity*intro*closing,
        -.32 if k%2 == 0 else .30)

# At 8 s the music acquires a pulse; small percussion never competes with speech.
for k in range(13, 113):
    at = k*BEAT
    root = voicings[int(at/5)%4][1] - 12
    fade = min((at-8)/3,1)*min((72-at)/5,1)
    fade = max(0,fade)
    if k % 2 == 0:
        add(rhythm, kick(), at, .10*fade)
        add(rhythm, bass(root), at+.01, .095*fade)
    if k % 4 in (1,3):
        add(rhythm, brush(.20), at, .07*fade, -.06)
    if k%2 == 1:
        add(rhythm, brush(.07), at+BEAT/2, .023*fade, .32)

# A few lyrical response phrases in the gaps, no busy lead above the narration.
melody = [(18.75,76),(20,74),(21.25,72),(23.125,71),
          (38.75,76),(40,79),(41.875,76),(43.125,74),
          (58.75,79),(60,76),(61.25,74),(63.125,72)]
for at,note in melody:
    add(dry,felt(note,3.6,1.5),at,.041,-.12)

# Restrained 8 s bloom and the last suspended tonic: air, not a UI sound effect.
for at, notes, level in [(8.0,[57,64,71,76],.065),(72.5,[45,57,60,64,71],.08)]:
    for j,note in enumerate(notes):
        add(dry,felt(note,5.2,2.0),at+j*.045,level,(-.5+j*.22))

# Diffuse stereo room, feed-forward taps only; stable, no runaway feedback.
music = dry + air + rhythm
for delay, level in [(.117,.13),(.231,.095),(.371,.075),(.617,.045),(.89,.025)]:
    shift = int(delay*SR)
    music[shift:] += dry[:-shift, ::-1] * level
for delay, level in [(.34,.075),(.73,.045)]:
    shift = int(delay*SR)
    music[shift:] += air[:-shift, ::-1] * level

t = np.arange(N,dtype=np.float32)/SR
fade = np.minimum(t/1.5,1)*np.minimum((DURATION-t)/3.2,1)
music *= np.maximum(fade,0)[:,None]
music -= music.mean(axis=0,keepdims=True)
raw_rms = float(np.sqrt(np.mean(music**2)))
raw_peak = float(np.max(np.abs(music)))
# -22 dBFS RMS bed, with at least 9 dB of peak headroom.
gain = min(10**(-22/20)/raw_rms, 10**(-9/20)/raw_peak)
music *= gain
peak = float(np.max(np.abs(music)))
rms = float(np.sqrt(np.mean(music**2)))
pcm = np.rint(music*32767).astype('<i2')
with wave.open(str(OUT/'musique.wav'),'wb') as wav:
    wav.setnchannels(2)
    wav.setsampwidth(2)
    wav.setframerate(SR)
    wav.writeframes(pcm.tobytes())
report = f'''# Super Kami — Aurora

Musique originale générée pour ce film par Codex, le 2 novembre 2026.
Tous les oscillateurs, enveloppes, bruits filtrés, notes, harmonies et réverbérations
sont calculés dans `musique.py`. Aucun sample, enregistrement ou morceau externe.

- Durée : {DURATION:.3f} s.
- WAV PCM 16 bits, stéréo, {SR} Hz.
- Tempo : {BPM} BPM.
- Couleur : La mineur add9, Fa, Do, Sol ; résolution finale La mineur suspendue.
- Pic échantillonné : {20*math.log10(peak):.2f} dBFS.
- Niveau RMS stéréo : {20*math.log10(rms):.2f} dBFS.
- Aucun écrêtage ; réserve prévue pour la voix off.

## Reconstruction
`python musique.py` dans ce dossier (Python 3 + NumPy).
RNG déterministe : 240112. Le fichier est recalculé à l'identique.

## Intentions du montage
0–8 s : nappes et piano feutré ; 8 s : bloom retenu et arrivée du rythme.
8–68 s : pulsation discrète, arpège troué, quelques réponses mélodiques.
72,5 s : accord final ; 76,8–80 s : extinction douce.
Pour un montage plus court, ajouter un fondu de 2 s et déplacer/couper la résolution.
Ne pas augmenter ce bed au-dessus de la narration ; le mix final est à réaliser
avec le gain voix puis une mesure de loudness/true peak sur l'ensemble.
'''
(OUT/'MUSIQUE.md').write_text(report,encoding='utf-8')
print(f'musique.wav | 80s stereo48k | peak={20*math.log10(peak):.2f}dBFS | RMS={20*math.log10(rms):.2f}dBFS')
