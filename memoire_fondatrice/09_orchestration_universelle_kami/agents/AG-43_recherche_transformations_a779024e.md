# 🛡️ Agent Gemini Reconstruit : `recherche:transformations` (`AG-43_recherche_transformations_a779024e`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-43_recherche_transformations_a779024e` (Index: #43)
- **Label Historique** : `recherche:transformations` (Hash: `a779024e2acd64786`)
- **Archétype Fonctionnel** : `chercheur_web_metier`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Grande lecture`
- **Fichier Historique Source** : [`wf_6be35709-847_recherche_transformations_a779024e.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_recherche_transformations_a779024e.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `8 (Bash, Edit, Grep, StructuredOutput, ToolSearch, WebFetch, WebSearch, Write)` | `run_command, replace_file_content, run_command (rg), orchestrator_schema_validator, lookup_skill, browse, google_search, write_to_file, view_file` |
| **Environnement Système** | Windows (`C:\Users\SaidiFamily\...`) | Linux Ubuntu (`/home/antigravity/...`) |
| **Contrôle d'Exécution** | Harness Claude Code | Orchestrateur Universel Kami (`kami_orchestrator`) |

---

## 3. Garde-Fous & Permissions
- **Mode BÊTA Strict** : Toute modification sur le site Kami s'effectue sous le flag `?version=beta` (`data-kami-version="beta"`).
- **Intégrité de l'Original** : Aucun impact sur le catalogue de 833 annonces ou le DOM standard sans paramètre beta.
- **Git Sécurisé** : Lecture seule par défaut (`allow_git_write: false`). Aucun commit ni push direct sans arbitrage explicite.
- **Sobriété de Jetons** : Lectures ciblées AST/grep, pas de relecture exhaustive des fichiers géants sans index préalable.

---

## 4. Instructions Opérationnelles Adaptées pour Gemini

```text
On va dire que c'est on petit déjeuner royale avant que tu commences à construire ces châteaux divins.
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-43_recherche_transformations_a779024e",
  "model": "pro",
  "tools": ["run_command", "replace_file_content", "run_command (rg)", "orchestrator_schema_validator", "lookup_skill", "browse", "google_search", "write_to_file", "view_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
