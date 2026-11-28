# 🛡️ Agent Gemini Reconstruit : `verif:1/6` (`AG-59_verif_1_6_a76ae7f6`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-59_verif_1_6_a76ae7f6` (Index: #59)
- **Label Historique** : `verif:1/6` (Hash: `a76ae7f61f484263c`)
- **Archétype Fonctionnel** : `auditeur_qualite`
- **Workflow d'Origine** : `wf_b3e09533-133`
- **Phase Opérationnelle** : `Verification`
- **Fichier Historique Source** : [`wf_b3e09533-133_verif_1_6_a76ae7f6.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_b3e09533-133_verif_1_6_a76ae7f6.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `3 (ToolSearch, WebFetch, WebSearch)` | `lookup_skill, browse, google_search, run_command, view_file` |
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
]
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-59_verif_1_6_a76ae7f6",
  "model": "pro",
  "tools": ["lookup_skill", "browse", "google_search", "run_command", "view_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
