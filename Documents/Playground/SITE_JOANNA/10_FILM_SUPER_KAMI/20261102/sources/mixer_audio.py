# -*- coding: utf-8 -*-
"""
Mixage audio reproductible du Film Super Kami (80.0s, 48 kHz, stéréo 16-bit).
Combine :
- audio/musique.wav ("Super Kami — Aurora", 80.0s)
- audio/voix_01.mp3 .. voix_09.mp3 (voix neurale fr-FR-EloiseNeural)
Avec ducking musical doux sous la voix et effets sonores subtils aux transitions.
"""
import json
import os
import subprocess
import sys
import wave
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

BASE_DIR = r"C:\Users\jawad\Documents\Playground\SITE_JOANNA\10_FILM_SUPER_KAMI\20261102"
AUDIO_DIR = os.path.join(BASE_DIR, "audio")
FFMPEG = r"C:\Users\jawad\scoop\shims\ffmpeg.exe"

SAMPLE_RATE = 48000
DURATION_S = 80.0
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION_S)

# Temps de départ exacts (en secondes) des 9 segments de narration
VOICE_SCHEDULE = [
    ("01", 1.20),
    ("02", 7.20),
    ("03", 14.10),
    ("04", 22.60),
    ("05", 31.80),
    ("06", 41.00),
    ("07", 50.20),
    ("08", 60.30),
    ("09", 67.80),
]


def load_wav_float(path: str) -> np.ndarray:
    with wave.open(path, "rb") as wf:
        ch = wf.getnchannels()
        sr = wf.getframerate()
        n = wf.getnframes()
        raw = wf.readframes(n)
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch == 2:
        data = data.reshape(-1, 2)
    else:
        data = np.column_stack([data, data])
    if sr != SAMPLE_RATE:
        raise ValueError(f"Sample rate inattendu {sr} != {SAMPLE_RATE}")
    return data


def decode_mp3_to_stereo_float(mp3_path: str) -> np.ndarray:
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-i", mp3_path,
        "-f", "s16le", "-acodec", "pcm_s16le",
        "-ar", str(SAMPLE_RATE), "-ac", "2", "pipe:1"
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(res.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    return arr.reshape(-1, 2)


def synth_shimmer(duration_s: float, freqs: list[float], gain: float = 0.10) -> np.ndarray:
    n = int(SAMPLE_RATE * duration_s)
    t = np.linspace(0.0, duration_s, n, endpoint=False, dtype=np.float32)
    env = np.sin(np.pi * np.clip(t / duration_s, 0, 1)) ** 1.8 * np.exp(-2.2 * t / duration_s)
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(freqs):
        phase = i * 0.4
        sig = np.sin(2.0 * np.pi * f * t + phase) * (0.7 ** i)
        pan = 0.35 + 0.3 * (i % 2)
        left += sig * (1.0 - pan)
        right += sig * pan
    stereo = np.column_stack([left, right]) * env[:, None] * gain
    return stereo


def main():
    musique_path = os.path.join(AUDIO_DIR, "musique.wav")
    music = load_wav_float(musique_path)
    if len(music) < TOTAL_SAMPLES:
        pad = np.zeros((TOTAL_SAMPLES - len(music), 2), dtype=np.float32)
        music = np.vstack([music, pad])
    else:
        music = music[:TOTAL_SAMPLES]

    voice_track = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)
    voice_activity = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    narration_meta = json.load(open(os.path.join(AUDIO_DIR, "narration.json"), encoding="utf-8"))
    meta_by_id = {f"{int(seg['id']):02d}": seg for seg in narration_meta["segments"]}

    timeline_report = []

    for seg_id, start_s in VOICE_SCHEDULE:
        mp3_path = os.path.join(AUDIO_DIR, f"voix_{seg_id}.mp3")
        samples = decode_mp3_to_stereo_float(mp3_path)
        # Léger fade-in / fade-out (15 ms) sur chaque segment voix
        fade_len = int(0.015 * SAMPLE_RATE)
        if len(samples) > 2 * fade_len:
            fi = np.linspace(0.0, 1.0, fade_len, dtype=np.float32)[:, None]
            fo = np.linspace(1.0, 0.0, fade_len, dtype=np.float32)[:, None]
            samples[:fade_len] *= fi
            samples[-fade_len:] *= fo

        start_idx = int(start_s * SAMPLE_RATE)
        end_idx = min(TOTAL_SAMPLES, start_idx + len(samples))
        seg_len = end_idx - start_idx
        voice_track[start_idx:end_idx] += samples[:seg_len]

        # Marquer l'activité vocale avec une marge d'attaque/relâchement pour le ducking
        pad_pre = int(0.28 * SAMPLE_RATE)
        pad_post = int(0.42 * SAMPLE_RATE)
        a0 = max(0, start_idx - pad_pre)
        a1 = min(TOTAL_SAMPLES, end_idx + pad_post)
        voice_activity[a0:a1] = 1.0

        dur_s = round(seg_len / SAMPLE_RATE, 3)
        timeline_report.append({
            "id": seg_id,
            "start_s": round(start_s, 3),
            "end_s": round(start_s + dur_s, 3),
            "duration_s": dur_s,
            "texte": meta_by_id[seg_id].get("texte") or meta_by_id[seg_id].get("text", ""),
        })

    # Lisser l'enveloppe de ducking avec une fenêtre Hann de 0.45s
    win_len = int(0.45 * SAMPLE_RATE)
    if win_len % 2 == 0:
        win_len += 1
    kernel = np.hanning(win_len).astype(np.float32)
    kernel /= kernel.sum()
    smooth_activity = np.convolve(voice_activity, kernel, mode="same")

    # Gain musique : 0.62 hors voix, ducké à 0.24 pendant la voix
    music_gain = 0.62 - 0.38 * np.clip(smooth_activity, 0.0, 1.0)
    # Remontée finale après la dernière phrase (76.2s -> 80.0s)
    outro_idx = int(76.2 * SAMPLE_RATE)
    music_gain[outro_idx:] = np.maximum(music_gain[outro_idx:], 0.55)

    # Effets sonores doux :
    # - 3.0s : Éclosion des lunettes cosmiques de Super Kami
    # - 8.0s : Ouverture de la Chambre
    # - 67.4s : Accord lumineux final
    sfx_track = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)
    for t_sfx, freqs, g in [
        (2.95, [587.33, 880.0, 1174.66, 1760.0], 0.09),
        (7.90, [523.25, 659.25, 783.99, 1046.50], 0.08),
        (67.35, [440.0, 554.37, 659.25, 880.0, 1318.51], 0.075),
    ]:
        shimmer = synth_shimmer(1.1, freqs, gain=g)
        s0 = int(t_sfx * SAMPLE_RATE)
        s1 = min(TOTAL_SAMPLES, s0 + len(shimmer))
        sfx_track[s0:s1] += shimmer[:s1 - s0]

    # Présence vocale légèrement renforcée (+1.5 dB env.) avec soft-limiter
    mix = music * music_gain[:, None] + voice_track * 1.18 + sfx_track

    # Fondu d'entrée (0.4s) et fondu de sortie final (78.2s -> 80.0s)
    fi_n = int(0.4 * SAMPLE_RATE)
    mix[:fi_n] *= np.linspace(0.0, 1.0, fi_n, dtype=np.float32)[:, None]
    fo_n = int(1.8 * SAMPLE_RATE)
    mix[-fo_n:] *= np.linspace(1.0, 0.0, fo_n, dtype=np.float32)[:, None]

    # Soft knee limiting à -1 dBFS (0.891)
    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        mix = np.tanh(mix * (1.15 / peak)) * 0.88

    out_wav = os.path.join(AUDIO_DIR, "bande_son_finale.wav")
    pcm16 = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm16.tobytes())

    out_json = os.path.join(AUDIO_DIR, "timeline_mix.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({
            "duration_s": DURATION_S,
            "sample_rate": SAMPLE_RATE,
            "peak_linear": round(float(np.max(np.abs(mix))), 4),
            "segments": timeline_report,
        }, f, ensure_ascii=False, indent=2)

    print(f"OK: {out_wav} ({DURATION_S}s, peak={np.max(np.abs(mix)):.3f})")


if __name__ == "__main__":
    main()
