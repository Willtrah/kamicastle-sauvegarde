"""Mixage étendu : voix historiques conservées ; phrase 7 nouvelle ; musique et effets originaux."""
from pathlib import Path
import json,sys,wave,subprocess,re
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'sources'))
import mixer_audio_v2 as lib
A=ROOT/'audio';meta=json.loads((A/'timeline_extended.json').read_text(encoding='utf-8'));sr=48000
manifest=json.loads((ROOT/'sources/extension_manifest.json').read_text(encoding='utf-8-sig'))
if not manifest['publication_verified'] or not manifest['privacy_reviewed'] or not manifest['result_caption']:raise SystemExit('Captures et résultat réels non validés.')
ext=meta['insert_duration'];at=meta['insert_at'];n=round(meta['duration_s']*sr)
if not (0 < ext < at) or abs(meta['duration_s'] - (80+ext)) > .001:raise ValueError('Timeline étendue incohérente.')
music0=lib.load_wav_float(str(A/'musique.wav'))
# Une reprise d'ambiance insérée avant la fin ; l'outro aimée garde son rythme.
x=round(at*sr);extra=music0[round((at-ext)*sr):x].copy();music=np.concatenate([music0[:x],extra,music0[x:]])
for cut in (x,x+len(extra)):
 r=240
 a=music[cut-r].copy();b=music[cut+r].copy()
 music[cut-r:cut+r]=np.linspace(a,b,2*r,dtype=np.float32)
voice=np.zeros((n,2),np.float32);activity=np.zeros(n,np.float32)
for seg in meta['segments']:
 audio=lib.decode_mp3_to_stereo_float(str(A/seg['file']));fade=720
 audio[:fade]*=np.linspace(0,1,fade)[:,None];audio[-fade:]*=np.linspace(1,0,fade)[:,None]
 a=round(seg['start_s']*sr);b=a+len(audio)
 if b>n:raise ValueError('Voix déborde du film : '+seg['file'])
 voice[a:b]+=audio
 activity[max(0,a-13440):min(n,b+20160)]=1
kernel=np.hanning(45);kernel/=kernel.sum();low=np.convolve(activity[::480],kernel,'same');smooth=np.interp(np.arange(n,dtype=np.float32),np.arange(len(low),dtype=np.float32)*480,low).astype(np.float32)
gain=.62-.38*np.clip(smooth,0,1);gain[round((76.2+ext)*sr):]=np.maximum(gain[round((76.2+ext)*sr):],.55)
mix=music[:n]*gain[:,None]+voice*1.18
for t,f,g in [(2.95,[587.33,880,1174.66,1760],.09),(7.9,[523.25,659.25,783.99,1046.5],.08),(67.35+ext,[440,554.37,659.25,880,1318.51],.075)]:
 fx=lib.synth_shimmer(1.1,f,g);a=round(t*sr);mix[a:a+len(fx)]+=fx
mix[:19200]*=np.linspace(0,1,19200)[:,None];mix[-86400:]*=np.linspace(1,0,86400)[:,None]
peak=float(np.max(np.abs(mix)))
if peak>.89:mix=np.tanh(mix*(1.15/peak))*.88
with wave.open(str(A/'bande_son_extended_mix.wav'),'wb') as f:
 f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes(np.clip(mix*32767,-32768,32767).astype(np.int16).tobytes())
# Mesure puis normalisation linéaire : le WAV attendu par les deux rendus est produit ici.
source=A/'bande_son_extended_mix.wav';target=A/'bande_son_extended.wav'
first=subprocess.run([lib.FFMPEG,'-hide_banner','-i',str(source),'-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
measurement=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',first.stderr,re.S)[-1])
normalizer=f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={measurement['input_i']}:measured_TP={measurement['input_tp']}:measured_LRA={measurement['input_lra']}:measured_thresh={measurement['input_thresh']}:offset={measurement['target_offset']}:linear=true:print_format=json"
second=subprocess.run([lib.FFMPEG,'-y','-hide_banner','-i',str(source),'-af',normalizer,'-ar','48000','-ac','2','-c:a','pcm_s16le',str(target)],capture_output=True,text=True,check=True)
report={'target_lufs':-16,'target_true_peak':-1.5,'measurement':measurement,'normalization':json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',second.stderr,re.S)[-1])}
(A/'normalisation_extended.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('Mix normalisé prêt :',target)
