---
name: antigravity-sdk-orchestration
description: Patrons officiels du Google Antigravity SDK (Python) extraits pour l'architecture de la Grande Bibliothèque (Mission 002) et l'orchestration multi-agents (Secteur 09).
provenance: TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip :: gemini_plugins/google-antigravity-sdk/skills/google-antigravity-sdk/ (SKILL.md, 19 exemples, 8 références)
---

# Patrons Google Antigravity SDK pour le Nexus

> [!NOTE]
> Ces patrons proviennent de la documentation officielle archivée dans `gemini_plugins/google-antigravity-sdk`. Ils servent de base architecturale pour la **Mission 002 (Grande Bibliothèque)** afin de traiter des lots de vidéos/documents sans perte de contexte ni dépassement de crédits.

## 1. API et configurations vérifiées dans l'archive
- **Modèles hébergés (Gemini avec `GEMINI_API_KEY`)** : `LocalAgentConfig(...)` avec `Agent(config)` asynchrone (`async with Agent(config) as agent:`).
- **Exécution locale hors-ligne (zéro coût API)** :
  - `LiteRTAgentConfig` : runtime Google embarqué (accélération GPU/NPU locale).
  - `LocalOpenAIAgentConfig` : passerelle vers serveurs locaux (Ollama, LM Studio).
- **Garde-fous de budget (`BudgetConfig`)** (`examples/getting_started/budget_limits.md`) :
  - Plafonds d'appels : `max_model_calls`, `max_tool_calls`.
  - Plafond tokens : `max_input_tokens`.
  - Inspection systématique du `StopReason` en fin de tour pour journaliser proprement un arrêt par quota/budget.
- **Compaction automatique (`CompactionConfig`)** (`examples/getting_started/compaction.md`) :
  - `token_threshold` : déclenche la synthèse des tours anciens tout en gardant les tours récents intacts verbatim. Indispensable pour les sessions d'indexation longues de la Grande Bibliothèque.
- **Sous-agents (`CapabilitiesConfig(enable_subagents=True)`)** (`examples/getting_started/subagents.md`) :
  - Délégation spécialisée (ex. : un sous-agent lecture/transcription, un sous-agent extraction code/shaders, un sous-agent validation/dédoublonnage).
- **Autres capacités documentées dans le plugin** : `multimodal.md` (analyse images/planches), `structured_output.md` (sortie JSON typée pour fiches d'ouvrages), `hooks.md`, `persistence.md`, `cancellation.md`, `safety_policies.md`.

## 2. Application directe à la Grande Bibliothèque (Mission 002)
1. **Tri local à coût zéro (`LiteRT` / `LocalOpenAI`)** : extraction métadonnées, découpage de planches, OCR préliminaire et dédoublonnage SHA-256.
2. **Analyse multimodale bornée (`LocalAgentConfig` + `BudgetConfig` + `structured_output`)** : analyse des planches temporelles/frames clés par lots de 5 à 10 vidéos avec checkpoint JSON sur disque après chaque lot.
3. **Compaction & reprise sans perte** : chaque lot met à jour un index versionné (`manifeste_*.json`) ; en cas de `StopReason` budget/quota, la reprise repart au dernier checkpoint validé.
