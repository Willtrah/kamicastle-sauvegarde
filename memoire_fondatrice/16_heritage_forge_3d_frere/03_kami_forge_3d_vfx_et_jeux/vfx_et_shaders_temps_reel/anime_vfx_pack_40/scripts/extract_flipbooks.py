"""Split each 4x4 ImageGen flipbook atlas into 16 transparent PNG frames.

Run from the pack root with Pillow installed:
    python .\\AnimeVFXPack\\scripts\\extract_flipbooks.py

The original atlases in assets/flipbooks remain untouched. Extracted frames
are written under assets/flipbook_frames/<effect>/frame_00.png ... frame_15.png.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
ATLAS_DIR = ROOT / "assets" / "flipbooks"
OUTPUT_DIR = ROOT / "assets" / "flipbook_frames"
COLS = 4
ROWS = 4
FRAME_SIZE = 256
SAFE_INSET = 0.08
CONTACT_OUTPUT = ROOT / "output" / "flipbook_v2" / "flipbook_atlases_contact_sheet.png"


def extract_sheet(sheet_path: Path) -> int:
    sheet = Image.open(sheet_path).convert("RGBA")
    width, height = sheet.size
    if width != height:
        side = max(width, height)
        sheet = sheet.resize((side, side), Image.Resampling.LANCZOS)
        width, height = sheet.size
    effect_id = sheet_path.stem
    out_dir = OUTPUT_DIR / effect_id
    out_dir.mkdir(parents=True, exist_ok=True)

    for frame_index in range(COLS * ROWS):
        col = frame_index % COLS
        row = frame_index // COLS
        cell_x0 = round(col * width / COLS)
        cell_y0 = round(row * height / ROWS)
        cell_x1 = round((col + 1) * width / COLS)
        cell_y1 = round((row + 1) * height / ROWS)
        inset_x = round((cell_x1 - cell_x0) * SAFE_INSET)
        inset_y = round((cell_y1 - cell_y0) * SAFE_INSET)
        x0 = cell_x0 + inset_x
        y0 = cell_y0 + inset_y
        x1 = cell_x1 - inset_x
        y1 = cell_y1 - inset_y
        frame = sheet.crop((x0, y0, x1, y1)).resize((FRAME_SIZE, FRAME_SIZE), Image.Resampling.LANCZOS)
        alpha = frame.getchannel("A").point(lambda a: 0 if a < 5 else a)
        frame.putalpha(alpha)
        frame.save(out_dir / f"frame_{frame_index:02d}.png", optimize=True)
    return COLS * ROWS


def main() -> None:
    missing = [f"fx_{index:02d}.png" for index in range(1, 41)
               if not (ATLAS_DIR / f"fx_{index:02d}.png").exists()]
    if missing:
        raise SystemExit("Missing flipbook atlases: " + ", ".join(missing))

    frame_total = 0
    atlas_thumbnails = []
    for index in range(1, 41):
        sheet_path = ATLAS_DIR / f"fx_{index:02d}.png"
        frame_total += extract_sheet(sheet_path)
        thumbnail = Image.open(sheet_path).convert("RGBA").resize((160, 160), Image.Resampling.LANCZOS)
        atlas_thumbnails.append((sheet_path.stem, thumbnail))

    cols, rows = 8, 5
    tile_w, tile_h = 174, 182
    contact = Image.new("RGBA", (cols * tile_w, rows * tile_h), (12, 18, 34, 255))
    draw = ImageDraw.Draw(contact)
    font = ImageFont.load_default()
    for index, (effect_id, thumbnail) in enumerate(atlas_thumbnails):
        col, row = index % cols, index // cols
        x, y = col * tile_w, row * tile_h
        draw.text((x + 7, y + 2), effect_id.upper(), fill=(240, 244, 255, 255), font=font)
        contact.alpha_composite(thumbnail, (x + 7, y + 20))
    CONTACT_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    contact.convert("RGB").save(CONTACT_OUTPUT, quality=94)
    print(f"Extracted {frame_total} frames from 40 flipbook atlases into {OUTPUT_DIR}")
    print(f"Atlas contact sheet: {CONTACT_OUTPUT}")


if __name__ == "__main__":
    main()
