# Britannia Endless Plains — high-fidelity revision brief

- Map ID: `britannia_endless_plains_v2_high`; deterministic seed 7319.
- Scope: preserve the validated 250 × 250 m layout while replacing the visibly low-poly presentation rejected in v1.
- Three art pillars: smoother organic geology; richer layered vegetation; bright anime daylight with readable shadow detail.
- Terrain: four seamless 125 m chunks at 145 × 145 vertices each, smooth normals and a 220-sample river ribbon.
- Rock kit: 20 formations in five silhouette families. LOD0 uses 26 radial segments and 12 vertical rings; LOD1 16/8; LOD2 8/5. Hero cliff-gate uses 36 × 16 segments.
- Foliage: 2,350 sampled grass clumps per chunk before slope/path exclusions, 4–6 blades per clump, 16-sided trunks, 12 branches per oak and 18–22 segment canopy masses.
- Materials: local base-color and roughness textures plus procedural source micro-bump for stone, soil, bark and foliage. Export GLBs retain the portable texture channels; the procedural micro-bump is Blender look-development source.
- Lighting: warm sun, broad overhead fill and dedicated camera-facing fill to prevent crushed blue shadows.
- Runtime target remains Roblox Studio. Exact collision, streaming and FPS stay untested until Studio reconnects.
- Acceptance: player, cliff, grass and cinematic renders must no longer read as deliberately faceted low-poly art; rock contact sheet must show rounded silhouettes and preserved family variation; representative GLBs must pass structural audit and clean reimport.
