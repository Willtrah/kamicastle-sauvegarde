# Secteur 15 — L'Explorateur H24 KAMI (Mission 004 · Édition Autonome H24)

> *Principe fondamental : **Addition de capacités (APIs existantes + Explorateur autonome H24)**, jamais substitution.*  
> *Chapitre XII du Livre Magique · Secteur 12 (Archéologie du Nexus).*

- **Branche de revue :** `google/mission-004-explorateur-h24` (issue de `feat/genesis-x-bureau-nexus`, Pull Request en mode **Draft** pour revue, zéro fusion ni déploiement automatique, zéro modification de `kamicastle-site/main` ni du catalogue 833).
- **Exploitation sans LLM :** 100 % Python 3.12 stdlib, **0 appel LLM**, **0 token payant**, exécution bornée par cycle (`~72–102 s`, `23,37 Mo` tracemalloc, `~61,5 Mo` RSS OS).

## Architecture additive
1. **[`decouverte_autonome.py`](./decouverte_autonome.py)** — Exploration progressive non manuelle :
   - Charge d'abord les `61` signatures/hôtes déjà câblés dans `kamicastle-site` (`veille.php`, `diffuseurs.php`) pour ne jamais dupliquer l'existant.
   - Fait tourner un curseur persistant sur `14` hubs européens et spécialisés (France, Irlande, Allemagne, Belgique, Espagne, Pays-Bas, Suède, Finlande, Danemark, Pologne, Magelis, RECA, AFJV, WorkWithIndies) et promeut automatiquement de nouveaux portails candidats sûrs (`respect robots.txt`).
   - Audite progressivement les sites studios avec file persistante + cooldown 7 jours, détecte pages carrières (par URL et texte d'ancre), balises JSON-LD `JobPosting`, flux RSS d'emploi vérifiés (`items >= 1`) et `12` familles d'ATS dont les endpoints européens (`api.eu.lever.co`, `boards-api.eu.greenhouse.io`, `personio.de/com`, `recruitee`, `teamtailor`, `ashby`, `smartrecruiters`).
2. **[`profil_scoring.py`](./profil_scoring.py)** — Scoring aligné sur le profil réel de Joanna *(zéro donnée personnelle/PII)* :
   - Barème déterministe sur 100 pts : `Spécialités (40)` + `Logiciels maîtrisés (25)` + `Localisation & Télétravail (15)` + `Contrat & Expérience ~2–3 ans (10)` + `Langues FR/EN (10)`.
   - Exclut faux amis (`UV Mapping`, `IC Layout`, `Menuisier Poseur`), ingénierie logicielle, 3D pure sans 2D/mapping, offres `US only` / hors Europe, `Stage`/`Alternance` et postes `Principal`/`Director`/`6+ ans`.
3. **[`explorateur.py`](./explorateur.py)** — Collecte multi-connecteurs (`Lever EU/US`, `Greenhouse`, `Personio XML`, `Recruitee`, `Ashby`, `Teamtailor/RSS`, `JSON-LD JobPosting`, `AFJV` FR, `WorkWithIndies`, `Jobicy`), dédoublonnage strict contre la baseline (`main` 99 + `PR #120` 833) et télémétrie CPU/RAM.
4. **[`agent_h24.py`](./agent_h24.py)** & **[`ops/explorateur-h24.yml`](./ops/explorateur-h24.yml)** — Orchestrateur permanent H24 (`--once` / `--daemon`) :
   - Verrou exclusif `fcntl.flock`, gestion `SIGINT`/`SIGTERM`, différentiel incrémental [`nouveautes_diff.json`](./nouveautes_diff.json) n'alertant que les offres/connecteurs réellement inédits, zéro candidature automatique.
   - Le modèle GitHub Actions est conservé dans `ops/` pour revue sans activation ni exécution automatique.

## Résultats réels mesurés (Cycles 1 à 4 vérifiés le 2026-12-01)
| Indicateur mesuré | Valeur vérifiée |
|---|---|
| Baseline préservée (`kamicastle-site`) | `99` (`main`) + `833` (`PR #120`), `850` URLs connues, `61` ATS/sources `veille.php` |
| Studios uniques audités (`Cycles 1 → 4`) | **`316`** studios européens audités (`554` restants en file pour les cycles H24 suivants) |
| Nouveaux connecteurs découverts et vérifiés (`hors veille.php`) | **`7`** (`afjv`, `workwithindies`, `lever:asobostudio`, `recruitee:focushomeinteractive`, `personio:bigpoint`, `recruitee:crazygames`, `rss:flega.be`) |
| Sources collectées/validées en Cycle 4 (`9/9` HTTP 200 + `robots.txt` OK) | **`9`** (`7` découvertes autonomes + `weworkremotely-design` + `jobicy-animation`) |
| Offres brutes inspectées (Cycle 4) | **`107`** (`96` filtrées : 89 hors spécialité, 3 hors métier, 2 3D pur, 1 hors Europe, 1 Stage) |
| Offres pertinentes alignées profil | **`11`** dont **`1`** déjà dans la baseline et **`10` offres inédites pertinentes** (`2` poses clés `>= 70`) |
| Coût & empreinte Cycle 4 (`0 LLM`) | **`0`** appel LLM · **`0,0 $`** · **`72,27 s`** · **`23,37 Mo`** tracemalloc (`61,5 Mo` RSS OS) |
| Tests unitaires hors-ligne ([`tests/test_explorateur.py`](./tests/test_explorateur.py)) | **`10/10 OK`** (`0,443 s`) |

## Fichiers livrés
- Modules exécutables Python H24 : [`decouverte_autonome.py`](./decouverte_autonome.py), [`profil_scoring.py`](./profil_scoring.py), [`explorateur.py`](./explorateur.py), [`agent_h24.py`](./agent_h24.py)
- Prospecteur équipé navigateur (Playwright Chromium, `robots.txt` + remontée jusqu'à la fiche d'origine) : [`prospecteur_navigateur.mjs`](./prospecteur_navigateur.mjs)
- Lot à valider & Journal d'audit du 08/12/2026 (`3` offres réelles inédites, `0` doublon sur `797 + 99`, `0` candidature envoyée) : [`lot_prospecteur_a_valider_20261208.json`](./lot_prospecteur_a_valider_20261208.json), [`journal_verification_20261208.json`](./journal_verification_20261208.json)
- Point de reprise complet, connecteurs permanents & circuit de publication additive : [`POINT_DE_REPRISE.md`](./POINT_DE_REPRISE.md)
- Modèle CI H24 (pour revue) : [`ops/explorateur-h24.yml`](./ops/explorateur-h24.yml)
- Rapports & état incrémental mesurés : [`rapport_mesure.json`](./rapport_mesure.json), [`offres_inedites.json`](./offres_inedites.json), [`connecteurs_decouverts.json`](./connecteurs_decouverts.json), [`decouvertes_registre.json`](./decouvertes_registre.json), [`etat_h24.json`](./etat_h24.json), [`nouveautes_diff.json`](./nouveautes_diff.json)
- Étude d'addition permanente : [`ETUDE_CONNECTEURS_PERMANENTS.md`](./ETUDE_CONNECTEURS_PERMANENTS.md)
