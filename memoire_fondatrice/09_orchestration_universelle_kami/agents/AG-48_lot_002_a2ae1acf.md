# 🛡️ Agent Gemini Reconstruit : `lot:002` (`AG-48_lot_002_a2ae1acf`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-48_lot_002_a2ae1acf` (Index: #48)
- **Label Historique** : `lot:002` (Hash: `a2ae1acf93fae96cf`)
- **Archétype Fonctionnel** : `extracteur_reels_ocr`
- **Workflow d'Origine** : `wf_b3e09533-133`
- **Phase Opérationnelle** : `Lecture des lots`
- **Fichier Historique Source** : [`wf_b3e09533-133_lot_002_a2ae1acf.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_b3e09533-133_lot_002_a2ae1acf.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `3 (Glob, Read, StructuredOutput)` | `run_command (find/glob), view_file, orchestrator_schema_validator, run_command` |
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
Renvoie lot = "002".
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-48_lot_002_a2ae1acf",
  "model": "pro",
  "tools": ["run_command (find/glob)", "view_file", "orchestrator_schema_validator", "run_command"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
