# ASCII Object Kit — by @louis_rlee

A 3D object drawn entirely in letters. It builds itself piece by piece, then spins,
with orbiting glints, a floor reflection, a glow, and the code typing itself live
at the bottom of the frame.

One Python file. No 3D software, no shaders, no After Effects.

---

## What's inside

| File | What it is |
|---|---|
| `art.py` | The whole engine + the hourglass. Renders a 1080×1920 MP4 (20 s, 30 fps). |
| `fonts/` | *(optional)* Put JetBrains Mono here for the exact look (free: https://www.jetbrains.com/lp/mono/). `JetBrainsMono-Regular.ttf` + `JetBrainsMono-Medium.ttf`. Without it, the script uses Menlo (Mac) / Consolas (Windows) automatically. |
| `PROMPT.md` | Copy-paste prompts to turn the hourglass into **your own object** with Claude Code, Cursor or any AI coding agent. |

---

## Run it (2 minutes)

You need Python 3.10+ and ffmpeg.

**1. Install the Python packages**

```bash
pip install numpy opencv-python pillow pygments
```

**2. Install ffmpeg** (macOS — on Windows/Linux use your package manager)

```bash
brew install ffmpeg
```

**3. Render the video**

```bash
python3 art.py hourglass.mp4
```

**4. Preview single frames without rendering everything** (saves PNGs)

```bash
python3 art.py --still 3,7.5,12
```

---

## How it works (the 6 ideas)

1. **Points with a direction.** Every surface (plates, pillars, glass, sand) is covered in
   3D points. Each point knows which way it faces (its *normal*).
2. **Three lights.** A fixed key light, a rim light that circles the object, and sharp
   specular highlights. Glass is lit mostly on its edges, which makes it look transparent.
3. **One letter per cell.** The screen is a grid of 8×13 px cells. In each cell, the
   point closest to the camera wins. Brightness picks the character:
   `. : ; - = + ! i { } ( ) [ ] o a 0 $ & % @`. On silhouettes, the edge direction
   picks `| / \ _` instead, so contours read like a drawing.
4. **A draw order.** `draw_order()` gives every point a time it appears: the base sweeps
   round, the pillars rise, the lid closes, the glass blows out of its neck. New points
   flash and scramble for a moment, and dashed guide lines track the drawing front.
5. **Then it spins.** `spin(t)` starts when the build is done. A shockwave ring goes out,
   three orbits fade in, sparkles pop on the glass, and the sand drains for real.
6. **The code panel** at the bottom is the actual source of `art.py`, typed live with
   syntax colouring.

---

## Tweak it

Everything is a constant at the top of `art.py`:

- `HANDLE` — put your own @ in the corner.
- `DUR`, `FPS` — length and frame rate.
- `CW, CH` — cell size. Smaller = more letters = more detail.
- `RAMP` — the characters used from dark to bright. Try `" .:-=+*#%@"` or katakana.
- `SCALE`, `TILT` — object size and camera angle.
- `ORBITS` — radius, tilt and speed of each orbit ring.
- In `pixels()` — change the tint `[0.93, 0.95, 1.0]` to any colour (e.g. `[1.0, 0.22, 0.27]` for red).

Want a different object? Open `PROMPT.md`.

---

Made by **@louis_rlee** — follow on Instagram for more builds like this.
Inspired by the ASCII ring by @jin_22ee.
