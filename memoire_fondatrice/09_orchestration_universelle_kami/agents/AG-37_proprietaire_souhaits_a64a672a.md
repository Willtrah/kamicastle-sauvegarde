# 🛡️ Agent Gemini Reconstruit : `proprietaire:souhaits` (`AG-37_proprietaire_souhaits_a64a672a`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-37_proprietaire_souhaits_a64a672a` (Index: #37)
- **Label Historique** : `proprietaire:souhaits` (Hash: `a64a672acd4754408`)
- **Archétype Fonctionnel** : `artisan_visuel`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Grande lecture`
- **Fichier Historique Source** : [`wf_6be35709-847_proprietaire_souhaits_a64a672a.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_proprietaire_souhaits_a64a672a.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `sonnet` | **`flash`** (Repli: `flash_lite`) |
| **Profil de Raisonnement** | SONNET high effort | `fast_execution` |
| **Outils Mobilisés** | `3 (Bash, Read, Write)` | `run_command, view_file, write_to_file` |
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
  "agent_id": "AG-37_proprietaire_souhaits_a64a672a",
  "model": "flash",
  "tools": ["run_command", "view_file", "write_to_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
