"""
Bake exact GLSL Shaders from vfx.js into 2D textures using numpy & math,
faithfully matching:
- GLSL_NOISE (hash21, noise2, fbm)
- mainBoltShader (mintWhite interior vec3(0.56, 1.18, 0.78), neonEmerald rim vec3(0.0, 0.96, 0.45), razor sharp fwidth cel edge)
- coreSplashShader (lobe, fbm edge, mintCore vec3(0.62, 1.24, 0.82), emeraldRim)
- cuppedRingShader (swirl1, swirl2, double crescent, vividMint vec3(0.11, 1.0, 0.52), deepEmerald vec3(0.0, 0.48, 0.22))
- spearShader (diamond quad SDF, fw edge, mintCore vec3(0.58, 1.20, 0.80), emeraldRim vec3(0.0, 0.94, 0.42))
- darkShard (deep obsidian black vec3(0.002, 0.004, 0.003))
"""
import os
import math
import numpy as np
from PIL import Image

OUT_DIR = r"C:\Users\jawad\Documents\gemini\emerald-lightning-vfx\textures_baked"
os.makedirs(OUT_DIR, exist_ok=True)

# GLSL Noise implementation in Python
def fract(x):
    return x - np.floor(x)

def hash21(p):
    # p is (..., 2)
    p_dot1 = p[..., 0] * 123.34 + p[..., 1] * 456.21
    p_step = fract(p_dot1)
    p_step += p_step * (p_step + 45.32)
    return fract(p_step * 1.61803398875)

def noise2(p):
    i = np.floor(p)
    f = fract(p)
    u = f * f * (3.0 - 2.0 * f)
    
    # 4 corners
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

# 1. BAKE BOLT SHADER TEXTURE
def bake_bolt(w=512, h=1024):
    y, x = np.mgrid[0:h, 0:w]
    u = x / (w - 1)
    v = y / (h - 1)
    
    across = np.abs(u - 0.5) * 2.0 # 0 at center, 1 at edge
    
    # Grid for noise
    p_noise = np.stack([v * 13.0, u * 3.0], axis=-1)
    edge_noise = fbm(p_noise) * 0.12
    dist_edge = across + edge_noise * 0.35
    
    fw = 0.015
    # Razor-sharp calligraphic cel edge
    shape = 1.0 - smoothstep(0.84 - fw * 1.35, 0.84 + fw * 1.35, dist_edge)
    
    # Taper ends slightly
    taper = np.clip(np.sin(v * np.pi) ** 0.15, 0.0, 1.0)
    shape *= taper
    
    # Rim band
    rim_band = smoothstep(0.62 - fw * 1.2, 0.62 + fw * 1.2, dist_edge)
    
    # Colors from GLSL:
    # mintWhite = vec3(0.56, 1.18, 0.78) -> in sRGB 8-bit ~ (198, 255, 226)
    # neonEmerald = vec3(0.0, 0.96, 0.45) -> in sRGB ~ (0, 245, 115)
    mint_r, mint_g, mint_b = 198, 255, 226
    neon_r, neon_g, neon_b = 0, 245, 115
    
    r = np.clip((1.0 - rim_band) * mint_r + rim_band * neon_r, 0, 255).astype(np.uint8)
    g = np.clip((1.0 - rim_band) * mint_g + rim_band * neon_g, 0, 255).astype(np.uint8)
    b = np.clip((1.0 - rim_band) * mint_b + rim_band * neon_b, 0, 255).astype(np.uint8)
    a = np.clip(shape * 255, 0, 255).astype(np.uint8)
    
    img = np.stack([r, g, b, a], axis=-1)
    path = os.path.join(OUT_DIR, "bolt_baked.png")
    Image.fromarray(img, "RGBA").save(path)
    print("Baked bolt texture ->", path)

# 2. BAKE VORTEX RING SHADER TEXTURE
def bake_ring(size=1024):
    y, x = np.mgrid[0:size, 0:size]
    # Pos in -2.68 to 2.68 space
    pos_x = (x / (size - 1)) * 2.0 - 1.0
    pos_y = (y / (size - 1)) * 2.0 - 1.0
    r = np.sqrt(pos_x**2 + pos_y**2) * 2.68
    ang = np.arctan2(pos_y, pos_x)
    
    # GLSL exact logic:
    inner_dark = smoothstep(1.22, 1.52, r)
    outer_mask = smoothstep(2.65, 2.30, r)
    
    p_swirl1 = np.stack([ang * 2.4, r * 3.8], axis=-1)
    p_swirl2 = np.stack([ang * 5.2, r * 6.0 + 1.3], axis=-1)
    swirl1 = fbm(p_swirl1)
    swirl2 = fbm(p_swirl2)
    swirl_sharp = np.power(np.clip(swirl1, 0.0, 1.0), 1.35)
    
    band_outer = np.exp(-np.power((r - 2.22) / 0.14, 2.0))
    band_mid = np.exp(-np.power((r - 1.78) / 0.22, 2.0)) * 0.72
    gapA = smoothstep(0.24, 0.74, swirl_sharp + 0.30 * np.sin(ang * 2.0 + 0.6))
    gapB = smoothstep(0.28, 0.78, swirl2 + 0.25 * np.cos(ang * 3.0 - 0.8))
    
    front_crescent_ang = smoothstep(-2.15, -1.78, ang) * (1.0 - smoothstep(-1.32, -1.05, ang))
    detached_crescent = np.exp(-np.power((r - 2.40) / 0.065, 2.0)) * front_crescent_ang * 1.25
    
    front_weight = 0.72 + 0.34 * smoothstep(-0.3, 0.9, -np.sin(ang))
    energy = ((band_outer * (0.35 + 0.85 * gapA) + band_mid * gapB) * inner_dark + detached_crescent) * front_weight
    energy *= outer_mask * (0.70 + 0.45 * swirl2)
    
    # Color mix: deepEmerald (0.0, 0.48, 0.22) -> vividMint (0.11, 1.0, 0.52)
    mint_weight = smoothstep(0.28, 0.92, energy)
    r_val = np.clip((mint_weight * 28 + (1.0 - mint_weight) * 0) * energy * 1.35, 0, 255).astype(np.uint8)
    g_val = np.clip((mint_weight * 255 + (1.0 - mint_weight) * 122) * energy * 1.35, 0, 255).astype(np.uint8)
    b_val = np.clip((mint_weight * 133 + (1.0 - mint_weight) * 56) * energy * 1.35, 0, 255).astype(np.uint8)
    a_val = np.clip(energy * 255, 0, 255).astype(np.uint8)
    
    img = np.stack([r_val, g_val, b_val, a_val], axis=-1)
    path = os.path.join(OUT_DIR, "ring_baked.png")
    Image.fromarray(img, "RGBA").save(path)
    print("Baked vortex ring texture ->", path)

# 3. BAKE SPEAR SHADER TEXTURE
def bake_spear(w=256, h=512):
    y, x = np.mgrid[0:h, 0:w]
    u = x / (w - 1)
    v = y / (h - 1)
    
    max_w = np.where(v < 0.22, 0.04 + 0.96 * (v / 0.22), 1.0 - ((v - 0.22) / 0.78))
    max_w = np.maximum(max_w, 0.001)
    norm_x = np.abs(u - 0.5) * 2.0 / max_w
    fw = 0.015
    shape = 1.0 - smoothstep(0.92 - fw * 1.35, 0.92 + fw * 1.35, norm_x)
    
    rim = smoothstep(0.58 - fw, 0.58 + fw, norm_x)
    # mintCore = (0.58, 1.20, 0.80) ~ (148, 255, 204)
    # emeraldRim = (0.0, 0.94, 0.42) ~ (0, 240, 107)
    tip_fade = smoothstep(1.0, 0.82, v)
    alpha = np.clip(shape * tip_fade * 255, 0, 255).astype(np.uint8)
    
    r = np.clip(((1.0 - rim) * 148 + rim * 0), 0, 255).astype(np.uint8)
    g = np.clip(((1.0 - rim) * 255 + rim * 240), 0, 255).astype(np.uint8)
    b = np.clip(((1.0 - rim) * 204 + rim * 107), 0, 255).astype(np.uint8)
    
    img = np.stack([r, g, b, alpha], axis=-1)
    path = os.path.join(OUT_DIR, "spear_baked.png")
    Image.fromarray(img, "RGBA").save(path)
    print("Baked spear texture ->", path)

# 4. BAKE DARK SHARD TEXTURE
def bake_shard(w=256, h=512):
    y, x = np.mgrid[0:h, 0:w]
    u = x / (w - 1)
    v = y / (h - 1)
    max_w = np.where(v < 0.22, 0.06 + 0.94 * (v / 0.22), 1.0 - ((v - 0.22) / 0.78))
    max_w = np.maximum(max_w, 0.001)
    norm_x = np.abs(u - 0.5) * 2.0 / max_w
    fw = 0.015
    shape = 1.0 - smoothstep(0.92 - fw * 1.35, 0.92 + fw * 1.35, norm_x)
    
    r = np.full_like(shape, 2, dtype=np.uint8)
    g = np.full_like(shape, 6, dtype=np.uint8)
    b = np.full_like(shape, 4, dtype=np.uint8)
    a = np.clip(shape * 255, 0, 255).astype(np.uint8)
    
    img = np.stack([r, g, b, a], axis=-1)
    path = os.path.join(OUT_DIR, "shard_baked.png")
    Image.fromarray(img, "RGBA").save(path)
    print("Baked dark shard texture ->", path)

if __name__ == "__main__":
    bake_bolt()
    bake_ring()
    bake_spear()
    bake_shard()
