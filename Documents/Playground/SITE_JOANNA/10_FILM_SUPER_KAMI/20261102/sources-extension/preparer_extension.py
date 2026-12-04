"""Prépare les variantes étendues sans toucher aux originaux. Exige une démonstration réelle documentée."""
from pathlib import Path
import json, shutil, sys
ROOT=Path(__file__).resolve().parents[1]
S=ROOT/'sources'
M=json.loads((S/'extension_manifest.json').read_text(encoding='utf-8-sig'))
if not M['publication_verified'] or not M['published_commit'] or not M['privacy_reviewed']:
 raise SystemExit('Attente : publication et revue des captures publiques non confirmées.')
if M['demo_count'] not in (2,3): raise SystemExit('Il faut 2 ou 3 candidatures réellement observées.')
if len(M['demo']) != 4: raise SystemExit('Le montage attend quatre plans de démonstration.')
if any(not isinstance(shot.get('duration'), (int,float)) or shot['duration'] <= 0 for shot in M['demo']): raise SystemExit('Durées de plans invalides.')
if M['demo'][-1]['duration'] < 4: raise SystemExit('Le résultat réel doit rester visible au moins quatre secondes.')
expected_voice = 'demo_1_deux' if M['demo_count'] == 2 else 'demo_1_trois'
if M['demo'][0]['voice'] != expected_voice: raise SystemExit('Le compte et la voix de démonstration ne correspondent pas.')
for shot in M['demo']:
 if not shot['file'] or not shot['evidence'] or not shot['title']: raise SystemExit('Une capture, un titre ou une preuve manque dans la démonstration réelle.')
 if not Path(shot['file']).is_file(): raise SystemExit('Capture manquante : '+shot['file'])
for name,path in M['captures'].items():
 if not path or not Path(path).is_file():raise SystemExit('Capture à jour manquante : '+name)
if not M['result_caption']:raise SystemExit('Il manque le résultat réel à afficher.')
CAP=S/'captures-extension';CAP.mkdir(exist_ok=True)
for p in (S/'captures-publiques').glob('*.png'):shutil.copy2(p,CAP/p.name)
for name,dst in [('cockpit','01-cockpit.png'),('lettre','04-lettre.png'),('serie','05-candidatures-serie.png'),('revue','06-candidatures-revue.png')]:shutil.copy2(M['captures'][name],CAP/dst)
for i,shot in enumerate(M['demo'],10):shutil.copy2(shot['file'],CAP/f'demo-{i}.png')
EXT=sum(float(s['duration']) for s in M['demo'])
TEXT='Prépare tes candidatures pour toutes les offres avec un email publié. Les envois avancent progressivement, après ta confirmation.'
N=json.loads((ROOT/'audio/narration_extension.json').read_text(encoding='utf-8'))
VOICE={s['id']:s for s in N['segments']}
if VOICE['07_progressive']['duration_seconds'] > 8.95: raise SystemExit('La voix7 dépasse sa scène.')
for shot in M['demo']:
 if shot['voice'] and (shot['voice'] not in VOICE or not (ROOT/'audio'/VOICE[shot['voice']]['file']).is_file()): raise SystemExit('Voix supplémentaire manquante.')
 if shot['voice'] and VOICE[shot['voice']]['duration_seconds'] > shot['duration']-.25: raise SystemExit('Voix plus longue que son plan.')
# Importer le module ne déclenche pas son rendu.
sys.path.insert(0,str(S));import assembler_cinema_stable as old
scenes=[]
for sc in old.SCENES:
 sc=dict(sc)
 if sc['num']==7:sc.update(badge='07 · ENVOIS PROGRESSIFS · TU GARDES LA MAIN',title='Toutes les offres avec email publié. Des envois progressifs.',subtitle=TEXT,sub_start=50.2,sub_end=59.15)
 if sc['num']>=8:
  for k in ['start','end','sub_start','sub_end','proof_t']:sc[k]+=EXT
  sc['badge']=sc['badge'].replace(f"{sc['num']:02d}",f"{sc['num']+4:02d}",1)
 scenes.append(sc)
t=59.6
for i,shot in enumerate(M['demo'],10):
 text=VOICE[shot['voice']]['text'] if shot['voice'] else M['result_caption']
 scenes.append(dict(num=i,start=t,end=t+shot['duration'],badge=f'{i-2:02d} · DÉMONSTRATION RÉELLE',title=shot['title'],subtitle=text,sub_start=t+.2,sub_end=t+shot['duration']-.15,bg='nuit',proof_t=t+shot['duration']/2))
 t+=shot['duration']
scenes.sort(key=lambda x:x['start'])
code=(S/'assembler_cinema_stable.py').read_text(encoding='utf-8')
code=code.replace('DURATION_S = 80.0',f'DURATION_S = {80+EXT}')
code=code.replace('"renders", "stable"','"renders", "extended"').replace('"preuves", "stable"','"preuves", "extended"').replace('"captures-publiques"','"captures-extension"')
a=code.index('SCENES = [');b=code.index('\n\n\ndef load_backgrounds',a)
code=code[:a]+'SCENES = '+repr(scenes)+code[b:]
code=code.replace('Offres avec email · Max 20 / 24 h','Toutes les offres avec email publié')
code=code.replace('audio_wav = os.path.join(BASE_DIR, "renders", "final", "super-kami-presentation.mp4")','audio_wav = os.path.join(AUDIO_DIR, "bande_son_extended.wav")')
code=code.replace('"-c:a", "copy"','"-c:a", "aac", "-b:a", "192k"')
code=code.replace('        elif s_num == 9:', '''        elif s_num >= 10:
            # Capture réelle vérifiée ; panneau fixe, sans faux clic ni faux état.
            ui = extract_ui_card(demo_caps[s_num], CARD_W, CARD_H, zoom=1.0, pan_x=0.5, pan_y=0.0)
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 9:''')
code=code.replace('    audio_wav = ', '    demo_caps = {n: load_rgb_fit_width(os.path.join(CAPTURES_DIR, f"demo-{n}.png"), 1920) for n in range(10,14)}\n\n    audio_wav = ')
code=code.replace('elif t > 78.2:',f'elif t > {78.2+EXT}:').replace('(80.0 - t)',f'({80+EXT} - t)')
code=code.replace('Démonstration · aucune candidature envoyée','Préparation · confirmation avant tout envoi')

# Les nouvelles interfaces n'ont pas les mêmes coordonnées que celles de l'ancien film.
# Les afficher entières (avec marges) évite de rogner le résultat ou d'étirer les textes.
helper = """def fit_verified_card(src_rgb, card_w, card_h, **unused):
    src = Image.fromarray(src_rgb)
    ratio = min(card_w / src.width, card_h / src.height)
    target = (max(1, round(src.width * ratio)), max(1, round(src.height * ratio)))
    patch = src.resize(target, Image.Resampling.LANCZOS)
    result = Image.new('RGB', (card_w, card_h), (20, 14, 34))
    result.paste(patch, ((card_w-target[0])//2, (card_h-target[1])//2))
    ImageDraw.Draw(result).rectangle((1,1,card_w-2,card_h-2), outline=(235,205,160), width=2)
    return np.asarray(result).copy()


"""
code=code.replace('def draw_particles(', helper+'def draw_particles(')
for var in ['cap_cockpit','cap_lettre','cap_serie','cap_revue','demo_caps[s_num]']:
 code=code.replace('extract_ui_card('+var, 'fit_verified_card('+var)
 code=code.replace('extract_ui_card(\n                    '+var, 'fit_verified_card(\n                    '+var)
 code=code.replace('extract_ui_card(\n                '+var, 'fit_verified_card(\n                '+var)
# Prévisualiser seulement les 13 images de contrôle avant le rendu complet.
code=code.replace('    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)', '    preview_only = os.environ.get("KAMI_PREVIEW_ONLY") == "1"\n    proc = None if preview_only else subprocess.Popen(cmd, stdin=subprocess.PIPE)')
code=code.replace('    for f_idx in range(start_frame, TOTAL_FRAMES):', '    frame_indices = sorted(proof_frames_target) if preview_only else range(start_frame, TOTAL_FRAMES)\n    for f_idx in frame_indices:')
code=code.replace('        proc.stdin.write(canvas.tobytes())', '        if proc: proc.stdin.write(canvas.tobytes())')
code=code.replace('    proc.stdin.close()\n    ret = proc.wait()', '    if preview_only:\n        print("Images de contrôle prêtes, aucune vidéo générée.")\n        return\n    proc.stdin.close()\n    ret = proc.wait()')

compile(code, 'assembler_cinema_extended.py', 'exec')
(S/'assembler_cinema_extended.py').write_text(code,encoding='utf-8')
# Timeline réelle utilisée par le mixage et les sous-titres externes.
base=json.loads((ROOT/'audio/timeline_mix_v2.json').read_text(encoding='utf-8-sig'))
for seg in base['segments']:
 if seg['id']=='07':seg.update(texte=TEXT,duration_s=VOICE['07_progressive']['duration_seconds'],end_s=seg['start_s']+VOICE['07_progressive']['duration_seconds'],file='voix_07_progressive.mp3')
 else:seg['file']=f"voix_{seg['id']}.mp3"
 if int(seg['id'])>=8:seg['start_s']+=EXT;seg['end_s']+=EXT
for i,shot in enumerate(M['demo'],10):
 if shot['voice']:
  sc=next(s for s in scenes if s['num']==i);v=VOICE[shot['voice']]
  if v['duration_seconds']>shot['duration']-.25:raise ValueError('Voix trop longue : '+shot['voice'])
  base['segments'].append(dict(id=f'demo-{i}',start_s=sc['start']+.15,end_s=sc['start']+.15+v['duration_seconds'],duration_s=v['duration_seconds'],texte=v['text'],file=v['file']))
base['segments'].sort(key=lambda s:s['start_s']);base['duration_s']=80+EXT;base['insert_duration']=EXT;base['insert_at']=59.6
(ROOT/'audio/timeline_extended.json').write_text(json.dumps(base,ensure_ascii=False,indent=2),encoding='utf-8')
def stamp(t):
 ms=round(t*1000);s,milli=divmod(ms,1000);m,s=divmod(s,60);h,m=divmod(m,60);return f'{h:02}:{m:02}:{s:02},{milli:03}'
out=ROOT/'renders/extended';out.mkdir(parents=True,exist_ok=True)
subs=[]
subtitle_segments=[dict(s) for s in base['segments']]
for sc in scenes:
 if sc['num'] >= 10 and not M['demo'][sc['num']-10]['voice']:
  subtitle_segments.append({'start_s':sc['start']+.15, 'end_s':sc['end']-.3, 'texte':M['result_caption']})
subtitle_segments.sort(key=lambda s:s['start_s'])
for i,s in enumerate(subtitle_segments,1):subs.append(f"{i}\n{stamp(s['start_s'])} --> {stamp(s['end_s']+.15)}\n{s['texte']}\n")
(out/'super-kami-fr.srt').write_text('\n'.join(subs),encoding='utf-8')
print('Sources cinéma et timeline prêtes. Originaux inchangés. Durée :',80+EXT)
