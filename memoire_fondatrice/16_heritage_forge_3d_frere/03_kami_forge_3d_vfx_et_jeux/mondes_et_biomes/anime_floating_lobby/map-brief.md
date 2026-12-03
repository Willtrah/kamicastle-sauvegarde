# Map Brief — Anime RPG Floating Island Lobby (Greybox)

- **Map ID / version / seed**: `anime_floating_lobby` / `v1.0` / `seed=2026`
- **Engine / target platform / camera / player metrics**: Generic 3D / Roblox / Unreal / Unity compatible (GLB 2.0 + FBX + Blend). Third-person Anime RPG camera; provisional player metrics: `1.8 m` height, `0.35 m` radius, doors `>= 2.2 m` wide × `3.0 m` tall, stairs step height `<= 0.30 m` (or smooth ramp-friendly rise), corridors `>= 3.5 m` wide.
- **Art style / restrictions**: Stylized Anime Fantasy + Traditional Japanese Architecture. **Strict Greybox / Whitebox**: uniform neutral grey matte material (`0.46, 0.46, 0.46`), zero textures, zero props/furniture, zero NPCs, zero particles/VFX, zero UI/text.
- **Dimensions / origin / coordinate convention**: `1 unit = 1 meter`, Z-up, origin `(0, 0, 0)` at center of Central Spawn Plaza. Main island ~`140 m × 140 m`, total bounds with satellite islands ~`190 m × 190 m`, height `-38 m` to `+32 m`.
- **Zones & Elevations**:
  1. `plaza_spawn` `(0, 0, Z=0.0)` — Circular plaza (`R=22m`) + stepped Spawn Dais (`Z=+0.8m`).
  2. `guild_hall` `(0, +42, Z=+5.0)` — Grand staircase (`12m` wide), imposing Guild Building (`32×24×20m`) with walkable hollowed interior & mezzanine.
  3. `portal_zone` `(+42, -8, Z=+3.0)` — Crescent terrace with 5 grand dimensional portal arches (1 central mega-arch + 4 flanking).
  4. `dojo_courtyard` `(-40, +10, Z=+2.5)` — Large walled training courtyard (`28×26m`) + accessible Dojo pavilion (`18×14×12m`).
  5. `commercial_district` `(-20, -38, Z=-2.5)` — Lower stepped market street with 5 accessible hollowed shop buildings & reserved stall pads.
  6. `upper_sanctuary` `(+42, +38, Z=+14.5)` — High rocky peak, grand multi-flight Torii staircase (`Z=0` to `+14.5m`), Honden temple (`14×12×15m`).
  7. `islet_south` `(0, -76, Z=+1.0)`, `islet_east` `(+78, -14, Z=+4.5)`, `islet_west` `(-76, +12, Z=+4.0)` — 3 satellite floating islands connected by curved Japanese bridges.
- **Reserved Decoration Spaces**: Recessed planter beds, corner plinths, bridge-head pedestals, courtyard alcoves (pure greybox geometry, empty).
