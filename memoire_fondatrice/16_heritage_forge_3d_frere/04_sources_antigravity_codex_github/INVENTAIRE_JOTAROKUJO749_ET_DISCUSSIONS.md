# Inventaire Vérifié — GitHub `Jotarokujo749`, Antigravity & Codex (PC Local)

Document de provenance factuel recensant toutes les sources consultées pour construire le **Secteur 16 (`16_heritage_forge_3d_frere`)** et **Ouvrage #03** de la Grande Bibliothèque.

---

## 1. Dépôts GitHub `https://github.com/Jotarokujo749` (Audit API du 2026-12-03)

Huit dépôts publics ont été recensés via `https://api.github.com/users/Jotarokujo749/repos` :

| Dépôt | Langage / Taille | Contenu observé | Décision pour KAMI / Bibliothèque |
|---|---|---|---|
| `Jotarokujo749/Lan` | Lua · 915 Ko | 4 fichiers (`Hh`, `Lobby.lua.lua`, `Map.lua.lua`, `Script.lua`) — scripts Luau obfusqués | **Exclu** (code obfusqué Roblox) |
| `Jotarokujo749/Zamasuhub1` | Lua · 80 889 Ko | 14 fichiers (`zamaflingv1/v2`, `zamaringv7..10`, `speed-gui-abyss.lua`, etc.) | **Exclu** (hubs Roblox / scripts jeu tiers) |
| `Jotarokujo749/Open-Source` | Lua · 10 Ko | `Blox fruit/MeleeAura.lua`, `WalkOnWater.lua`, `README.md` | **Exclu** (scripts de jeu tiers) |
| `Jotarokujo749/Image` | — · 14 509 Ko | 22 icônes PNG UI (`esp.png`, `islands.png`, `player1.png`, etc.) | **Exclu** (icônes UI hub) |
| `Jotarokujo749/Music` | — · 18 602 Ko | 10 fichiers audio/médias divers (`To The Grand Line HD.mp3`, etc.) | **Exclu** (médias tiers sous droits) |
| `Jotarokujo749/T` | Lua · 88 Ko | `Main1.lua` | **Exclu** |
| `Jotarokujo749/Bab` | Python · 8 Ko | `Main.py` (vide) | **Exclu** |
| `Jotarokujo749/auto-push-test` | — · 0 Ko | Dépôt de test vide | **Exclu** |

> Note : les références à `https://github.com/Jotarokujo749/joanna-albert-site.git` observées dans les journaux correspondent au fork/miroir de travail de KAMI déjà couvert dans `kamicastle-site` / `kamicastle-sauvegarde`. Les véritables pépites 3D, VFX, Blender, moteurs Rust/Three.js et IA du petit frère se trouvaient **localement sur le PC** dans ses workspaces Antigravity et Codex.

---

## 2. Workspaces Locaux & Captures Correspondantes (PC)

| Projet / Dossier PC | Origine (Antigravity / Codex) | Ressources récupérées dans `16_heritage_forge_3d_frere` |
|---|---|---|
| `C:\Users\jawad\Documents\3D\.agents\skills\game-assets-3d-local\` | Skill local `V4 — WORLD FORGE` | `01_archipel_pipeline_3d/game-assets-3d-local/` (skill complet, 9 refs, scripts d'audit Blender/GLB/Manifest, tests) |
| `C:\Users\jawad\Documents\3D\assets\maps\atlas_rpg_aaa_v2\` | Codex `2026-12-03` (*« fait moi 20 maps rpg »*) | `03_.../mondes_et_biomes/atlas_rpg_20_maps/` + `01_.../atlas_agent_review_and_changes.md` (dont `05_belfry_archipelago` & `20_tidal_star_observatory`) |
| `C:\Users\jawad\Documents\3D\assets\maps\britannia_endless_plains_v2_high\` | Antigravity & Codex (*« plaine AAA Britannia »*) | `03_.../mondes_et_biomes/britannia_endless_plains_v2/` (`terrain_math.py`, `generate_world.py`, rendus) |
| `C:\Users\jawad\Documents\3D\assets\maps\anime_floating_lobby\` | Antigravity `9425cb0e` (*« lobby principal Anime RPG »*) | `03_.../mondes_et_biomes/anime_floating_lobby/` (sanctuaire flottant à 5 portails dimensionnels) |
| `C:\Users\jawad\Documents\3D\assets\maps\dbz_wasteland_v1\` | Codex / 3D | `03_.../mondes_et_biomes/dbz_wasteland_v1/` (`lib_materials.py`, `lib_rocks.py`, `lib_foliage.py`, `terrain_math.py`) |
| `C:\Users\jawad\Documents\3D\assets\props\anime_swords_100_aaa\` | Codex `2026-12-03` (*« 100 épées d'anime »*) | `03_.../armes_et_props_godot/anime_swords_100_aaa/` (générateur, `apply_sword_textures.py`, `catalog.json`, rendus héros) |
| `C:\Users\jawad\Documents\3D\assets\props\goku_nyoibo\` | Antigravity `1f8704e0` + Codex `2026-11-28` (*« Goku Power Pole »*) | `03_.../armes_et_props_godot/goku_nyoibo/` (avec `NyoiboController.gd` Godot 4, `Goku_Nyoibo.glb` 52 Ko) |
| `C:\Users\jawad\Documents\3D\assets\medieval_chest_v2\` | Antigravity `1fa3fd58` & `eb5345e9` (*« Refonte Coffre Médiéval 3D »*) | `03_.../armes_et_props_godot/medieval_chest_v2/` |
| `C:\Users\jawad\Documents\3D\AnimeVFXPack\` | Codex `2026-12-03` (*« 40 VFX style anime »*) | `03_.../vfx_et_shaders_temps_reel/anime_vfx_pack_40/` (flipbooks 4×4 @ 120 i/s, `animate_vfx_pack.py`) |
| `C:\Users\jawad\Documents\Codex\2026-12-03\ut\` | Codex `2026-12-03` (*« jeux AAA d'horreur »* · Capture #1) | `03_.../la_chambre_des_marees_3d/` (**La Chambre des marées** — jeu Three.js complet, colliders, spot, souffle, minimap) |
| `C:\Users\jawad\Documents\Codex\2026-12-03\fa\` | Codex `2026-12-03` (*« monstre 3D qui fait vraiment peur »*) | `03_.../sculpt_et_pbr_veilleur/` (`creer_le_veilleur.py`, `build_surface_maps.py`, `audit_reimport.py`, `QUALITY_REVIEW.md`) |
| `C:\Users\jawad\Documents\Codex\2026-12-02\va\` & `2026-12-03\con\` & `genr\` | Codex `2026-12-02/03` (Dojo, Kamui, Katana, Téléportation) | `03_.../vfx_et_shaders_temps_reel/kamui_katana_teleport/` & `03_.../mondes_et_biomes/jrpg_dojo/` |
| `C:\Users\jawad\Documents\vfx-forge-ai\` | Workspace local VFX Forge AI | `02_.../vfx_forge_ai_backend/` + `03_.../vfx_et_shaders_temps_reel/threejs_vfx_engine/` (12 systèmes Three.js + UnrealBloom) |
| `D:\Jeux\roblox-anim-creator-v4-moteur-ia\` & `Documents\roblox-anim-creator` | Antigravity `c50a9235`, `a46d4ce3` & Codex `2026-12-03` | `01_.../AgentRemoteConsole.tsx` + `02_.../anim_engine_cpp_rust/` + `03_.../atelier_animation_ia/` (`biomechanicalEngine.ts`, `TimelineUI.tsx`, `Viewport3D.tsx`) |
| `C:\Users\jawad\Documents\gemini\emerald-lightning-vfx\` (+ `chidori`, `yuji`, `build_shanks_saber.py`) | Antigravity `110683fe`, `d525dbe9`, `9d979a61` | `03_.../vfx_et_shaders_temps_reel/` & `armes_et_props_godot/shanks_saber/` |
| `C:\Users\jawad\.gemini\antigravity\brain\2cc08994\` | Antigravity `2cc08994` (*Horror Game / Manoir Gothique*) | `gothic_manor_blender_map.md`, `plan_animation_marche_horreur.md` |
| `D:\kiwi-lang\` | Antigravity `15ba17ce` & Codex `2026-12-03` (*Langage Kiwi*) | `02_eal_moteurs_et_langages/kiwi_lang/` (`SPEC_TECHNIQUE_KIWI_CORE_v0.1.md` + crates Rust) |
| `D:\Jeux\bon_horror_engine\` | Codex / Jeux locaux | `02_eal_moteurs_et_langages/bon_horror_engine/` (moteur Rust Macroquad + chargeur OBJ + FFI DLL) |
| `C:\Users\jawad\Documents\gemini\nexus-desktop\` | Antigravity `nexus-desktop` | `01_archipel_pipeline_3d/nexus_desktop_rust/` (hardware/benchmark/recovery Rust) |
| `D:\spectralab\` & `Documents\gemini\vecteurs_masterclass.html` & `apply_glass_ui.ps1` | Antigravity `e2681979` & `gemini` | `03_.../outils_pedagogiques_et_ui/` |

---

## 3. Sessions Codex & Conversations Antigravity Consultées

- **45 fichiers de sessions Codex** (`C:\Users\jawad\.codex\sessions\2026\**\*.jsonl`), dont les sessions 3D/VFX/Jeux/Compilateur des `2026-11-28`, `2026-11-29`, `2026-12-02` et `2026-12-03` (`C:\Users\jawad\Documents\3D`, `Codex\2026-12-03\ut`, `fa`, `con`, `D:\kiwi-lang`, `Documents\roblox-anim-creator`).
- **Base complète des conversations Antigravity** (`C:\Users\jawad\.gemini\antigravity\brain\*`), notamment les dossiers contenant des plans et walkthroughs exploitables (`2cc08994`, `15ba17ce`, `e2681979`, `d5764122`, `c9622cad`, `1f8704e0`, `110683fe`, `9425cb0e`, `afa71c5f`, `a46d4ce3`).
- **Correspondance des captures fournies** : *La Chambre des marées* (`127.0.0.1:8765`), *3D* (`Goku Power Pole`, `Refonte Coffre Médiéval 3D`, `Anime RPG 3D Lobby`, `100 épées d'anime`, `20 maps RPG`, `40 VFX anime`, `Britannia`), *AnimeVFX / Emerald Lightning / Chidori / Shanks Saber*, *Roblox Anim Creator* et *Kiwi Lang*.
