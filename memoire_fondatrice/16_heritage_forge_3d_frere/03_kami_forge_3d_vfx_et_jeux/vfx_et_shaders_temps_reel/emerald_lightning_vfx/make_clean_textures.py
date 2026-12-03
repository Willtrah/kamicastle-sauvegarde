import os
import math
import numpy as np
from PIL import Image

def generate_textures():
    tex_dir = r"C:\Users\jawad\Documents\gemini\emerald-lightning-vfx\textures_clean"
    os.makedirs(tex_dir, exist_ok=True)

    # 1. BOLT TEXTURE: Clean calligraphic mint core + neon emerald rim (NO grid, NO holes!)
    w, h = 512, 1024
    bolt_pix = np.zeros((h, w, 4), dtype=np.uint8)
    y, x = np.mgrid[0:h, 0:w]
    nx = np.abs((x / w) * 2.0 - 1.0) # 0 at center, 1 at edges

    # Cel shaded core & rim
    core_mask = np.clip(1.0 - (nx / 0.38), 0.0, 1.0)
    rim_mask = np.clip(1.0 - (nx / 0.85), 0.0, 1.0)
    # Taper top & bottom
    taper = np.clip(np.sin((y / h) * np.pi) ** 0.25, 0.0, 1.0)

    # Mint white core (#c6ffe2)
    # Neon emerald rim (#00f572)
    r = (core_mask * 198 + (1.0 - core_mask) * rim_mask * 0).astype(np.uint8)
    g = (core_mask * 255 + (1.0 - core_mask) * rim_mask * 245).astype(np.uint8)
    b = (core_mask * 226 + (1.0 - core_mask) * rim_mask * 114).astype(np.uint8)
    a = (rim_mask * taper * 255).astype(np.uint8)

    bolt_pix[..., 0] = r
    bolt_pix[..., 1] = g
    bolt_pix[..., 2] = b
    bolt_pix[..., 3] = a
    bolt_path = os.path.join(tex_dir, "bolt_clean.png")
    Image.fromarray(bolt_pix, "RGBA").save(bolt_path)

    # 2. VORTEX RING TEXTURE: Smooth continuous circular neon emerald ring (NO 4x4 holes!)
    size = 1024
    ring_pix = np.zeros((size, size, 4), dtype=np.uint8)
    y, x = np.mgrid[0:size, 0:size]
    cx = (x / size) * 2.0 - 1.0
    cy = (y / size) * 2.0 - 1.0
    dist = np.sqrt(cx*cx + cy*cy)
    angle = np.arctan2(cy, cx)

    # Ring band centered at 0.75, width 0.16
    band = np.exp(-((dist - 0.74) / 0.15) ** 2)
    # Inner dark hole center, outer fade
    band = np.where((dist < 0.40) | (dist > 0.98), 0.0, band)

    # Dynamic streak variation around angle
    streak = 0.80 + 0.20 * np.sin(angle * 3.0) + 0.15 * np.cos(angle * 5.0 - dist * 4.0)
    intensity = np.clip(band * streak, 0.0, 1.0)

    # Mint core in center of band
    ring_core = np.clip(np.exp(-((dist - 0.74) / 0.05) ** 2) * 1.5, 0.0, 1.0)

    r_ring = (ring_core * 180 + (1.0 - ring_core) * intensity * 0).astype(np.uint8)
    g_ring = (ring_core * 255 + (1.0 - ring_core) * intensity * 240).astype(np.uint8)
    b_ring = (ring_core * 220 + (1.0 - ring_core) * intensity * 100).astype(np.uint8)
    a_ring = (np.clip(intensity * 1.5, 0.0, 1.0) * 255).astype(np.uint8)

    ring_pix[..., 0] = r_ring
    ring_pix[..., 1] = g_ring
    ring_pix[..., 2] = b_ring
    ring_pix[..., 3] = a_ring
    ring_path = os.path.join(tex_dir, "ring_clean.png")
    Image.fromarray(ring_pix, "RGBA").save(ring_path)

    # 3. SPEAR TEXTURE: Solid razor sharp diamond blade with mint core
    sw, sh = 256, 512
    spear_pix = np.zeros((sh, sw, 4), dtype=np.uint8)
    y, x = np.mgrid[0:sh, 0:sw]
    ny = y / sh
    nx = np.abs((x / sw) * 2.0 - 1.0)

    max_w = np.where(ny < 0.22, 0.06 + 0.94 * (ny / 0.22), 1.0 - ((ny - 0.22) / 0.78))
    max_w = np.maximum(max_w, 0.001)
    norm_d = nx / max_w
    mask = (norm_d <= 1.0).astype(np.float32)

    inner = np.clip(1.0 - norm_d / 0.45, 0.0, 1.0) * mask
    r_sp = (inner * 180 + (1.0 - inner) * mask * 0).astype(np.uint8)
    g_sp = (inner * 255 + (1.0 - inner) * mask * 245).astype(np.uint8)
    b_sp = (inner * 215 + (1.0 - inner) * mask * 110).astype(np.uint8)
    a_sp = (mask * 255).astype(np.uint8)

    spear_pix[..., 0] = r_sp
    spear_pix[..., 1] = g_sp
    spear_pix[..., 2] = b_sp
    spear_pix[..., 3] = a_sp
    spear_path = os.path.join(tex_dir, "spear_clean.png")
    Image.fromarray(spear_pix, "RGBA").save(spear_path)

    # 4. OBSIDIAN SHARD TEXTURE
    shard_pix = np.zeros((sh, sw, 4), dtype=np.uint8)
    shard_pix[..., 0] = (mask * 4).astype(np.uint8)
    shard_pix[..., 1] = (mask * 8).astype(np.uint8)
    shard_pix[..., 2] = (mask * 6).astype(np.uint8)
    shard_pix[..., 3] = (mask * 255).astype(np.uint8)
    shard_path = os.path.join(tex_dir, "shard_clean.png")
    Image.fromarray(shard_pix, "RGBA").save(shard_path)

    print("Clean 1:1 textures created successfully without any flipbook holes!")

if __name__ == "__main__":
    generate_textures()
