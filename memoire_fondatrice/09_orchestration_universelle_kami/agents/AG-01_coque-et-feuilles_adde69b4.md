# 🛡️ Agent Gemini Reconstruit : `coque-et-feuilles` (`AG-01_coque-et-feuilles_adde69b4`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-01_coque-et-feuilles_adde69b4` (Index: #01)
- **Label Historique** : `coque-et-feuilles` (Hash: `adde69b48b21e3f20`)
- **Archétype Fonctionnel** : `architecte_ui_css`
- **Workflow d'Origine** : `wf_09179514-cfe`
- **Phase Opérationnelle** : `Coque et feuilles`
- **Fichier Historique Source** : [`wf_09179514-cfe_coque-et-feuilles_adde69b4.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_09179514-cfe_coque-et-feuilles_adde69b4.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `8 (Bash, Edit, Grep, PowerShell, Read, StructuredOutput, Write, mcp__ccd_turn__update_plan)` | `run_command, replace_file_content, run_command (rg), view_file, orchestrator_schema_validator, write_to_file, adapter_mcp__ccd_turn__update_plan` |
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
Compte rendu : fichiers touches, ce qui a ete retire et pourquoi, chemins des captures finales, verifications lancees et leur resultat, limites connues.
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-01_coque-et-feuilles_adde69b4",
  "model": "pro",
  "tools": ["run_command", "replace_file_content", "run_command (rg)", "view_file", "orchestrator_schema_validator", "write_to_file", "adapter_mcp__ccd_turn__update_plan"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
