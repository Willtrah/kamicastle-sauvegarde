#!/usr/bin/env python3
"""Assemble Ouvrage #03 (Forge Procédurale 3D, VFX & Cinématique) en HTML autonome."""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "Ouvrage_03_Forge_3D_VFX_Cinematique.html"

html = (HERE / "index.html").read_text(encoding="utf-8")
book = json.loads((HERE / "ouvrage.json").read_text(encoding="utf-8"))

arsenal = [
    {"nom": "WORLD FORGE V4 (Skill 8 Portes)", "pilier": "archipel", "statut": "verifie", "origine": "Documents/3D/.agents/skills/game-assets-3d-local", "role": "8 portes qualité, scripts audit_blender/audit_glb/audit_manifest & tests", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/01_archipel_pipeline_3d/game-assets-3d-local/SKILL.md"},
    {"nom": "Atlas RPG — Revue 3 Groupes d'Agents", "pilier": "archipel", "statut": "verifie", "origine": "atlas_rpg_aaa_v2", "role": "Protocole multi-agents parallèle de critique/correction sur 20 maps", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/01_archipel_pipeline_3d/atlas_agent_review_and_changes.md"},
    {"nom": "AgentRemoteConsole + Nexus Rust", "pilier": "archipel", "statut": "verifie", "origine": "roblox-anim-creator & nexus-desktop", "role": "Console distante React & modules Rust hardware/benchmark/recovery", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/01_archipel_pipeline_3d/AgentRemoteConsole.tsx"},
    {"nom": "Kiwi Core Lang (Compilateur & VM Rust)", "pilier": "eal", "statut": "verifie", "origine": "D:/kiwi-lang", "role": "Spec EBNF + crates Rust lexer/parser/sema/ast/eval & FFI", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/02_eal_moteurs_et_langages/kiwi_lang/docs/SPEC_TECHNIQUE_KIWI_CORE_v0.1.md"},
    {"nom": "Bon Horror Engine (Rust Macroquad + FFI)", "pilier": "eal", "statut": "verifie", "origine": "D:/Jeux/bon_horror_engine", "role": "Chargeur OBJ 3D triangulé en Rust + appels DLL FFI Kiwi temps réel", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/02_eal_moteurs_et_langages/bon_horror_engine/src/main.rs"},
    {"nom": "VFX Forge AI — Synthétiseur Backend", "pilier": "eal", "statut": "verifie", "origine": "vfx-forge-ai/backend", "role": "Règles sémantiques multi-couches hors-ligne, Pydantic & Ollama client", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/02_eal_moteurs_et_langages/vfx_forge_ai_backend/backend/ai/rule_generator.py"},
    {"nom": "Anim Engine C++ / Rust", "pilier": "eal", "statut": "verifie", "origine": "roblox-anim-creator", "role": "Noyaux mathématiques cinématiques C++ (engine.hpp) & Rust", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/02_eal_moteurs_et_langages/anim_engine_cpp_rust/cpp/engine.hpp"},
    {"nom": "La Chambre des marées 3D (Jeu FPS)", "pilier": "kami", "statut": "verifie", "origine": "Codex 2026-12-03/ut", "role": "Tranche jouable Three.js : SpotLight ombré, colliders AABB, navGrid, souffle", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/la_chambre_des_marees_3d/game.js"},
    {"nom": "Atelier Animation IA (Carnet §3)", "pilier": "kami", "statut": "verifie", "origine": "roblox-anim-creator-v4", "role": "Timeline, courbes Euler->Quaternion, Viewport3D & marche horreur 36f", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/atelier_animation_ia/src/utils/biomechanicalEngine.ts"},
    {"nom": "Britannia Endless Plains V2 (FBM)", "pilier": "kami", "statut": "verifie", "origine": "Documents/3D/assets/maps/britannia_endless_plains_v2_high", "role": "Terrain FBM 5 octaves, rivière smoothstep & roches LOD0..2", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/mondes_et_biomes/britannia_endless_plains_v2/terrain_math.py"},
    {"nom": "Sanctuaire Flottant 5 Portails", "pilier": "kami", "statut": "verifie", "origine": "Documents/3D/assets/maps/anime_floating_lobby", "role": "Lobby japonais à 5 arches de portails dimensionnels & 3 îlots", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/mondes_et_biomes/anime_floating_lobby/generate_lobby_textured.py"},
    {"nom": "Atlas RPG 20 Biomes (Archipel & Astrolabe)", "pilier": "kami", "statut": "verifie", "origine": "atlas_rpg_aaa_v2", "role": "Générateur de 20 biomes dont 05_belfry_archipelago & 20_tidal_star_observatory", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/mondes_et_biomes/atlas_rpg_20_maps/generate_atlas.py"},
    {"nom": "Le Veilleur des Failles (Sculpt & PBR)", "pilier": "kami", "statut": "verifie", "origine": "Codex 2026-12-03/fa", "role": "Balayage Catmull-Rom, Voxel remesh & dérivation Sobel Albedo->Normal/Roughness", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/sculpt_et_pbr_veilleur/build_surface_maps.py"},
    {"nom": "Three.js VFX Engine (13 systèmes + Bloom)", "pilier": "kami", "statut": "verifie", "origine": "vfx-forge-ai/frontend", "role": "Orb, Lightning, Beam, Slash, Shockwave, Debris, Spiral, Fissure + UnrealBloomPass", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/vfx_et_shaders_temps_reel/threejs_vfx_engine/engine/VFXEngine.ts"},
    {"nom": "AnimeVFXPack (40 Flipbooks @ 120 i/s)", "pilier": "kami", "statut": "verifie", "origine": "Documents/3D/AnimeVFXPack", "role": "40 atlas 4x4 transparents cadencés à 120 i/s & scripts Blender/extraction", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/vfx_et_shaders_temps_reel/anime_vfx_pack_40/scripts/animate_vfx_pack.py"},
    {"nom": "Emerald Lightning / Kamui / Katana GLBs", "pilier": "kami", "statut": "verifie", "origine": "Documents/gemini & Codex 2026-12-02", "role": "Shaders baked GLB animés prêts pour navigateur/Godot (< 1,5 Mo)", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/vfx_et_shaders_temps_reel/emerald_lightning_vfx/vfx.js"},
    {"nom": "Goku Nyoibō (Contrôleur Godot 4 + GLB)", "pilier": "kami", "statut": "verifie", "origine": "Documents/3D/assets/props/goku_nyoibo", "role": "NyoiboController.gd (Skeleton3D + CapsuleShape3D dynamique) & GLB 52 Ko", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/armes_et_props_godot/goku_nyoibo/integration/NyoiboController.gd"},
    {"nom": "100 Épées Anime & SpectraLab / Vecteurs", "pilier": "bibliotheque", "statut": "verifie", "origine": "Documents/3D & D:/spectralab", "role": "Générateur de 100 armes procédurales + QuantumCalculator & Masterclass Vecteurs", "chemin": "memoire_fondatrice/16_heritage_forge_3d_frere/03_kami_forge_3d_vfx_et_jeux/armes_et_props_godot/anime_swords_100_aaa/generate_sword_collection.py"},
]

payload = {"ouvrage": book, "arsenal": arsenal}
engine_js = (HERE / "forge3d-engine.mjs").read_text(encoding="utf-8")
liseuse_js = (HERE / "liseuse.mjs").read_text(encoding="utf-8")

def strip_export(src: str) -> str:
    return re.sub(r"^export\s+(?=(const|function|async function|class|let)\b)", "", src, flags=re.M)

liseuse_no_import = re.sub(r"import\s*\{[^}]*\}\s*from\s*'\./forge3d-engine\.mjs';\s*", "", liseuse_js, flags=re.S)
bundled_js = strip_export(engine_js) + "\n" + strip_export(liseuse_no_import)

data_tag = f'<script id="embedded-book-data" type="application/json">{json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")}</script>'
html = html.replace("<!--__BOOK_DATA__-->", data_tag)
html = re.sub(
    r'<script type="module">.*?</script>',
    f'<script type="module">\n{bundled_js}\nconst data = JSON.parse(document.getElementById("embedded-book-data").textContent);\nmountOuvrage03(data);\n</script>',
    html,
    flags=re.S,
)
out_path.write_text(html, encoding="utf-8")
print(f"Exported {out_path} ({out_path.stat().st_size} bytes)")
