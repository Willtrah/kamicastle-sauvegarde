# Étude de Promotion vers Connecteurs Permanents (Mission 004 · Chapitre XII)

Conformément au **pacte de transmission du Chapitre XII (*L'Explorateur et le Gardien*)** et au principe d'**addition (jamais de substitution)** :
1. `veille.php`, `diffuseurs.php`, `France Travail IO` (Mission 001) et le catalogue de 833 offres (`PR #120`) restent **100 % intacts**.
2. Chaque source découverte par `decouverte_autonome.py` est croisée avec les `61` sources déjà câblées dans `veille.php` / `diffuseurs.php`, vérifiée sous `robots.txt` + HTTP 200 sans authentification ni contournement anti-bot, puis documentée ici avant toute intégration humaine dans `kamicastle-site`.

## Connecteurs autonomes découverts et vérifiés (Cycles 1 à 4)

| Clé & Studio / Portail | Endpoint public vérifié | Format | Origine découverte | Offres vues lors de l'audit | Recommandation d'addition dans `kamicastle-site` |
|---|---|---|---|---|---|
| **`afjv:emploi.afjv.com`** (AFJV France) | `https://emploi.afjv.com/index.php` + fiches JSON-LD | HTML + `Schema.org JobPosting` | Portail FR (absent des collecteurs `veille.php`) | `190` annonces listées, `24` fiches art/anim lues (`1` offre inédite FR Remote) | **Priorité haute** : ajouter une fonction `source_afjv()` dans `diffuseurs.php` avec parsing JSON-LD + `<h2>` studio (`emploi.afjv.com` est déjà dans `HOTES_OK`). |
| **`portal:workwithindies`** | `https://www.workwithindies.com/` (`/careers/*`) | HTML + `JobPosting` JSON-LD | Portail indie (`robots.txt` conforme) | `96` liens, `23` fiches art lues (`7` offres inédites dont `2` à `74/100`) | **Priorité haute** : ajouter `source_workwithindies()` dans `diffuseurs.php` (même patron que `source_stim()`). |
| **`lever:asobostudio`** (Asobo Studio — Bordeaux) | `https://api.eu.lever.co/v0/postings/asobostudio?mode=json` | JSON public Lever EU | Découverte autonome depuis `asobostudio.com` | `5` postes ouverts | Ajouter le support `lever_eu` (`api.eu.lever.co`) dans `veille.php` (le code actuel ne vise pas l'endpoint `.eu.`) et enregistrer `asobostudio`. |
| **`recruitee:focushomeinteractive`** (Focus Entertainment — Paris) | `https://focushomeinteractive.recruitee.com/api/offers/` | JSON public Recruitee | Découverte autonome depuis `focus-entmt.com` (Cycle 2) | `3` postes ouverts | Ajouter `'type' => 'recruitee', 'slug' => 'focushomeinteractive'` à `STUDIOS_ATS` dans `veille.php`. |
| **`recruitee:crazygames`** | `https://crazygames.recruitee.com/api/offers/` | JSON public Recruitee | Découverte autonome depuis `crazygames.com` (Cycle 4) | `0` lors du cycle (prêt) | Ajouter à `STUDIOS_ATS` dès réouverture d'offres Art/Motion. |
| **`personio:bigpoint`** (Bigpoint — Hambourg) | `https://bigpoint.jobs.personio.de/xml` | XML public Personio | Découverte autonome depuis `bigpoint.net` (Cycle 1) | `1` poste ouvert | Ajouter un adaptateur léger `personio_xml` dans `veille.php` (le pattern couvre aussi d'autres studios européens sous `*.jobs.personio.de/com`). |
| **`rss:www.flega.be`** (FLEGA — Belgique) | `https://www.flega.be/category/jobs/feed/` | RSS 2.0 public | Découverte autonome depuis `flega.be` (Cycle 4) | `4` postes JV/animation BE | Connecteur RSS léger réutilisable dans `veille.php` (`source_rss_generique()`). |

## Portails publics complémentaires vérifiés hors `veille.php`
- **`weworkremotely-design`** (`https://weworkremotely.com/categories/remote-design-jobs.rss`, `39` entrées) : apporte `2` offres inédites validées (`Lightbox Animation — Europe Only` en Storyboard & Matte Painting), sous réserve du filtrage strict `USA Only` / `Graphic Designer` déjà implémenté dans `profil_scoring.py`.
- **`jobicy-animation`** (`https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation`, `8` entrées) : prêt avec attribution & lien canonique.

## Note technique pour `kamicastle-site/veille.php` (dette API mise en évidence)
- Lors de l'audit autonome, il est apparu que les studios hébergés sur **Lever Europe** (`api.eu.lever.co` — ex. `asobostudio`) répondent en `404` sur l'endpoint américain `api.lever.co`. L'adaptateur de `decouverte_autonome.py` teste systématiquement `.eu.` et US pour éviter ces angles morts.
- Inversement, les endpoints bloqués par `robots.txt` (`SmartRecruiters` Ubisoft2 / Gameloft lors de l'audit v1) et les plateformes protégées (`Indeed`, `HelloWork`, `AWN 403`) restent strictement exclus de la collecte directe.

## Garde-fous d'exploitation H24
- **Aucune candidature automatique** : lecture, découverte, scoring, dédoublonnage et génération de [`nouveautes_diff.json`](./nouveautes_diff.json) uniquement.
- **Zéro dépendance LLM & budget borné** : verrou `fcntl.flock`, budget maximal `--max-http`, cooldown `7 jours` par domaine studio, `0` secret ni donnée personnelle dans le dépôt.
