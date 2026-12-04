# -*- coding: utf-8 -*-
"""
Assembleur vidéo reproductible du Film Super Kami (Cadence 24 ips, 80.0s = 1920 images).
Génère :
- renders/super-kami-presentation.mp4 (1920x1080, 16:9 Cinéma)
- renders/super-kami-vertical.mp4 (1080x1920, 9:16 Vertical)
- preuves/frame_01.png .. frame_09.png (9 captures de contrôle qualité)
"""
import json
import math
import os
import subprocess
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.stdout.reconfigure(encoding="utf-8")

BASE_DIR = r"C:\Users\jawad\Documents\Playground\SITE_JOANNA\10_FILM_SUPER_KAMI\20261102"
ASSETS_DIR = os.path.join(BASE_DIR, "sources", "assets")
CAPTURES_DIR = os.path.join(BASE_DIR, "sources", "captures")
AUDIO_DIR = os.path.join(BASE_DIR, "audio")
RENDERS_DIR = os.path.join(BASE_DIR, "renders")
PREUVES_DIR = os.path.join(BASE_DIR, "preuves")
SITE_MEDIA_DIR = r"C:\Users\jawad\Documents\Playground\kami-candidatures-20261031\kamicastle-site-main\source\client\public\media\v2"
FFMPEG = r"C:\Users\jawad\scoop\shims\ffmpeg.exe"

FPS = 24
DURATION_S = 80.0
TOTAL_FRAMES = int(FPS * DURATION_S)  # 1920 frames
W, H = 1920, 1080

os.makedirs(RENDERS_DIR, exist_ok=True)
os.makedirs(PREUVES_DIR, exist_ok=True)

FONT_TITLE_PATH = os.path.join(ASSETS_DIR, "bricolage-750.ttf")
FONT_BODY_PATH = os.path.join(ASSETS_DIR, "atkinson-400.ttf")
FONT_BOLD_PATH = os.path.join(ASSETS_DIR, "atkinson-650.ttf")


def fnt(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


FONT_HERO = fnt(FONT_TITLE_PATH, 74)
FONT_H1 = fnt(FONT_TITLE_PATH, 46)
FONT_H2 = fnt(FONT_TITLE_PATH, 30)
FONT_BADGE = fnt(FONT_BOLD_PATH, 19)
FONT_SUB = fnt(FONT_BOLD_PATH, 27)
FONT_BODY = fnt(FONT_BODY_PATH, 23)
FONT_SMALL = fnt(FONT_BODY_PATH, 18)


def ease_in_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def ease_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


# Définition des 9 scènes calées sur la musique (96 BPM) et la narration
SCENES = [
    {
        "num": 1,
        "start": 0.0,
        "end": 6.5,
        "badge": "01 · ÉCLOSION COSMIQUE",
        "title": "Tu connaissais Kami. Voici Super Kami.",
        "subtitle": "Tu connaissais Kami. Voici Super Kami.",
        "sub_start": 1.1,
        "sub_end": 5.4,
        "bg": "sakura",
        "proof_t": 4.5,
    },
    {
        "num": 2,
        "start": 6.5,
        "end": 13.5,
        "badge": "02 · LA CLÉ DE TA CHAMBRE",
        "title": "Une clé unique. Ta petite planète devient ton alliée privée.",
        "subtitle": "Une clé. Et ta petite planète devient ton alliée privée.",
        "sub_start": 7.0,
        "sub_end": 12.3,
        "bg": "nuit",
        "proof_t": 10.8,
    },
    {
        "num": 3,
        "start": 13.5,
        "end": 22.0,
        "badge": "03 · MON COURRIER PRIVÉ · SANS 2e MOT DE PASSE",
        "title": "Ton courrier pro s'ouvre ici. Kami compte les messages du jour.",
        "subtitle": "Ton courrier professionnel s'ouvre ici, sans deuxième mot de passe. Kami compte les messages du jour.",
        "sub_start": 13.9,
        "sub_end": 21.4,
        "bg": "nuit",
        "proof_t": 17.8,
    },
    {
        "num": 4,
        "start": 22.0,
        "end": 31.2,
        "badge": "04 · QUESTIONS IA CHOISIES · ACCORD EXPLICITE",
        "title": "Jusqu'à 8 emails choisis. Réponses expliquées avec ton accord.",
        "subtitle": "Sélectionne tes emails, pose ta question. Elle t'aide à comprendre les réponses des studios, avec ton accord.",
        "sub_start": 22.4,
        "sub_end": 30.7,
        "bg": "nexus",
        "proof_t": 26.8,
    },
    {
        "num": 5,
        "start": 31.2,
        "end": 40.4,
        "badge": "05 · LETTRE COURTE & PERSONNALISÉE",
        "title": "Une offre te plaît ? Prépare une lettre courte, relis-la, ajuste-la.",
        "subtitle": "Une offre te plaît ? Prépare une lettre courte, personnalisée. Relis-la. Ajuste-la.",
        "sub_start": 31.6,
        "sub_end": 39.9,
        "bg": "sakura",
        "proof_t": 35.8,
    },
    {
        "num": 6,
        "start": 40.4,
        "end": 49.6,
        "badge": "06 · CANDIDATURES EN SÉRIE · EMAILS PUBLIÉS",
        "title": "Prépare tes candidatures en série pour les offres avec email publié.",
        "subtitle": "Pour toutes les offres qui publient un email, prépare tes candidatures en série. Tu valides. Elle envoie.",
        "sub_start": 40.8,
        "sub_end": 49.1,
        "bg": "nuit",
        "proof_t": 45.0,
    },
    {
        "num": 7,
        "start": 49.6,
        "end": 59.6,
        "badge": "07 · PLAFOND 20/JOUR & FORMULAIRES OFFICIELS",
        "title": "Jusqu'à 20 envois/24 h après relecture. Sinon, formulaire officiel.",
        "subtitle": "Jusqu'à vingt envois par jour. Pour les autres offres, direction leur formulaire officiel. Tu gardes toujours la main.",
        "sub_start": 50.0,
        "sub_end": 59.0,
        "bg": "glace",
        "proof_t": 54.5,
    },
    {
        "num": 8,
        "start": 59.6,
        "end": 67.2,
        "badge": "08 · VIVANTE DANS CHAQUE DIMENSION",
        "title": "Sakura, Glace, Nexus, Étoiles : elle reste vivante à tes côtés.",
        "subtitle": "Et elle reste Kami : vivante, expressive, à tes côtés dans chaque univers.",
        "sub_start": 60.1,
        "sub_end": 66.0,
        "bg": "sakura",
        "proof_t": 63.4,
    },
    {
        "num": 9,
        "start": 67.2,
        "end": 80.0,
        "badge": "09 · SUPER KAMI · KAMICASTLE.ART",
        "title": "Moins de démarches. Plus de place pour ton talent.",
        "subtitle": "Moins de démarches. Plus de place pour ton talent. Super Kami. Sur kamicastle.art.",
        "sub_start": 67.6,
        "sub_end": 76.4,
        "bg": "sakura",
        "proof_t": 72.5,
    },
]


def load_backgrounds() -> dict[str, np.ndarray]:
    bgs = {}
    for name in ["sakura", "nuit", "glace", "nexus"]:
        p = os.path.join(SITE_MEDIA_DIR, f"{name}.webp")
        im = Image.open(p).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
        im = im.filter(ImageFilter.GaussianBlur(radius=14))
        arr = np.asarray(im, dtype=np.float32) * 0.34
        # Teinte cosmique sombre (#0d081a)
        tint = np.array([14.0, 9.0, 28.0], dtype=np.float32)
        arr = np.clip(arr + tint, 0, 255).astype(np.uint8)
        # Vignette douce
        yy, xx = np.mgrid[0:H, 0:W]
        nx = (xx - W * 0.5) / (W * 0.5)
        ny = (yy - H * 0.5) / (H * 0.5)
        vig = np.clip(1.0 - 0.38 * (nx * nx + ny * ny), 0.45, 1.0)[:, :, None]
        arr = (arr.astype(np.float32) * vig).astype(np.uint8)
        bgs[name] = arr
    return bgs


def load_rgba(path: str, size: tuple[int, int] | None = None) -> np.ndarray:
    im = Image.open(path).convert("RGBA")
    if size is not None:
        im = im.resize(size, Image.Resampling.LANCZOS)
    return np.asarray(im, dtype=np.uint8)


def load_rgb_fit_width(path: str, target_w: int) -> np.ndarray:
    im = Image.open(path).convert("RGB")
    w0, h0 = im.size
    target_h = int(round(h0 * (target_w / w0)))
    im = im.resize((target_w, target_h), Image.Resampling.LANCZOS)
    return np.asarray(im, dtype=np.uint8)


def alpha_composite_np(dst_rgb: np.ndarray, src_rgba: np.ndarray, x: int, y: int, opacity: float = 1.0):
    """Composite src_rgba sur dst_rgb en place aux coordonnées (x, y)."""
    if opacity <= 0.0:
        return
    sh, sw = src_rgba.shape[:2]
    dh, dw = dst_rgb.shape[:2]
    x0 = max(0, x)
    y0 = max(0, y)
    x1 = min(dw, x + sw)
    y1 = min(dh, y + sh)
    if x0 >= x1 or y0 >= y1:
        return
    sx0 = x0 - x
    sy0 = y0 - y
    sx1 = sx0 + (x1 - x0)
    sy1 = sy0 + (y1 - y0)

    sub_dst = dst_rgb[y0:y1, x0:x1].astype(np.float32)
    sub_src = src_rgba[sy0:sy1, sx0:sx1].astype(np.float32)
    alpha = (sub_src[:, :, 3:4] / 255.0) * float(np.clip(opacity, 0.0, 1.0))
    dst_rgb[y0:y1, x0:x1] = np.clip(sub_src[:, :, :3] * alpha + sub_dst * (1.0 - alpha), 0, 255).astype(np.uint8)


def make_header_And_sub_overlays() -> dict[int, dict[str, np.ndarray]]:
    """Pré-rend les bandeaux haut (badge + titre) et bas (sous-titre) de chaque scène en RGBA."""
    overlays = {}
    for sc in SCENES:
        # 1. Header overlay (1920 x 130)
        hdr = Image.new("RGBA", (W, 130), (0, 0, 0, 0))
        d = ImageDraw.Draw(hdr)
        # Pilule badge
        badge_txt = sc["badge"]
        bb = d.textbbox((0, 0), badge_txt, font=FONT_BADGE)
        bw = (bb[2] - bb[0]) + 36
        bh = 36
        bx, by = 84, 24
        d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=18, fill=(38, 24, 68, 225), outline=(246, 215, 163, 185), width=2)
        d.text((bx + 18, by + 7), badge_txt, font=FONT_BADGE, fill=(255, 232, 175, 255))

        # Titre de scène à droite du badge ou en dessous
        d.text((84, 68), sc["title"], font=FONT_H2, fill=(248, 242, 255, 250))

        # Tag permanent en haut à droite
        tag = "Super Kami · kamicastle.art"
        tb = d.textbbox((0, 0), tag, font=FONT_SMALL)
        tw = tb[2] - tb[0]
        d.rounded_rectangle([W - tw - 140, 26, W - 84, 62], radius=18, fill=(24, 16, 44, 200), outline=(203, 179, 255, 110), width=1)
        d.text((W - tw - 112, 34), tag, font=FONT_SMALL, fill=(232, 216, 255, 230))

        # 2. Subtitle overlay (1920 x 120)
        sub_im = Image.new("RGBA", (W, 120), (0, 0, 0, 0))
        ds = ImageDraw.Draw(sub_im)
        sub_txt = sc["subtitle"]
        # Mesurer et couper en 2 lignes si > 78 caractères
        words = sub_txt.split(" ")
        lines = []
        cur = ""
        for w in words:
            cand = f"{cur} {w}".strip()
            if len(cand) <= 68 or not cur:
                cur = cand
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)

        line_h = 34
        box_h = len(lines) * line_h + 28
        max_lw = max((ds.textbbox((0, 0), ln, font=FONT_SUB)[2] for ln in lines), default=400)
        box_w = min(W - 140, max_lw + 64)
        sx0 = (W - box_w) // 2
        sy0 = (110 - box_h) // 2
        ds.rounded_rectangle(
            [sx0, sy0, sx0 + box_w, sy0 + box_h],
            radius=22,
            fill=(15, 10, 30, 232),
            outline=(246, 215, 163, 165),
            width=2,
        )
        for idx, ln in enumerate(lines):
            lb = ds.textbbox((0, 0), ln, font=FONT_SUB)
            lw = lb[2] - lb[0]
            lx = (W - lw) // 2
            ly = sy0 + 13 + idx * line_h
            ds.text((lx, ly), ln, font=FONT_SUB, fill=(255, 248, 235, 255))

        overlays[sc["num"]] = {
            "header": np.asarray(hdr, dtype=np.uint8),
            "sub": np.asarray(sub_im, dtype=np.uint8),
        }
    return overlays


def make_scene1_cards() -> list[np.ndarray]:
    """Crée les 3 badges de fonctionnalités qui apparaissent autour de Super Kami dans la Scène 1."""
    items = [
        ("01 · Courrier privé", "Ouvert par la clé · Bilan du jour"),
        ("02 · Candidatures en série", "Offres avec email · Max 20 / 24 h"),
        ("03 · Consentement explicite", "Tu relis · Tu gardes la main"),
    ]
    cards = []
    for title, desc in items:
        im = Image.new("RGBA", (390, 92), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([2, 2, 388, 90], radius=22, fill=(26, 17, 48, 228), outline=(246, 215, 163, 200), width=2)
        d.text((24, 16), title, font=fnt(FONT_BOLD_PATH, 22), fill=(255, 232, 163, 255))
        d.text((24, 50), desc, font=FONT_SMALL, fill=(230, 220, 250, 240))
        cards.append(np.asarray(im, dtype=np.uint8))
    return cards


def make_scene9_card() -> np.ndarray:
    """Crée le panneau typographique final de la Scène 9 (1920x1080 RGBA)."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    t1 = "SUPER KAMI"
    b1 = d.textbbox((0, 0), t1, font=FONT_HERO)
    d.text(((W - (b1[2] - b1[0])) // 2, 545), t1, font=FONT_HERO, fill=(255, 236, 185, 255))

    t2 = "Moins de démarches. Plus de place pour ton talent."
    b2 = d.textbbox((0, 0), t2, font=FONT_H1)
    d.text(((W - (b2[2] - b2[0])) // 2, 640), t2, font=FONT_H1, fill=(250, 244, 255, 255))

    # Pilule URL kamicastle.art
    url_txt = "kamicastle.art"
    f_url = fnt(FONT_TITLE_PATH, 36)
    bu = d.textbbox((0, 0), url_txt, font=f_url)
    uw = bu[2] - bu[0] + 72
    uh = 64
    ux = (W - uw) // 2
    uy = 720
    d.rounded_rectangle([ux, uy, ux + uw, uy + uh], radius=32, fill=(44, 27, 82, 240), outline=(246, 215, 163, 235), width=3)
    d.text((ux + 36, uy + 11), url_txt, font=f_url, fill=(255, 235, 175, 255))

    t3 = "Observatoire Animation 2D, Layout Posing & Vidéo Mapping — Joanna Albert · Cadence 24 ips"
    b3 = d.textbbox((0, 0), t3, font=FONT_BODY)
    d.text(((W - (b3[2] - b3[0])) // 2, 810), t3, font=FONT_BODY, fill=(215, 200, 245, 235))

    return np.asarray(im, dtype=np.uint8)


def extract_ui_card(
    src_rgb: np.ndarray,
    card_w: int,
    card_h: int,
    zoom: float = 1.0,
    pan_x: float = 0.5,
    pan_y: float = 0.0,
    highlight_box: tuple[float, float, float, float] | None = None,
) -> np.ndarray:
    """
    Extrait une vue cadrée et animée (Ken Burns + scroll vertical) depuis une capture UI
    et l'encapsule dans une carte vitrée de taille (card_w, card_h) RGBA.
    """
    sh, sw = src_rgb.shape[:2]
    crop_w = min(sw, int(round(sw / max(1.0, zoom))))
    crop_h = min(sh, int(round(crop_w * (card_h / card_w))))
    if crop_h > sh:
        crop_h = sh
        crop_w = int(round(crop_h * (card_w / card_h)))

    max_x = max(0, sw - crop_w)
    max_y = max(0, sh - crop_h)
    x0 = int(round(max_x * np.clip(pan_x, 0.0, 1.0)))
    y0 = int(round(max_y * np.clip(pan_y, 0.0, 1.0)))

    patch = src_rgb[y0:y0 + crop_h, x0:x0 + crop_w]
    resized = cv2.resize(patch, (card_w, card_h), interpolation=cv2.INTER_AREA)

    if highlight_box is not None:
        hx0, hy0, hx1, hy1 = highlight_box
        rx0 = int(hx0 * card_w)
        ry0 = int(hy0 * card_h)
        rx1 = int(hx1 * card_w)
        ry1 = int(hy1 * card_h)
        # Coins lumineux dorés élégants (sans barrer le texte)
        c_len = 28
        col_h = (252, 224, 162)
        for cx0, cy0, dx, dy in [
            (rx0, ry0, 1, 1),
            (rx1, ry0, -1, 1),
            (rx0, ry1, 1, -1),
            (rx1, ry1, -1, -1),
        ]:
            cv2.line(resized, (cx0, cy0), (cx0 + dx * c_len, cy0), col_h, 3, lineType=cv2.LINE_AA)
            cv2.line(resized, (cx0, cy0), (cx0, cy0 + dy * c_len), col_h, 3, lineType=cv2.LINE_AA)

    # Bordure dorée/lavande autour de la carte
    cv2.rectangle(resized, (1, 1), (card_w - 2, card_h - 2), (235, 205, 160), 2, lineType=cv2.LINE_AA)
    return resized


def draw_particles(canvas: np.ndarray, t: float):
    """Dessine des lucioles/étoiles dorées et sakura flottant à 24 ips."""
    for i in range(28):
        seed = i * 137.5
        px = int((seed * 19.3 + t * (22.0 + (i % 5) * 6.0)) % W)
        py = int((seed * 31.7 - t * (16.0 + (i % 4) * 5.0)) % H)
        pulse = 0.55 + 0.45 * math.sin(t * 2.6 + i)
        r = 2 if i % 3 else 3
        color = (255, int(225 * pulse), int(165 * pulse)) if i % 2 == 0 else (248, int(180 * pulse), int(225 * pulse))
        cv2.circle(canvas, (px, py), r, color, -1, lineType=cv2.LINE_AA)


def main():
    print("Chargement des ressources graphiques...")
    bgs = load_backgrounds()
    overlays = make_header_And_sub_overlays()
    s1_cards = make_scene1_cards()
    s9_card = make_scene9_card()

    kami_hero = load_rgba(os.path.join(ASSETS_DIR, "kami.png"), (420, 420))
    super_kami_hero = load_rgba(os.path.join(ASSETS_DIR, "super-kami.png"), (440, 440))
    super_kami_badge = load_rgba(os.path.join(ASSETS_DIR, "super-kami.png"), (136, 136))

    # Captures d'écran réelles
    cap_porte = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "00-porte.png"), 1920)
    cap_cockpit = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "01-cockpit.png"), 1920)
    cap_courrier = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "02-courrier.png"), 1920)
    cap_question = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "03-question.png"), 1920)
    cap_lettre = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "04-lettre.png"), 1920)
    cap_serie = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "05-candidatures-serie.png"), 1920)
    cap_revue = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "06-candidatures-revue.png"), 1920)
    cap_sakura = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "07-univers-sakura.png"), 1920)
    cap_glace = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "08-univers-glace.png"), 1920)
    cap_nexus = load_rgb_fit_width(os.path.join(CAPTURES_DIR, "09-univers-nexus.png"), 1920)

    audio_wav = os.path.join(AUDIO_DIR, "bande_son_finale.wav")
    out_mp4 = os.path.join(RENDERS_DIR, "super-kami-presentation.mp4")

    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-i", audio_wav,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart",
        "-shortest",
        out_mp4,
    ]

    print(f"Rendu de {TOTAL_FRAMES} images (80.0s @ 24 ips) vers {out_mp4}...")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    proof_frames_target = {int(round(sc["proof_t"] * FPS)): sc["num"] for sc in SCENES}
    CARD_W, CARD_H = 1600, 790
    CARD_X, CARD_Y = (W - CARD_W) // 2, 134

    for f_idx in range(TOTAL_FRAMES):
        t = f_idx / FPS

        # Identifier la scène active
        sc = SCENES[-1]
        for cand in SCENES:
            if cand["start"] <= t < cand["end"]:
                sc = cand
                break

        s_num = sc["num"]
        local_t = t - sc["start"]
        dur = sc["end"] - sc["start"]
        u = np.clip(local_t / max(0.001, dur), 0.0, 1.0)

        canvas = bgs[sc["bg"]].copy()
        draw_particles(canvas, t)

        if s_num == 1:
            # Scène 1 : Kami -> Éclosion -> Super Kami
            bob = int(10.0 * math.sin(t * 2.8))
            cx, cy = W // 2, 465 + bob

            # Halo orbital
            ring_r = int(210 + 12 * math.sin(t * 2.0))
            cv2.circle(canvas, (W // 2, 465), ring_r, (185, 145, 240), 2, lineType=cv2.LINE_AA)

            if t < 2.95:
                alpha_composite_np(canvas, kami_hero, cx - 210, cy - 210, opacity=ease_out_cubic(t / 0.9))
            else:
                evo_t = t - 2.95
                # Onde de choc dorée d'évolution (additive, sans cercle sombre)
                if evo_t < 1.25:
                    wave_p = evo_t / 1.25
                    rad = int(130 + 460 * ease_out_cubic(wave_p))
                    overlay_wave = canvas.copy()
                    cv2.circle(overlay_wave, (W // 2, 465), rad, (255, 232, 175), 4, lineType=cv2.LINE_AA)
                    w_alpha = float(max(0.0, 1.0 - wave_p))
                    canvas = cv2.addWeighted(overlay_wave, w_alpha, canvas, 1.0 - w_alpha, 0)
                cv2.circle(canvas, (W // 2, 465), ring_r + 28, (248, 216, 150), 2, lineType=cv2.LINE_AA)
                alpha_composite_np(canvas, super_kami_hero, cx - 220, cy - 220, opacity=1.0)

                # Apparition des 3 cartes de promesse autour de Super Kami
                card_positions = [(140, 290), (1390, 290), (1390, 520)]
                for idx, c_rgba in enumerate(s1_cards):
                    c_op = ease_out_cubic((evo_t - 0.35 - idx * 0.25) / 0.55)
                    px, py = card_positions[idx]
                    alpha_composite_np(canvas, c_rgba, px, py + int(6 * math.sin(t * 2.2 + idx)), opacity=c_op)

        elif s_num == 2:
            # Scène 2 : La Porte (00-porte.png) -> Le Cockpit (01-cockpit.png)
            if local_t < 2.3:
                p = ease_in_out(local_t / 2.3)
                ui = extract_ui_card(cap_porte, CARD_W, CARD_H, zoom=1.0 + 0.05 * p, pan_x=0.5, pan_y=0.0)
            else:
                p = ease_in_out((local_t - 2.3) / (dur - 2.3))
                ui = extract_ui_card(
                    cap_cockpit, CARD_W, CARD_H,
                    zoom=1.02 + 0.05 * p, pan_x=0.5, pan_y=0.10 * p,
                    highlight_box=(0.30, 0.22, 0.83, 0.42) if local_t > 3.1 else None,
                )
                if local_t < 2.9:
                    # Fondu enchaîné doux avec la Porte
                    ui_prev = extract_ui_card(cap_porte, CARD_W, CARD_H, zoom=1.05, pan_x=0.5, pan_y=0.0)
                    mix_a = (local_t - 2.3) / 0.6
                    ui = cv2.addWeighted(ui, mix_a, ui_prev, 1.0 - mix_a, 0)
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 3:
            # Scène 3 : Mon courrier & Bilan du jour (02-courrier.png)
            p = ease_in_out(u)
            ui = extract_ui_card(
                cap_courrier, CARD_W, CARD_H,
                zoom=1.02 + 0.06 * p, pan_x=0.55, pan_y=0.10 * p,
                highlight_box=(0.31, 0.46, 0.82, 0.69) if local_t > 1.2 else None,
            )
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 4:
            # Scène 4 : Sélection 1/8 emails & Consentement explicite Anthropic (03-question.png)
            p = ease_in_out(u)
            ui = extract_ui_card(
                cap_question, CARD_W, CARD_H,
                zoom=1.04, pan_x=0.5, pan_y=0.22 + 0.48 * p,
                highlight_box=(0.31, 0.50, 0.82, 0.78) if local_t > 1.5 else None,
            )
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 5:
            # Scène 5 : Lettre courte & personnalisée (04-lettre.png)
            p = ease_in_out(u)
            ui = extract_ui_card(
                cap_lettre, CARD_W, CARD_H,
                zoom=1.02 + 0.05 * p, pan_x=0.5, pan_y=0.08 * p,
                highlight_box=(0.32, 0.25, 0.68, 0.76) if local_t > 1.2 else None,
            )
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 6:
            # Scène 6 : Candidatures en série (05-candidatures-serie.png)
            p = ease_in_out(u)
            ui = extract_ui_card(
                cap_serie, CARD_W, CARD_H,
                zoom=1.01 + 0.04 * p, pan_x=0.5, pan_y=0.25 * p,
                highlight_box=(0.34, 0.36, 0.79, 0.95) if local_t > 1.2 else None,
            )
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 7:
            # Scène 7 : Plafond 20/jour, confirmation finale & offres externes (06-candidatures-revue.png)
            p = ease_in_out(u)
            ui = extract_ui_card(
                cap_revue, CARD_W, CARD_H,
                zoom=1.01 + 0.03 * p, pan_x=0.5, pan_y=0.55 * p,
                highlight_box=(0.34, 0.14, 0.78, 0.96) if local_t > 1.2 else None,
            )
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 8:
            # Scène 8 : Galerie vivante des univers (Sakura -> Glace -> Nexus)
            seg_len = dur / 3.0
            idx_u = min(2, int(local_t / seg_len))
            sub_p = (local_t - idx_u * seg_len) / seg_len
            caps_u = [cap_sakura, cap_glace, cap_nexus]
            ui = extract_ui_card(caps_u[idx_u], CARD_W, CARD_H, zoom=1.01 + 0.05 * ease_in_out(sub_p), pan_x=0.5, pan_y=0.0)
            if idx_u > 0 and sub_p < 0.22:
                prev_ui = extract_ui_card(caps_u[idx_u - 1], CARD_W, CARD_H, zoom=1.06, pan_x=0.5, pan_y=0.0)
                a = sub_p / 0.22
                ui = cv2.addWeighted(ui, a, prev_ui, 1.0 - a, 0)
            canvas[CARD_Y:CARD_Y + CARD_H, CARD_X:CARD_X + CARD_W] = ui

        elif s_num == 9:
            # Scène 9 : Final héroïque Super Kami · kamicastle.art
            bob = int(9.0 * math.sin(t * 2.4))
            cx, cy = W // 2, 315 + bob
            r1 = int(195 + 10 * math.sin(t * 2.1))
            cv2.circle(canvas, (W // 2, 315), r1, (248, 218, 150), 2, lineType=cv2.LINE_AA)
            cv2.circle(canvas, (W // 2, 315), r1 + 34, (205, 175, 255), 1, lineType=cv2.LINE_AA)
            alpha_composite_np(canvas, super_kami_hero, cx - 220, cy - 220, opacity=ease_out_cubic(local_t / 1.0))
            alpha_composite_np(canvas, s9_card, 0, 0, opacity=ease_out_cubic((local_t - 0.3) / 1.1))

        # Bandeau supérieur + compagnon Super Kami en coin sur les scènes 2 à 8
        hdr_op = min(ease_out_cubic(local_t / 0.4), ease_out_cubic((sc["end"] - t) / 0.35))
        alpha_composite_np(canvas, overlays[s_num]["header"], 0, 0, opacity=hdr_op)

        if 2 <= s_num <= 8:
            bob_s = int(6.0 * math.sin(t * 3.1))
            alpha_composite_np(canvas, super_kami_badge, W - 210, 88 + bob_s, opacity=0.96)

        # Sous-titre synchronisé avec la voix
        if sc["sub_start"] <= t <= sc["sub_end"]:
            sub_op = min(
                ease_out_cubic((t - sc["sub_start"]) / 0.25),
                ease_out_cubic((sc["sub_end"] - t) / 0.25),
            )
            alpha_composite_np(canvas, overlays[s_num]["sub"], 0, H - 126, opacity=sub_op)

        # Barre de progression dorée subtile tout en bas (4 px)
        prog_w = int(round((f_idx / (TOTAL_FRAMES - 1)) * W))
        canvas[H - 4:H, :prog_w] = (246, 215, 163)

        # Fondu d'ouverture (0.0 -> 0.5s) et fondu de fermeture (78.2 -> 80.0s)
        if t < 0.5:
            canvas = (canvas.astype(np.float32) * (t / 0.5)).astype(np.uint8)
        elif t > 78.2:
            fade = max(0.0, (80.0 - t) / 1.8)
            canvas = (canvas.astype(np.float32) * fade).astype(np.uint8)

        # Enregistrer l'image de preuve si cette frame correspond au pic de la scène
        if f_idx in proof_frames_target:
            p_num = proof_frames_target[f_idx]
            proof_path = os.path.join(PREUVES_DIR, f"frame_{p_num:02d}.png")
            Image.fromarray(canvas).save(proof_path)
            print(f"  Preuve enregistrée : frame_{p_num:02d}.png (t={t:.2f}s)")

        proc.stdin.write(canvas.tobytes())

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg a échoué avec le code {ret}")
    print(f"OK: {out_mp4}")

    # Génération de la déclinaison verticale 9:16 (1080x1920) à partir du master 16:9 avec fond flouté harmonisé
    out_vert = os.path.join(RENDERS_DIR, "super-kami-vertical.mp4")
    print(f"Génération de la version verticale 9:16 vers {out_vert}...")
    vf_filter = (
        "split=2[bg][fg];"
        "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:4,eq=brightness=-0.18[bg2];"
        "[fg]scale=1080:-2[fg2];"
        "[bg2][fg2]overlay=(W-w)/2:(H-h)/2:format=auto,format=yuv420p"
    )
    cmd_v = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-i", out_mp4,
        "-vf", vf_filter,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
        "-c:a", "copy",
        "-movflags", "+faststart",
        out_vert,
    ]
    subprocess.run(cmd_v, check=True)
    print(f"OK: {out_vert}")


if __name__ == "__main__":
    main()
