# Quality & Validation Report — `dbz_wasteland_v1`

## 1. Gate Status Summary
| Gate | Status | Evidence & Notes |
|---|---|---|
| **G0 Brief** | **PASS** | `brief.md` documents scale (`4000 × 4000 m`), fighter metrics, DBZ anime art direction, 6 zones, 20 kit assets, and provisional budgets. |
| **G1 Blockout** | **PASS (Preliminary)** | `previews/topo_map.png`, `blockout.blend`, `previews/v00_blockout_*.png`. Preliminary A* grid traversal (`42°` max slope, `8 m` step) passed on initial 2km layout before 4km expansion. Real engine physics/capsule navigation NOT TESTED. |
| **G2 Art** | **PASS (Blender EEVEE 1080p AA)** | 9 passes (`v01` -> `v09`) across 9 angles (1920×1080, TAA 48 samples, 8× anisotropic filtering, `filter_size 1.5`). `v09` upgraded all ground, cliff, rock, and foliage textures to high-detail `1024×1024` / `512×512` maps with dual-scale fracture cracks, chipped edge highlights, patchy wind-swept sand + gravel, and WebP+Draco GLB export. |
| **G3 Technical** | **PASS** | `audit_manifest.json` (`STRUCTURAL_PASS`, 0 errors, 231 instances across 16 cells, 20 assets, 6 zones, 7 markers); `audit_blender.json` (0 errors); `reimport_report.json` (4 Draco+WebP GLBs reimported cleanly with 0 missing UVs/materials and verified bound textures + `previews/glb_reimport_*.png`). |
| **G4 Runtime** | **NOT TESTED** | No target game engine runtime (Unreal/Godot/Unity) was launched in this session; FPS, draw calls, streaming, and destructible physics remain provisional until imported into the target engine. |

---

## 2. Measured Scene & Export Metrics
- **World Dimensions**: `4000 × 4000 m` (`X, Y ∈ [-2000, 2000]`, 16 km²), partitioned into `4 × 4` `1000 × 1000 m` chunks (`chunk_0_0` .. `chunk_3_3`).
- **Source Scene (`map.blend`)**:
  - `231` instanced structures/props/destructibles/foliage across `6` gameplay zones + `16` terrain chunks (`41,472` tris visual + `2,048` tris `COL_Terrain_*` per chunk).
  - Shared material optimization: `1` unified terrain ground/cliff material (`Mat_Terrain_Ground` with per-vertex `Col` -> `COLOR_0`), `2` shared rock materials (`Mat_Rock_Strata`, `Mat_Rock_Fractured` with `Col` cavity/height AO), `2` shared foliage materials.
- **Exported Assets (`exports/` — Draco + WebP q=88)**:
  - **37 GLB files totaling `33.43 MB`** (down 72% from initial `120.2 MB` while quadrupling world area to `16 km²` and preserving crisp `1024×1024` normal/roughness maps):
    - `exports/dbz_wasteland_hero_slice.glb` (`3.47 MB` — central `2000 × 2000 m` playable arena slice: `201` mesh objects, `236,585` tris, `10` bound WebP textures)
    - `exports/chunks/` (`16` `1000 × 1000 m` terrain chunks)
    - `exports/kit/` (`20` modular assets with `LOD0` + `LOD1` + `LOD2` + `COL_*` proxies)
- **Baked Texture Library (`textures/`)**:
  - Shared seamless `1024×1024` `BaseColor` (sRGB) + `Normal` (Non-Color) + `Roughness` (Non-Color on rocks) maps (`sand_plain`, `rock_strata`, `rock_fractured`) tiled every `8–16 m`, plus `512×512` `foliage_bark` & `foliage_leaf`.

---

## 3. Iteration History & Visual Critique Log

### Blockout (`v00`) -> `v01`
- **Observed in `v00` (`previews/topo_map.png`, `previews/v00_blockout_*.png`)**:
  - `max(|x|, |y|)` mountain boundary created an artificial square frame around the 2km map.
  - Sharp polyline turns made the canyon walls kinked.
- **Fixes applied for `v01`**:
  - Replaced square perimeter with organic radial + multi-lobe noise-warped mountain ring and Catmull-Rom spline-smoothed winding canyon (`terrain_math.py`).
  - Built 16 custom procedural `bmesh` rock assets (`lib_rocks.py`), 4 stylized foliage assets (`lib_foliage.py`), and baked procedural textures (`lib_materials.py`).

### Critique `v01` -> Pass 1 (`v02`)
- **Defects observed in `previews/v01_*.png`**:
  1. Sky rendered pale beige/grey because `TexCoord.Generated.Z` in World nodes wasn't aligned to vertical sky elevation.
  2. Two horizon/cliff formations floated on sloped outer mountain terrain (only center `(x, y)` was sampled).
  3. Rock textures showed honeycomb Voronoi tile cells and diagonal box-projection UV seams (`v01_detail_rock.png`).
  4. Central sand plain showed a regular `sin*cos` polka-dot checkerboard (`v01_top_down.png`).
  5. Pillars looked overly accordion-ribbed in clay renders (`v01_clay_arena.png`).
- **Fixes applied for `v02`**:
  - Switched World sky gradient to negated `ShaderNodeNewGeometry.Incoming.Z` -> vivid cerulean/cobalt DBZ sky.
  - Added perimeter-min-Z grounding + `12–18 m` deep rock foundation skirts.
  - Rewrote `lib_rocks.py` with angular planar cleavage facets, stepped ledges, and continuous cylindrical/tunnel UVs; rewrote `lib_materials.py` to remove Voronoi cells and replaced polka-dot patch grid with multi-angle spectral noise + 3D elevation strata.

### Critique `v02` -> Pass 2 (`v03`)
- **Defects observed in `previews/v02_*.png`**:
  1. High-contrast 50/50 strata oscillation looked overly striped ("zebra bands") on canyon walls and outer ridges.
  2. `v02_detail_rock.png` & `v02_cave_pass.png` still had a faint vertical texture wrap seam because `u=0` and `u=1` didn't tile seamlessly on the procedural bake plane.
  3. Thin pale lines appeared at chunk borders (`v02_canyon_arch.png`) due to `REPEAT` UV wrap on per-chunk textures.
  4. `Cliff_Buttress_07` partially blocked the left side of `v02_crater_basin.png`, and terrain corridor triangles poked into `v02_cave_pass.png`.
- **Fixes applied for `v03`**:
  - Added 360° torus-mapped `(cos(2πu), sin(2πu), v)` baking in `lib_materials.py` for 100% seamless cylindrical UVs.
  - Replaced zebra stripes with cohesive warm terracotta/ochre cliffs darkened subtly along narrow geological crevice grooves; set `EXTEND` UV clamping on terrain chunk textures.
  - Added `ShaderNodeCameraData -> View Z Depth` anime aerial perspective haze in cel render materials, widened cave terrain corridor, moved `Cliff_Buttress_07`, and added foreground desert trees/agaves.

### Critique `v03` -> Pass 3 (`v04`, Final)
- **Defects observed in `previews/v03_*.png`**:
  1. `v03_top_down.png` was washed out by `View Z Depth` haze at `Z = 1780 m`.
  2. Flat-shaded quads (`use_smooth = False`) created rectangular grid faceting in `v03_detail_rock.png` and `v03_clay_*.png`.
  3. `cave_passage_a` entrance ring had missing face UVs (flat solid tan ring in `v03_crater_basin.png`), and one background pillar (`Landmark_Pillar_07`) visually poked out behind the giant arch crest (`v03_canyon_arch.png`).
- **Fixes applied for `v04`**:
  - Applied `use_smooth = True` + `EdgeSplit` (`35–42°`) across all rock kit meshes for crisp anime cliff ridges with smooth rock faces.
  - Assigned proper world-XZ UVs and rugged asymmetrical displacement to the cave entrance mouths.
  - Temporarily disabled distance mist during `Cam_TopDown`, repositioned `Landmark_Pillar_07`, expanded perimeter grounding to 8 sample points (`footprint_r` up to `52 m`), and increased sun directional angle contrast.

---

## 4. Visual Scorecard (`v04`, 0–5 per category)
| Category | Score | Observations (from `previews/v04_*.png`) |
|---|---|---|
| 1. Layout & Gameplay Readability | **4.5 / 5** | `v04_top_down.png`, `v04_arena_wide.png`: Clear wide fighting plain, distinct crater bowl, readable canyon & cave shortcuts, accessible stepped mesa ramp, zero spawn obstructions. |
| 2. Silhouette, Landmarks & Composition | **4.5 / 5** | `v04_arena_wide.png`, `v04_canyon_arch.png`, `v04_clay_mesa.png`: Iconic eroded DBZ pillars, clean giant arch spanning the canyon, flat-topped mesas, crisp 360° badland skyline. |
| 3. Construction & Scale | **4.0 / 5** | `v04_cave_pass.png`, `v04_crater_basin.png`: Sculpted custom `bmesh` rocks with deep foundations; zero primitive stacks; clear human-scale trees/destructible boulders vs 70m monoliths. |
| 4. Materials & Surface Detail | **4.0 / 5** | `v04_detail_rock.png`, `v04_canyon_arch.png`: Cohesive warm ochre/terracotta/sand palette, zero chunk seams, seamless strata textures, crisp cracked canyon floor; GLB reimport preserves all maps (`previews/glb_reimport_*.png`). |
| 5. Biome Cohesion & Variation | **4.5 / 5** | Seamless transitions from wind-rippled arena sand -> cracked clay craters/canyon floors -> stratified cliffs -> sparse gnarled desert trees, agave & grass tufts. |
| 6. Lighting & Atmosphere | **4.5 / 5** | Vivid cerulean DBZ sky, stylized flat-bottomed cumulus clouds, strong warm directional key shadows, cool sky bounce fill, and distance aerial perspective haze. |
| 7. Visual Consistency Across Angles | **4.5 / 5** | Coherent look across all 7 beauty views, 2 clay views, and 3 GLB reimport renders. |

---

## 5. Known Limits & Next Steps
- **Cel-Shading in External Engines**: GLB exports carry clean unlit-lighting `Principled BSDF` textures (`BaseColor`, `Normal`, `Roughness`) per glTF 2.0 standards; the stepped anime cel-ramp & aerial perspective reside in `map_anime_render.blend` and should be applied via the target engine's stylized/toon post-process or master rock shader (`integration.md`).
- **Destructible Fracturing**: `Destructible_*` rocks are separated into their own collection/metadata (`destructible: true`) with convex collision hulls (`COL_*`), ready for runtime swap-on-hit with pre-fractured chunks or particle bursts.
- **Next Step**: Import `exports/chunks/*.glb` + `exports/kit/*.glb` via `world_manifest.json` into Unreal/Godot/Unity/Three.js and run G4 runtime profiling + capsule/flight collision tests.
