# Fiche 01 — Bundles Git & Sources Studio (`SITE_JOANNA` / `joanna-albert-site`)

## Provenance exacte
- **Branche source** : `backup/kami-joanna-2026-11-30` (`archives/SAUVEGARDE_KAMI_JOANNA_2026-11-30/`)
- **Objets inspectés** :
  - `SITE_JOANNA.bundle` : branche `master`, **25 commits** (`d7e0a9e` → `5168146`)
  - `joanna-albert-site.bundle` : branches `main` (**18 commits**, `fe88af8` → `a992416`) et `worktree-agent-af22400e`
  - `KAMI_STUDIO_SOURCE_COMPLETE.zip` reconstitué : 6 999 entrées, 719,41 Mo décompressés (`SITE_JOANNA/` + `joanna-albert-site/`). Contient 16 archives imbriquées (historiques Manus et Jaune).
  - `JOANNA_APP_CODE_LEGER.zip` : 6 144 entrées, 342,37 Mo décompressés. Sur-ensemble strict de `KAMI_STUDIO_SOURCE_COMPLETE/joanna-albert-site/` : 11 fichiers en plus (dont `PROMPT_SUBLIMATION_CLAUDE.md`, `scripts/apercu-showcase-joanna.mjs`, `.mcp.json`, `.idea/*`) et 2 fichiers plus avancés (`client/src/constellation/Constellation.tsx` et `constellation.css`, correspondant à `1b1af98`).

## Comparaison SHA-256 avec `kamicastle-site` et `kamicastle-sauvegarde`
- **`joanna-albert-site/`** : sur 5 487 fichiers (hors `node_modules/.git`), **1 712** ont un SHA-256 déjà présent dans `kamicastle-site/source` ou `kamicastle-sauvegarde` (`Ciel.ts`, `recette-eclairage-studio.mjs`, `recette-motion-studio.mjs`…). **3 775** sont inédits (dont 3 569 artefacts `tmp/` de logs/captures, 88 dans `reference/sofiene-job`, 70 dans `design/`, 8 dans `PROMPTS/00..05`, `.agents/skills/kami-direction-artistique/SKILL.md`, et les versions Studio Dashboard de `Constellation.tsx` / `constellation.css`).
- **`SITE_JOANNA/`** : sur 1 103 fichiers, **997** ont un SHA-256 inédit :
  - `07_COORDINATION/` (`BANQUE_CHARGE_ELITE.md`, `SALVE_SUBLIMATION_ESTHETIQUE.md`, `RAFFINEMENTS_FUTURS.md`, `DECISIONS.md`, `ETAT_ACTUEL.md`, `HERITAGE_EXISTANT.md`, `TACHES.md`, `JOURNAL.md`, `LIVRAISONS.md`, `MANIFEST_PARTAGE_MANUS_20261016.md`).
  - `06_CONTROLES/` (rapports et captures JOA-008, JOA-009, JOA-012 Relais 1 & 2, transmissions Manus & Codex Jaune).
  - `08_HERITAGE_MANUS/20261016_1425/` (`DOSSIER_TECHNIQUE_ET_CHOIX.md`, `PASSERELLE_JAUNE_VERS_JOANNA.md`, outils `preparer_heritage.py` / `finaliser_heritage.py`).
  - `09_HERITAGE_CODEX_JAUNE/20261016_1447/` (`UTILISER_POUR_JOANNA_SANS_COPIER.md`, `DOSSIER_TECHNIQUE_ET_CHOIX.md`, `kit_sites_premium/`).

## Trésors classés
| Élément | Statut | Détail & Réutilisation |
|---|---|---|
| `CompteurStudio` (`joanna-albert-site.bundle@cf9b776`, L30–62) | **Création abandonnée / Réutilisable** | Horloge finie 24 i/s smoothstep, zéro boucle au repos, `aria-label` invariant. Remplacée sur `kamicastle-site` lors du passage à *Table Lumineuse*. Extraite dans [`studio-motion-primitives.mjs`](../composants_reutilisables/studio-motion-primitives.mjs). |
| `useEclairageStudio` (`joanna-albert-site.bundle@7a42f20`, L68–196) + `.card-light-glow` | **Création abandonnée / Réutilisable** | Spotlight volumétrique + reflet biseauté 1 px via `mask-composite: exclude`, friction 0.10 à 60 Hz, cache `DOMRect`, auto-désactivé tactile / `reduced-motion`. Extraite dans [`studio-motion-primitives.mjs`](../composants_reutilisables/studio-motion-primitives.mjs) et [`studio-lighting-bevel.css`](../composants_reutilisables/studio-lighting-bevel.css). |
| `cinema-state.mjs` (`SITE_JOANNA/09_HERITAGE_CODEX_JAUNE/.../kit_sites_premium`) | **Nouveauté / Réutilisable** | Évaluateur pur déterministe de caméra 3D + enveloppes `explode` et `paper`. Directement applicable à **Genesis IX / Serre des plis / Grande Bibliothèque 3D**. |
| `.agents/skills/kami-direction-artistique/SKILL.md` | **Nouveauté (manquant)** | Référencé dans `kamicastle-site/source/docs/SKILLS_EXTERNES.md` mais absent du dépôt ; restauré dans [`kami-direction-artistique.md`](../skills_portables/kami-direction-artistique.md). |
| `SITE_JOANNA/07_COORDINATION/*` (`BANQUE_CHARGE_ELITE`, `SALVE`, `RAFFINEMENTS_FUTURS`) | **Nouveauté / Méthodologie** | Stratégie anti-gaspillage de crédits multi-modèles et carnet d'idées WebGL (lentille gravitationnelle, tilt-shift cosmique). |
| `09_HERITAGE_CODEX_JAUNE` assets marque JAUNE (`vêtements`, `commerce.mjs`, photos produit) | **Doublon / Hors-périmètre** | Strictement interdit de copie dans Joanna selon `UTILISER_POUR_JOANNA_SANS_COPIER.md` et D-002. |
