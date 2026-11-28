"""
Interface en ligne de commande de l'Orchestrateur Universel Kami.
Usage:
    python3 -m memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.cli <action> [options]
"""
import sys
import os
import json
import argparse
from .engine import UniversalOrchestrator
from .planner import AgentPlanner

def main():
    parser = argparse.ArgumentParser(description="Orchestrateur Universel Kami — Antigravity / Gemini")
    subparsers = parser.add_subparsers(dest="command", help="Commandes disponibles")

    # list-agents
    subparsers.add_parser("list-agents", help="Lister les 64 agents reconstruits")

    # list-workflows
    subparsers.add_parser("list-workflows", help="Lister les 9 workflows opérationnels")

    # match
    match_parser = subparsers.add_parser("match", help="Trouver les agents idéaux pour une mission")
    match_parser.add_argument("mission", type=str, help="Prompt ou description de la mission")

    # run-workflow
    run_parser = subparsers.add_parser("run-workflow", help="Lancer un workflow complet")
    run_parser.add_argument("name", type=str, help="Nom du workflow (ex: kami-petit-dejeuner-royal)")

    args = parser.parse_args()

    orchestrator = UniversalOrchestrator()
    agents_dir = os.path.join(
        orchestrator.workspace_root,
        "Willtrah/kamicastle-sauvegarde/memoire_fondatrice/09_orchestration_universelle_kami/agents"
    )

    if args.command == "list-agents":
        print(f"\n👥 Inventaire des agents enregistrés ({len(orchestrator.agents_cache)} identifiants/labels) :")
        seen = set()
        for k, v in orchestrator.agents_cache.items():
            aid = v.get("id")
            if aid and aid not in seen:
                seen.add(aid)
                lbl = v.get("historical_label")
                arch = v.get("archetype")
                mod = v.get("gemini_operational", {}).get("model_primary")
                print(f"  • [{aid}] {lbl:25} | Archétype: {arch:22} | Modèle: {mod}")
        print(f"Total agents distincts : {len(seen)}\n")

    elif args.command == "list-workflows":
        workflows = [
            "kami-beta-construction",
            "kami-beta-atelier-des-visuels",
            "kami-beta-higgsfield",
            "kami-bibliotheque-reels",
            "kami-comprendre-le-site",
            "kami-petit-dejeuner-royal",
            "kami-ressources-createurs",
            "kami-ressources-messages",
            "kami-cartographie-anatomique"
        ]
        print(f"\n📜 Workflows opérationnels ({len(workflows)}) :")
        for i, wf in enumerate(workflows, 1):
            print(f"  {i}. {wf}")
        print("")

    elif args.command == "match":
        planner = AgentPlanner(agents_dir)
        matches = planner.match_agents_for_mission(args.mission)
        print(f"\n🎯 Sélection d'agents pour la mission : \"{args.mission}\" :")
        for m in matches:
            print(f"  ★ [{m['id']}] {m['historical_label']} ({m['archetype']}) -> Modèle {m['gemini_operational']['model_primary']}")
        print("")

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
