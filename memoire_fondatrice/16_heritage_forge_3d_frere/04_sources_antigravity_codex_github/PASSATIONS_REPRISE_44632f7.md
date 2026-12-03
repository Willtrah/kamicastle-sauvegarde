# Passations de reprise ciblée (à partir du commit `44632f7`)

Document de passation strictement limité aux quatre chantiers ciblés de reprise :
1. **La Chambre des marées** (`03_kami_forge_3d_vfx_et_jeux/la_chambre_des_marees_3d/`)
2. **Atelier Animation IA** (`03_kami_forge_3d_vfx_et_jeux/atelier_animation_ia/`)
3. **Kiwi Lang** (`02_eal_moteurs_et_langages/kiwi_lang/`)
4. **Bon Horror Engine** (`02_eal_moteurs_et_langages/bon_horror_engine/`)

> Aucun export global de sessions, aucun cookie, aucune clé API et aucun asset audio/jeu tiers non autorisé n’a été copié.

---

## 1. La Chambre des marées (`la_chambre_des_marees_3d`)

- **Origine chats :** Sessions Codex `2026-12-03` (`ut` : `10-56-40`, `10-57-44`, `10-57-47`).
- **Décisions & réglages retenus :**
  - Passage d’un prototype canvas pseudo-3D (`passation/la-chambre-des-marees-pseudo3d.html`) à une scène Blender 4.5 + Three.js `0.187.0` temps réel (`BIBLE_ET_BLOCKOUT_CHAMBRE_DES_MAREES.md`).
  - Les 4 textures (`concrete-rust.png`, `steel-deck.png`, `veilleur-oilskin.png`, `veilleur-keyart.png`), le `.blend` (15,76 Mo) et le `.glb` animé (14,20 Mo, 4 clips : `veille`, `marche`, `recherche`, `poursuite`) sont désormais archivés ensemble.
  - Les matériaux des casiers et la lampe torche ont été réglés après inspection visuelle pour éviter la surexposition dans le couloir.
  - `vendor/` embarque Three.js `0.187.0` en local (aucun CDN), avec `_deps/package.json` + `_deps/package-lock.json` conservés pour traçabilité npm exacte (`three@^0.187.0`).
- **Pièces jointes ajoutées dans `la_chambre_des_marees_3d/passation/` :**
  - `BIBLE_ET_BLOCKOUT_CHAMBRE_DES_MAREES.md`
  - `la-chambre-des-marees-pseudo3d.html`

---

## 2. Atelier Animation IA (`atelier_animation_ia`)

- **Origine chats :** Antigravity `c50a9235` (*Studio IA Génératif d’Animations Roblox R6*) et sessions Codex `2026-11-29` (`on-x20`) & `2026-12-03` (`Documents\roblox-anim-creator`).
- **Correspondance des sources sur Git :**
  - Les fichiers déjà présents au commit `44632f7` dans `atelier_animation_ia/src/` proviennent de la branche **V4** (`D:\Jeux\roblox-anim-creator-v4-moteur-ia\roblox-anim-creator`).
  - Cette reprise ajoute uniquement les fichiers manquants nécessaires à l’installation et au lancement de cette V4 (`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `AgentRemoteConsole.tsx` dans `src/components/` pour la résolution `tsc`/Vite locale, `DiagnosticModal.tsx`, `SidebarPanel.tsx`, `TechStackModal.tsx`, `public/*`, `lua/RobloxAnimImporter.lua`, `current_animation_state.json`).
  - Note d’architecture : une évolution ultérieure locale existait dans `C:\Users\jawad\Documents\roblox-anim-creator` (mode *Omega* / `GraphEditorUI` / `LayersPanel` / `projectStorage.ts` avec clés `roblox_anim_saved_projects_v2` et `roblox_anim_autosave_v2`), non fusionnée dans le `src/` V4 déjà commité en `44632f7`.
- **Décisions & réglages retenus :**
  - Mapping strict Three.js ↔ `Motor6D` R6 : `X` = flexion (Pitch), `Y` = torsion (Yaw), `Z` = écartement (Roll), boucle continue `t = 0` ↔ `t = duration`.
  - En cas d’arme tenue en main (ex. `Kusanagi`), remplacer la soudure rigide `RightGrip` par un `Motor6D` animable doté de sa piste `Handle`, et désactiver le faux canal alpha `map_d` sur `Rig1_diff.png` dans les `.mtl` si nécessaire.
  - Endpoints Vite dev de télémétrie & pilotage agent (`vite.config.ts`, port `3000`) : `/api/sync-animation`, `/api/agent-command`, `/api/agent-status`, plus proxy `/ollama` → `http://localhost:11434`.
- **Projets d’animation récupérés depuis le stockage navigateur (Brave `Local Storage`, sans clés API ni configs) :**
  - `exported_projects/Roblox_R15_Sniper_Aiming_Stance.anim.json` (R15 · 60 fps · 3,5 s · 80 clés)
  - `exported_projects/Anime_Shonen_Clean_Dash.anim.json` (R6 · 60 fps · 1,8 s · 49 clés)
  - `exported_projects/Attaque_lourde_Marteau_de_guerre.anim.json` (R6 · 60 fps · 4,0 s · 42 clés)
  - `exported_projects/Course_Slide_360_Coupe_de_Pied_Volante.anim.json` (R6 · 60 fps · 4,5 s · 63 clés)
- **Pièces jointes de passation ajoutées dans `atelier_animation_ia/passation/` :**
  - `roblox_anim_creator_preview_1786644443942.jpg` (capture UI d’Antigravity `c50a9235`)
  - `Sasuke_Kusanagi_R6_Combo.anim.json` & `Sasuke_Kusanagi_R6_Combo_KFS.lua` (sortie CLI + script Luau `KeyframeSequence` issu de Codex `2026-11-29`)

---

## 3. Kiwi Lang (`kiwi_lang`)

- **Origine chats :** Sessions Codex `2026-12-03` (`D:\kiwi-lang` : `10-52-36`, `17-38-12`, et sonde FFI `19-19-10`).
- **Modules Cargo manquants récupérés :**
  - `Cargo.lock` (workspace `0.4.0`)
  - `tools/kiwi-cli/` (`Cargo.toml`, `build.rs`, `src/main.rs`)
  - `tools/kiwi-cdylib-stub/` (`Cargo.toml`, `src/lib.rs`)
  - `obfuscation/kiwi-obf/` (`Cargo.toml`, `src/lib.rs`)
  - `include/kiwi_abi.h`, `install.ps1`, `install.bat`, `update.bat`, `tests/*.kiwi`, exemples FFI/core (`my_lib.kiwi`, `test_call_dll.kiwi`, `main.kiwi`, `pipeline.kiwi`).
- **Décisions & réglages retenus :**
  - `defer` s’exécute à la sortie de portée dans l’ordre inverse ; interdit au niveau global.
  - Compatibilité Rust `1.75` conservée via `image 0.24.9`.
  - Voir `kiwi_lang/docs/KIWI_FFI_BRIDGE_NOTES.md` pour la disposition C ABI `KiwiValue` (24 octets x64), l’exigence `export fn` et l’écart `0.3.0` vs `0.4.0`.

---

## 4. Bon Horror Engine (`bon_horror_engine`)

- **Sources & assets récupérés :** `Cargo.lock`, `bon_solid.obj` (2,72 Mo), `bon_solid.mtl`, `gameplay.kiwi`, `test_dll.kiwi`, `LANCER_JEU.bat` et `GAMEPLAY_DLL_BRIDGE.md`.
- **Points d’attention documentés :**
  - `src/main.rs` (`macroquad 0.4.16`, `libloading 0.8`, `rodio 0.19`) charge `bon_solid.obj` et `gameplay.dll` (`kiwi_call_i64_2("update_ai", ...)`).
  - Pour recompiler `gameplay.dll` avec Kiwi `0.4.0`, passer `fn update_ai` en `export fn update_ai` dans `gameplay.kiwi` (détails dans `GAMEPLAY_DLL_BRIDGE.md`).
  - Les deux fichiers audio référencés en chemin absolu Windows (`D:\Jeux\...mp3`) sont des SFX tiers non copiés (optionnels à l’exécution grâce au test `.exists()`). Le modèle `bon_animated.glb` attendu par l’ancien prototype `server.py` est absent du PC d’origine (`manquant`).
