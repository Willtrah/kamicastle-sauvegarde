"""Derive height, tangent normal and roughness image maps from the generated albedo."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

root = Path(__file__).resolve().parent / "Textures"
albedo_path = root / "veilleur_peau_albedo.png"
im = Image.open(albedo_path).convert("RGB").resize((1024, 1024), Image.Resampling.LANCZOS)
im.save(albedo_path, optimize=True)

gray_img = im.convert("L")
base = np.asarray(gray_img, dtype=np.float32) / 255.0
blur = np.asarray(gray_img.filter(ImageFilter.GaussianBlur(radius=18)), dtype=np.float32) / 255.0
# Remove broad illumination drift from the generated image and keep pore/fold detail.
height = np.clip(0.5 + (base - blur) * 3.2 + (base - 0.34) * 0.20, 0.0, 1.0)
height_img = Image.fromarray((height * 255).astype(np.uint8), mode="L")
height_img.save(root / "veilleur_peau_height.png", optimize=True)

dx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
dy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
strength = 8.0
nx = -dx * strength
ny = -dy * strength
nz = np.ones_like(height)
length = np.sqrt(nx * nx + ny * ny + nz * nz)
normal = np.stack((nx / length, ny / length, nz / length), axis=-1)
normal = np.clip((normal * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
Image.fromarray(normal, mode="RGB").save(root / "veilleur_peau_normal.png", optimize=True)

# Dark pores and raised scars receive slightly rougher values; keep the material broadly matte.
rough = np.clip(0.82 + (height - 0.5) * 0.22, 0.68, 0.96)
Image.fromarray((rough * 255).astype(np.uint8), mode="L").save(root / "veilleur_peau_roughness.png", optimize=True)
print("Texture maps written to", root)
