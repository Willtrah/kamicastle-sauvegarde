# 🛡️ Agent Gemini Reconstruit : `carnet` (`AG-06_carnet_a7b7649c`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-06_carnet_a7b7649c` (Index: #06)
- **Label Historique** : `carnet` (Hash: `a7b7649cb6b3194fc`)
- **Archétype Fonctionnel** : `synthetiseur_strategique`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Carnet`
- **Fichier Historique Source** : [`wf_6be35709-847_carnet_a7b7649c.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_carnet_a7b7649c.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `5 (Bash, Edit, Read, StructuredOutput, Write)` | `run_command, replace_file_content, view_file, orchestrator_schema_validator, write_to_file` |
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
</pasted_content id="7a16">
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-06_carnet_a7b7649c",
  "model": "pro",
  "tools": ["run_command", "replace_file_content", "view_file", "orchestrator_schema_validator", "write_to_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
