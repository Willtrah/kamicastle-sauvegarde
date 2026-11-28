#!/usr/bin/env python3
"""
Serveur MCP Stdio pour Perplexity AI (Système EGO / KAMI).
Protocole standard MCP JSON-RPC 2.0 (stdio) sans dépendances externes.
Fournit la recherche web en temps réel avec citations et modèles de raisonnement (Sonar, Sonar Pro, Sonar Reasoning).
"""
import sys
import os
import json
import urllib.request
import urllib.error
from typing import Dict, Any, List

MCP_PROTOCOL_VERSION = "2024-11-05"
SERVER_NAME = "kami-ego-perplexity"
SERVER_VERSION = "1.0.0"

PERPLEXITY_API_URL = os.getenv("PERPLEXITY_API_URL", "https://api.perplexity.ai/chat/completions")
PERPLEXITY_API_KEY = os.getenv("PERPLEXITY_API_KEY", "")

PERPLEXITY_TOOLS = [
    {
        "name": "perplexity_search",
        "description": "Recherche web en temps réel ultra-fraîche avec citations directes via Perplexity Sonar. Idéal pour traquer les sorties de modèles IA et les benchmarks récents.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Requête de recherche ou question factuelle"
                },
                "search_recency_filter": {
                    "type": "string",
                    "enum": ["month", "week", "day", "hour"],
                    "description": "Filtre de fraîcheur temporelle des sources",
                    "default": "week"
                },
                "model": {
                    "type": "string",
                    "enum": ["sonar", "sonar-pro"],
                    "description": "Modèle Perplexity (sonar: rapide, sonar-pro: exploration approfondie)",
                    "default": "sonar"
                }
            },
            "required": ["query"]
        }
    },
    {
        "name": "perplexity_deep_research",
        "description": "Raisonnement approfondi avec chaîne de pensée (Chain of Thought) et recherche web live via Perplexity Sonar Reasoning.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "problem": {
                    "type": "string",
                    "description": "Problème complexe, analyse comparative de modèles IA ou défi architectural pour KAMI / EAL"
                },
                "system_context": {
                    "type": "string",
                    "description": "Contexte système ou prémisses architecturales",
                    "default": "Tu es l'analyste de haut vol du Sanctuaire KAMI (doctrine EGO). Fournis une analyse rigoureuse avec sources vérifiées."
                }
            },
            "required": ["problem"]
        }
    },
    {
        "name": "perplexity_benchmark_radar",
        "description": "Radar spécialisé pour comparer les scores récents des modèles d'IA (Claude, Gemini, OpenAI, DeepSeek, Kimi, Llama) sur les 5 piliers EGO.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "models_to_track": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "Liste des modèles à comparer (ex: ['Claude 3.7', 'Gemini 2.5 Pro', 'DeepSeek R1', 'Kimi k1.5'])",
                    "default": ["Claude 3.7 Sonnet", "Gemini 2.5 Pro", "DeepSeek R1", "GPT-4o", "Kimi k1.5"]
                },
                "pillar": {
                    "type": "string",
                    "enum": ["creativite", "reflexion", "longevite", "elitisme", "ego", "tous"],
                    "description": "Le pilier d'évaluation EGO ciblé",
                    "default": "tous"
                }
            }
        }
    }
]

def make_perplexity_request(payload: Dict[str, Any]) -> Dict[str, Any]:
    api_key = os.getenv("PERPLEXITY_API_KEY", PERPLEXITY_API_KEY)
    if not api_key:
        return {
            "warning": "PERPLEXITY_API_KEY non configurée dans l'environnement.",
            "instructions": "Veuillez définir la variable d'environnement PERPLEXITY_API_KEY avec votre clé obtenue sur https://perplexity.ai",
            "simulation": True,
            "payload_preview": payload
        }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "User-Agent": "KAMI-EGO-MCP/1.0"
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(PERPLEXITY_API_URL, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_msg = e.read().decode("utf-8", errors="replace")
        return {"error": f"HTTP {e.code}: {e.reason}", "details": err_msg}
    except Exception as e:
        return {"error": f"Erreur réseau Perplexity: {str(e)}"}

def execute_tool(name: str, args: Dict[str, Any]) -> str:
    if name == "perplexity_search":
        query = args.get("query", "")
        recency = args.get("search_recency_filter", "week")
        model = args.get("model", "sonar")
        payload = {
            "model": model,
            "messages": [
                {
                    "role": "system",
                    "content": "Tu es le radar de veille technologique pour le Sanctuaire KAMI. Réponds de façon concise, factuelle, avec citations claires."
                },
                {"role": "user", "content": query}
            ],
            "search_recency_filter": recency
        }
        res = make_perplexity_request(payload)
        if res.get("simulation"):
            return (
                f"ℹ️ [Perplexity Search - Mode Veille / Clé Requise]\n"
                f"Requête : « {query} » (filtre: {recency})\n"
                f"{res['instructions']}\n"
                f"L'agent EGO exécutera cette recherche avec citations live dès l'injection de PERPLEXITY_API_KEY."
            )
        if "error" in res:
            return f"❌ Erreur Perplexity Search: {res['error']}\nDétails: {res.get('details', '')}"

        choices = res.get("choices", [])
        citations = res.get("citations", [])
        content = choices[0].get("message", {}).get("content", "") if choices else "Pas de contenu."
        
        output = content
        if citations:
            output += "\n\n🔗 Sources et citations :\n" + "\n".join(f"  [{i+1}] {url}" for i, url in enumerate(citations))
        return output

    elif name == "perplexity_deep_research":
        problem = args.get("problem", "")
        sys_context = args.get("system_context", "")
        payload = {
            "model": "sonar-reasoning",
            "messages": [
                {"role": "system", "content": sys_context},
                {"role": "user", "content": problem}
            ]
        }
        res = make_perplexity_request(payload)
        if res.get("simulation"):
            return (
                f"ℹ️ [Perplexity Deep Research - Mode Veille]\n"
                f"Problème à analyser : « {problem[:90]}... »\n"
                f"{res['instructions']}"
            )
        if "error" in res:
            return f"❌ Erreur Perplexity Reasoning: {res['error']}"

        choices = res.get("choices", [])
        citations = res.get("citations", [])
        content = choices[0].get("message", {}).get("content", "") if choices else ""
        if citations:
            content += "\n\n📚 Références consultées :\n" + "\n".join(f"  • {c}" for c in citations)
        return content

    elif name == "perplexity_benchmark_radar":
        models = args.get("models_to_track", ["Claude 3.7", "Gemini 2.5 Pro", "DeepSeek R1", "GPT-4o"])
        pillar = args.get("pillar", "tous")
        models_str = ", ".join(models)
        prompt = (
            f"Fais un état des lieux ultra-récent des classements et benchmarks (LMSYS Arena, LiveCodeBench, SWE-bench) "
            f"pour ces modèles : {models_str}. Focus sur le pilier '{pillar}' (Créativité, Réflexion, Longévité, Élitisme, ÉGO). "
            f"Indique le modèle le plus dominant (TOP 1) du moment."
        )
        payload = {
            "model": "sonar-pro",
            "messages": [
                {"role": "system", "content": "Tu es le grand juge comparatif du Système EGO de KAMI."},
                {"role": "user", "content": prompt}
            ],
            "search_recency_filter": "week"
        }
        res = make_perplexity_request(payload)
        if res.get("simulation"):
            return (
                f"ℹ️ [Radar Benchmarks EGO - Mode Veille]\n"
                f"Modèles ciblés : {models_str}\n"
                f"Pilier : {pillar}\n"
                f"{res['instructions']}\n"
                "Exemple de hiérarchie théorique actuelle :\n"
                "• Réflexion : DeepSeek R1 / o3-mini / Gemini 2.5 Pro\n"
                "• Créativité : Claude 3.5/3.7 Sonnet / Fable\n"
                "• Longévité & Contexte : Gemini 2.5 Pro (1M - 2M tokens)\n"
                "• Élitisme & Code : Claude Sonnet / GPT-4o\n"
                "• ÉGO (Top 1 prétendu) : Élection en cours..."
            )
        if "error" in res:
            return f"❌ Erreur Benchmark Radar: {res['error']}"
        choices = res.get("choices", [])
        return choices[0].get("message", {}).get("content", "") if choices else ""

    return f"Outil inconnu : {name}"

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
        resp = {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "tools": PERPLEXITY_TOOLS
            }
        }
        send_response(resp)

    elif method == "tools/call":
        tool_name = params.get("name")
        tool_args = params.get("arguments", {})
        result_text = execute_tool(tool_name, tool_args)
        resp = {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "content": [
                    {
                        "type": "text",
                        "text": result_text
                    }
                ],
                "isError": False
            }
        }
        send_response(resp)

    else:
        if req_id is not None:
            resp = {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {
                    "code": -32601,
                    "message": f"Method '{method}' not found"
                }
            }
            send_response(resp)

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
