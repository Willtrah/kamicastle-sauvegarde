# Architecture actuelle et base de travail

La branche de construction proposée part de `feat/genesis-vi-serre-des-plis@1475f7d3feb3632cfaa22db7830c5d9d060f34dd`. GitHub confirme que sa tête descend de la tête Fable avec dix commits supplémentaires. Quatre comparaisons successives donnent respectivement 4, 2, 2 et 2 commits d’avance et aucun de retard. La porte, la Galerie de Google et Renaissance ont d’autres ascendants.

## Filiation des PR

Les flèches suivent les bases déclarées des PR ouvertes au relevé. Les numéros sont des points d’entrée dans le tableau.

```mermaid
flowchart TD
  O["main du site"] --> F["90 · Château de Fable"]
  F --> K["106 · incarnations"]
  K --> I["108 · encre"]
  I --> G["112 · marées"]
  G --> S["115 · Serre et base proposée"]
  O --> A["117 · atelier 3D"]
  A --> L["121 · Galerie"]
  O --> P["105 · protection"]
  P --> D["107 · porte privée"]
  D --> T["118 · astrolabe"]
  T --> E["119 · Chambre d’Émeraude"]
```

La PR 89 vise la branche Fable mais sa propre tête contient le registre des médias sans la coque. Le Livre de la PR 122 vise une branche documentaire. Les PR 116 et 120 visent le catalogue sur `main`. Le diff de Renaissance (123) contient aussi des actifs Google et des données d’emploi. Pour intégrer un élément de ces lignées, sélectionner le module ou l’actif au SHA indiqué.

## Ce que fait l’application

| Entrée | Chaîne observée | Ce que Google peut raccorder |
| --- | --- | --- |
| Accueil | `App.tsx` lit `?version=beta` → charge la feuille et `AccueilChateau` → réglette de six portes, chiffres et filtres partagés. | Le panneau Observatoire accepte une invitation locale. Conserver les liens Offres, Atelier, Mur, Chambre et Pont-levis ainsi que le focus. |
| Représentation | L’accueil importe `ChateauOrbite`. Les 72 vues tournent au geste. Chargement, mouvement réduit ou échec reviennent au SVG `ChateauPapier`. Le module `Chateau3D` renvoie `null`. | Greffer l’exploration après un geste. Les dessins et les positions des six portes sont les repères de continuité. |
| Incarnations | `App` monte `Liaison` en BÊTA. Le noyau applique des décisions à sa cible via un pont. Les deux mémoires filtrent leur format et vieillissent séparément. | Le futur journal transmet un fait à un témoin autorisé, les habitants réagissent. Garder les conversations et l’emploi hors du journal du monde. |
| Marées et Serre | `scene.mjs` et `serre/entree.mjs` utilisent le même moteur. La Serre sépare état du monde, plan 2D et vue Three.js. | Un succès orbital peut fournir un pli visible depuis la réglette puis explorable. Le plan conserve le même objectif. |
| Galerie et Chambre | La Galerie lie les clips et `Parcours`. La Chambre lie `accords`, son projecteur et ses GLB. Les deux ont un DOM et un stockage propres. | Prendre les fonctions pures et les actifs utiles au SHA donné. Monter les rendus avec un cycle de vie commun. |
| Offres et privé | La vigie et le score restent fournis par l’application. La chambre personnelle de Joanna, la Chambre d’Émeraude jouable et le seuil PHP sont trois surfaces distinctes. | Aucun accomplissement ne conditionne l’accès aux outils. Une scène privée conserve l’autorisation serveur de sa destination. |

### Point de vigilance sur les offres

Le tableau `offres` contient 99 entrées dans `main` du site et 833 dans la PR 120. La PR 115 reprend le même blob que `main`. La copie mémoire [offres_833.json](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/catalogue_retabli/offres_833.json) et la PR 120 ont le même blob `c117d011135c3b50bcfd6cd7fad1cadf9bb8aefa`. L’étape de parité doit comparer les parcours sur la même fixture. La quantité en ligne reste à la charge du chantier d’exploitation.

## Ordres de passation qui orientent la construction

- [Consignes de la BÊTA](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/AGENTS.md), [MISSION_BETA.md](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/MISSION_BETA.md), [REPRISE_PC.md](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/REPRISE_PC.md), [PLAN_PARTAGE.md](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/PLAN_PARTAGE.md) et [CARNET_PROJET.md](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/CARNET_PROJET.md) donnent l’ordre de lecture, le rédacteur unique, les parcours métier et la recette groupée. [Direction artistique](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/source/docs/DIRECTION_ARTISTIQUE.md) fixe les usages du papier, du français, du mouvement et du tactile.
- [Passation design](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/docs/PASSATION_DESIGN_ASTRA.md), [Relais Codex–Antigravity](https://github.com/Willtrah/kamicastle-site/blob/c381f48bd2f62bc06e519cb5e1361804e93e49ce/source/docs/PASSATION_CODEX_ANTIGRAVITY.md) et [Ordres conservés](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/09_orchestration_universelle_kami/documentation/HERITAGE_ET_PASSATION_ASTRA_CODEX.md) relient l’atelier, les allures, le seuil et les priorités de Joanna. Les versions de service et les tests mentionnés y sont historiques.
- La mémoire principale porte les dernières sauvegardes Argon et Sonnet, après la charte de Joanna, l’inscription d’Antigravity et l’acte I de Renaissance. Les branches mémoire `docs/genesis-viii-coffre-passation@6e1eafc` et `docs/genesis-viii-index-portable@06b6d3b` conservent des index antérieurs. Pour les entrées du propriétaire, lire les deux textes du 28 novembre dans la PR 122, puis le grimoire du secteur mémoire.

## Révisions de référence

Les deux dépôts sont privés. Les SHA complets figent les emplacements pour les deux comptes Google ayant accès au projet. Les états de PR sont ceux de la consultation, pas une preuve de déploiement.

| Repère | Dépôt et branche | Révision | Base de PR |
| --- | --- | --- | --- |
| M | sauvegarde · `main` | [`aea3711db5cd0d0b3c201c4d469deeb15373d7ac`](https://github.com/Willtrah/kamicastle-sauvegarde/commit/aea3711db5cd0d0b3c201c4d469deeb15373d7ac) | branche principale |
| O | site · `main` | [`4c665667534bce4ef5b8ce6165f3861a8ae9cdd7`](https://github.com/Willtrah/kamicastle-site/commit/4c665667534bce4ef5b8ce6165f3861a8ae9cdd7) | branche principale |
| [89](https://github.com/Willtrah/kamicastle-site/pull/89) | site · `codex/beta-medias-20261112` | [`8a0fd18db6a978d29234e21ab9d56c908d85a1ae`](https://github.com/Willtrah/kamicastle-site/commit/8a0fd18db6a978d29234e21ab9d56c908d85a1ae) | `claude/beta-fable` |
| [90](https://github.com/Willtrah/kamicastle-site/pull/90) | site · `claude/beta-fable` | [`e08cd0db69492787fdc348d9375f0a8cda7e4217`](https://github.com/Willtrah/kamicastle-site/commit/e08cd0db69492787fdc348d9375f0a8cda7e4217) | `main` |
| [97](https://github.com/Willtrah/kamicastle-site/pull/97) | site · `concept/dark-kami-bible-20261115` | [`caf1e0b9570be145545638cea43314ccdf78c451`](https://github.com/Willtrah/kamicastle-site/commit/caf1e0b9570be145545638cea43314ccdf78c451) | `main` |
| [98](https://github.com/Willtrah/kamicastle-site/pull/98) | site · `docs/style-lab-2026-11-17` | [`4bf3bfc11423ddaa67aa961c27c1fa4d2a7c9aa2`](https://github.com/Willtrah/kamicastle-site/commit/4bf3bfc11423ddaa67aa961c27c1fa4d2a7c9aa2) | `main` |
| [99](https://github.com/Willtrah/kamicastle-site/pull/99) | site · `feat/planete-kami-voix-vivante-phase1` | [`c381f48bd2f62bc06e519cb5e1361804e93e49ce`](https://github.com/Willtrah/kamicastle-site/commit/c381f48bd2f62bc06e519cb5e1361804e93e49ce) | `main` |
| [100](https://github.com/Willtrah/kamicastle-site/pull/100) | site · `feat/dark-kami-black-flag` | [`f711243887bb303f854528484732499439dafd10`](https://github.com/Willtrah/kamicastle-site/commit/f711243887bb303f854528484732499439dafd10) | `feat/planete-kami-voix-vivante-phase1` |
| [101](https://github.com/Willtrah/kamicastle-site/pull/101) | site · `feat/soulseed-nexus-vivant` | [`92e2c933d08236a7de53af424441007ecb23998b`](https://github.com/Willtrah/kamicastle-site/commit/92e2c933d08236a7de53af424441007ecb23998b) | `feat/dark-kami-black-flag` |
| [102](https://github.com/Willtrah/kamicastle-site/pull/102) | site · `feat/soulseed-releve-verifiable` | [`e3a13d760fa0d72890148a8acbcecff1df6d893e`](https://github.com/Willtrah/kamicastle-site/commit/e3a13d760fa0d72890148a8acbcecff1df6d893e) | `feat/soulseed-nexus-vivant` |
| [104](https://github.com/Willtrah/kamicastle-site/pull/104) | site · `feat/genesis-table-de-montage` | [`13437df3d1b3b0c81a24b474f7123a2f68a99f91`](https://github.com/Willtrah/kamicastle-site/commit/13437df3d1b3b0c81a24b474f7123a2f68a99f91) | `main` |
| [105](https://github.com/Willtrah/kamicastle-site/pull/105) | site · `security/joanna-protection-review` | [`ee5e48909138f7160fa4d6be611cf3e93076e795`](https://github.com/Willtrah/kamicastle-site/commit/ee5e48909138f7160fa4d6be611cf3e93076e795) | `main` |
| [106](https://github.com/Willtrah/kamicastle-site/pull/106) | site · `feat/genesis-iii-kami-incarnes` | [`d3d0c7a0a55dcc18b00f9896df8b1603cd5161a6`](https://github.com/Willtrah/kamicastle-site/commit/d3d0c7a0a55dcc18b00f9896df8b1603cd5161a6) | `claude/beta-fable` |
| [107](https://github.com/Willtrah/kamicastle-site/pull/107) | site · `feat/genesis-iv-porte-du-chateau` | [`188216e0b9170f1567470cca2619988894efd87e`](https://github.com/Willtrah/kamicastle-site/commit/188216e0b9170f1567470cca2619988894efd87e) | `security/joanna-protection-review` |
| [108](https://github.com/Willtrah/kamicastle-site/pull/108) | site · `feat/dark-kami-epreuve-encre` | [`9dc21e0c6a35cc34f0cd953bedf07671a8d345b7`](https://github.com/Willtrah/kamicastle-site/commit/9dc21e0c6a35cc34f0cd953bedf07671a8d345b7) | `feat/genesis-iii-kami-incarnes` |
| [109](https://github.com/Willtrah/kamicastle-site/pull/109) | site · `ops/publication-domaine-kami` | [`41888ebdfeae644a33f76e292ad129a126993e12`](https://github.com/Willtrah/kamicastle-site/commit/41888ebdfeae644a33f76e292ad129a126993e12) | `main` |
| [112](https://github.com/Willtrah/kamicastle-site/pull/112) | site · `feat/genesis-v-observatoire-des-marees` | [`4797104b9f835708ff0083a34f311f48b3a0b0da`](https://github.com/Willtrah/kamicastle-site/commit/4797104b9f835708ff0083a34f311f48b3a0b0da) | `feat/dark-kami-epreuve-encre` |
| [114](https://github.com/Willtrah/kamicastle-site/pull/114) | site · `fix/genesis-v-publication-privee` | [`f953c2afedcf174d2247f6d0bffc84609b31e617`](https://github.com/Willtrah/kamicastle-site/commit/f953c2afedcf174d2247f6d0bffc84609b31e617) | `ops/publication-domaine-kami` |
| [115](https://github.com/Willtrah/kamicastle-site/pull/115) | site · `feat/genesis-vi-serre-des-plis` | [`1475f7d3feb3632cfaa22db7830c5d9d060f34dd`](https://github.com/Willtrah/kamicastle-site/commit/1475f7d3feb3632cfaa22db7830c5d9d060f34dd) | `feat/genesis-v-observatoire-des-marees` |
| [116](https://github.com/Willtrah/kamicastle-site/pull/116) | site · `fix/genesis-vii-catalogue` | [`ffca379e1e9dd48084d0cc1e5c33e371359c3ec4`](https://github.com/Willtrah/kamicastle-site/commit/ffca379e1e9dd48084d0cc1e5c33e371359c3ec4) | `main` |
| [117](https://github.com/Willtrah/kamicastle-site/pull/117) | site · `feat/atelier-3d-pipeline` | [`82d7299bd3597d67228c515bda8bc08800f81a6a`](https://github.com/Willtrah/kamicastle-site/commit/82d7299bd3597d67228c515bda8bc08800f81a6a) | `main` |
| [118](https://github.com/Willtrah/kamicastle-site/pull/118) | site · `feat/genesis-vii-seuil-astrolabe` | [`8e0db419fa90fcf163c0dfb67d1e224b24f64f77`](https://github.com/Willtrah/kamicastle-site/commit/8e0db419fa90fcf163c0dfb67d1e224b24f64f77) | `feat/genesis-iv-porte-du-chateau` |
| [119](https://github.com/Willtrah/kamicastle-site/pull/119) | site · `feat/genesis-viii-chambre-emeraude` | [`da0e7f7b4dddf89134a8beede62fc3d438a65167`](https://github.com/Willtrah/kamicastle-site/commit/da0e7f7b4dddf89134a8beede62fc3d438a65167) | `feat/genesis-vii-seuil-astrolabe` |
| [120](https://github.com/Willtrah/kamicastle-site/pull/120) | site · `fix/retablissement-integral-catalogue-833` | [`df9dc809a0d61f0dd8341b9f66c984ad2cd93f6c`](https://github.com/Willtrah/kamicastle-site/commit/df9dc809a0d61f0dd8341b9f66c984ad2cd93f6c) | `main` |
| [121](https://github.com/Willtrah/kamicastle-site/pull/121) | site · `feat/genesis-vii-galerie-des-allures` | [`8a613cb6636d913466e98a22da1df5d97821fd03`](https://github.com/Willtrah/kamicastle-site/commit/8a613cb6636d913466e98a22da1df5d97821fd03) | `feat/atelier-3d-pipeline` |
| [122](https://github.com/Willtrah/kamicastle-site/pull/122) | site · `docs/livre-magique-election-virtua-nexus` | [`da6591e2b822c8027644edeaa0f1879bf2eb0ba9`](https://github.com/Willtrah/kamicastle-site/commit/da6591e2b822c8027644edeaa0f1879bf2eb0ba9) | `docs/livre-magique-sauvegarde-20261125` |
| [123](https://github.com/Willtrah/kamicastle-site/pull/123) | site · `feat/renaissance-kami-original` | [`143cdf4c633a3e290ffff1f08450339f46422c1b`](https://github.com/Willtrah/kamicastle-site/commit/143cdf4c633a3e290ffff1f08450339f46422c1b) | `main` |
