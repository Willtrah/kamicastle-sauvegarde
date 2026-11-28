# 🛡️ Agent Gemini Reconstruit : `juge:eblouissement` (`AG-19_juge_eblouissement_af22894d`)

## 1. Identité Fonctionnelle & Métadonnées
- **ID Matricule** : `AG-19_juge_eblouissement_af22894d` (Index: #19)
- **Label Historique** : `juge:eblouissement` (Hash: `af22894d52651e595`)
- **Archétype Fonctionnel** : `critique_arbitre`
- **Workflow d'Origine** : `wf_6be35709-847`
- **Phase Opérationnelle** : `Jugement`
- **Fichier Historique Source** : [`wf_6be35709-847_juge_eblouissement_af22894d.md`](../../08_heritage_claude_fable/03_instructions_agents/wf_6be35709-847_juge_eblouissement_af22894d.md)

---

## 2. Matrice d'Adaptation Claude ➔ Gemini
| Dimension | Héritage Claude Fable | Standard Google Antigravity / Gemini |
| :--- | :--- | :--- |
| **Modèle Recommandé** | `opus` | **`pro`** (Repli: `flash`) |
| **Profil de Raisonnement** | OPUS high effort | `high_reasoning` |
| **Outils Mobilisés** | `2 (Bash, StructuredOutput)` | `run_command, orchestrator_schema_validator, view_file` |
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
</pasted_content id="7a16">
```

---

## 5. Schéma d'Invocation Orchestrateur
```json
{
  "agent_id": "AG-19_juge_eblouissement_af22894d",
  "model": "pro",
  "tools": ["run_command", "orchestrator_schema_validator", "view_file"],
  "context_paths": [
    "/home/antigravity/Willtrah/kamicastle-site/source/docs/BETA_DIRECTION.md"
  ]
}
```
