# Fiche 03 — Skills, Plugins & Configs Claude / Gemini (`TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip`)

## Provenance exacte
- **Branche source** : `backup/kami-joanna-2026-11-30` → `archives/SAUVEGARDE_KAMI_JOANNA_2026-11-30/TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip` (644 entrées, 80,97 Mo décompressés).
- **Règle appliquée** : aucune installation aveugle de `claude_config/` ni exécution des snapshots bash/hooks. Extraction en fiches portables uniquement.

## Inventaire comparatif vs `memoire_fondatrice` (Secteurs 08, 09, 11)

### 1. Plugins Gemini / Antigravity (`gemini_plugins/`) — **Nouveauté majeure**
- **`google-antigravity-sdk/`** *(0 mention préalable dans `memoire_fondatrice` ni `kamicastle-site`)* :
  - `SKILL.md` + 19 exemples (`budget_limits.md`, `compaction.md`, `subagents.md`, `local_models.md`, `multimodal.md`, `structured_output.md`, `hooks.md`, `persistence.md`, `cancellation.md`) + 8 références (`agent_configuration.md`, `safety_policies.md`, `observability.md`, etc.).
  - **Usage immédiat** : socle technique pour **Mission 002 (Grande Bibliothèque)** → [`antigravity-sdk-orchestration.md`](../skills_portables/antigravity-sdk-orchestration.md).
- **`modern-web-guidance-plugin/`** : guide officiel Extensions Chrome MV3 (`side-panel.md`, `csp-sandbox.md`, `service-worker.md`, `content-scripts.md`, `prompt-api.md`) + guidance web moderne. Utile pour de futurs outils navigateur (ex. capture propre pour la Grande Bibliothèque ou Eruda/desktop).
- **`android-cli-plugin/`** : références tests & parcours Android (`interact.md`, `journeys.md`). Utile pour vérifier les parcours mobiles KAMI sur Android.

### 2. Skills Gemini (`gemini_skills/` & `gemini_agent_skills/`)
| Skill | Statut vs dépôts | Intérêt Nexus |
|---|---|---|
| `create-remarkable-site` | **Nouveauté texte** *(cité par nom dans `PROMPT_SUBLIMATION_CLAUDE.md`, absent de `memoire_fondatrice`)* | Direction artistique, storyboard, WebGL/GSAP. Fusionné avec `site-premium-reutilisable` dans [`create-remarkable-site-nexus.md`](../skills_portables/create-remarkable-site-nexus.md). |
| `web-scraping-guide` | **Nouveauté totale** *(0 mention dans les 2 dépôts)* | Patterns Playwright / Scrapy / interception XHR. Assaini en collecte éthique dans [`career-ops-et-collecte-ethique.md`](../skills_portables/career-ops-et-collecte-ethique.md). |
| `career-ops` | **Complémentaire** *(cité dans `11_heritage_argon`, absent de `kamicastle-site`)* | Grille A-H, détection ghost jobs (Bloc G), human-in-the-loop strict. Intégré dans [`career-ops-et-collecte-ethique.md`](../skills_portables/career-ops-et-collecte-ethique.md). |
| `prime-agent` | **Complémentaire** *(cité dans Secteur 08, guide d'installation récupéré)* | Architecture RLM + Continual Harness pour agents longs. |
| `agentic-academy-agents` | **Nouveauté** | Patterns orchestration multi-agents et outils MCP. |
| `ia-no-code-workflows`, `gestion-email-ia`, `agence-ia-boomers` | **Nouveauté (hors cœur KAMI)** | Guides n8n/Make, triage email Inbox Zero (sans envoi auto), prospection agence. |
| `lille-sublet-research` | **Hors périmètre / Perso** | Recherche logement personnel : conservé en référence archivée sans duplication. |

### 3. `CLAUDE.md` & `claude_config/` — **Audit, Hors-périmètre & Sécurité**
- `CLAUDE.md` (*ULTIMATE v3 proxy rules*) : règles génériques anti-hallucination et shell Windows/Bash.
- `claude_config/history.jsonl` & `claude_config/projects/` : trace d'anciens projets personnels externes à KAMI (`wraith`, `obfuscateur rust`, `Xeno`, `Zama`, `IronTap`).
  - **Graine technique notable (hors KAMI)** : `claude_config/plans/nested-singing-badger.md` (conception `struct` + `impl` + dictionnaires pour le langage custom **Zama** — projet en pause/abandonné externe).
- **Alerte sécurité critique** : clé OpenRouter (`sk-or-...a9`, `9f7cffceec`) présente dans `paste-cache/49e6b9868dc5fe84.txt` et 3 logs `.jsonl` → rotation requise (voir [`AUDIT_SECURITE_ARCHEOLOGIE.md`](../AUDIT_SECURITE_ARCHEOLOGIE.md)).
