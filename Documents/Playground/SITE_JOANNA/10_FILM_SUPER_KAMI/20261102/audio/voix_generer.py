"""Voix du film Super Kami — génération reproductible, aucun secret.

Lancer : python voix_generer.py
Service : synthèse Microsoft Edge via edge-tts 7.3.1 déjà installé.
Chaque segment est conservé séparément pour un montage réversible.
"""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
import subprocess

import edge_tts

ROOT = Path(__file__).resolve().parent
VOICE = "fr-FR-EloiseNeural"
RATE = "+5%"
PITCH = "+8Hz"
TEXTS = [
    "Tu connaissais Kami. Voici Super Kami.",
    "Une clé. Et ta petite planète devient ton alliée privée.",
    "Ton courrier professionnel s'ouvre ici, sans deuxième mot de passe. Kami compte les messages du jour.",
    "Sélectionne tes emails, pose ta question. Elle t'aide à comprendre les réponses des studios, avec ton accord.",
    "Une offre te plaît ? Prépare une lettre courte, personnalisée. Relis-la. Ajuste-la.",
    "Pour toutes les offres qui publient un email, prépare tes candidatures en série. Tu valides. Elle envoie.",
    "Jusqu'à vingt envois par jour. Pour les autres offres, direction leur formulaire officiel. Tu gardes toujours la main.",
    "Et elle reste Kami : vivante, expressive, à tes côtés dans chaque univers.",
    "Moins de démarches. Plus de place pour ton talent. Super Kami. Sur Kami Castle point art.",
]


def duration(path: Path) -> float:
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path),
    ], text=True).strip())


async def main() -> None:
    # Concurrence faible : les neuf requêtes sont indépendantes.
    semaphore = asyncio.Semaphore(2)

    async def generate(index: int, text: str) -> dict:
        target = ROOT / f"voix_{index:02d}.mp3"
        async with semaphore:
            await edge_tts.Communicate(text=text, voice=VOICE, rate=RATE, pitch=PITCH).save(str(target))
        seconds = duration(target)
        print(f"{target.name}: {seconds:.3f}s", flush=True)
        return {"id": index, "file": target.name, "text": text, "duration_seconds": seconds}

    segments = await asyncio.gather(*(generate(i, t) for i, t in enumerate(TEXTS, 1)))
    manifest = {
        "created_date": "2026-11-02",
        "voice": VOICE,
        "rate": RATE,
        "pitch": PITCH,
        "service": "Microsoft Edge text-to-speech, via edge-tts 7.3.1",
        "source": "Original French script supplied by the film's creative director; no voice cloning.",
        "total_duration_seconds": sum(s["duration_seconds"] for s in segments),
        "segments": segments,
    }
    (ROOT / "narration.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"TOTAL: {manifest['total_duration_seconds']:.3f}s", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
