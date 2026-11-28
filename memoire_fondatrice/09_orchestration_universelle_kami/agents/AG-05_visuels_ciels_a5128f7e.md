# 🛡️ Agent Gemini Reconstruit : `visuels:ciels` (`AG-05_visuels_ciels_a5128f7e`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-05_visuels_ciels_a5128f7e` (Index: #05)
- **Label Historique** : `visuels:ciels` (Hash: `a5128f7ef199ba938`)
- **Archétype Fonctionnel** : `artisan_visuel`
- **Workflow d'Origine** : `wf_4f65bef4-0f0`
- **Phase Opérationnelle** : `Fabrication`
- **Fichier Historique Source** : [`wf_4f65bef4-0f0_visuels_ciels_a5128f7e.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_4f65bef4-0f0_visuels_ciels_a5128f7e.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `7 (Bash, Read, ToolSearch, Write, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__balance, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__generate_image, mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__models_explore)` | `run_command, view_file, lookup_skill, write_to_file, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__balance, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__generate_image, adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__models_explore` |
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
Réessayez
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-05_visuels_ciels_a5128f7e",
  "model": "pro",
  "tools": ["run_command", "view_file", "lookup_skill", "write_to_file", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__balance", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__generate_image", "adapter_mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__models_explore"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
