# Integration notes — Roblox target

The Blender scene uses meters and Z-up. Roblox uses studs and Y-up; verify scale with the included 1.8 m player marker before committing an import scale. The connected Studio place already contains unrelated character and map content, so this package is isolated under the intended `Britannia_Endless_Plains_v2_High` container and must not replace existing Workspace content.

Recommended runtime split:

- Four terrain chunks: static, anchored, streamed by Roblox `StreamingEnabled`.
- Rock kit: shared MeshIds per LOD and per material family to preserve instancing.
- Grass: use the Blender geometry as the close-range art reference; in Roblox, prefer Terrain decoration or batched MeshParts with distance culling. Do not import each blade as an independent Instance.
- Water: rebuild with Roblox Terrain water or a single SurfaceAppearance mesh; the Blender procedural ripple nodes are look-development source, not a portable runtime shader.
- Collision: terrain collision chunks and simplified convex rock proxies are in `COLLISION`. Validate avatar traversal and aerial recovery in Studio.
- Wind: Blender wind uses animated texture coordinates and weighted displacement. Recreate with a vertex shader/runtime foliage system when the target pipeline is confirmed.
- Destructibles: objects tagged `destructible_candidate` are authored as independent meshes; fracture, replication, health and cleanup logic remain future gameplay work.

No FPS claim is made from Blender renders. Studio traversal, streaming, collision, SceneAnalysisService and MicroProfiler checks are required after import.
