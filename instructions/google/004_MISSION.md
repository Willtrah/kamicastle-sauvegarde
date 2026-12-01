# 004 — Explorateur H24 (Addition API + Agent)

<!-- nexus:mission:v1 -->
```json
{
  "id": "004",
  "title": "Explorateur H24 (Addition API + Agent)",
  "priority": "P1",
  "scope": "Additionner un agent Explorateur H24 aux API existantes (sans jamais les remplacer), decouvrir de nouvelles sources respectant leurs conditions d acces, etudier leur passage en connecteurs permanents et mesurer l apport net en offres inedites.",
  "instructions": [
    "Preserver integralement veille.php, diffuseurs.php, France Travail (001) et le catalogue 833 (PR #120). L agent est une capacite additionnelle et complementaire.",
    "Suivre le pacte Chapitre XII (L Explorateur et le Gardien) et les skills Mission 003 : decouvrir des sources inconnues, auditer robots.txt et conditions d acces, sans contournement anti-bot.",
    "Etudier la promotion des sources decouvertes en connecteurs permanents et mesurer precisement les offres inedites et pertinentes apportees en plus de la baseline (99 + 833). Aucune candidature automatique ni push sur main."
  ],
  "resources": [
    "flux"
  ],
  "next": "Relire le prototype sur google/mission-004-explorateur-h24 et valider les connecteurs candidats avant integration additive.",
  "team": "Google Antigravity",
  "assignee": "Antigravity",
  "branch": "google/mission-004-explorateur-h24",
  "request": "8bb5622809e9b19b5d3623f704c24c7bd6478da1f4b819d4199594dcf752e0bc"
}
```
<!-- /nexus -->


<!-- nexus:event:v1 -->
```json
{
  "schema": 1,
  "kind": "update",
  "id": "004",
  "expected": "a24cc558084380774dea8d817372c46d82b7743060b02b8c9d56f89d255ef496",
  "basis": "84be8f4c708a62db661c66c9c8c5a948884fa88b285e0acdc27ccf40d6a423ce",
  "previous": null,
  "request": "0e8fc76588be5b0c3084e8e3bfcddc9d42aed670e0006ebeb8fb4fe876b885ad",
  "status": "en_cours",
  "actor": "Antigravity",
  "environment": "Antigravity Remote Cloud Linux Ubuntu 24.04",
  "assignee": "Antigravity",
  "next": "Valider avec le proprietaire les 5 connecteurs candidats (WorkWithIndies, Greenhouse, Jobicy) pour addition dans kamicastle-site, et raccorder optionnellement le collecteur H24 dans Willtrah/ai-agent ou cron.",
  "result": "Prototype Explorateur H24 livre (explorateur.py + test_explorateur.py 4/4 OK + ETUDE_CONNECTEURS_PERMANENTS.md). Mesure live vs baseline (main 99 + PR #120 833, 850 URLs) : 7 sources auditees, 5 connecteurs candidats valides (2 bloques par robots.txt respectes), 615 offres inspectees, 14 offres inedites et pertinentes (workwithindies: 7, greenhouse-riotgames: 4, greenhouse-epicgames: 3).",
  "blocker": null,
  "handoff": "Proprietaire",
  "proofs": [
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/97d9efc24ce66bab82f096aea2ff3ec9dad9db38/memoire_fondatrice/15_explorateur_h24_kami/explorateur.py",
      "kind": "blob",
      "sha": "97d9efc24ce66bab82f096aea2ff3ec9dad9db38"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/97d9efc24ce66bab82f096aea2ff3ec9dad9db38/memoire_fondatrice/15_explorateur_h24_kami/rapport_mesure.json",
      "kind": "blob",
      "sha": "97d9efc24ce66bab82f096aea2ff3ec9dad9db38"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/97d9efc24ce66bab82f096aea2ff3ec9dad9db38/memoire_fondatrice/15_explorateur_h24_kami/ETUDE_CONNECTEURS_PERMANENTS.md",
      "kind": "blob",
      "sha": "97d9efc24ce66bab82f096aea2ff3ec9dad9db38"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/commit/97d9efc24ce66bab82f096aea2ff3ec9dad9db38",
      "kind": "commit",
      "sha": "97d9efc24ce66bab82f096aea2ff3ec9dad9db38"
    }
  ],
  "branch": {
    "repo": "Willtrah/kamicastle-sauvegarde",
    "branch": "google/mission-004-explorateur-h24",
    "sha": "97d9efc24ce66bab82f096aea2ff3ec9dad9db38"
  },
  "at": "2026-12-01T21:44:37+00:00"
}
```
<!-- /nexus -->


<!-- nexus:event:v1 -->
```json
{
  "schema": 1,
  "kind": "update",
  "id": "004",
  "expected": "04c0a2e9d2e43a52b64f94877ef730d28ffa03572d549b33cb4ae86e63ea862a",
  "basis": "84be8f4c708a62db661c66c9c8c5a948884fa88b285e0acdc27ccf40d6a423ce",
  "previous": "b7416ac16c261aa34baa27d030560cef80910b4194f83305b0a15bdc367a6d42",
  "request": "cf997c9b62cfcf73769f1a0abd139f6b7267755533d390e57bdfebbd1031b81c",
  "status": "en_cours",
  "actor": "Antigravity",
  "environment": "Antigravity Remote Cloud Linux Ubuntu 24.04",
  "assignee": "Antigravity",
  "next": "Relire la Pull Request en mode Draft sur google/mission-004-explorateur-h24 puis valider l addition progressive dans kamicastle-site (AFJV, WorkWithIndies, Lever EU, Personio, Recruitee) et l activation eventuelle du workflow H24.",
  "result": "Decouverte autonome H24 sans LLM livree (decouverte_autonome.py, profil_scoring.py, explorateur.py, agent_h24.py, ops/explorateur-h24.yml, tests 10/10 OK). Cycles 1-4 : 316 studios europeens audites (554 en file), 7 connecteurs autonomes verifies hors veille.php (AFJV, WorkWithIndies, Lever EU Asobo, Recruitee Focus et CrazyGames, Personio Bigpoint, RSS FLEGA), 10 offres inedites pertinentes (dont 2 poses cles \u003e= 70) en addition de la baseline (99 + 833). Cycle 4 : 0 appel LLM, 72.27 s, 23.37 Mo tracemalloc / 61.5 Mo RSS.",
  "blocker": null,
  "handoff": "Proprietaire",
  "proofs": [
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/0885e29d6fee5e464099f8c9d8eecb8bd29eb57d/memoire_fondatrice/15_explorateur_h24_kami/decouverte_autonome.py",
      "kind": "blob",
      "sha": "0885e29d6fee5e464099f8c9d8eecb8bd29eb57d"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/0885e29d6fee5e464099f8c9d8eecb8bd29eb57d/memoire_fondatrice/15_explorateur_h24_kami/profil_scoring.py",
      "kind": "blob",
      "sha": "0885e29d6fee5e464099f8c9d8eecb8bd29eb57d"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/0885e29d6fee5e464099f8c9d8eecb8bd29eb57d/memoire_fondatrice/15_explorateur_h24_kami/agent_h24.py",
      "kind": "blob",
      "sha": "0885e29d6fee5e464099f8c9d8eecb8bd29eb57d"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/blob/0885e29d6fee5e464099f8c9d8eecb8bd29eb57d/memoire_fondatrice/15_explorateur_h24_kami/rapport_mesure.json",
      "kind": "blob",
      "sha": "0885e29d6fee5e464099f8c9d8eecb8bd29eb57d"
    },
    {
      "url": "https://github.com/Willtrah/kamicastle-sauvegarde/commit/0885e29d6fee5e464099f8c9d8eecb8bd29eb57d",
      "kind": "commit",
      "sha": "0885e29d6fee5e464099f8c9d8eecb8bd29eb57d"
    }
  ],
  "branch": {
    "repo": "Willtrah/kamicastle-sauvegarde",
    "branch": "google/mission-004-explorateur-h24",
    "sha": "0885e29d6fee5e464099f8c9d8eecb8bd29eb57d"
  },
  "at": "2026-12-01T22:26:11+00:00"
}
```
<!-- /nexus -->
