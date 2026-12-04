"""Voix supplémentaires uniquement. Originaux et voix 1–6/8–9 inchangés."""
import asyncio,json,subprocess
from pathlib import Path
import edge_tts
ROOT=Path(__file__).resolve().parents[1]
AUDIO=ROOT/'audio'
TEXTS={
 '07_progressive': 'Prépare tes candidatures pour toutes les offres avec un email publié. Les envois avancent progressivement, après ta confirmation.',
 'demo_1_deux': 'Passons à deux candidatures réelles. Voici les offres sélectionnées.',
 'demo_1_trois': 'Passons à trois candidatures réelles. Voici les offres sélectionnées.',
 'demo_2': 'Une lettre adaptée à chaque studio. Tu relis, tu ajustes, puis tu confirmes.',
 'demo_3': 'Les candidatures avancent une à une. Le suivi garde le résultat de chaque tentative.',
}
async def main():
 results=[]
 for name,text in TEXTS.items():
  path=AUDIO/f'voix_{name}.mp3'
  if not path.exists():
   await edge_tts.Communicate(text=text,voice='fr-FR-EloiseNeural',rate='+5%',pitch='+8Hz').save(str(path))
  duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True))
  results.append({'id':name,'text':text,'file':path.name,'duration_seconds':duration,'status':'prepared_not_published'})
  print(name, duration, flush=True)
 (AUDIO/'narration_extension.json').write_text(json.dumps({'voice':'fr-FR-EloiseNeural','rate':'+5%','pitch':'+8Hz','segments':results,'result_voice':'not_generated_until_actual_result'},ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':asyncio.run(main())
