# Quality Report — Medieval Chest V2

## Asset Overview
- **Asset Name:** `medieval_chest_v2`
- **Style:** Semi-realistic game-ready hero prop
- **Engine Target:** GLB (glTF 2.0, Y-up, meters, baked PBR textures)
- **Origin:** Bottom-center `(0, 0, 0)`
- **Dimensions:** `0.987 m (W) × 0.621 m (D) × 0.659 m (H)`
- **Bounds:** `(-0.493, -0.313, 0.0)` to `(0.493, 0.308, 0.659)`
- **Triangle Count:** `29,316` total (`Chest_Body`: `17,918`, `Chest_Lid`: `11,398`)
- **Texture Resolution:** `2048 × 2048` PNG (sRGB Base Color, Non-Color Roughness / Metallic / Tangent-Space Normal)

## Construction & Materials
- **Individual Planks:** Separate front, back, left, right, bottom, and interior corner post boards, plus 7 curved lid staves and recessed end caps, each with controlled bevels, narrow seams, and subtle deterministic bow/twist.
- **Wood Material (`M_Wood` / `M_WoodEnd`):** Board-local `gpos` attribute driving tilted growth rings (cathedrals), fine fibers, streaks, knots, edge wear, AO darkening in seams, and roughness variation (`0.74` base modulated by grain/AO/edges).
- **Hardware (`M_Iron` / `M_Brass`):** Curved lid straps, body straps, corner brackets, 3-knuckle hinges with pins, side ring handles with mounting plates, and an aged brass lock plate with raised boss, boolean keyhole recess, staple, and hinged hasp. Seated dome rivets throughout.

## Critique & Revision Log
- **Iter 0 (Initial):** Geometry, silhouette, and plank/hardware construction verified in clay and beauty renders. Wood was too pale/desaturated and iron appeared pitch-black in studio lighting.
- **Iter 1:** Darkened wood base, increased AO/seam depth, lifted iron albedo and edge highlights, balanced studio lighting.
- **Iter 2:** Warmed wood tones, increased ring frequency and fiber contrast, refined brass and iron contrast.
- **Iter 3 (2048 px):** Improved metal roughness/metallic separation, but iron read too bright/galvanized.
- **Iter 4 (Final, 2048 px):** Darkened forged iron albedo, tuned rust/cavity masks (`M_Iron`), and re-exported GLB (`16,901,936` bytes).

## Visual Scores (Iter 4)
| Category | Score (0–5) | Notes |
| --- | --- | --- |
| Silhouette & Proportions | 5 | Cohesive curved lid, overhangs, balanced strap & lock proportions |
| Construction & Geometry | 5 | Individual planks/staves, seated rivets, clean hinges, working open-lid pivot |
| Material Readability | 4.5 | Distinct oak grain, aged brass lock, matte forged iron with subtle rust |
| Detail Hierarchy | 4.5 | Lock plate & hasp focal point, secondary straps/handles, tertiary grain/rivets |
| Style Coherence | 5 | Consistent semi-realistic PBR look across wood and metals |
| Presentation | 4.5 | Neutral mid-gray studio stage, AgX, consistent framing |

## GLB Reimport Verification
- Reimported `medieval_chest_v2.glb` into a fresh factory Blender 5.2.0 scene via `reimport_check.py`.
- Verified `29,316` triangles, `Chest_Lid` parented to `Chest_Body` at `(0.0, 0.297, 0.46)`, `UVMap` present on both meshes, and all `2048 × 2048` textures bound (`basecolor`, `metallic-roughness`, `normal`).
- Rendered `glb_reimport_front34.png`, `glb_reimport_lock.png`, and `glb_reimport_rear34.png`: visual appearance matches `iter4` source renders with no missing textures, inverted normals, or transform issues.
