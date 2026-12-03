# Local 3D Game Assets

## Mandatory constraints
- Use only local Blender, Python and procedural geometry/materials. Never call external AI, paid APIs or cloud asset generation.
- Preserve existing project files. Create new assets in a dedicated output folder.
- Inspect the game project to determine engine, scale, coordinate conventions and target platform. Ask only if essential information cannot be inferred.
- Default to stylized game-ready props, meters, GLB and a sensible polygon budget unless the user specifies otherwise.

## Workflow
1. Locate Blender using `blender --version` or the installed executable path. If unavailable, ask the user to install Blender from blender.org.
2. Define silhouette, dimensions, style, materials and triangle budget. Use references supplied by the user.
3. Write a reproducible Python script using bpy and mathutils. Build custom meshes with vertices/faces, curves, bevels, extrusions, modifiers and primitives as appropriate. Avoid relying exclusively on primitive combinations; prioritize recognizable silhouettes and coherent details.
4. Apply scale and relevant modifiers, recalculate normals, remove unintended duplicate vertices, create UVs where needed, and set a useful origin (usually bottom center for props).
5. Use Principled BSDF materials. Bake procedural textures to local images when necessary for the target engine; procedural shader nodes do not generally transfer to GLB/FBX. Pack or export textures and use sensible resolution.
6. Add simple collision meshes and LODs only where useful; follow engine naming conventions. Keep collision meshes separate from visual geometry.
7. Save a .blend source, export GLB by default (FBX if required), and render a preview PNG with a neutral background, camera and studio lighting. Exclude preview lights/cameras from the game export.
8. Execute Blender locally: `blender --background --python-exit-code 1 --python generate_asset.py`. Quote the executable path if needed.
9. Inspect the preview if image inspection is available. Verify exported file existence, nonzero geometry, triangle count, bounds, materials and UVs. Reimport the export in a separate Blender process when possible. Fix issues and rerun. Never claim visual validation if no preview was inspected.
10. Report actual output paths, triangle count, dimensions, texture resolution, validation results and limitations. Do not claim engine compatibility was tested unless actually tested.

## Quality targets
- Small props: start around 300–3,000 triangles; larger hero props: 3,000–20,000, adjusted to project needs.
- Use consistent scale, bevel widths, palette, texel density and visual language across asset packs.
- Prefer clean silhouettes and purposeful detail over excessive geometry. Avoid non-manifold geometry when a closed solid is intended.
- Use descriptive object/material names. Keep scripts and source assets reproducible.
- For Unity, Godot, Unreal or web engines, inspect project conventions before choosing export settings; avoid blindly applying axis conversions twice.

## Example request
"Create a stylized medieval treasure chest, 1 meter wide, with iron bands, wood grain and a separate hinged lid. Export a GLB, source blend and preview PNG. Keep under 2500 triangles."

## Deliverables
`assets/<asset_name>/generate_asset.py`, `<asset_name>.blend`, `<asset_name>.glb` (or requested format), `preview.png`, textures if required, and a short validation report. Adapt paths to existing project conventions.

# V2 — Art direction and visual acceptance (mandatory, overrides weaker defaults above)

## Design before coding
- Inspect existing game assets and user references. Match their proportions, palette, stylization and density. If absent, default to polished stylized game art, not photorealism. Define primary, secondary and tertiary forms, focal point, material contrast and silhouette from three angles. Do not copy protected designs verbatim.
- Build a short asset-specific design brief and a geometry/material plan. Spend detail where the player sees it. Avoid uniform primitive stacks, perfectly sharp edges, featureless panels, random noise and indiscriminate decoration.
- Use custom profiles, extruded meshes, lofts, curves, inset panels, controlled bevels and weighted normals where appropriate. Model meaningful seams and construction joints. Use deterministic seeded variation, not random distortion. Keep separate moving parts and meaningful pivots.

## Material craft
- Build materials from physical structure: wood grain follows each board's local long axis; stone has broad tonal variation and fine pores; metal has restrained roughness variation and edge wear; leather has subtle grain and seams. Choose material-specific scale, palette and roughness. Avoid plastic-looking uniform gloss, pure black metal, excessive bump and noisy colors.
- Use object-local coordinates or deliberate UVs, not arbitrary world noise. Layer broad color variation, directional grain, fine surface detail and localized wear. Use curvature/edge masks or explicitly authored masks; avoid claiming a noise texture is edge wear.
- For wood, start with elongated noise or warped wave grain, multiple scales and subtle knots; rotate mapping per board. For forged iron, use a dark gray metallic base, roughness variation and restrained edge highlights. For brass use muted warm metal with localized tarnish. These are starting points, not fixed recipes.
- Bake actual base color, roughness, metallic and tangent-space normal maps as needed using Blender locally. Color maps use sRGB; data maps use Non-Color. Do not bake studio lighting into base color. Use padding and inspect UV seams. Rebuild export materials from baked images connected to Principled BSDF. Verify exported GLB actually contains the intended textures; do not merely save unused PNGs. For normal baking use an appropriate high/low workflow or generate tangent-space normals from local height data and verify orientation.

## Render and critique loop (required)
1. Render a clay pass with neutral matte material to evaluate silhouette, bevels, proportions and construction. Render front three-quarter and rear three-quarter views.
2. Render textured beauty views and one close-up of the focal detail, at least 1024 px on the long side. Use neutral mid-gray background, large area key, softer fill, rim light and contact shadows; use AgX where supported. Avoid black backgrounds that hide silhouette. Keep camera framing and lighting consistent across iterations.
3. Open and visually inspect the actual PNGs using available local image inspection. Never substitute script logs or texture existence for visual inspection. If image inspection is unavailable, state that visual acceptance is blocked and request user review.
4. Score each category 0–5 with concrete observations: silhouette/proportions, construction/geometry, material readability, detail hierarchy, style coherence, presentation. A score of 4 means coherent and convincing at intended gameplay distance, with no obvious defect; 5 means exceptional, not merely technically valid. Do not invent scores without seeing the renders.
5. Perform at least two meaningful critique-and-revision passes after the initial render, unless the user requests a quick draft. Save versioned previews and document what changed. Fix the lowest scoring categories first. Do not simply change camera or lighting to hide geometry/material problems. Aim for every category >=4; if still below after three revision passes, label the asset a draft, list unresolved defects and ask for feedback rather than declaring success. Never loop indefinitely.
6. Reimport the actual GLB/FBX in a fresh Blender scene, render it with comparable lighting and inspect for missing textures, wrong normals, incorrect transforms or lost material appearance. If this fails, fix export and retest. Keep source and export previews distinct.

## Example: medieval chest — avoid the V1 failure
- Build individual thick wooden boards, including curved lid staves, with narrow controlled seams, subtly varied widths and end grain. Give the lid a credible curved cross section and thickness. Add end panels and structural framing; avoid a single glossy brown shell.
- Fit iron straps to the actual curved lid profile with thickness, rounded edges and rivets seated against the metal. Add purposeful hinge barrels, a credible latch and keyhole recess, and side handles attached to mounting plates. Avoid floating or intersecting hardware.
- Use a slightly exaggerated but coherent silhouette for stylized art. Make the latch a focal point. Keep weathering concentrated at corners, joints and contact areas. Add wood grain along boards, subtle chips and darkened seams; avoid uniform orange-brown plastic and pitch-black straps.
- Keep lid separate with hinge pivot, interior if it opens, and sensible collision. Test the open pose if requested. Budget triangles according to game camera and platform, not a rigid arbitrary cap.

## Deliverable gate
- Provide reproducible script, .blend, engine-appropriate export, baked textures, clay and final previews, export-reimport preview, and quality_report.md with actual measurements, visual observations, iterations and outstanding issues. Exclude render stage, lights and cameras from game export. Check dimensions, transforms, UVs, mesh defects, material bindings and texture packaging. Do not overwrite existing user assets without approval. No external AI, network asset generators, paid APIs or third-party AI services at any step. Blender built-in tools and local Python only.
