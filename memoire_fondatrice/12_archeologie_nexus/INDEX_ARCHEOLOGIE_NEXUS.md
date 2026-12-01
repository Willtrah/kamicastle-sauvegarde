# Secteur 12 — Archéologie du Nexus (Mission 003)

- **Branche de livraison** : `google/mission-003-archeologie-nexus` (dérivée de `docs/livre-missions-google`, sans fusion ni modification de production).
- **Date de vérification** : 2026-12-01 · **Environnement** : Remote Cloud VM Linux (Ubuntu 24.04).
- **Périmètre** : exploitation en lecture seule et en espace isolé (`/tmp/archeologie_nexus`) des deux branches de sauvegarde du 30 novembre 2026 :
  - [`SAUVEGARDE_KAMI_JOANNA_2026-11-30`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/backup/kami-joanna-2026-11-30/archives/SAUVEGARDE_KAMI_JOANNA_2026-11-30)
  - [`discussions_antigravity_2026-11-30`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/backup/antigravity-discussions-2026-11-30/archives/discussions_antigravity_2026-11-30)

---

## Checkpoints par Lot & État de Vérification

| Lot | Objet | État | Preuves mesurées |
|---|---|---|---|
| **Lot 1 — Reconstitution & Sécurité** | Reconstitution ZIP 422 Mo, contrôle anti-ZipSlip, scan multi-couches (4 ZIP, 16 archives imbriquées, 2 bundles Git, 4 discussions) | **Vérifié** | SHA-256 = `ed2ee0159ad062f157d08b9eb4ae114116abc7b8197115da54b0f27a0e23fd0d` (`Match: True`), `Bad paths: 0`, 2 expositions actives détectées sans exposition de secret ([`AUDIT_SECURITE_ARCHEOLOGIE.md`](./AUDIT_SECURITE_ARCHEOLOGIE.md)). |
| **Lot 2 — Cartographie & Comparaison** | Diff SHA-256 complet vs `kamicastle-sauvegarde` (`source/`, `memoire_fondatrice/`, `verif/dist/`) et `kamicastle-site` (`main`, PR #120) | **Vérifié** | Fiches 01 à 05 + index structuré [`manifeste_archeologie_nexus.json`](./manifeste_archeologie_nexus.json) + 67 offres `kami-*` manquantes identifiées. |
| **Lot 3 — Capacités Réutilisables & Démo** | Extraction de 5 skills portables, 3 composants techniques et 1 démo HTML/ESM isolée (*Ouvrage Prototype #00*) | **Vérifié** | Tests unitaires Node OK (`UNIT_TESTS_OK`) + test navigateur Chrome Playwright sans erreur (`counter=166`, `stage_active=true`, `light_x=359.01px`, `glow_active=true`, `cinema.paper=1`) + test [`audit_archives_securise.py`](./composants_reutilisables/audit_archives_securise.py) OK. |
| **Lot 4 — Livrables & Registre** | Branche dédiée, index compact, mise à jour Livre des missions Google (`README.md`, `003_ARCHEOLOGIE_NEXUS.md`) | **Vérifié** | Aucun gros binaire dupliqué, zéro CV/PII, zéro secret, aucune fusion dans `main`. |

---

## Navigation Rapide

### Fiches d'Archéologie & Sécurité
- [`AUDIT_SECURITE_ARCHEOLOGIE.md`](./AUDIT_SECURITE_ARCHEOLOGIE.md) — Expositions OpenRouter & FTP `jaune.lol`, rotation SSL/FTP recommandée, faux positifs vérifiés, exclusions PII.
- [`fiches/01_bundles_git_et_sources_kami.md`](./fiches/01_bundles_git_et_sources_kami.md) — `SITE_JOANNA.bundle` (25 commits), `joanna-albert-site.bundle` (18 commits), `07_COORDINATION`, `08_HERITAGE_MANUS`, `09_HERITAGE_CODEX_JAUNE`.
- [`fiches/02_build_prod_octobre_et_offres.md`](./fiches/02_build_prod_octobre_et_offres.md) — `SITE_WEB_EN_LIGNE_DIST.zip` (`veille.php` v1.4 obsolète vs v1.5, et **67 offres studio `kami-*`** absentes de `main` et PR #120 -> [`offres_kami_dist_oct25_index.json`](./fiches/offres_kami_dist_oct25_index.json)).
- [`fiches/03_skills_et_configs_claude_gemini.md`](./fiches/03_skills_et_configs_claude_gemini.md) — `google-antigravity-sdk`, `modern-web-guidance-plugin`, 8 `gemini_skills`, `claude_config` / `Zama`.
- [`fiches/04_chronique_4_discussions.md`](./fiches/04_chronique_4_discussions.md) — `antigravity_c656acca.txt` (128k lignes, Oct 7 → Nov 2, Planète Vivante & Gaiko STT), `Sauvegarde antigravity.txt`, `codex_2026-10-27`, `script export`.
- [`fiches/05_jardin_inventions_et_passerelles.md`](./fiches/05_jardin_inventions_et_passerelles.md) — Graines pour le Jardin (Chap. VIII) + passerelles vers **Grande Bibliothèque (002)**, **Genesis IX** et **Livre Magique**.

### Arsenal Réutilisable (Prêt pour toutes les Intelligences)
- **Skills portables (assainis)** : [`skills_portables/README.md`](./skills_portables/README.md)
  - [`kami-direction-artistique.md`](./skills_portables/kami-direction-artistique.md)
  - [`create-remarkable-site-nexus.md`](./skills_portables/create-remarkable-site-nexus.md)
  - [`antigravity-sdk-orchestration.md`](./skills_portables/antigravity-sdk-orchestration.md)
  - [`economie-credits-et-zero-loss.md`](./skills_portables/economie-credits-et-zero-loss.md)
  - [`career-ops-et-collecte-ethique.md`](./skills_portables/career-ops-et-collecte-ethique.md)
- **Composants & Outils vérifiés** :
  - [`composants_reutilisables/studio-motion-primitives.mjs`](./composants_reutilisables/studio-motion-primitives.mjs) (horloge 24 i/s, spotlight volumétrique, caméra cinématique pure)
  - [`composants_reutilisables/studio-lighting-bevel.css`](./composants_reutilisables/studio-lighting-bevel.css) (reflet biseauté `mask-composite: exclude`, dopesheet 24 i/s)
  - [`composants_reutilisables/audit_archives_securise.py`](./composants_reutilisables/audit_archives_securise.py) (audit lecture seule pour Mission 002)
- **Démonstration isolée (hors production)** :
  - [`demo_isolee/archeologie_studio_demo.html`](./demo_isolee/archeologie_studio_demo.html) (*Ouvrage Prototype #00 — Mouvement 24 i/s & Lumière Volumétrique*)
  - [`demo_isolee/test_demo_et_primitives.mjs`](./demo_isolee/test_demo_et_primitives.mjs)

---

## Limites & Règles d'Usage
- Les captures PNG historiques (`06_CONTROLES/`, `POUR_JOANNA/`, `design/captures/`) et les gros binaires restent uniquement dans les branches `backup/*` pour éviter de gonfler davantage `.git`.
- Les 67 offres `kami-*` extraites en métadonnées datent du 25 octobre 2026 : vérifier la validité des liens studio avant réintégration éventuelle via Mission 001.
- Aucun secret, mot de passe ou CV n'est présent dans le Secteur 12.
