# Secteur 16 — L'Héritage Forge 3D, VFX & Moteurs du Petit Frère

> **Provenance :** Récupération raisonnée et assainie depuis le PC local (espaces **Antigravity** & **Codex**, `Documents\3D`, `vfx-forge-ai`, `roblox-anim-creator-v4-moteur-ia`, `D:\kiwi-lang`, `D:\Jeux\bon_horror_engine`, `D:\spectralab`, `Documents\gemini`, sorties Codex 2026-11-28 → 2026-12-03) et audit de son GitHub **`Jotarokujo749`**.
> **Synthèse Bibliothèque :** Toutes les mathématiques, pipelines et démonstrations interactives sont compilés dans **[Ouvrage #03 de la Grande Bibliothèque](../14_grande_bibliotheque/ouvrages/03_forge_3d_vfx_cinematique/OUVRAGE_03_FORGE_3D_VFX_CINEMATIQUE.md)** (`Gate of Babylon` · rayonnage `animation_24ips`).

---

## 🎯 Raccordement aux 4 Piliers de l'Univers KAMI

| Pilier KAMI | Ressources intégrées dans ce secteur | Ce que ça débloque concrètement |
|---|---|---|
| **1. L'Archipel** (Système multi-agent distribué) | `01_archipel_pipeline_3d/game-assets-3d-local/` (**V4 — WORLD FORGE**), `atlas_agent_review_and_changes.md`, `AgentRemoteConsole.tsx`, `nexus_desktop_rust/` | Protocole d'orchestration à 3 groupes d'agents évaluateurs + 8 portes qualité (*Discover → Direct → Prove → Build → Light → Critique → Deliver → Report*), audits déterministes Blender/GLB/Manifest et console de pilotage à distance. |
| **2. EAL** (Moteurs autonomes, langages & bridges) | `02_eal_moteurs_et_langages/kiwi_lang/`, `bon_horror_engine/`, `vfx_forge_ai_backend/`, `anim_engine_cpp_rust/` | Compilateur Rust **Kiwi Core** (lexer/parser/sema/eval + spec EBNF), moteur 3D Rust Macroquad avec chargement OBJ solide et pont **FFI DLL**, synthétiseur VFX IA hors-ligne (règles déterministes + Ollama + Pydantic) et cœurs mathématiques C++/Rust pour l'animation. |
| **3. KAMI** (Atelier Original de Joanna + BÊTA + Dark Kami) | `03_kami_forge_3d_vfx_et_jeux/` : `la_chambre_des_marees_3d/`, `atelier_animation_ia/`, `mondes_et_biomes/`, `sculpt_et_pbr_veilleur/`, `vfx_et_shaders_temps_reel/`, `armes_et_props_godot/`, `outils_pedagogiques_et_ui/` | • **Atelier de Joanna (Carnet §3)** : timeline à courbes, feuilles de poses, cinématique biomécanique quaternionique, assistant IA multi-fournisseurs (`roblox-anim-creator`).<br>• **KAMI BÊTA & Dark Kami** : tranche 3D jouable *La Chambre des marées* (lampe torche spot, colliders AABB, pathfinding, souffle), Sanctuaire flottant à 5 portails, plaines *Britannia* (FBM + rivière), *Atlas 20 maps* dont `05_belfry_archipelago` & `20_tidal_star_observatory`, sculpt + PBR Sobel (`Le Veilleur`), `NyoiboController.gd` (Godot 4), 40 flipbooks 120 i/s (`AnimeVFXPack`), 12 systèmes VFX Three.js + UnrealBloom (`vfx-forge-ai`) et GLB animés (`emerald_lightning`, `kamui`, `katana`, `nyoibo`). |
| **4. La Grande Bibliothèque** (`14_grande_bibliotheque`) | **[Ouvrage #03 — Forge 3D, VFX Temps Réel & Cinématique](../14_grande_bibliotheque/ouvrages/03_forge_3d_vfx_cinematique/Ouvrage_03_Forge_3D_VFX_Cinematique.html)** | Moteur pur `forge3d-engine.mjs` testé sous Node, liseuse HTML autonome hors-ligne avec 4 laboratoires interactifs (Terrain FBM, Flipbook 4×4 & VFX, Cône Lampe Torche & Colliders, Nyoibō & Marche Horreur) et indexation `Gate of Babylon`. |

---

## 📁 Arborescence détaillée

- `01_archipel_pipeline_3d/`
  - `game-assets-3d-local/` : skill complet **V4 — WORLD FORGE** (`SKILL.md`, 9 documents de référence, 5 scripts Python Blender/GLB/Manifest, templates, tests unitaires `test_world.py`).
  - `atlas_agent_review_and_changes.md` : méthode réelle de revue par 3 groupes d'agents sur les 20 biomes RPG (`01_colossus_rooted` à `20_tidal_star_observatory`).
  - `AgentRemoteConsole.tsx` : composant React de console distante agentique.
  - `nexus_desktop_rust/` : modules Rust (`benchmark.rs`, `hardware.rs`, `profile.rs`, `recovery.rs`, `mod_manager.rs`).
- `02_eal_moteurs_et_langages/`
  - `kiwi_lang/` : compilateur et VM Rust (`kiwi-ast`, `kiwi-lexer`, `kiwi-parser`, `kiwi-sema`, `kiwi-eval`), `SPEC_TECHNIQUE_KIWI_CORE_v0.1.md`, exemples `.kiwi`.
  - `bon_horror_engine/` : moteur 3D Rust `macroquad` (`src/main.rs`), chargeur OBJ triangulé, pont FFI DLL (`gameplay.dll`), interface HTML.
  - `vfx_forge_ai_backend/` : backend FastAPI + synthétiseur procédural sémantique + client Ollama + schémas Pydantic + tests Pytest.
  - `anim_engine_cpp_rust/` : noyaux C++ (`engine.hpp`, `main.cpp`) et Rust (`crates/anim_engine`).
- `03_kami_forge_3d_vfx_et_jeux/`
  - `la_chambre_des_marees_3d/` : jeu d'horreur 3D Three.js complet (scène Blender `build_scene.py`, `game.js`, `colliders.json`, `index.html`, preview).
  - `atelier_animation_ia/` : `biomechanicalEngine.ts`, `animationKinematics.ts`, `TimelineUI.tsx`, `Viewport3D.tsx`, `AIAnimatorModal.tsx`, `blender_anim_to_luau.py`, `inspect_glb_cli.ts`, scripts R6 Blender & plan de marche horreur 30/60 FPS.
  - `mondes_et_biomes/` : `britannia_endless_plains_v2` (`terrain_math.py`, `generate_world.py`, rendus), `anime_floating_lobby` (sanctuaire à 5 portails), `atlas_rpg_20_maps` (`05_belfry_archipelago`, `20_tidal_star_observatory`, planches contact), `dbz_wasteland_v1` (librairies matériaux/roches/feuillage), `jrpg_dojo/` et guides manoir gothique / bunker.
  - `sculpt_et_pbr_veilleur/` : `creer_le_veilleur.py`, `veilleur_tools.py`, `build_surface_maps.py` (dérivation Albedo → Height/Normal/Roughness via NumPy/PIL), `audit_reimport.py`, `QUALITY_REVIEW.md` et rendus.
  - `vfx_et_shaders_temps_reel/` : `threejs_vfx_engine/` (13 systèmes Three.js + EffectComposer UnrealBloom), `anime_vfx_pack_40/` (40 effets flipbook 4×4 à 120 i/s), `emerald_lightning_vfx/`, `yuji_black_flash_vfx/`, `chidori_blade_vfx/`, `kamui_katana_teleport/`.
  - `armes_et_props_godot/` : `goku_nyoibo/` (avec `NyoiboController.gd` pour Godot 4 et `Goku_Nyoibo.glb`), `anime_swords_100_aaa/` (générateur Blender + catalogue des 100 épées + rendus héros), `medieval_chest_v2/`, `shanks_saber/`.
  - `outils_pedagogiques_et_ui/` : `spectralab/` (QuantumCalculator React + design spatial), `vecteurs_masterclass.html`, `apply_glass_ui.ps1`.
- `04_sources_antigravity_codex_github/`
  - [`INVENTAIRE_JOTAROKUJO749_ET_DISCUSSIONS.md`](./04_sources_antigravity_codex_github/INVENTAIRE_JOTAROKUJO749_ET_DISCUSSIONS.md) : cartographie complète des 8 dépôts GitHub `Jotarokujo749`, des sessions Codex, des discussions Antigravity et des critères de tri.

---

## 🛡️ Sécurité, Propreté & Limites

- **Aucune clé API, aucun secret, aucun jeton, aucun fichier `.env`** : scan automatique complet (`0` secret détecté).
- **Taille optimisée** : aucun fichier > 20 Mio (max ~15,8 Mio pour `LaChambreDesMarees.blend` et ~14,2 Mio pour `la-chambre-des-marees.glb`), aucun exécutable (`.exe`/`.dll`/`.apk`) ni dossier `node_modules`/`target`.
- **Tri strict** : les dépôts/scripts d'exécuteurs ou hubs obfusqués Roblox (`Jotarokujo749/Lan`, `Zamasuhub1`, `Open-Source`, `zmhub`) ainsi que les jeux externes décompilés et SFX/musiques tiers sous droits ont été volontairement laissés hors du Sanctuaire KAMI.

---

## 🔄 Sauvegarde de Reprise Ciblée (depuis commit `44632f7`)

Synthèse consolidée des quatre projets ciblés (passations détaillées dans [`04_sources_antigravity_codex_github/PASSATIONS_REPRISE_44632f7.md`](./04_sources_antigravity_codex_github/PASSATIONS_REPRISE_44632f7.md)).

### Tableau d'état : Rejouable / Source partielle / Manquant

| Projet | Statut | Chemin Git | Versions vérifiées | Compléments récupérés & manque éventuel |
|---|---|---|---|---|
| **La Chambre des marées 3D** | **Rejouable** | `03_kami_forge_3d_vfx_et_jeux/la_chambre_des_marees_3d/` | Three.js **`0.187.0`** (vendored dans `vendor/` + `_deps/package-lock.json`), Blender **`4.5`** (`build_scene.py`), Python **`3.x`** (`http.server`) | **Ajoutés :** `LaChambreDesMarees.blend`, `assets/la-chambre-des-marees.glb`, 4 textures (`assets/textures/*.png`), `vendor/` (Three.js `0.187.0` sans CDN), `run-game.bat`, `_deps/`, `passation/` (`BIBLE_ET_BLOCKOUT_CHAMBRE_DES_MAREES.md`, `la-chambre-des-marees-pseudo3d.html`).<br>**Manquant :** aucun élément bloquant ; le `.blend1` de sauvegarde Blender a été volontairement omis. |
| **Atelier Animation IA** | **Rejouable** *(front V4 complet)* / **Source partielle** *(évolution Omega PC non fusionnée)* | `03_kami_forge_3d_vfx_et_jeux/atelier_animation_ia/` *(+ `02_eal_moteurs_et_langages/anim_engine_cpp_rust/`)* | `roblox-anim-creator` **`1.0.0`**, React **`^18.3.1`**, Three.js **`^0.170.0`**, `three-stdlib` **`^2.35.0`**, Vite **`^6.0.0`** (`v6.4.3`), TypeScript **`~5.6.2`**, Tailwind CSS **`^4.3.3`** | **Ajoutés :** `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `src/components/{AgentRemoteConsole,DiagnosticModal,SidebarPanel,TechStackModal}.tsx`, `public/{R15.obj,R15.mtl,r6.obj,r6.mtl,Rig.glb.gltf,Rig1_diff.png,man_face.webp}`, `lua/RobloxAnimImporter.lua`, `current_animation_state.json`, 4 projets navigateur exportés dans `exported_projects/*.anim.json` et `passation/`.<br>**Source partielle :** les sources déjà commitées en `44632f7` correspondent à la branche **V4** ; une variante ultérieure locale (*Omega* : `GraphEditorUI`, `LayersPanel`, `projectStorage.ts`) restée sur le PC d’origine n’est pas fusionnée ici.<br>**Manquant :** clés API IA utilisateur (`localStorage` volontairement exclu), vidéo MP4 de capture locale et binaire compilé `anim_math.exe` (recompilable depuis `anim_engine_cpp_rust/cpp/`). |
| **Kiwi Lang** | **Rejouable** | `02_eal_moteurs_et_langages/kiwi_lang/` | Workspace Cargo **`0.4.0`** (MSRV Rust **`1.75`**, `edition = "2021"`, `image 0.24.9`, `minifb 0.29.0`, `ureq 2.12.1`) | **Ajoutés :** `Cargo.lock`, `tools/kiwi-cli/` (`Cargo.toml`, `build.rs`, `src/main.rs`), `tools/kiwi-cdylib-stub/`, `obfuscation/kiwi-obf/`, `include/kiwi_abi.h`, `install.{ps1,bat}`, `update.bat`, `tests/*.kiwi`, exemples core/FFI et `docs/KIWI_FFI_BRIDGE_NOTES.md`.<br>**Manquant :** binaires `.exe`/`.dll` précompilés (recompilables via Cargo) et exemples d’obfuscation Roblox tiers (`roblox_combat*.luau`) volontairement exclus. |
| **Bon Horror Engine** | **Source partielle** *(moteur Rust + géométrie + source Kiwi complets ; audio tiers externe absent)* | `02_eal_moteurs_et_langages/bon_horror_engine/` | Crate **`0.1.0`** (`edition = "2021"`), `macroquad 0.4.16`, `gltf 1.4.1`, `libloading 0.8.9`, `rodio 0.19.0` | **Ajoutés :** `Cargo.lock`, `bon_solid.obj` (2,72 Mo), `bon_solid.mtl`, `gameplay.kiwi`, `test_dll.kiwi`, `LANCER_JEU.bat`, `GAMEPLAY_DLL_BRIDGE.md`.<br>**Source partielle :** `gameplay.kiwi` d’origine déclare `fn update_ai(...)` (Kiwi `0.3.x`) ; pour recompiler `gameplay.dll` avec Kiwi `0.4.0`, passer à `export fn update_ai(...)` (voir `GAMEPLAY_DLL_BRIDGE.md`).<br>**Manquant :** `gameplay.dll` / `test_dll.dll` précompilés (recompilables), deux fichiers audio tiers référencés en dur dans `src/main.rs` (`D:\Jeux\universfield-...mp3`, `D:\Jeux\jusatti890-...mp3` — optionnels au runtime grâce au test `.exists()`), et `bon_animated.glb` (référencé par l’ancien prototype `server.py`, absent du PC d’origine). |

---

### Preuve de lancement (copie neuve sans chemin PC) & commandes de démarrage / compilation

#### 1. La Chambre des marées 3D *(preuve vérifiée sur copie neuve isolée)*

Depuis une copie neuve contenant uniquement `03_kami_forge_3d_vfx_et_jeux/la_chambre_des_marees_3d/` (sans aucune référence au PC d’origine) :

```powershell
# Dans le dossier copié la_chambre_des_marees_3d/
py -m http.server 8765 --bind 127.0.0.1
# Ou sous Windows : double-cliquer sur run-game.bat
```

Ouvrir `http://127.0.0.1:8765/`.  
**Preuve observée :** chargement complet en Chromium headless depuis une copie temporaire isolée : `START_BUTTON: DESCENDRE | DISABLED: False`, `LOAD_STATUS: CARTE 3D PRÊTE · SONS GÉNÉRÉS EN TEMPS RÉEL`, `CONSOLE_ERRORS: 0`, avec `assets/la-chambre-des-marees.glb`, `assets/colliders.json`, les 4 textures PNG et `vendor/` (Three.js `0.187.0`) servis en HTTP `200` et `0` chemin vers le PC d’origine.

#### 2. Atelier Animation IA (`03_kami_forge_3d_vfx_et_jeux/atelier_animation_ia/`)

```powershell
cd memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/atelier_animation_ia
npm ci
npm run build   # vérifié : tsc && vite build (1881 modules)
npm run dev     # démarre l'atelier sur http://localhost:3000
```

#### 3. Kiwi Lang (`02_eal_moteurs_et_langages/kiwi_lang/`)

```powershell
cd memoire_fondatrice/16_heritage_forge_3d_frere/02_eal_moteurs_et_langages/kiwi_lang
cargo check --locked
cargo build --release --locked --package kiwi-cli
# Exécutable produit : target/release/kiwi.exe (ou target/release/kiwi)
```

#### 4. Bon Horror Engine + pont `gameplay.dll` (`02_eal_moteurs_et_langages/bon_horror_engine/`)

```powershell
# 1. Compiler le compilateur Kiwi 0.4.0 (si non installé) puis la DLL (avec `export fn update_ai` en 0.4.0)
..\kiwi_lang\target\release\kiwi.exe build .\gameplay.kiwi --cdylib -o .\gameplay.dll

# 2. Compiler et lancer le moteur 3D Rust (vérifié : cargo check --locked)
cargo build --release --locked
Copy-Item .\gameplay.dll .\target\release\gameplay.dll -Force
Copy-Item .\bon_solid.obj .\target\release\bon_solid.obj -Force
.\target\release\bon_horror_engine.exe
```
