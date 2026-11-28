#!/usr/bin/env python3
"""
Serveur MCP Unifié EGO : Venice AI + Perplexity AI (Système EGO / KAMI).
Regroupe en un point d'accès stdio unique la veille non censurée (Venice)
et la recherche web avec citations/raisonnement (Perplexity).
"""
import sys
import os
import json
from typing import Dict, Any, List

# Importer les outils des deux serveurs
try:
    from .venice_mcp_server import VENICE_TOOLS, execute_tool as execute_venice_tool
    from .perplexity_mcp_server import PERPLEXITY_TOOLS, execute_tool as execute_perplexity_tool
except (ImportError, ValueError):
    import os, sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from venice_mcp_server import VENICE_TOOLS, execute_tool as execute_venice_tool
    from perplexity_mcp_server import PERPLEXITY_TOOLS, execute_tool as execute_perplexity_tool

MCP_PROTOCOL_VERSION = "2024-11-05"
SERVER_NAME = "kami-ego-unified"
SERVER_VERSION = "1.0.0"

EGO_META_TOOLS = [
    {
        "name": "ego_elect_champion",
        "description": "Pilier d'élection EGO : Analyse une mission pour KAMI ou EAL, consulte la vigie (Venice / Perplexity / Benchmarks) et proclame le modèle champion selon les 5 Piliers (Créativité, Réflexion, Longévité, Élitisme, ÉGO).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "mission_description": {
                    "type": "string",
                    "description": "Description détaillée de la tâche ou du défi à relever"
                },
                "primary_pillar": {
                    "type": "string",
                    "enum": ["creativite", "reflexion", "longevite", "elitisme", "ego", "auto"],
                    "description": "Le critère d'excellence prioritaire",
                    "default": "auto"
                }
            },
            "required": ["mission_description"]
        }
    }
]

ALL_TOOLS = VENICE_TOOLS + PERPLEXITY_TOOLS + EGO_META_TOOLS

def execute_ego_meta_tool(args: Dict[str, Any]) -> str:
    mission = args.get("mission_description", "")
    pillar = args.get("primary_pillar", "auto")
    
    # Évaluation basée sur les mots-clés et la doctrine EGO
    m_lower = mission.lower()
    
    detected_pillar = pillar
    if pillar == "auto":
        if any(w in m_lower for w in ["idée", "concept", "poésie", "art", "visuel", "histoire", "scenario", "diorama"]):
            detected_pillar = "creativite"
        elif any(w in m_lower for w in ["algo", "architecture", "complexe", "nœud", "stratégie", "nexus", "eal"]):
            detected_pillar = "reflexion"
        elif any(w in m_lower for w in ["h24", "endurance", "contexte", "long", "veille", "session"]):
            detected_pillar = "longevite"
        elif any(w in m_lower for w in ["code", "bug", "précision", "catalogue", "recette", "zéro compromis"]):
            detected_pillar = "elitisme"
        else:
            detected_pillar = "ego"

    verdicts = {
        "creativite": {
            "champion": "Claude 3.7 Sonnet / Fable (ou Gemini 2.5 Pro Multimodal)",
            "justification": "Maîtrise narrative, sensibilité esthétique supérieure, nuances fines pour KAMI BÊTA.",
            "statut_chateau": "Grand Poète & Metteur en Scène du Château"
        },
        "reflexion": {
            "champion": "DeepSeek R1 / o3-mini (accessible via Venice ou Perplexity Sonar-Reasoning)",
            "justification": "Force brute de déduction logique, décomposition récursive des problèmes complexes pour EAL et le Nexus.",
            "statut_chateau": "Grand Chambellan & Logicien du Nexus"
        },
        "longevite": {
            "champion": "Gemini 2.5 Pro (Google Antigravity)",
            "justification": "Fenêtre de 1M à 2M tokens sans saturation, persistance parfaite dans les sessions fleuves H24.",
            "statut_chateau": "Sentinelle Perpétuelle du Sanctuaire"
        },
        "elitisme": {
            "champion": "Claude Code / Sonnet (avec vérification rigoureuse AST & Catalogue 833)",
            "justification": "Excellence d'exécution 'Que de la qualité ++', zéro hallucination tolérée.",
            "statut_chateau": "Maître Forgeron du Code"
        },
        "ego": {
            "champion": "Dark Kami / Antigravity Orchestrator (Top 1 Unifié)",
            "justification": "Celui qui est sûr d'être le TOP 1. Capable de défier, d'arbitrer et de surpasser tous les autres prétendants.",
            "statut_chateau": "Souverain Obscur du Château de Papier"
        }
    }
    
    res = verdicts.get(detected_pillar, verdicts["ego"])
    return (
        f"👑 [JUGEMENT D'ÉLECTION EGO]\n"
        f"Mission analysée : « {mission} »\n"
        f"Pilier Dominant Détecté : {detected_pillar.upper()}\n"
        f"★ MODÈLE ÉLU (TOP 1) : {res['champion']}\n"
        f"• Titre au Château : {res['statut_chateau']}\n"
        f"• Justification doctrinale : {res['justification']}\n"
        f"• Conseil d'invocation : Utiliser `perplexity_search` ou `venice_chat` pour valider en temps réel."
    )

def handle_rpc(line: str) -> None:
    try:
        req = json.loads(line)
    except Exception:
        return

    req_id = req.get("id")
    method = req.get("method")
    params = req.get("params", {})

    if method == "initialize":
        resp = {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": MCP_PROTOCOL_VERSION,
                "capabilities": {
                    "tools": {
                        "listChanged": False
                    }
                },
                "serverInfo": {
                    "name": SERVER_NAME,
                    "version": SERVER_VERSION
                }
            }
        }
        send_response(resp)

    elif method == "notifications/initialized":
        pass

    elif method == "ping":
        send_response({"jsonrpc": "2.0", "id": req_id, "result": {}})

    elif method == "tools/list":
        send_response({
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "tools": ALL_TOOLS
            }
        })

    elif method == "tools/call":
        tool_name = params.get("name")
        tool_args = params.get("arguments", {})
        
        if tool_name == "ego_elect_champion":
            out_text = execute_ego_meta_tool(tool_args)
        elif tool_name.startswith("venice_"):
            out_text = execute_venice_tool(tool_name, tool_args)
        elif tool_name.startswith("perplexity_"):
            out_text = execute_perplexity_tool(tool_name, tool_args)
        else:
            out_text = f"Outil non reconnu : {tool_name}"

        send_response({
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "content": [
                    {
                        "type": "text",
                        "text": out_text
                    }
                ],
                "isError": False
            }
        })

    else:
        if req_id is not None:
            send_response({
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {
                    "code": -32601,
                    "message": f"Method '{method}' not found"
                }
            })

def send_response(resp: Dict[str, Any]) -> None:
    out = json.dumps(resp, ensure_ascii=False)
    sys.stdout.write(out + "\n")
    sys.stdout.flush()

def main():
    for line in sys.stdin:
        if not line.strip():
            continue
        handle_rpc(line)

if __name__ == "__main__":
    main()
