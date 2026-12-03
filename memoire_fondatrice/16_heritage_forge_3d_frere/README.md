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
- **Taille optimisée** : 202 fichiers sélectionnés (~26,4 Mio au total), aucun fichier texte > 500 Ko (lecture fluide par toutes les IA), aucun binaire lourd (> 2,4 Mio), aucun exécutable (`.exe`/`.dll`/`.apk`) ni dossier `node_modules`/`target`.
- **Tri strict** : les dépôts/scripts d'exécuteurs ou hubs obfusqués Roblox (`Jotarokujo749/Lan`, `Zamasuhub1`, `Open-Source`, `zmhub`) ainsi que les jeux externes décompilés ont été volontairement laissés hors du Sanctuaire KAMI.
