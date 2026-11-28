# 🛡️ Agent Gemini Reconstruit : `carte:veille` (`AG-64_carte_veille_a06f6ce7`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-64_carte_veille_a06f6ce7` (Index: #64)
- **Label Historique** : `carte:veille` (Hash: `a06f6ce73c7efa94e`)
- **Archétype Fonctionnel** : `cartographe_code`
- **Workflow d'Origine** : `wf_becc4818-1a1`
- **Phase Opérationnelle** : `Cartographie`
- **Fichier Historique Source** : [`wf_becc4818-1a1_carte_veille_a06f6ce7.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_becc4818-1a1_carte_veille_a06f6ce7.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `4 (Bash, Read, StructuredOutput, Write)` | `run_command, view_file, orchestrator_schema_validator, write_to_file` |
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
  "agent_id": "AG-64_carte_veille_a06f6ce7",
  "model": "pro",
  "tools": ["run_command", "view_file", "orchestrator_schema_validator", "write_to_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
