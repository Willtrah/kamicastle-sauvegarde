# 🛡️ Agent Gemini Reconstruit : `higgsfield:revue` (`AG-09_higgsfield_revue_a358e351`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-09_higgsfield_revue_a358e351` (Index: #09)
- **Label Historique** : `higgsfield:revue` (Hash: `a358e351f518aa9a3`)
- **Archétype Fonctionnel** : `realisateur_ia_video`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Grande lecture`
- **Fichier Historique Source** : [`wf_6be35709-847_higgsfield_revue_a358e351.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_higgsfield_revue_a358e351.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `9 (Bash, Glob, Grep, PowerShell, Read, StructuredOutput, ToolSearch, Write, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__show_generations)` | `run_command, run_command (find/glob), run_command (rg), view_file, orchestrator_schema_validator, lookup_skill, write_to_file, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__show_generations` |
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
  "agent_id": "AG-09_higgsfield_revue_a358e351",
  "model": "pro",
  "tools": ["run_command", "run_command (find/glob)", "run_command (rg)", "view_file", "orchestrator_schema_validator", "lookup_skill", "write_to_file", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__show_generations"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
