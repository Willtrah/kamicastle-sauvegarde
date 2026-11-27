# Build your own ASCII object — prompts

Two ways to do it. **Prompt A is the fastest and the most reliable**: you keep the engine
and only swap the object. Prompt B rebuilds everything from scratch.

Works with Claude Code, Cursor, Codex, or any AI coding agent that can run Python.
Replace everything in `[BRACKETS]`.

---

## Prompt A — remix `art.py` into a new object (recommended)

Open the kit folder in your agent, then paste:

```
In this folder, art.py renders a 3D hourglass drawn entirely in ASCII letters
(points + normals → lighting → one character per grid cell), with a build-up
animation, a spin, orbiting glints, a floor reflection, and a live code panel.

Keep the whole engine exactly as it is: the grid, splat(), letters(), shade(),
glints(), star(), pixels(), the code panel and the HUD.

Replace ONLY the object with: [YOUR OBJECT — e.g. "a faceted perfume bottle
with a round cap", "an old skeleton key", "a crown with 5 points and gems"].

1. Rewrite the geometry section. Build the object from simple parts:
   - revolve() for anything round (bottles, caps, rings, columns)
   - flat faceted slabs like plate() for anything sharp (gems, blades, crowns)
   - one KIND id per part, every point with an outward normal.
   Keep the object about 2.2 units tall, centred on the origin, base at FLOOR.

2. Rewrite draw_order() so the object builds itself in a satisfying order:
   [YOUR ORDER — e.g. "the base sweeps round from the front, then the body
   rises from the bottom, then the cap closes, then the gem fills in from its tip"].
   The build must finish at DONE (~7.6 s) and keep the same timing feel.

3. Remove sand() and the stream. If my object has a part that should move
   after the build, animate that instead: [OPTIONAL — e.g. "liquid level
   sloshing inside the bottle", "the key slowly turning", or "nothing"].

4. Use glass-style shading (bright edges, see-through middle) for these parts:
   [TRANSPARENT PARTS or "none"], and solid shading for everything else.

5. Update the docstrings and comments so the code panel reads well on screen:
   short lines (under 70 characters), one clear comment per section.

6. Change HANDLE to "[@YOUR_HANDLE]".

Before rendering the full video, run `python3 art.py --still 1.5,4,7,10,16`,
look at each PNG and fix anything that looks wrong: holes in surfaces, the object
too small or cut off, parts appearing out of order, unreadable silhouettes.
Then render with `python3 art.py out.mp4` and check it is 20 s long.
```

---

## Prompt B — from scratch (any language)

Use this if you want the effect in another stack (JavaScript canvas, Three.js,
TouchDesigner, p5.js…).

```
Build a [Python / JavaScript canvas / p5.js] program that renders a 3D
[YOUR OBJECT] drawn entirely in monospace characters, as a 1080×1920 video
(or live canvas), black background, monochrome white.

How it must work:
- Model the object as a dense cloud of 3D points sampled on its surfaces,
  each with an outward normal. Round parts = surfaces of revolution,
  sharp parts = flat facets with one normal per facet.
- Split the screen into a grid of small cells (about 8×13 px). Project every
  point with a perspective camera tilted slightly downward. In each cell keep
  only the point closest to the camera (z-buffer per cell).
- Light each point with: a fixed key light (diffuse), a rim light that
  circles the object over time, a sharp specular highlight, and a Fresnel
  term (1 - |n·v|)^2 that brightens silhouettes.
- Map brightness to a character ramp: . : ; - = + ! i { } ( ) [ ] o a 0 $ & % @
  with a little per-point random jitter so it looks like text, not a gradient.
  On silhouette points (|n·v| < 0.2) use the edge direction instead:
  | for vertical edges, _ or - for horizontal, / and \ for diagonals.
- Draw each character from a pre-rendered glyph atlas, scaled by brightness.
  Add a glow: original + blurred copy (radius ~5) + wider blurred copy (~18).
- Build-up animation: every point has an appear time. Parts build in this
  order: [YOUR ORDER]. A point flashes bright and shows a random character
  for 0.4 s when it appears. Draw faint dashed horizontal and vertical guide
  lines through the newest points while it builds.
- When the build is done: the object starts spinning (ease in, ~30°/s),
  a ring of characters (x & % * +) expands outward like a shockwave, three
  tilted orbit rings of dots fade in with bright comets travelling along them,
  and small star-shaped sparkles (* with - | / \ arms) pop on the highlights.
- Add a dim, fading floor reflection of the object (mirror the points below
  the floor plane, brightness ~15%).
- HUD in small grey monospace, bottom-left: "[@YOUR_HANDLE] · 2026",
  "rotation 000.00°", "glints N", "letters N". Timer "t 00.00s" top-right in red.
- Bottom 30% of the frame: the program's own source code, typed live with
  syntax colouring, current line highlighted, red block cursor.

Render a few still frames first, check them, fix problems, then render the
full 20-second video.
```

---

## Ideas that look great in this style

- Perfume bottle (glass body + liquid inside + faceted cap)
- Skeleton key (builds from the bow to the teeth)
- Crown (band sweeps round, points rise, gems fill in)
- Pocket watch (case, then the face, then the hands start ticking)
- Chess knight, a trophy, a vinyl record, a lightbulb with a glowing filament

Post what you make and tag **@louis_rlee**. I'll share the best ones.
