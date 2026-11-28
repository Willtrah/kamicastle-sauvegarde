# 🛡️ Agent Gemini Reconstruit : `lot:012` (`AG-36_lot_012_a49da6fc`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-36_lot_012_a49da6fc` (Index: #36)
- **Label Historique** : `lot:012` (Hash: `a49da6fcea8d7c8b8`)
- **Archétype Fonctionnel** : `extracteur_reels_ocr`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Grande lecture`
- **Fichier Historique Source** : [`wf_6be35709-847_lot_012_a49da6fc.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_lot_012_a49da6fc.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `sonnet` | **`flash`** (Repli: `flash_lite`) |
| **Profil de Raisonnement** | SONNET high effort | `fast_execution` |
| **Outils Mobilisés** | `3 (Bash, Read, StructuredOutput)` | `run_command, view_file, orchestrator_schema_validator` |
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
  "agent_id": "AG-36_lot_012_a49da6fc",
  "model": "flash",
  "tools": ["run_command", "view_file", "orchestrator_schema_validator"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
