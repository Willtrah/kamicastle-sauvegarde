# 🌐 GUIDE D'INTÉGRATION MCP · VENICE AI & PERPLEXITY AI (SYSTÈME EGO)

> **« Un agent IA qui va se renseigner en permanence sur les derniers models d'IA et classement Benchmarks... Github, Venice, Perplexity... Plugin de recherche MCP »**  
> *(Extrait du Manuscrit Fondateur d'EGO — 28 novembre 2026)*

Ce guide détaille l'implémentation opérationnelle des serveurs MCP (Model Context Protocol) pour **Venice AI** et **Perplexity AI** au sein de l'architecture KAMI.

---

## 🏛️ Architecture MCP Déployée

Les serveurs sont construits en **Python standard pur (zéro dépendance externe)** et implémentent la spécification **MCP JSON-RPC 2.0 (stdio)** standard (version `2024-11-05`), garantissant une compatibilité totale avec Claude Code, Claude Desktop, Cursor, Antigravity et les orchestrateurs autonomes.

```mermaid
flowchart TD
    subgraph CLIENTS["💻 Environnements Clients MCP"]
        C1["Claude Code / Desktop"]
        C2["Google Antigravity / Gemini"]
        C3["kami-orchestrator CLI"]
    end

    subgraph MCP_EGO["⚡ Serveurs MCP EGO"]
        UNI["ego_unified_mcp_server.py (Point d'accès unifié)"]
        VEN["venice_mcp_server.py (Recherche souveraine non censurée)"]
        PPLX["perplexity_mcp_server.py (Recherche live avec citations)"]
    end

    subgraph APIS["🌐 Réseaux d'Intelligence Externes"]
        V_API["Venice AI API (Llama 3.3 · DeepSeek R1 · Flux)"]
        P_API["Perplexity AI API (Sonar · Sonar Pro · Sonar Reasoning)"]
    end

    CLIENTS --> UNI
    UNI --> VEN
    UNI --> PPLX
    VEN --> V_API
    PPLX --> P_API
```

---

## 🛠️ Outils Exposés par les Serveurs

### 1. Venice AI (`kami-ego-venice`)
- **`venice_search`** : Recherche web en temps réel sans filtrage moral ou idéologique.
- **`venice_chat`** : Inférence sur les modèles open-source de pointe (Llama 3.3 70B, DeepSeek R1, Qwen 2.5).
- **`venice_list_models`** : Exploration des modèles actifs sur la plateforme pour détecter l'arrivée de nouveaux prétendants.
- **`venice_image_gen`** : Génération d'images haute fidélité via Flux.

### 2. Perplexity AI (`kami-ego-perplexity`)
- **`perplexity_search`** : Recherche web temps réel avec citations d'URLs vérifiées et filtre de fraîcheur (`hour`, `day`, `week`, `month`).
- **`perplexity_deep_research`** : Raisonnement avec chaîne de pensée (*Sonar Reasoning*) pour les problèmes complexes d'EAL et de KAMI.
- **`perplexity_benchmark_radar`** : Comparateur automatique des benchmarks IA sur les 5 Piliers d'EGO.

### 3. Méta-Outil EGO (`kami-ego-unified`)
- **`ego_elect_champion`** : Analyse n'importe quelle mission et proclame le modèle « TOP 1 » élu parmi les 5 Piliers (Créativité, Réflexion, Longévité, Élitisme, ÉGO).

---

## ⚙️ Configuration & Activation

### 1. Définition des Clés d'API
Créez vos clés sur :
- **Venice AI** : [https://venice.ai/settings/api](https://venice.ai/settings/api)
- **Perplexity AI** : [https://www.perplexity.ai/settings/api](https://www.perplexity.ai/settings/api)

Exportez-les dans votre environnement ou terminal :
```bash
export VENICE_API_KEY="vnc_votre_cle_ici"
export PERPLEXITY_API_KEY="pplx-votre_cle_ici"
```
*(En l'absence de clé, les serveurs MCP basculent automatiquement en mode simulation/veille sans jamais planter).*

### 2. Intégration dans Claude Desktop / Cursor
Ajoutez le contenu de [`mcp_ego_config.json`](../configurations/mcp_ego_config.json) dans votre fichier de configuration MCP (`claude_desktop_config.json` ou réglages Cursor) :

```json
{
  "mcpServers": {
    "kami-ego-unified": {
      "command": "python3",
      "args": [
        "-m",
        "memoire_fondatrice.09_orchestration_universelle_kami.mcp_ego.ego_unified_mcp_server"
      ],
      "env": {
        "VENICE_API_KEY": "votre_cle_venice",
        "PERPLEXITY_API_KEY": "votre_cle_perplexity",
        "PYTHONPATH": "/home/antigravity/Willtrah/kamicastle-sauvegarde"
      }
    }
  }
}
```

### 3. Utilisation directe en Python dans KAMI
N'importe quel agent ou script de l'orchestrateur peut utiliser la vigie via le client direct :

```python
from memoire_fondatrice.09_orchestration_universelle_kami.mcp_ego.client import EgoIntelligenceClient

client = EgoIntelligenceClient()

# Élection du modèle TOP 1 pour une mission complexe
verdict = client.elect_champion("Concevoir l'origami dynamique de la Galerie des allures")
print(verdict)

# Recherche Perplexity avec citations fraîches
radar = client.perplexity_benchmark_radar(["Claude 3.7", "Gemini 2.5 Pro", "DeepSeek R1"])
print(radar)
```

---

## 🛡️ Sécurité & Résilience
1. **Zéro fuite d'identifiant** : Aucun jeton n'est gravé dans le code Git. Les clés sont lues dynamiquement depuis l'environnement système.
2. **Graceful Degradation** : Si le réseau est indisponible ou qu'une clé expire, le serveur renvoie un rapport d'état descriptif structuré sans interrompre le protocole MCP.
