# Point de Reprise — Prospecteur du Nexus (Preuve Vivante Navigateur · 08/12/2026)

> **Principe cardinal (`%Mission AG`) :** *Addition de capacités, jamais substitution. Zéro écriture non validée dans le catalogue actif (`offres.json`), zéro modification de `veille/` ou `chambre/`, zéro contournement anti-bot/403, **zéro envoi de candidature**.*

---

## 1. État exact livré et vérifié le 8 décembre 2026

| Élément | Emplacement exact | Statut vérifié |
|---|---|---|
| **Script Prospecteur Navigateur (Playwright Chromium)** | `memoire_fondatrice/15_explorateur_h24_kami/prospecteur_navigateur.mjs` | Exécuté en direct (`exit 0`), vérifie `robots.txt` avant tout domaine, suit les redirections jusqu'à la fiche d'origine et dédoublonne contre `797` offres actives + `99` archives. |
| **Lot à valider (3 offres réelles inédites)** | `memoire_fondatrice/15_explorateur_h24_kami/lot_prospecteur_a_valider_20261208.json` | Conforme au schéma strict `offresFichierSchema` (`version: 1`, `origine: "reelle"`). |
| **Journal d'audit & blocages honnêtes** | `memoire_fondatrice/15_explorateur_h24_kami/journal_verification_20261208.json` | Trace complète des chaînes HTTP, verdicts `robots.txt`, blocages respectés (`awn.com` HTTP 403) et doublons inter-domaines écartés (`Topdeck Productions`). |
| **Aperçu isolé dans KAMI (hors catalogue actif)** | `Willtrah/kamicastle-site` → route non-défaut `#offres/prospecteur` (`data/prospecteur_lot_revue.json`) | Prévisualisable directement avec les cartes, le scoring Joanna et Écho Studio, bandeau explicite *« Lot à valider · Hors catalogue actif · 0 candidature envoyée »*, composant `<ActionsCandidature>` désactivé tant que non validé. |
| **Intégrité de l'existant** | `data/offres.json` (`797`), `data/historique_initial.json` (`99`), `veille/`, `chambre/` | **100 % intacts (`0 diff`)**. |

---

## 2. Les 3 offres réelles inédites vérifiées jusqu'à la fiche d'origine

### Offre #1 — **LANTHR** · *2D Animation Production Team — Junior & Experienced Artists (Toon Boom Harmony)*
- **Fiche d'origine primaire :**
  **`https://animatedjobs.com/job/2607670-junior-and-experience-animation-team-lanthr`** (`HTTP 200` — annonce primaire déposée directement par le studio LANTHR sans redirection `/go/`, contact direct `mailto:lanthrbusiness@gmail.com`).
- **Lieu & modalité :** `Anywhere` / **100 % Télétravail (`total`)** · Contrat **Freelance** souple par plans (production fév.–juin 2027 pour le trailer animé 2D *Just Your Average Nekomancer*).
- **Dates :** Publiée le **`2026-12-01`** / **`2026-12-02`**, **candidatures ouvertes jusqu'au `2026-12-21`**, vérifiée le `2026-12-08`.
- **Pertinence profil Joanna :** Exige explicitement **Toon Boom Harmony** (animation clé 2D & clean-up), **Adobe Photoshop** (décors d'après layouts storyboard) et **Adobe After Effects** (compositing 2D). Contact direct studio publié : `lanthrbusiness@gmail.com`.
- **Absence du catalogue :** Absente des `797` offres actives et des `99` archives.

### Offre #2 — **Nacho Media Games** · *2D Character Animator (Ringblade)*
- **Fiche d'origine primaire :**
  **`https://www.workwithindies.com/careers/nacho-media-games-2d-character-animator`** (`HTTP 200` — dépôt primaire direct du studio `https://nachomediagames.com`, contact direct `info@nachomediagames.com`).
- **Lieu & modalité :** `Anywhere` / **100 % Télétravail (`total`)** · Contrat **Freelance**.
- **Date de publication :** **`2026-12-02`** (après le snapshot catalogue du `02/12 11h45Z`), vérifiée ouverte le `2026-12-08`.
- **Pertinence profil Joanna :** Animation 2D personnage image par image 100 % dessinée à la main (zéro IA générative) style anime HD pour *Ringblade*. Contact e-mail studio direct publié.
- **Absence du catalogue :** Absente des `797` offres actives et des `99` archives.

### Offre #3 — **Marula Games** · *Game Artist — 2D Backgrounds, Assets & UI (2.5D Handcrafted)*
- **Chaîne de remontée navigateur :**
  `https://www.workwithindies.com/careers/marula-games-game-artist-ui-assets-backgrounds` → formulaire officiel du studio **`https://forms.gle/awsegoknhRN7YHKA8`** (`HTTP 200` vérifié actif en lecture seule, **zéro soumission**).
- **Lieu & modalité :** Studio indépendant basé en **Turquie** (fuseau proche Europe) · **`Anywhere` / Télétravail complet (`total`)** · Contrat **Freelance** (mission de 2–3 semaines à horaires libres).
- **Date de publication :** **`2026-12-07`** (publiée la veille de la prospection), vérifiée ouverte le `2026-12-08`.
- **Pertinence profil Joanna :** Création de décors 2D/2.5D atmosphériques sous-marins, key visual, direction artistique et assets 100 % faits main (remplacement d'anciens visuels provisoires).
- **Absence du catalogue :** Absente des `797` offres actives et des `99` archives.

---

## 3. Journal honnête des blocages respectés et pistes écartées (dont la preuve de remontée à l'origine)

1. **`Copernicus Studios — Freelance Storyboard Artist` (`animatedjobs.com/go/2606496` → `https://copernicusstudios.bamboohr.com/careers/65`)** → **Preuve décisive de la remontée jusqu'à la fiche d'origine** : sur le relais AnimatedJobs, le poste s'affichait comme *Freelance Remote* sans restriction géographique visible. En suivant la redirection jusqu'à la fiche officielle BambooHR du studio et en lisant son texte intégral, le Prospecteur a découvert la clause finale *« Candidates must be located in Canada and must be currently eligible to work in Canada »* (et l'absence de date de publication sur BambooHR). L'offre a donc été honnêtement écartée du lot pour Joanna, tout en conservant le nouveau connecteur JSON permanent découvert (`https://copernicusstudios.bamboohr.com/careers/list`).
2. **`https://www.awn.com/jobs`** → `HTTP 403` dès `robots.txt` : **ignoré immédiatement sans aucune tentative de contournement**.
3. **`Topdeck Productions — Experienced 2D Character Animator` (`workwithindies.com`)** → **Doublon inter-domaines intercepté automatiquement** : bien que l'URL WorkWithIndies soit nouvelle, le couple normalisé `(topdeck productions, experienced 2d character animator)` existait déjà dans `offres.json` sous `google-jobs-dataforseo-4cdbd04597` (`thehive.games`).
4. **`Tomavision — 2D Cut-Out Animator` (`animatedjobs.com/go/2605635`)** → Délai dépassé (`timeout`) du serveur studio cible `tomavision.net` lors de la remontée vers l'origine : écarté.
5. **`Uni Dreams — 2D Animator` (`workwithindies.com`)** → Champ JSON-LD `applicantLocationRequirements: US` (États-Unis uniquement) : écarté.
6. **`Studio Dowino` (`emploi.afjv.com`)** → Contrat de `Stage` étudiant : écarté au profit de contrats professionnels.

---

## 4. Proposition de connecteurs permanents additionnels pour `veille.php`

Sans toucher aux connecteurs actuels de `source/client/public/veille/veille.php`, trois additions directes à haute valeur sont prêtes à être branchées après validation :

1. **Connecteur BambooHR `copernicusstudios` (1 mot à ajouter dans `veille.php`) :**
   - `veille.php` dispose déjà d'un lecteur natif BambooHR JSON (`/careers/list` + `/careers/{id}/detail`).
   - Ajouter `'copernicusstudios' => ['nom' => 'Copernicus Studios', 'pays' => 'Canada', 'code' => 'CA']` couvre en permanence leurs postes Storyboard / Animation 2D Harmony.
2. **Connecteur JSON-LD `workwithindies` (catégorie Art & Animation) :**
   - Lecture sobre toutes les 12 h de `https://www.workwithindies.com/?category=art` (`robots.txt` favorable, JSON-LD `JobPosting` propre avec `datePosted`, `hiringOrganization.sameAs`, `applicantLocationRequirements` et contacts directs).
   - Filtre automatique : exclure `applicantLocationRequirements` restreint hors Europe/International et ne retenir que les fiches passant `retenir_agregateur()` (2D, cut-out, layout, storyboard, mapping).
3. **Connecteur `afjv_emploi` (`emploi.afjv.com`, préfixes `EINF*` / `ECEP*`) :**
   - Cible uniquement les offres d'emploi (`E*`, excluant les stages `S*`) des studios français (Bordeaux, Montpellier, Paris, Lyon, Lille, Angoulême) avec extraction JSON-LD `JobPosting`.

---

## 5. Proposition de circuit de publication validée dans KAMI (sans écraser `veille.php`)

`veille.php` (lignes `3495–3612`) possède déjà une brique exemplaire : **`$COMPTES = $PRIVE . '/comptes.json'`** alimentée par `importer_robot()` (`POST veille.php?a=importer` avec `Authorization: Bearer <jeton_robot>`).

Pour que les lots du Prospecteur rejoignent le site uniquement après validation humaine :
1. **Dépôt en salle d'attente privée (`$PRIVE/prospecteur_attente.json`) :**
   - Le Prospecteur pousse son lot JSON vers `POST veille.php?a=proposer_prospecteur` (protégé par `jeton_robot`). Rien n'entre encore dans les offres publiques.
2. **Validation en 1 clic dans La Chambre (`#chambre`) :**
   - Une section discrète *« Lots du Prospecteur à valider »* dans `#chambre` présente chaque fiche avec son lien d'origine vérifié et deux boutons : **`✓ Publier dans KAMI`** / **`✕ Écarter`**.
3. **Fusion additive (`$PRIVE/prospecteur_valide.json`) :**
   - Les offres approuvées par Joanna/Nova 5 sont copiées dans `$PRIVE/prospecteur_valide.json` après contrôle anti-SSRF HTTPS, `retenir_agregateur()` et `dedoublonner()`.
   - Lors de `assembler_offres()`, `veille.php` fusionne `snapshot.json` + `comptes.json` + `prospecteur_valide.json` de manière purement **additive** : aucune perte d'historique, aucun écrasement des statuts locaux du navigateur (`kami-etat-v1`), et **zéro candidature automatique**.

---

## 6. Commandes exactes de reprise pour la prochaine intelligence

```bash
# 1. Relancer une passe de vérification navigateur en direct (0 écriture dans offres.json) :
node /home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/15_explorateur_h24_kami/prospecteur_navigateur.mjs \
  --copy-apercu /home/antigravity/Willtrah/kamicastle-site/source/client/public/data/prospecteur_lot_revue.json

# 2. Relancer les tests unitaires Python de l'explorateur autonome H24 (10/10 hors-ligne, 0 LLM) :
python3 -m unittest discover -s /home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/15_explorateur_h24_kami/tests -v

# 3. Prévisualiser le lot à valider dans l'interface KAMI :
# Ouvrir #offres/prospecteur (ou cliquer sur « 🔭 Lot Prospecteur (3) » depuis l'Étagère de l'Atelier).
```
