# 🛡️ Agent Gemini Reconstruit : `ressources-createurs` (`AG-46_ressources-createurs_ac9de629`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-46_ressources-createurs_ac9de629` (Index: #46)
- **Label Historique** : `ressources-createurs` (Hash: `ac9de629f859e0b73`)
- **Archétype Fonctionnel** : `artisan_visuel`
- **Workflow d'Origine** : `wf_a611d28e-aff`
- **Phase Opérationnelle** : `Ressources des créateurs`
- **Fichier Historique Source** : [`wf_a611d28e-aff_ressources-createurs_ac9de629.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_a611d28e-aff_ressources-createurs_ac9de629.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `8 (Grep, PowerShell, Read, StructuredOutput, ToolSearch, WebFetch, WebSearch, Write)` | `run_command (rg), run_command, view_file, orchestrator_schema_validator, lookup_skill, browse, google_search, write_to_file` |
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
pour gagner du temps repère bien la liste de skill ou compétence qui t'intéresses retiens le nom de l'auteur regarde mes interactions avec lui tu pourras + facilement trouver ce que tu cherches
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-46_ressources-createurs_ac9de629",
  "model": "pro",
  "tools": ["run_command (rg)", "run_command", "view_file", "orchestrator_schema_validator", "lookup_skill", "browse", "google_search", "write_to_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
