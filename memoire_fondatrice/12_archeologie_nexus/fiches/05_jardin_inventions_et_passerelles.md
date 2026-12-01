# Fiche 05 — Jardin des Inventions Abandonnées & Passerelles Nexus

Conformément au **Livre Magique — L'évolution vivante de Kami** (`source/docs/LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md`, Chapitres V à XI), voici comment les découvertes de la Mission 003 nourrissent directement l'écosystème sans dupliquer les archives ni toucher à la production.

## 1. Graines pour le Jardin des Inventions Abandonnées (Chapitre VIII)
| Graine retrouvée | Auteur & Provenance | Raison de l'abandon / pause | Renaissance possible |
|---|---|---|---|
| **Horloge 24 i/s `CompteurStudio`** | GPT/Codex + Antigravity · `joanna-albert-site.bundle@cf9b776` (`Constellation.tsx` L30–62) | Remplacée lors du basculement de Constellation vers *Table Lumineuse* | Réutiliser pour les compteurs de la **Grande Bibliothèque** (ouvrages lus, techniques vérifiées, cadres 24 i/s). Déjà extraite et testée dans [`studio-motion-primitives.mjs`](../composants_reutilisables/studio-motion-primitives.mjs). |
| **Spotlight & Reflet Biseauté 1 px `useEclairageStudio`** | Astra / Codex · `joanna-albert-site.bundle@7a42f20` (`Constellation.tsx` L68–196) | Idem (`recette-eclairage-studio.mjs` resté orphelin dans `kamicastle-site/source/scripts/`) | Appliquer aux couvertures de livres sur les rayonnages 2D/3D de la **Grande Bibliothèque** et à l'établi de **Genesis IX**. |
| **Dopesheet interactive 24 i/s sur fiche d'offre** | `joanna-albert-site.bundle@1981c1c` (`constellation.css` L795–861) | Idem | Indicateur visuel filmique idéal pour les tutoriels d'animation 24 ips (Secteur 07) et le scoring *pose clé*. |
| **Carnet WebGL `RAFFINEMENTS_FUTURS.md`** | `SITE_JOANNA/07_COORDINATION/RAFFINEMENTS_FUTURS.md` | Mis en réserve par économie de crédits | Pistes *lentille gravitationnelle*, *étoiles filantes au clic*, *tilt-shift cosmique* -> candidats directs pour **Genesis IX (Chambre de l'impossible)**. |
| **Caméra déterministe `cinema-state.mjs`** | Codex (`KIT_SITES_PREMIUM` / `09_HERITAGE_CODEX_JAUNE`) | Issue du prototype vitrine JAUNE en pause | Base mathématique pure (sans marque JAUNE) pour les parcours de caméra et le dépliage `paper` dans la **Serre des plis / Bibliothèque 3D**. |
| **67 fiches studio `kami-*`** | `SITE_WEB_EN_LIGNE_DIST.zip/data/offres.json` (25 oct. 2026) | Disparues entre le build d'octobre et l'état `main` (99) / PR #120 (833) | Réévaluer pour enrichir les pages Carrières studios suivies (avec **Mission 001**, sans altérer les 833 offres PR #120). |
| **Langage `Zama` (Structs & Dictionnaires)** | `TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip` (`claude_config/plans/nested-singing-badger.md`) | Projet externe hors KAMI mis en pause | Référence hors KAMI uniquement ; ne pas mélanger avec la BÊTA. |

## 2. Passerelles concrètes vers les chantiers actifs

### A. Vers la Grande Bibliothèque (Mission 002 · Chapitre XI)
1. **Démonstration isolée vérifiée** : [`archeologie_studio_demo.html`](../demo_isolee/archeologie_studio_demo.html) incarne l'« Ouvrage Prototype #00 » (explication interactive des mécanismes de lumière spéculaire `mask-composite: exclude`, cadence 24 i/s et caméra cinématique, avec respect `prefers-reduced-motion`).
2. **Pipeline sécurisé d'ingestion** : [`audit_archives_securise.py`](../composants_reutilisables/audit_archives_securise.py) + [`antigravity-sdk-orchestration.md`](../skills_portables/antigravity-sdk-orchestration.md) fournissent la brique de base pour traiter des centaines de vidéos par lots (`BudgetConfig`, `CompactionConfig`, tri local `LiteRT` sans coût API, protection secrets/ZipSlip).
3. **Artisanat visuel des rayonnages** : [`create-remarkable-site-nexus.md`](../skills_portables/create-remarkable-site-nexus.md) + [`kami-direction-artistique.md`](../skills_portables/kami-direction-artistique.md).

### B. Vers Genesis IX (Chambre de l'impossible) & L'Évolution Vivante
- Les enveloppes `explode` et `paper` de [`evaluateCinemaCamera`](../composants_reutilisables/studio-motion-primitives.mjs) + les pistes de `RAFFINEMENTS_FUTURS.md` (gravité visuelle, particules réactives) s'assemblent directement comme briques de prototypage isolées pour la Chambre de l'impossible (Chapitre IX), sous réserve du budget GPU et du fallback mobile.

### C. Vers le Livre Magique & le Panthéon des Intelligences (Chapitre VI)
- L'archive `SITE_JOANNA/07_COORDINATION/` apporte la preuve historique réelle de la **coopération triangulaire précoce (16–18 oct. 2026)** entre **Manus AI**, **Codex (GPT-6 Astra)**, **Claude (Sonnet/Opus)** et **Antigravity (Gemini)**, ainsi que la naissance documentée de la **Banque de Charge Élite** (ancêtre direct de la doctrine EGO du Chapitre VI).
