# Ouvrage #03 — Forge Procédurale 3D, VFX Temps Réel & Cinématique
*Rayonnage : `animation_24ips` · Version `1.0.0` · Statut : `prototype_verifie`*

> **Édition interactive autonome :** ouvrir [`Ouvrage_03_Forge_3D_VFX_Cinematique.html`](./Ouvrage_03_Forge_3D_VFX_Cinematique.html) hors-ligne pour manipuler les 4 laboratoires temps réel (Relief FBM & Rivière, Flipbook 4×4 120 i/s, Lampe Torche & Colliders AABB, Extension Nyoibō & Marche Horreur) et explorer les ressources du Secteur 16.
> **Secteur source complet :** [`memoire_fondatrice/16_heritage_forge_3d_frere/`](../../../16_heritage_forge_3d_frere/README.md) · [`INVENTAIRE_JOTAROKUJO749_ET_DISCUSSIONS.md`](../../../16_heritage_forge_3d_frere/04_sources_antigravity_codex_github/INVENTAIRE_JOTAROKUJO749_ET_DISCUSSIONS.md).

---

## Distinction Épistémique
- **`[VÉRIFIÉ]`** : algorithmes extraits directement des scripts Python/TS/GDScript/Rust du Secteur 16, portés en ESM pur dans [`forge3d-engine.mjs`](./forge3d-engine.mjs) et validés par tests unitaires Node + Playwright.
- **`[OBSERVÉ]`** : rendus Blender 4.5/5.2 et fiches qualité générés localement sur le PC (Britannia V2, Atlas 20 maps, Veilleur V3, AnimeVFXPack, La Chambre des marées).
- **`[HYPOTHÈSE]`** : propositions de fusion directe dans KAMI Original, KAMI BÊTA, Dark Kami, L'Archipel et EAL.

---

## Chapitre 1 — Chaîne Multi-Agents & 8 Portes Qualité (`WORLD FORGE V4`) `[VÉRIFIÉ]`
Le skill local `game-assets-3d-local` (V4) impose une discipline stricte en 8 portes : **Discover → Direct → Prove → Build → Light & Look → Critique & Revise → Deliver → Report**. Chaque export GLB 2.0 est vérifié structurellement par script (`audit_glb.py`, porté en JS dans `validateGlbContainerHeader()`), et les 20 maps d'Atlas V2 ont été relues en parallèle par 3 groupes d'agents évaluateurs (`atlas_agent_review_and_changes.md`).

## Chapitre 2 — Relief Procédural FBM, Rivières & Sanctuaire Flottant `[VÉRIFIÉ]`
Dans `britannia_endless_plains_v2/terrain_math.py`, le hachage entier 32 bits produit un bruit déterministe multi-octaves (`fbm2D`, 5 octaves, facteur `2.03`), fusionné avec une arène centrale et un lit de rivière sinusoïdal via `smoothstep`. À côté, `anime_floating_lobby` pose un hub japonais à 5 arches de portails dimensionnels et 3 îlots reliés par des ponts courbes.

## Chapitre 3 — Sculpt Voxel & Dérivation PBR Sobel (`Le Veilleur`) `[VÉRIFIÉ]`
`build_surface_maps.py` extrait la carte de hauteur locale par filtre passe-haut (`base - flou_gaussien`), calcule les gradients centrés `dx, dy` pour générer une normale tangente RGB compatible glTF 2.0, et module la rugosité autour de `0.82` selon la profondeur des pores.

## Chapitre 4 — VFX Temps Réel, Flipbooks 4×4 & `UnrealBloomPass` `[VÉRIFIÉ]`
- `AnimeVFXPack` cadence 40 planches 4×4 transparentes sur 316 images à **120 i/s** depuis une base 24 i/s (`retimeFrame24To120`).
- `vfx-forge-ai` combine 9 simulateurs 3D Three.js (`Particle`, `Shockwave`, `Lightning`, `Beam`, `Slash`, `Orb`, `Debris`, `Spiral`, `Fissure`), `UnrealBloomPass` (`strength=1.85, radius=0.45, threshold=0.16`) et `CameraShake`, pilotés par un synthétiseur sémantique Python hors-ligne.

## Chapitre 5 — Jeux Jouables, Godot 4, EAL & Atelier Animation `[VÉRIFIÉ]`
- **La Chambre des marées 3D** (`game.js`) : caméra FPS, `SpotLight` à cône d'atténuation, solveur glissant cercle-vs-AABB (`resolveCircleAabb`), grille de pathfinding et jauge de souffle.
- **Goku Nyoibō** (`NyoiboController.gd`) : extension osseuse non-uniforme le long de `+Y` sous Godot 4 avec mise à jour temps réel de `CapsuleShape3D`.
- **Roblox Anim Creator V4 & Kiwi Lang / Bon Horror Engine** : studio à timeline/courbes quaternions (`biomechanicalEngine.ts`) pour le Carnet §3 de Joanna, et compilateur Rust + pont FFI Macroquad pour EAL.
