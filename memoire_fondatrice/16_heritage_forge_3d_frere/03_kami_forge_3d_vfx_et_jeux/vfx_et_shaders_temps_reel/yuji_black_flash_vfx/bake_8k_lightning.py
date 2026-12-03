"""
Ultra-High Resolution 8K Procedural Shader Baker for Yuji's Black Flash Lightning.
Outputs:
1. blackflash_crimson_edge_8k.png (4096 x 8192):
   - Pitch-black void core with deep multi-layer incandescent crimson gradient:
     blood crimson (#ff0038) -> vibrant neon scarlet (#ff1a4b) -> incandescent hot cherry glow
   - Razor-sharp cel-shaded outline via procedural FBM noise & fwidth
2. blackflash_pure_void_8k.png (4096 x 8192):
   - Absolute obsidian black spatial cut (#020102) with subtle dark violet-red energy refraction
"""
import os
import math
import numpy as np
from PIL import Image

OUT_DIR = r"C:\Users\jawad\Documents\gemini\yuji-black-flash-vfx\textures_baked"
os.makedirs(OUT_DIR, exist_ok=True)

def fract(x):
    return x - np.floor(x)

def hash21(p):
    p_dot = p[..., 0] * 163.34 + p[..., 1] * 426.21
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

def bake_8k_textures():
    w = 2048
    h = 8192 # 8K vertical resolution for infinite crispness along the lightning path
    print(f"Baking 8K Lightning Texture ({w}x{h})...")

    # Chunked generation to maintain smooth memory usage
    chunk_h = 1024
    num_chunks = h // chunk_h

    crimson_img = Image.new("RGBA", (w, h))
    void_img = Image.new("RGBA", (w, h))

    for chunk_idx in range(num_chunks):
        y_start = chunk_idx * chunk_h
        y_end = y_start + chunk_h
        y, x = np.mgrid[y_start:y_end, 0:w]
        u = x / (w - 1)
        v = y / (h - 1)

        across = np.abs(u - 0.5) * 2.0
        p_noise = np.stack([v * 24.0, u * 5.0], axis=-1)
        edge_noise = fbm(p_noise) * 0.12
        dist_edge = across + edge_noise * 0.35

        fw = 0.008
        # Razor cel contour
        shape = 1.0 - smoothstep(0.86 - fw * 1.5, 0.86 + fw * 1.5, dist_edge)
        taper = np.clip(np.sin(v * np.pi) ** 0.12, 0.0, 1.0)
        shape *= taper

        # Multi-layer color rings:
        # Void Core: dist_edge < 0.48
        # Blood Red: 0.48 < dist_edge < 0.68
        # Neon Hot Cherry: 0.68 < dist_edge < 0.86
        core_void = 1.0 - smoothstep(0.46 - fw, 0.46 + fw, dist_edge)
        neon_cherry = smoothstep(0.65 - fw, 0.78 + fw, dist_edge)
        blood_red = smoothstep(0.44 - fw, 0.55 + fw, dist_edge)

        # 1. CRIMSON & BLACK TEXTURE
        # Cherry Neon = (255, 30, 80)
        # Deep Blood = (180, 0, 20)
        # Void Core = (3, 1, 2)
        r = np.clip(core_void * 3 + (1.0 - core_void) * (blood_red * 180 + neon_cherry * 75), 0, 255).astype(np.uint8)
        g = np.clip(core_void * 1 + (1.0 - core_void) * (blood_red * 5 + neon_cherry * 25), 0, 255).astype(np.uint8)
        b = np.clip(core_void * 2 + (1.0 - core_void) * (blood_red * 15 + neon_cherry * 65), 0, 255).astype(np.uint8)
        a = np.clip(shape * 255, 0, 255).astype(np.uint8)

        chunk_crimson = Image.fromarray(np.stack([r, g, b, a], axis=-1), "RGBA")
        crimson_img.paste(chunk_crimson, (0, y_start))

        # 2. PURE OBSIDIAN VOID TEXTURE
        # Absolute dark void with subtle razor edge refraction
        vr = np.clip(shape * (2 + neon_cherry * 25), 0, 255).astype(np.uint8)
        vg = np.clip(shape * (1 + neon_cherry * 2), 0, 255).astype(np.uint8)
        vb = np.clip(shape * (2 + neon_cherry * 8), 0, 255).astype(np.uint8)
        va = np.clip(shape * 255, 0, 255).astype(np.uint8)

        chunk_void = Image.fromarray(np.stack([vr, vg, vb, va], axis=-1), "RGBA")
        void_img.paste(chunk_void, (0, y_start))

    crimson_path = os.path.join(OUT_DIR, "blackflash_crimson_8k.png")
    void_path = os.path.join(OUT_DIR, "blackflash_void_8k.png")

    crimson_img.save(crimson_path, optimize=True)
    print("Saved 8K Crimson Texture ->", crimson_path)
    void_img.save(void_path, optimize=True)
    print("Saved 8K Void Texture ->", void_path)

if __name__ == "__main__":
    bake_8k_textures()
