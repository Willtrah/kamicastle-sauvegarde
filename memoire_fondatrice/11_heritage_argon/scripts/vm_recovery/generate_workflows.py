import os, json

wf_dir = "/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami/workflows"

workflows_meta = [
    {
        "id": "WF-01",
        "slug": "kami-beta-construction",
        "title": "Construction Maîtresse KAMI BÊTA « Château de papier »",
        "description": "Construire la BÊTA Château de papier : coque et feuilles (CSS tokens, bascule ?version=beta), scène 3D Three.js (pop-up, 6 portes, pantin cut-out), relecture adverse et recette.",
        "historical_source": "01_workflows_scripts/kami-beta-construction-wf_09179514-cfe.js",
        "phases": [
            {
                "name": "Coque et feuilles",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["coque-et-feuilles"],
                "target_deliverables": ["ChateauPapier.tsx", "types.ts", "AccueilChateau.tsx", "feuilles.css"]
            },
            {
                "name": "Scène 3D",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["scene-3d"],
                "target_deliverables": ["Chateau3D.tsx", "scene.ts", "pantin.ts", "glyphes.ts", "beta-labo.html"]
            },
            {
                "name": "Relecture et recette",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["relecture-recette"],
                "target_deliverables": ["RAPPORT_RECETTE_BETA.md"]
            }
        ]
    },
    {
        "id": "WF-02",
        "slug": "kami-beta-atelier-des-visuels",
        "title": "Atelier des Visuels & Fabrication 3D",
        "description": "Fabrication visuelle des décors et textures papier, modélisation Blender Cycles, cadrages caméras et génération des ciels.",
        "historical_source": "01_workflows_scripts/kami-beta-atelier-des-visuels-wf_4f65bef4-0f0.js",
        "phases": [
            {
                "name": "Fabrication",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["visuels:chateau", "visuels:ciels"],
                "target_deliverables": ["textures_papier.png", "ciels_dimensions.json"]
            }
        ]
    },
    {
        "id": "WF-03",
        "slug": "kami-beta-higgsfield",
        "title": "Production Higgsfield & Boucles Audiovisuelles",
        "description": "Pilotage des requêtes vidéo Seedance 2.0 et images Nano Banana Pro pour les ciels des 5 dimensions et transitions de portes.",
        "historical_source": "01_workflows_scripts/kami-beta-higgsfield-wf_238e2d9f-24b.js",
        "phases": [
            {
                "name": "Production Higgsfield",
                "model_tier": "fast_execution",
                "gemini_model": "flash",
                "agents": ["higgsfield"],
                "target_deliverables": ["ACTIFS_HIGGSFIELD.md", "boucles_ciels.mp4"]
            }
        ]
    },
    {
        "id": "WF-04",
        "slug": "kami-bibliotheque-reels",
        "title": "Dépouillement des 12 Lots de Reels & Skills",
        "description": "Analyse OCR et transcription vocale des 623 réels Instagram, classement et extraction des compétences exploitables dans la bibliothèque de skills.",
        "historical_source": "01_workflows_scripts/kami-bibliotheque-reels-wf_b3e09533-133.js",
        "phases": [
            {
                "name": "Lecture des lots",
                "model_tier": "fast_execution",
                "gemini_model": "flash",
                "agents": [f"lot:{n:03d}" for n in range(1, 13)],
                "target_deliverables": ["lots_notes.json"]
            },
            {
                "name": "Vérification",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["verif:1/6", "verif:2/6"],
                "target_deliverables": ["verifications.json"]
            },
            {
                "name": "Rédaction",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["bibliotheque:redacteur"],
                "target_deliverables": ["BIBLIOTHEQUE_SKILLS.md"]
            }
        ]
    },
    {
        "id": "WF-05",
        "slug": "kami-comprendre-le-site",
        "title": "Cartographie Anatomique du Code Source",
        "description": "Lecture sobre et cartographie de App.tsx, Atelier.tsx et des flux de données sans saturer la fenêtre de contexte.",
        "historical_source": "01_workflows_scripts/kami-comprendre-le-site-wf_88ff0199-cd7.js",
        "phases": [
            {
                "name": "Cartographie",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["carte:coque", "carte:veille"],
                "target_deliverables": ["01-coque-navigation.md", "02-composants-veille.md"]
            },
            {
                "name": "Critique",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["critique-architecture"],
                "target_deliverables": ["RAPPORT_ARCHITECTURE.md"]
            }
        ]
    },
    {
        "id": "WF-06",
        "slug": "kami-petit-dejeuner-royal",
        "title": "L'Assemblée Royale des 38 Agents Créatifs",
        "description": "La grande assemblée créative de KAMI BÊTA et Dark Kami : 20 lecteurs/chercheurs, 1 condensé de synthèse, 5 regards d'inventeurs (magicien, poète, alliée, animatrice, ingénieur), 3 juges critiques sévères (éblouissement, utilité, faisabilité), et 2 rédacteurs (carnet & contre-épreuve).",
        "historical_source": "01_workflows_scripts/kami-petit-dejeuner-royal-wf_6be35709-847.js",
        "phases": [
            {
                "name": "Grande lecture",
                "model_tier": "fast_execution",
                "gemini_model": "flash",
                "agents": [
                    "lot:001", "lot:002", "lot:003", "lot:004", "lot:005", "lot:006",
                    "lot:007", "lot:008", "lot:009", "lot:010", "lot:011", "lot:012",
                    "legendes:1", "legendes:2", "higgsfield:revue", "kami:style",
                    "proprietaire:souhaits", "recherche:sites-primes", "recherche:techniques-3d",
                    "recherche:metier-papier", "recherche:transformations", "recherche:recruteurs"
                ],
                "target_deliverables": ["notes_lecture.json"]
            },
            {
                "name": "Condensé",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["condense"],
                "target_deliverables": ["CONDENSE.md"]
            },
            {
                "name": "Idées",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": [
                    "idees:animatrice", "idees:magicien", "idees:alliee", "idees:ingenieur", "idees:poete"
                ],
                "target_deliverables": ["idees_propositions.json"]
            },
            {
                "name": "Jugement",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": [
                    "juge:eblouissement", "juge:utilite", "juge:faisabilite"
                ],
                "target_deliverables": ["classement_podium.json"]
            },
            {
                "name": "Carnet",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["carnet", "contre-epreuve"],
                "target_deliverables": ["BETA_INSPIRATION.md"]
            }
        ]
    },
    {
        "id": "WF-07",
        "slug": "kami-ressources-createurs",
        "title": "Indexation & Relations Créateurs Techniques",
        "description": "Indexation et suivi des créateurs repérés dans les réels Instagram et gestion des ressources et tutoriels associés.",
        "historical_source": "01_workflows_scripts/kami-ressources-createurs-wf_a611d28e-aff.js",
        "phases": [
            {
                "name": "Ressources des créateurs",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["ressources-createurs"],
                "target_deliverables": ["createurs_repertoire.json"]
            }
        ]
    },
    {
        "id": "WF-08",
        "slug": "kami-ressources-messages",
        "title": "Analyse des Messages & Retours Utilisateurs",
        "description": "Traitement qualitatif des retours de veille, demandes de recruteurs et messages de la communauté pour alimenter le produit.",
        "historical_source": "01_workflows_scripts/kami-ressources-messages-wf_b7a1d352-86d.js",
        "phases": [
            {
                "name": "Ressources des messages",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["ressources-messages"],
                "target_deliverables": ["messages_analyse.json"]
            }
        ]
    },
    {
        "id": "WF-09",
        "slug": "kami-cartographie-anatomique",
        "title": "Cartographie Anatomique Multi-Fichiers (Session Historique)",
        "description": "Cartographie approfondie des trois pôles du site : Coque et navigation, Composants de veille, et Atelier de création / jeu pose-clé.",
        "historical_source": "02_sous_agents_et_journaux/wf_becc4818-1a1/",
        "phases": [
            {
                "name": "Cartographie",
                "model_tier": "high_reasoning",
                "gemini_model": "pro",
                "agents": ["carte:coque", "carte:veille", "carte:atelier"],
                "target_deliverables": ["carte_coque.md", "carte_veille.md", "carte_atelier.md"]
            }
        ]
    }
]

for wf in workflows_meta:
    slug = wf["slug"]
    
    # 1. JSON declarative schema
    json_path = os.path.join(wf_dir, f"{slug}.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(wf, f, indent=2, ensure_ascii=False)
        
    # 2. Markdown documentation
    md_path = os.path.join(wf_dir, f"{slug}.md")
    phases_table = "\n".join([
        f"| {i+1} | **{p['name']}** | `{p['gemini_model']}` ({p['model_tier']}) | `{', '.join(p['agents'][:4])}{'...' if len(p['agents']) > 4 else ''}` | `{', '.join(p['target_deliverables'])}` |"
        for i, p in enumerate(wf["phases"])
    ])
    
    with open(md_path, "w", encoding="utf-8") as f:
        f.write(f"""# 📜 Workflow Gemini Reconstruit : `{wf['title']}` (`{wf['id']}`)

## 1. Vue d'Ensemble
- **Identifiant Unique** : `{wf['id']}` (`{slug}`)
- **Description** : {wf['description']}
- **Source Historique** : `{wf['historical_source']}`

---

## 2. Graphe des Phases & Contrats de Livrables
| Phase | Nom de Phase | Modèle Gemini | Agents Mobilisés | Livrables Cibles |
| :---: | :--- | :--- | :--- | :--- |
{phases_table}

---

## 3. Règle de Préservation Non Négociable
- Le site original reste 100% inaltéré sans `?version=beta` dans l'URL.
- Le catalogue de 833 annonces demeure strictement protégé.
- Aucune commande git d'écriture automatique.
""")

    # 3. Python executable runner class
    py_path = os.path.join(wf_dir, f"{slug.replace('-', '_')}.py")
    py_content = f'''"""
Exécuteur opérationnel pour le workflow {wf['slug']} ({wf['id']}).
"""
import os
import json
from ..orchestrator.engine import UniversalOrchestrator
from ..orchestrator.state import MissionState

class WorkflowRunner:
    def __init__(self, orchestrator: UniversalOrchestrator):
        self.orchestrator = orchestrator
        self.meta = {json.dumps(wf, ensure_ascii=False, indent=2)}

    def run(self, mission_id: str = None) -> dict:
        mid = mission_id or f"run_{{self.meta['slug']}}"
        state_dir = os.path.join(self.orchestrator.bridge.scratchpad_dir, "missions")
        state = MissionState(mid, state_dir)
        print(f"\\n🏛️ Lancement du Workflow {{self.meta['title']}} ({{mid}})")
        
        deliverables = {{}}
        for phase in self.meta["phases"]:
            phase_name = phase["name"]
            tasks = []
            for agent_lbl in phase["agents"]:
                tasks.append({{
                    "agent_id": agent_lbl,
                    "prompt": f"Exécute ton rôle {{agent_lbl}} dans la phase {{phase_name}} pour {{self.meta['title']}}"
                }})
            phase_res = self.orchestrator.execute_phase(state, phase_name, tasks)
            deliverables[phase_name] = phase_res
            
        return {{
            "workflow": self.meta["slug"],
            "status": "success",
            "deliverables": deliverables,
            "budget": self.orchestrator.budget.get_summary()
        }}
'''
    with open(py_path, "w", encoding="utf-8") as f:
        f.write(py_content)

print(f"Generated 9 workflows in JSON, MD, and PY in {wf_dir}")
