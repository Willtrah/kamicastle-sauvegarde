# Étude de Promotion vers Connecteurs Permanents (Mission 004 · Chapitre XII)

Conformément au **pacte de transmission du Chapitre XII (*L'Explorateur et le Gardien*)** et au principe d'**addition (jamais de substitution)** :
1. `veille.php`, `diffuseurs.php`, `France Travail IO` (Mission 001) et le catalogue de 833 offres (PR #120) restent **intacts**.
2. Chaque source découverte par `explorateur.py` passe par l'audit statique (`robots.txt`, absence d'authentification/CAPTCHA, format structuré public) avant d'être proposée comme **connecteur candidat** pour `kamicastle-site`.

## Connecteurs candidats audités pour addition future

| Source / Famille | Endpoint public découvert | Format | Statut audit | Intégration permanente recommandée (dans `kamicastle-site`) |
|---|---|---|---|---|
| **SmartRecruiters API v1** (`Ubisoft2`, `Gameloft`, …) | `https://api.smartrecruiters.com/v1/companies/{slug}/postings?limit=100` | JSON officiel | `candidate_validee_pour_revue` | Ajouter une fonction `source_smartrecruiters()` + constante `SMARTRECRUITERS` dans `veille.php` (même modèle que `TEAMTAILOR`). Zéro clé API requise. |
| **Greenhouse Job Board API v1** (`riotgames`, `epicgames`, `roblox`, …) | `https://boards-api.greenhouse.io/v1/boards/{slug}/jobs` | JSON officiel | `candidate_validee_pour_revue` | Déjà prévu dans le schéma `collector/studios.yaml` (`ats: greenhouse`) — à brancher en PHP dans `veille.php` ou via `collector/`. |
| **WorkWithIndies** | `https://www.workwithindies.com/` (`/careers/*`) | HTML + `JobPosting` JSON-LD | `candidate_validee_pour_revue` | Ajouter une fonction `source_workwithindies()` dans `diffuseurs.php` (comme `source_stim()`, filtrage strict sur les titres 2D/Animation/Art). |
| **Jobicy API v2** | `https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation` | JSON public | `candidate_validee_pour_revue` | Connecteur léger dans `veille.php` avec attribution et lien canonique. |
| **Découverte automatique `JSON-LD JobPosting` + ATS sortants** | Toute page Carrières studio découverte | HTML / JSON-LD / regex ATS | `prototype_actif` | Exécuté côté **Explorateur H24** (GitHub Actions ou `ai-agent`) pour détecter de nouveaux studios et alimenter `studios.yaml` après revue humaine. |

## Garde-fous d'exploitation H24
- **Aucune candidature automatique** : l'agent collecte, score, dédoublonne et notifie uniquement.
- **Respect strict de `robots.txt` & limites de débit** : pause inter-requêtes, `User-Agent` explicite, aucun contournement de CAPTCHA/Cloudflare (ex. AWN HTTP 403 ignoré proprement).
- **HelloWork & Indeed** : ne pas scraper leurs pages HTML protégées ; les couvrir uniquement via les agrégateurs autorisés (`Google Jobs`, `Adzuna`, `Careerjet`, `Jooble`) ou un parseur d'alertes e-mail dédiées.
