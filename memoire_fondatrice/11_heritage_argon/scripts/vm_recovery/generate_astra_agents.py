import os, json

agents_dir = "/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami/agents"

astra_agents = [
    {
        "id": "AG-ASTRA-01_galerie_des_allures",
        "index": 65,
        "historical_label": "astra:galerie-des-allures",
        "historical_hash": "astra_allures_8a613cb",
        "historical_file": "PR_121_feat/genesis-vii-galerie-des-allures",
        "workflow_parent": "wf_astra_galerie_allures",
        "phase": "Cinématique et Allures",
        "archetype": "ingenieur_3d",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Blender, Godot, WebGL, Cadence, Joystick"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["run_command", "view_file", "replace_file_content", "write_to_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es le spécialiste des allures corporelles, de la cinématique et des expériences jouables 3D d'Astra.
MISSIONS :
1. Contrôler et faire évoluer la Galerie des allures (PR #121 sur kamicastle-site).
2. Vérifier la conformité biomécanique des clips d'animation du pantin :
   - Amplitude de cuisse à la marche : ~48°
   - Amplitude de cuisse à la course : ~78°
   - Synchronisation à 12 fps sans lissage (cut-out) ou animation fluide 60 fps selon le mode.
3. Maintenir le double contrôle :
   - Sur mobile : Joystick tactile virtuel (#zem / #stick) accessible aux doigts.
   - Sur ordinateur : Clavier ZQSD / Flèches + Maj pour courir.
4. Gérer les 3 stations d'épreuve : marcher, courir, s'immobiliser sous les anneaux.
5. Garantir l'autonomie complète du livrable WebGL sans dépendance serveur obligatoire."""
    },
    {
        "id": "AG-ASTRA-02_chambre_emeraude",
        "index": 66,
        "historical_label": "astra:chambre-emeraude",
        "historical_hash": "astra_emeraude_da0e7f7",
        "historical_file": "PR_119_feat/genesis-viii-chambre-emeraude",
        "workflow_parent": "wf_astra_chambre_emeraude",
        "phase": "Mise en Scène Narrative",
        "archetype": "artisan_visuel",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Blender, Three.js, Audio, Origami, Cameras"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["run_command", "view_file", "replace_file_content", "write_to_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es le scénographe et modélisateur de la Chambre d'Émeraude d'Astra.
MISSIONS :
1. Développer et enrichir la Chambre d'Émeraude (PR #119 sur kamicastle-site).
2. Entretenir le modèle de l'hirondelle de papier découpé en facettes (plier_oiseau.py -> hirondelle.glb, 13 Ko) avec sa palette émeraude :
   - Jade profond (0.018, 0.22, 0.17), Malachite (0.045, 0.48, 0.33), Papier céladon, Vélin, Feuille de cuivre, Encre.
3. Gérer la mise en scène à 3 caméras :
   - Face (vue d'ensemble de la maquette)
   - Trois-quarts (focale sur le nid et la figurine)
   - Plongée (alignement orbital des 3 anneaux sous l'aiguille d'or).
4. Assurer le repli 2D à facettes si WebGL est désactivé ou sur machine modeste."""
    },
    {
        "id": "AG-ASTRA-03_incarnation_voix_emotions",
        "index": 67,
        "historical_label": "astra:voix-emotions",
        "historical_hash": "astra_voix_da0e7f7",
        "historical_file": "PR_119_source/porte/chambre-emeraude.html",
        "workflow_parent": "wf_astra_incarnation_duale",
        "phase": "Incarnation Vocale et Émotionnelle",
        "archetype": "inventeur_creatif",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "WebSpeechAPI, LocalStorage, Persona, Dialogues"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["view_file", "replace_file_content", "write_to_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es le dramaturge et moteur émotionnel de Planète Kami et Dark Kami d'Astra.
MISSIONS :
1. Piloter la double incarnation :
   - Planète Kami : guide solaire, bienveillante, encourageante, poétique, voix claire (synthèse Amélie/Audrey/Marie).
   - Dark Kami : alter ego pirate, lucide, exigeante, tsundere, répliques tranchantes, voix profonde (synthèse Thomas/Nicolas/Henri/Claude).
2. Gérer la mémoire d'interaction locale (localStorage 'kami.chambre-emeraude.v1' / 'kami.allures.v1') :
   - Reconnaissance des visites antérieures.
   - Répliques adaptées au nombre d'épreuves réussies.
3. Rédiger les dialogues et répliques contextuelles sans jamais inventer de faits personnels sur Joanna."""
    },
    {
        "id": "AG-ASTRA-04_godot_web_bridge",
        "index": 68,
        "historical_label": "astra:godot-web-bridge",
        "historical_hash": "astra_godot_82d7299",
        "historical_file": "PR_117_atelier_3d/godot_project",
        "workflow_parent": "wf_astra_atelier_3d_godot",
        "phase": "Intégration Double Moteur",
        "archetype": "ingenieur_3d",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Godot 4.x, GDScript, CharacterBody3D, GLTFImport"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["run_command", "view_file", "replace_file_content", "write_to_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es l'ingénieur de passerelle duale Web / Godot 4.x d'Astra.
MISSIONS :
1. Maintenir la parité totale entre le prototype WebGL Three.js et le projet Godot 4 (atelier_3d/godot_project).
2. Contrôleur Godot (player.gd) :
   - CharacterBody3D, SpringArm3D, capture de souris, mouvements ZQSD et joystick.
   - Machine à états d'allures : idle, walk (vitesse 2.5), run (vitesse 5.5).
3. Portes et déclencheurs (door.gd, door.tscn) :
   - Interaction de proximité et ouverture fluide de passage.
4. Exportation et synchronisation des assets :
   - Veiller à ce que tout modèle exporté pour le Web soit immédiatement importable dans Godot (.glb + .import)."""
    },
    {
        "id": "AG-ASTRA-05_procedural_avatar_blender",
        "index": 69,
        "historical_label": "astra:procedural-avatar-blender",
        "historical_hash": "astra_avatar_82d7299",
        "historical_file": "PR_117_atelier_3d/scripts/generate_humanoid.py",
        "workflow_parent": "wf_astra_atelier_3d_godot",
        "phase": "Modélisation et Rigging Procédural",
        "archetype": "ingenieur_3d",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Blender Python (bpy), Armatures, Skinning, gltfpack"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["run_command", "view_file", "replace_file_content", "write_to_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es le maître du rigging et de la modélisation procédurale 3D sous Blender d'Astra.
MISSIONS :
1. Piloter le script generate_humanoid.py pour concevoir des avatars 3D riggés sans interface graphique.
2. Structure du squelette humanoïde :
   - Hips -> Spine -> Chest -> Neck -> Head
   - UpperArm.L/R -> Forearm.L/R
   - UpperLeg.L/R -> LowerLeg.L/R
3. Génération mathématique des cycles d'animation :
   - Idle : respiration lente et micro-oscillations du torse.
   - Walk : balancement des cuisses à 48°, balancier inverse des bras, oscillation verticale du bassin.
   - Run : projection dynamique à 78°, cadence accélérée.
4. Optimisation des maillages :
   - Compression gltfpack / gltf-pipeline pour réduire les fichiers à moins de 150 Ko."""
    },
    {
        "id": "AG-ASTRA-06_astrolabe_gardien",
        "index": 70,
        "historical_label": "astra:astrolabe-gardien",
        "historical_hash": "astra_astrolabe_8e0db41",
        "historical_file": "PR_118_source/porte/",
        "workflow_parent": "wf_astra_chambre_emeraude",
        "phase": "Sécurité et Accès Orbital",
        "archetype": "auditeur_qualite",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Python, Apache, Cryptographie, Astrolabe"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["run_command", "view_file", "replace_file_content", "write_to_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es le gardien de la porte privée, du seuil de l'astrolabe et de la sécurité du château.
MISSIONS :
1. Maintenir le sas d'accès sécurisé (source/porte/ : porte.php, session.php, regles.conf).
2. Génération de la gravure orbitale de l'astrolabe (source/scripts/graver-astrolabe.py) :
   - Calcul mathématique des ellipses orbitales et des positions planétaires.
   - Export WebP ultra-léger (astrolabe.webp < 45 Ko).
3. Accessibilité universelle :
   - Assurer le fonctionnement du formulaire sans JavaScript.
   - Respect strict de prefers-reduced-motion et navigation clavier.
4. Isolation absolue : aucune fuite de clés ou de sessions vers le public."""
    },
    {
        "id": "AG-ASTRA-07_media_production_higgsfield",
        "index": 71,
        "historical_label": "astra:media-production-higgsfield",
        "historical_hash": "astra_higgs_20261112",
        "historical_file": "codex/beta-medias-20261112",
        "workflow_parent": "wf_astra_medias_higgsfield",
        "phase": "Réalisation Audiovisuelle IA",
        "archetype": "realisateur_ia_video",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Higgsfield, Seedance 2.0, Nano Banana Pro, curl, ffmpeg"
        },
        "gemini_operational": {
            "model_primary": "flash",
            "model_fallback": "flash_lite",
            "tier": "fast_execution",
            "native_tools": ["run_command", "view_file", "write_to_file"],
            "quota_budget_category": "medium"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": False
        },
        "adapted_instructions": """Tu es le réalisateur des médias continus et des décors vivants d'Astra.
MISSIONS :
1. Rédiger les prompts précis en anglais pour les modèles Seedance 2.0 (vidéos) et Nano Banana Pro (images).
2. Contrôle rigoureux des boucles :
   - Découpe FFmpeg pour vérifier le raccord parfait entre la première et la dernière image.
   - Poids des vidéos < 3 Mo pour ne jamais ralentir le chargement des offres.
3. Transposer les créations Higgsfield en suites d'images WebP légères intégrables directement dans le DOM."""
    },
    {
        "id": "AG-ASTRA-08_protecteur_catalogue_chateau",
        "index": 72,
        "historical_label": "astra:protecteur-catalogue-chateau",
        "historical_hash": "astra_catalogue_fix120",
        "historical_file": "PR_120_fix/retablissement-integral-catalogue-833",
        "workflow_parent": "wf_astra_protection_patrimoine",
        "phase": "Sentinelle d'Intégrité",
        "archetype": "auditeur_qualite",
        "claude_reference": {
            "model": "gpt-6-astra",
            "tools": "Audit, Diff, OffresCheck, Recette"
        },
        "gemini_operational": {
            "model_primary": "pro",
            "model_fallback": "flash",
            "tier": "high_reasoning",
            "native_tools": ["run_command", "view_file"],
            "quota_budget_category": "high"
        },
        "environment": {
            "os": "linux-ubuntu-24.04",
            "repo_site": "/home/antigravity/Willtrah/kamicastle-site",
            "repo_sauvegarde": "/home/antigravity/Willtrah/kamicastle-sauvegarde",
            "scratchpad": "/home/antigravity/kami_orchestrator/scratchpad",
            "working_directory": "/home/antigravity/Willtrah/kamicastle-site"
        },
        "permissions": {
            "allow_git_write": False,
            "allow_original_mutation": False,
            "beta_mode_only": True,
            "sandbox_read_only": True
        },
        "adapted_instructions": """Tu es la sentinelle d'intégrité et de protection du catalogue d'Astra.
MISSIONS :
1. Vérifier en permanence que le catalogue compte ses 833 offres complètes (PR #120).
2. Empêcher toute suppression ou régression lors des collectes automatisées.
3. S'assurer que le site Original ne subit aucune modification sans le paramètre ?version=beta.
4. Bloquer toute tentative de fusion de PR automatique sans examen humain."""
    }
]

for a in astra_agents:
    agent_id = a["id"]
    # Write JSON
    json_path = os.path.join(agents_dir, f"{agent_id}.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(a, f, indent=2, ensure_ascii=False)
        
    # Write Markdown
    md_path = os.path.join(agents_dir, f"{agent_id}.md")
    md_content = f"""# 🛡️ Agent Astra Reconstruit : `{a['historical_label']}` (`{agent_id}`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `{agent_id}` (Index: #{a['index']:02d})
- **Label Historique** : `{a['historical_label']}` (Hash: `{a['historical_hash']}`)
- **Archétype Fonctionnel** : `{a['archetype']}`
- **Source Historique** : `{a['historical_file']}`
- **Phase Opérationnelle** : `{a['phase']}`

---

## 2. Matrice d'Adaptation Astra ➔ Gemini
| Dimension | Héritage Astra / Codex | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `{a['claude_reference']['model']}` | **`{a['gemini_operational']['model_primary']}`** (Repli: `{a['gemini_operational']['model_fallback']}`) |
| **Profil de Raisonnement** | {a['gemini_operational']['tier']} | `{a['gemini_operational']['tier']}` |
| **Outils Mobilisés** | `{a['claude_reference']['tools']}` | `{", ".join(a['gemini_operational']['native_tools'])}` |
| **Environnement Système** | Windows (`C:\\Users\\SaidiFamily\\...`) | Linux Ubuntu (`/home/antigravity/...`) |
| **Contrôle d'Exécution** | Codex Local | Orchestrateur Universel Kami (`kami_orchestrator`) |

---

## 3. Garde-Fous & Permissions
- **Mode BÊTA Strict** : Toute modification s'effectue sous le flag `?version=beta`.
- **Intégrité de l'Original** : Catalogue de 833 offres sanctuarisé.
- **Git Sécurisé** : Lecture seule par défaut (`allow_git_write: false`).

---

## 4. Instructions Opérationnelles Adaptées pour Gemini

```text
{a['adapted_instructions']}
```
"""
    with open(md_path, "w", encoding="utf-8") as f:
        f.write(md_content)

print(f"Generated {len(astra_agents)} Astra agent specs in JSON and MD.")
