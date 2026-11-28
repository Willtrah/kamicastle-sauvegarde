# 🛡️ Agent Gemini Reconstruit : `higgsfield` (`AG-03_higgsfield_a3305768`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-03_higgsfield_a3305768` (Index: #03)
- **Label Historique** : `higgsfield` (Hash: `a3305768187fc7772`)
- **Archétype Fonctionnel** : `realisateur_ia_video`
- **Workflow d'Origine** : `wf_238e2d9f-24b`
- **Phase Opérationnelle** : `Production Higgsfield`
- **Fichier Historique Source** : [`wf_238e2d9f-24b_higgsfield_a3305768.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_238e2d9f-24b_higgsfield_a3305768.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `sonnet` | **`flash`** (Repli: `flash_lite`) |
| **Profil de Raisonnement** | SONNET high effort | `fast_execution` |
| **Outils Mobilisés** | `6 (Read, StructuredOutput, ToolSearch, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__balance, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__generate_image, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__models_explore)` | `view_file, orchestrator_schema_validator, lookup_skill, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__balance, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__generate_image, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__models_explore, run_command` |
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
oublie pas de renta  higgsfield on l'a illimité pour 3j
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-03_higgsfield_a3305768",
  "model": "flash",
  "tools": ["view_file", "orchestrator_schema_validator", "lookup_skill", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__balance", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__generate_image", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__models_explore", "run_command"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
