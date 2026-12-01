# Fiche 02 — Build de Production d'Octobre & Catalogue (`SITE_WEB_EN_LIGNE_DIST.zip`)

## Provenance exacte
- **Branche source** : `backup/kami-joanna-2026-11-30` → `archives/SAUVEGARDE_KAMI_JOANNA_2026-11-30/SITE_WEB_EN_LIGNE_DIST.zip` (34 entrées, 3,69 Mo décompressés).
- **Horodatage** : build capturé le **25 octobre 2026** (`genereLe: 2026-10-25T21:45:00Z`, `veille.php` v1.4).

## Comparaison avec `kamicastle-site` (`main` et PR #120) et `verif/dist`
1. **Backend PHP (`veille/veille.php` et `planete/api.php`)** :
   - **Doublon antérieur (dépassé)** : `SITE_WEB_EN_LIGNE_DIST` embarque `veille.php` **v1.4** (`MAX_OFFRES = 200`, 2 services dans `SERVICES_VEILLE` : France Travail et Adzuna), alors que `kamicastle-site/main` est en **v1.5** (`MAX_OFFRES = 1000`, 8 sources + `historique.php`, `reprise.php`, `diffuseurs.php`, `controle_liens.php`) et que la branche `google/france-travail-protection` (`99a9253`) ajoute le garde-fou anti-chute et le test OAuth réel.
   - **Ne pas réinstaller** la v1.4 en production.
2. **Découverte majeure dans `data/offres.json` (166 offres)** :
   - `SITE_WEB_EN_LIGNE_DIST/data/offres.json` contient **166 offres** (`origine: "reelle"`), dont les **99** présentes sur `kamicastle-site/main` (`historique_initial.json`), **PLUS 67 offres `kami-*` absentes à la fois de `kamicastle-site/main` (99), de la PR #120 (`fix/retablissement-integral-catalogue-833`, 833 offres) et de `kamicastle-sauvegarde/verif/dist/data/offres.json` (833 offres)** !
   - Nature vérifiée de ces 67 fiches : fiches studio ciblées (Xilam, Miyu, Ellipse, Dandelooo, Folivari, Ankama, Bobby Pills, Cartoon Saloon, Goblin, Ubisoft Montpellier, Motion Twin, Moment Factory, Culturespaces, etc.) pointant vers leurs pages Carrières publiques (`urlOrigine`).
   - L'index métadonnées (zéro PII) est conservé dans [`offres_kami_dist_oct25_index.json`](./offres_kami_dist_oct25_index.json) pour étude par **Mission 001 (France Travail / réconciliation catalogue)**, en veillant à ne jamais écraser les 833 offres réelles de la PR #120 et à vérifier l'actualité des annonces avant usage.
3. **Bundles JS compilés** :
   - Contient les builds Rollup/Vite d'octobre (`planete-avancee-DA1NHhwe.js`, `three-igloo-DSiS3q4F.js`, `Assistante-luypAmtv.js`, `PlaneteKami--JsAPETl.js`). Doublons de build minifiés : les sources correspondantes existent déjà dans `kamicastle-site/source`.
