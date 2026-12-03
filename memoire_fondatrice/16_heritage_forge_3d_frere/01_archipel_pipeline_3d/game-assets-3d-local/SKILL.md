---
name: game-assets-3d-local
description: Create, repair and validate premium game-ready 3D props, characters, modular kits, playable levels, anime/cel-shaded battle arenas, deserts, cities, forests, dungeons and open-world environments using local Blender Python, procedural modeling, PBR, UVs, textures, lighting, LODs, collisions and engine integration. Trigger for any request to make or improve a 3D game asset or map. No third-party AI or paid services.
---
# V4 — WORLD FORGE / Environment & Asset Production Studio

## Contract
AAA-inspired quality is a target, never a certification. Produce actual files and evidence, not just plans or a successful script. The user's agent is the only AI; use local Blender, its Python and installed engine tools. No external generation AI, APIs, remote assets, network calls, paid plugins or package downloads. User-provided licensed local assets are allowed. Respect original art direction; do not extract or replicate proprietary game maps. Do not overwrite or delete prior assets or change live gameplay without explicit authorization. Use a new output directory and deterministic seed. Avoid enormous unbounded generation. Never claim tests, renders or visual inspection that were not performed.

## Routing (load references on demand)
- Always read `references/production-v4.md` and `references/review-v4.md`.
- Maps: read `references/world-pipeline.md`, `references/engine-export.md`, `references/materials.md`, `references/quality-gates.md`; use `templates/map-brief.md` and `templates/world-manifest.json`.
- Anime desert / flying combat: additionally read `references/anime-desert.md`; use `scripts/generate_desert.py` as a working candidate scaffold, not the finished artwork. Read its help and `scripts/world_geometry.py`. It creates an original terrain + mesa kit + render candidates; adapt, inspect and improve it.
- Props and modular kits: read `references/props-v2.md`, `references/materials.md` and `references/asset-craft-v4.md`.
- Characters or animated assets: read `references/asset-craft-v4.md` (character subsection). Treat realistic anatomy, rigging and animation as advanced tasks requiring manual review.
- Engine import, performance or repair: read `references/engine-export.md` and `references/review-v4.md`. Inspect actual project and engine rather than assuming Unity, Unreal, Godot, Roblox or web.

## Execution gates
1. **Discover**: inspect project, engine version, scale, gameplay camera, avatar dimensions/movement, target platform and local tools. Run Blender version and `--help`; use `--factory-startup` only for new scenes, never reset existing work. Record unknowns and provisional assumptions. Read supplied images visually if possible; otherwise say unavailable. Do not browse or fetch assets unless user explicitly changes the offline constraint.
2. **Direct**: choose a specific art style and palette, foreground/midground/background, 2–3 hero landmarks and focal rhythm. Write a brief, top-down plan, player routes, camera samples and budgets before detail. For a prop choose silhouette, construction, material separation and scale. Define measurable acceptance criteria and an artist's critique rubric.
3. **Prove**: make an original small vertical slice (e.g. 128–256 m for a flight arena) or one polished hero prop first. For large worlds use shared deterministic fields and modular kits. Validate scale and traversability at blockout stage. Never scale up a weak prototype.
4. **Build**: create distinctive custom meshes with controlled shapes, bevels, fractures, layered surface detail and varied variants. Design macro, medium and micro forms in that order. Use appropriate UVs, texture maps, shared materials, stable pivots, collision proxies and logical chunks. Primitives are fine as construction tools, not as the final aesthetic. Prefer authored composition over random scatter.
5. **Light and look**: create gameplay and portfolio cameras, neutral clay and material renders. Keep shaders export-compatible; use native engine toon shaders only if implemented and tested. Bake procedural channels to images when required. Never bake directional lighting into albedo. Separate export geometry from review-only sky, lights and cameras.
6. **Critique and revise**: inspect actual images at multiple distances; do not accept a textual log as visual evidence. Compare silhouette, repetition, scale, texture fidelity, composition and readability. Save annotated findings and before/after. Perform at least two meaningful corrections when feasible; if still weak after three passes, label it a draft and identify remaining work. If image inspection is unavailable, state that gate is not tested and request user review.
7. **Deliver**: export source and runtime separately; test representative reimports. Run `scripts/audit_blender.py` and `scripts/audit_glb.py` for GLB, `scripts/audit_manifest.py` for maps. Inspect results, fix errors. Use the actual engine for collision, movement, streaming, lighting and FPS testing if available. A file's existence is not proof of playability. No universal polygon/FPS claims.
8. **Report**: provide exact file paths, previews, reproducible command, seed, measured values vs chosen budgets, known defects and status per gate (`pass`, `fail`, `not_tested`). Use `templates/quality-review.md`. Do not call a map final while essential gates fail or remain untested. If full scope is too large, deliver the best validated slice with a reproducible expansion plan.

## Local starter and verification
From skill directory (replace paths as needed):
```
python -m unittest discover -s tests -v
blender -b --factory-startup --python-exit-code 1 --python scripts/generate_desert.py -- --output PATH_TO_NEW_FOLDER --size 240 --seed 41 --render
python scripts/audit_glb.py PATH_TO_NEW_FOLDER/desert.glb
```
The starter uses only Python stdlib plus bpy/mathutils bundled with Blender. It is not a guarantee of premium visual quality. It outputs one arena slice, not a fully playable world. Inspect and customize the generated scene, not just the parameters. Blender 4.x/5.x APIs are intended; verify installed version and handle operator errors explicitly. If Blender is unavailable, do not claim a generated blend, GLB or render.

## Output conventions
`assets/maps/<id>/` or `assets/props/<id>/`: source scene, generator/settings, original references/brief, kit, runtime exports, textures, previews per iteration, manifest, integration instructions, evidence and quality report. Do not silently include source files or review geometry in runtime builds. Preserve a clear distinction between measured values and targets. Keep the stable skill name so V4 replaces earlier versions cleanly.
