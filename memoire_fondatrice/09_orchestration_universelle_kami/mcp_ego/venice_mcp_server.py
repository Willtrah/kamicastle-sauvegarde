#!/usr/bin/env python3
"""
Serveur MCP Stdio pour Venice AI (Système EGO / KAMI).
Protocole standard MCP JSON-RPC 2.0 (stdio) sans dépendances externes.
Fournit la recherche web non censurée, la génération de texte et l'exploration des modèles SOTA.
"""
import sys
import os
import json
import urllib.request
import urllib.error
from typing import Dict, Any, List

MCP_PROTOCOL_VERSION = "2024-11-05"
SERVER_NAME = "kami-ego-venice"
SERVER_VERSION = "1.0.0"

VENICE_API_BASE = os.getenv("VENICE_API_BASE", "https://api.venice.ai/api/v1")
VENICE_API_KEY = os.getenv("VENICE_API_KEY", "")

VENICE_TOOLS = [
    {
        "name": "venice_search",
        "description": "Recherche web souveraine et non censurée via Venice AI. Explore le web en temps réel sans filtrage idéologique.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Question ou sujet de recherche sur le web"
                },
                "model": {
                    "type": "string",
                    "description": "Modèle Venice à utiliser (ex: 'default', 'llama-3.3-70b', 'deepseek-r1-llama-70b')",
                    "default": "default"
                }
            },
            "required": ["query"]
        }
    },
    {
        "name": "venice_chat",
        "description": "Génération de texte et raisonnement avec les modèles hébergés sur Venice (Llama 3.3, DeepSeek, Qwen).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {
                    "type": "string",
                    "description": "Le prompt ou message envoyé au modèle"
                },
                "system_prompt": {
                    "type": "string",
                    "description": "Instructions système optionnelles (persona, contraintes KAMI/EAL)",
                    "default": "Tu es un agent d'élite du Sanctuaire KAMI guidé par le principe EGO."
                },
                "model": {
                    "type": "string",
                    "description": "Identifiant du modèle (ex: 'llama-3.3-70b', 'deepseek-r1-llama-70b')",
                    "default": "default"
                },
                "temperature": {
                    "type": "number",
                    "description": "Température de créativité (0.0 à 1.5)",
                    "default": 0.7
                }
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "venice_list_models",
        "description": "Lister tous les modèles actifs disponibles sur l'API Venice AI pour surveiller les nouveaux prétendants.",
        "inputSchema": {
            "type": "object",
            "properties": {}
        }
    },
    {
        "name": "venice_image_gen",
        "description": "Générer un visuel via les modèles d'images Venice (Flux, SDXL) pour la forge graphique de KAMI.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {
                    "type": "string",
                    "description": "Description visuelle de l'image à générer"
                },
                "model": {
                    "type": "string",
                    "description": "Modèle de diffusion (ex: 'flux-dev', 'flux-schnell', 'fluently-xl')",
                    "default": "flux-dev"
                },
                "width": {
                    "type": "integer",
                    "default": 1024
                },
                "height": {
                    "type": "integer",
                    "default": 1024
                }
            },
            "required": ["prompt"]
        }
    }
]

def make_venice_request(endpoint: str, payload: Dict[str, Any] = None, method: str = "POST") -> Dict[str, Any]:
    api_key = os.getenv("VENICE_API_KEY", VENICE_API_KEY)
    if not api_key:
        return {
            "warning": "VENICE_API_KEY non configurée dans l'environnement.",
            "instructions": "Veuillez définir la variable d'environnement VENICE_API_KEY avec votre clé obtenue sur https://venice.ai",
            "simulation": True,
            "endpoint": endpoint,
            "payload_preview": payload
        }
    
    url = f"{VENICE_API_BASE.rstrip('/')}/{endpoint.lstrip('/')}"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "User-Agent": "KAMI-EGO-MCP/1.0"
    }
    data = json.dumps(payload).encode("utf-8") if payload and method == "POST" else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_msg = e.read().decode("utf-8", errors="replace")
        return {"error": f"HTTP {e.code}: {e.reason}", "details": err_msg}
    except Exception as e:
        return {"error": f"Erreur réseau Venice: {str(e)}"}

def execute_tool(name: str, args: Dict[str, Any]) -> str:
    if name == "venice_search":
        query = args.get("query", "")
        model = args.get("model", "default")
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": "Tu es l'éclaireur web souverain de KAMI (Système EGO). Synthétise les informations web avec précision et citations."},
                {"role": "user", "content": query}
            ],
            "venice_parameters": {
                "include_venice_system_prompt": False,
                "enable_web_search": "on"
            }
        }
        res = make_venice_request("chat/completions", payload)
        if res.get("simulation"):
            return (
                f"ℹ️ [Venice Search - Mode Veille / Clé Requise]\n"
                f"Recherche demandée : « {query} »\n"
                f"{res['instructions']}\n"
                f"L'agent EGO exécutera cette requête en direct dès l'injection de VENICE_API_KEY."
            )
        if "error" in res:
            return f"❌ Erreur Venice Search: {res['error']}\nDétails: {res.get('details', '')}"
        
        choices = res.get("choices", [])
        if choices:
            return choices[0].get("message", {}).get("content", "Réponse vide de Venice.")
        return json.dumps(res, indent=2, ensure_ascii=False)

    elif name == "venice_chat":
        prompt = args.get("prompt", "")
        sys_prompt = args.get("system_prompt", "Tu es un agent d'élite du Sanctuaire KAMI guidé par le principe EGO.")
        model = args.get("model", "default")
        temp = args.get("temperature", 0.7)
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": sys_prompt},
                {"role": "user", "content": prompt}
            ],
            "temperature": temp
        }
        res = make_venice_request("chat/completions", payload)
        if res.get("simulation"):
            return (
                f"ℹ️ [Venice Chat - Mode Veille]\n"
                f"Prompt : « {prompt[:80]}... »\n"
                f"{res['instructions']}"
            )
        if "error" in res:
            return f"❌ Erreur Venice Chat: {res['error']}"
        choices = res.get("choices", [])
        if choices:
            return choices[0].get("message", {}).get("content", "")
        return json.dumps(res, indent=2, ensure_ascii=False)

    elif name == "venice_list_models":
        res = make_venice_request("models", method="GET")
        if res.get("simulation"):
            return (
                "ℹ️ [Venice Models - Modèles Majeurs Connus]\n"
                "• default (Routage dynamique souverain)\n"
                "• llama-3.3-70b (SOTA Open-Source généraliste & code)\n"
                "• deepseek-r1-llama-70b (Raisonnement avancé & mathématiques)\n"
                "• qwen-2.5-coder-32b (Ingénierie logicielle & refactoring)\n"
                "• flux-dev (Génération graphique photoréaliste)\n"
                "• dolphin-2.9.2-qwen2-72b (Raisonnement sans censure)\n"
                f"\n{res['instructions']}"
            )
        if "error" in res:
            return f"❌ Erreur Venice Models: {res['error']}"
        models = [m.get("id") for m in res.get("data", [])]
        return "📋 Modèles actifs sur Venice AI :\n" + "\n".join(f"  • {m}" for m in models)

    elif name == "venice_image_gen":
        prompt = args.get("prompt", "")
        model = args.get("model", "flux-dev")
        payload = {
            "model": model,
            "prompt": prompt,
            "width": args.get("width", 1024),
            "height": args.get("height", 1024)
        }
        res = make_venice_request("image/generate", payload)
        if res.get("simulation"):
            return (
                f"ℹ️ [Venice Image Gen - Mode Veille]\n"
                f"Prompt visuel : « {prompt} »\n"
                f"Modèle : {model}\n"
                f"{res['instructions']}"
            )
        if "error" in res:
            return f"❌ Erreur Venice Image Gen: {res['error']}"
        images = res.get("images", [])
        return f"🎨 Image générée avec succès ({len(images)} rendu(s)). Données reçues."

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
                "tools": VENICE_TOOLS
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
