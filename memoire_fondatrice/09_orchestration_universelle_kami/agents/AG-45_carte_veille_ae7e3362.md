# 🛡️ Agent Gemini Reconstruit : `carte:veille` (`AG-45_carte_veille_ae7e3362`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-45_carte_veille_ae7e3362` (Index: #45)
- **Label Historique** : `carte:veille` (Hash: `ae7e33626b7d987aa`)
- **Archétype Fonctionnel** : `cartographe_code`
- **Workflow d'Origine** : `wf_88ff0199-cd7`
- **Phase Opérationnelle** : `Cartographie`
- **Fichier Historique Source** : [`wf_88ff0199-cd7_carte_veille_ae7e3362.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_88ff0199-cd7_carte_veille_ae7e3362.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `3 (Bash, Grep, Read)` | `run_command, run_command (rg), view_file` |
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
GO
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-45_carte_veille_ae7e3362",
  "model": "pro",
  "tools": ["run_command", "run_command (rg)", "view_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
