"""
High-Resolution Procedural Texture Baker for Chidori Blade VFX (Chidori Katana / Kusanagi).
Faithfully recreates Naruto Shippuden Sasuke's Chidori Current (Chidorigatana / 千鳥刀):
1. chidori_plasma_core.png (2048 x 4096):
   - Blinding pure white core (#ffffff / #f0faff)
   - Intense cyan-electric / sky blue neon outer glow (#00d5ff / #0088ff)
   - High-frequency electric noise & razor-sharp cel edges
2. chidori_arc_spark.png (1024 x 2048):
   - Highly crinkled jagged electric discharge arcs
   - Glowing cyan outer corona with white core
"""
import os
import math
import numpy as np
from PIL import Image

OUT_DIR = r"C:\Users\jawad\Documents\gemini\chidori-blade-vfx\textures_baked"
os.makedirs(OUT_DIR, exist_ok=True)

def fract(x):
    return x - np.floor(x)

def hash21(p):
    p_dot = p[..., 0] * 173.34 + p[..., 1] * 466.21
    p_step = fract(p_dot)
    p_step += p_step * (p_step + 45.32)
    return fract(p_step * 1.61803398875)

def noise2(p):
    i = np.floor(p)
    f = fract(p)
    u = f * f * (3.0 - 2.0 * f)
    a = hash21(i)
    b = hash21(i + np.array([1.0, 0.0]))
    c = hash21(i + np.array([0.0, 1.0]))
    d = hash21(i + np.array([1.0, 1.0]))
    return (a * (1.0 - u[..., 0]) + b * u[..., 0]) * (1.0 - u[..., 1]) + \
           (c * (1.0 - u[..., 0]) + d * u[..., 0]) * u[..., 1]

def fbm(p):
    v = np.zeros(p.shape[:-1], dtype=np.float32)
    a = 0.5
    rot = np.array([[0.8, 0.6], [-0.6, 0.8]], dtype=np.float32)
    curr_p = p.copy()
    for _ in range(4):
        v += a * noise2(curr_p)
        curr_p = np.dot(curr_p, rot.T) * 2.05
        a *= 0.5
    return v

def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)

def bake_chidori_textures():
    w, h = 1024, 4096
    print(f"Baking Chidori Blade Sheath Texture ({w}x{h})...")

    # 1. CHIDORI SHEATH / BLADE CORE TEXTURE
    # Pure white blinding plasma center + vibrant cyan/azure electric corona
    chunk_h = 1024
    num_chunks = h // chunk_h
    sheath_img = Image.new("RGBA", (w, h))

    for chunk_idx in range(num_chunks):
        y_start = chunk_idx * chunk_h
        y_end = y_start + chunk_h
        y, x = np.mgrid[y_start:y_end, 0:w]
        u = x / (w - 1)
        v = y / (h - 1)

        across = np.abs(u - 0.5) * 2.0
        p_noise = np.stack([v * 32.0, u * 6.0], axis=-1)
        edge_noise = fbm(p_noise) * 0.12
        dist_edge = across + edge_noise * 0.35

        fw = 0.012
        shape = 1.0 - smoothstep(0.85 - fw * 1.5, 0.85 + fw * 1.5, dist_edge)
        taper = np.clip(np.sin(v * np.pi) ** 0.1, 0.0, 1.0)
        shape *= taper

        # Blinding White Core: dist_edge < 0.38
        # Neon Cyan Glow: 0.38 < dist_edge < 0.72
        # Deep Electric Azure: 0.72 < dist_edge < 0.85
        white_core = 1.0 - smoothstep(0.32 - fw, 0.38 + fw, dist_edge)
        cyan_glow = smoothstep(0.30 - fw, 0.55 + fw, dist_edge)
        azure_rim = smoothstep(0.60 - fw, 0.78 + fw, dist_edge)

        # White core: (255, 255, 255)
        # Cyan neon: (0, 220, 255)
        # Deep Azure: (0, 110, 240)
        r = np.clip(white_core * 255 + (1.0 - white_core) * (cyan_glow * 30 + azure_rim * 0), 0, 255).astype(np.uint8)
        g = np.clip(white_core * 255 + (1.0 - white_core) * (cyan_glow * 215 + azure_rim * 90), 0, 255).astype(np.uint8)
        b = np.clip(white_core * 255 + (1.0 - white_core) * (cyan_glow * 255 + azure_rim * 240), 0, 255).astype(np.uint8)
        a = np.clip(shape * 255, 0, 255).astype(np.uint8)

        chunk = Image.fromarray(np.stack([r, g, b, a], axis=-1), "RGBA")
        sheath_img.paste(chunk, (0, y_start))

    sheath_path = os.path.join(OUT_DIR, "chidori_sheath.png")
    sheath_img.save(sheath_path, optimize=True)
    print("Saved Chidori Sheath Texture ->", sheath_path)

    # 2. CHIDORI DISCHARGE ARCS TEXTURE
    aw, ah = 512, 2048
    ay, ax = np.mgrid[0:ah, 0:aw]
    au = ax / (aw - 1)
    av = ay / (ah - 1)
    a_across = np.abs(au - 0.5) * 2.0
    a_noise = fbm(np.stack([av * 22.0, au * 5.0], axis=-1)) * 0.15
    a_dist = a_across + a_noise * 0.35

    a_shape = 1.0 - smoothstep(0.80 - fw * 1.5, 0.80 + fw * 1.5, a_dist)
    a_shape *= np.clip(np.sin(av * np.pi) ** 0.15, 0.0, 1.0)
    a_core = 1.0 - smoothstep(0.28, 0.38, a_dist)

    ar = np.clip(a_core * 255 + (1.0 - a_core) * 0, 0, 255).astype(np.uint8)
    ag = np.clip(a_core * 255 + (1.0 - a_core) * 200, 0, 255).astype(np.uint8)
    ab = np.clip(a_core * 255 + (1.0 - a_core) * 255, 0, 255).astype(np.uint8)
    aa = np.clip(a_shape * 255, 0, 255).astype(np.uint8)

    arc_path = os.path.join(OUT_DIR, "chidori_arc.png")
    Image.fromarray(np.stack([ar, ag, ab, aa], axis=-1), "RGBA").save(arc_path, optimize=True)
    print("Saved Chidori Arc Texture ->", arc_path)

if __name__ == "__main__":
    bake_chidori_textures()
