# 🛡️ Agent Gemini Reconstruit : `idees:magicien` (`AG-16_idees_magicien_a476b8fd`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-16_idees_magicien_a476b8fd` (Index: #16)
- **Label Historique** : `idees:magicien` (Hash: `a476b8fd6b5a0a839`)
- **Archétype Fonctionnel** : `inventeur_creatif`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Idées`
- **Fichier Historique Source** : [`wf_6be35709-847_idees_magicien_a476b8fd.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_idees_magicien_a476b8fd.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `4 (Glob, Grep, Read, StructuredOutput)` | `run_command (find/glob), run_command (rg), view_file, orchestrator_schema_validator, run_command` |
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
so.... bonne apétit ^^
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-16_idees_magicien_a476b8fd",
  "model": "pro",
  "tools": ["run_command (find/glob)", "run_command (rg)", "view_file", "orchestrator_schema_validator", "run_command"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
