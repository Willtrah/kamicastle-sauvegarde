# 🛡️ Agent Gemini Reconstruit : `ressources-messages` (`AG-61_ressources-messages_a64c2aee`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-61_ressources-messages_a64c2aee` (Index: #61)
- **Label Historique** : `ressources-messages` (Hash: `a64c2aeea1ffede9d`)
- **Archétype Fonctionnel** : `artisan_visuel`
- **Workflow d'Origine** : `wf_b7a1d352-86d`
- **Phase Opérationnelle** : `Ressources des messages`
- **Fichier Historique Source** : [`wf_b7a1d352-86d_ressources-messages_a64c2aee.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_b7a1d352-86d_ressources-messages_a64c2aee.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `5 (Read, ToolSearch, WebFetch, WebSearch, Write)` | `view_file, lookup_skill, browse, google_search, write_to_file, run_command` |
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
  "agent_id": "AG-61_ressources-messages_a64c2aee",
  "model": "pro",
  "tools": ["view_file", "lookup_skill", "browse", "google_search", "write_to_file", "run_command"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
