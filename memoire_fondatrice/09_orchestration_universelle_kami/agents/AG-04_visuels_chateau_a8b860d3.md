# 🛡️ Agent Gemini Reconstruit : `visuels:chateau` (`AG-04_visuels_chateau_a8b860d3`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-04_visuels_chateau_a8b860d3` (Index: #04)
- **Label Historique** : `visuels:chateau` (Hash: `a8b860d3790049457`)
- **Archétype Fonctionnel** : `artisan_visuel`
- **Workflow d'Origine** : `wf_4f65bef4-0f0`
- **Phase Opérationnelle** : `Fabrication`
- **Fichier Historique Source** : [`wf_4f65bef4-0f0_visuels_chateau_a8b860d3.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_4f65bef4-0f0_visuels_chateau_a8b860d3.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `4 (Glob, PowerShell, Read, Write)` | `run_command (find/glob), run_command, view_file, write_to_file` |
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
  "agent_id": "AG-04_visuels_chateau_a8b860d3",
  "model": "pro",
  "tools": ["run_command (find/glob)", "run_command", "view_file", "write_to_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
