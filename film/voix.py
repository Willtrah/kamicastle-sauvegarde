"""Voix du film Super Kami (édition prestige) : mêmes réglages que les voix d'origine."""
import asyncio, json, subprocess
from pathlib import Path
import edge_tts

VOICE, RATE, PITCH = "fr-FR-EloiseNeural", "+5%", "+8Hz"
TEXTES = {
    "voix_p00": "Chaque jour, une petite planète veillait sur tes offres.",
    "voix_p_sync": "Et si tu veux, Super Kami peut envoyer un mail synchronisé à toutes ces annonces.",
    "voix_p_main": "Un départ à la fois, et seulement après ta confirmation. Pour les autres offres, leur formulaire officiel. Tu gardes toujours la main.",
}
OUT = Path(__file__).parent / "sortie"
OUT.mkdir(exist_ok=True)

def duree(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(p)],text=True))

async def main():
    res = []
    for nom, texte in TEXTES.items():
        cible = OUT / f"{nom}.mp3"
        await edge_tts.Communicate(text=texte, voice=VOICE, rate=RATE, pitch=PITCH).save(str(cible))
        res.append({"id": nom, "file": cible.name, "text": texte, "duration_seconds": duree(cible)})
        print(nom, res[-1]["duration_seconds"])
    (OUT / "narration_prestige.json").write_text(json.dumps({"voice": VOICE, "rate": RATE, "pitch": PITCH,
        "service": "Microsoft Edge text-to-speech via edge-tts 7.3.1", "segments": res}, ensure_ascii=False, indent=2))

asyncio.run(main())
