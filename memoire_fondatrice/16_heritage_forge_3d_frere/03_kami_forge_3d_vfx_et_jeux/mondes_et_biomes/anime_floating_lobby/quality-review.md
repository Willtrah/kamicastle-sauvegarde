# Quality Report — Anime RPG Floating Island Lobby (Greybox)

- **Map ID / version / seed**: `anime_floating_lobby` / `v1.0` / `seed=2026`
- **Target**: Generic 3D Greybox / Whitebox (Blender `.blend` + `.glb` + `.fbx`)
- **Reproduce command**:
  `& "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" -b --factory-startup --python-exit-code 1 --python "c:\Users\jawad\Documents\3D\assets\maps\anime_floating_lobby\generate_lobby.py" -- --output "c:\Users\jawad\Documents\3D\assets\maps\anime_floating_lobby" --render`
- **Status**: `candidate` (Greybox geometry & visual clay review passed; runtime engine traversal/collision `not_tested`)

| Gate | Target | Observed | Status | Evidence path |
|---|---|---|---|---|
| Silhouette | Floating island, curved Japanese roofs, multi-tier peak | Distinct floating rock spires, 3 satellite islets, pagoda & guild silhouettes | pass | [Cam_Hero_3Quarter.png](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/previews/Cam_Hero_3Quarter.png) |
| Composition/readability | Clear sightlines from Spawn Plaza to all 6 zones | Intuitive radial + stepped loop layout, clear stairs & bridges | pass | [Cam_TopDown.png](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/previews/Cam_TopDown.png) |
| Material identity | Strict Greybox: 1 uniform neutral grey, 0 textures | `1` material (`Greybox_Neutral`), `0` images | pass | [audit_glb_report.json](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/audit_glb_report.json) |
| Detail/variation | Curved *sori* roofs, Torii gates, portal arches, hollowed interiors | 5 distinct shopfronts, double-tiered Guild Hall with mezzanine, 5 portal arches | pass | [Cam_Player_Spawn.png](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/previews/Cam_Player_Spawn.png) |
| Scale and gameplay layout | Wide corridors, walkable stairs, accessible interiors | Steps `<= 0.28 m`, doors `>= 2.6×3.1 m`, avenues `4–12 m` | pass | [Cam_Dojo_Commercial.png](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/previews/Cam_Dojo_Commercial.png) |
| GLB/mesh structure | 0 structural errors, UVs present | `STRUCTURAL_CHECKS_PASS`, `25,320` tris, `10` meshes, `0` errors | pass | [audit_glb_report.json](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/audit_glb_report.json) |
| Engine integration/collision | Actual runtime controller test | No game engine launched in this session | not_tested | — |

## Revision 1 (Visual Critique & Fixes)
- **Before / Issue**: Coplanar rock mound (`Z=-2.5`) caused black Z-fighting on the Commercial District ground; Guild Hall portico columns poked through the lower skirt roof; Guild Terrace rock base protruded under the front staircase; hexagonal cliff tops protruded above flat ground.
- **Change**: Offset underlying rock mound elevations below terrace decks (`Z=-3.1`, `Z=2.2`, `Z=1.6`), clamped portico column height to `gh * 0.66`, shifted Guild rock base behind staircase (`Y=50`), tapered cliff crags flush below island rim, and spaced Commercial District buildings along an L-shaped street.
- **After**: Clean uniform grey shading across all zones, proper roof-to-column joinery, clean floating island silhouette in [Cam_Hero_3Quarter.png](file:///c:/Users/jawad/Documents/3D/assets/maps/anime_floating_lobby/previews/Cam_Hero_3Quarter.png).
