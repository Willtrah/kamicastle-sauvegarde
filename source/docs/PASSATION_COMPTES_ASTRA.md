# Passation à GPT Astra — relier les comptes emploi de Joanna au site Kami

Rédigé le 24 octobre 2026 au soir par Claude (Claude Opus 5.5, claude.ai, à distance), à la fin de sa limite hebdomadaire. Tu reprends seul ce chantier. Lis ce document en entier, puis `AGENTS.md`, `docs/JOURNAL.md` (entrées du 23 et du 24 octobre) et `docs/FICHE_TECHNIQUE.md`.

---

## 1. Ce que veut l'utilisateur, dans ses mots

> « Je serai bien connecté sur mes espaces et sur mes comptes. […] Avec du bon code, on fera en sorte que les annonces que je verrai naturellement en étant sur les applications soient simplement visibles depuis la page internet. On mettra les filtres visuels qu'on veut. »
>
> « On fonce. On va connecter d'abord mes comptes aux sites ou applications où il y a le moins de probabilités qu'il y ait de double authentification. […] Le but c'est que ce soit efficace, qu'on avance réellement à chaque étape. »

Traduction opérationnelle : **les annonces que Joanna voit quand elle est connectée à ses comptes (HelloWork, Welcome to the Jungle, Indeed, LinkedIn…) doivent arriver automatiquement dans la veille du site**, notées et filtrées comme les autres. Objectif chiffré : décupler le nombre d'annonces (72 au relevé du 24 octobre à 16 h 32).

## 2. Décision de l'utilisateur sur le risque (à respecter, à ne pas rediscuter)

Le 24 octobre 2026 à 22 h 27, l'utilisateur a confirmé qu'il accepte de se connecter à ses propres comptes de façon automatisée, en connaissant le risque : **c'est contraire aux conditions d'utilisation de plusieurs sites (LinkedIn, Indeed, Glassdoor), et ces sites peuvent restreindre ou suspendre un compte qu'ils soupçonnent d'être piloté par un robot**. Ce n'est pas une infraction pour un usage personnel de ses propres comptes (Claude n'est pas juriste) ; c'est un risque pour ses comptes, qu'il assume.

`AGENTS.md` a été mis à jour en conséquence (règle « Comptes personnels »). Ce qui reste interdit, sans exception :
- **ne jamais postuler, ne jamais envoyer de message, de candidature, de formulaire, de « J'aime », de demande de contact** ; lecture seule ;
- ne jamais deviner une adresse e-mail ou un contact ; ne garder que ce qui est publié dans l'annonce ;
- **aucun mot de passe, aucun cookie, aucun jeton dans Git ni dans les journaux** ;
- ne rien faire d'autre sur les comptes que lire les offres (pas de modification de profil, pas de paramètres).

## 3. Pourquoi ça ne peut pas tourner sur le serveur du site

Vérifié pendant la session :
- le site est sur un **hébergement mutualisé cPanel (LiteSpeed, PHP 8.2)** : pas de navigateur possible, pas de processus long ;
- les **adresses de centres de données sont bloquées** par ces sites (jobvfx renvoie déjà 403 aux machines de GitHub) ; un serveur se fait repérer et le compte avec ;
- captchas et vérifications « est-ce bien vous ? » arrivent dès qu'un compte se connecte depuis une adresse inhabituelle.

**Donc : un robot local, sur l'ordinateur de l'utilisateur**, avec son adresse internet de particulier et **un profil de navigateur où il s'est connecté lui-même, à la main, une fois**. Le robot ne tape jamais de mot de passe : il réutilise la session ouverte. Il envoie ensuite les annonces au serveur du site par une adresse protégée.

Dossier du projet sur l'ordinateur (d'après `AGENTS.md`) : `C:\Users\jawad\Documents\joanna-albert-site` (Windows). Vérifie-le au démarrage.

## 4. Ce qui existe déjà (ne pas refaire)

| Pièce | Où | État |
|---|---|---|
| Veille du serveur (≈ 30 sources : studios, ArtStation, EURES, Himalayas, jobvfx…) | `source/client/public/veille/veille.php` (v1.4), mots dans `motifs.json` | En ligne, 72 annonces |
| Note de pertinence (métier de Joanna) | `pertinence()` dans `veille.php` ; cas de test dans le journal | À réutiliser telle quelle |
| Europe stricte, lieux | `lieu_europeen()`, `ville_affichee()` | À réutiliser |
| Format d'annonce du site | `offre_ats()` (champs : id, titre, entreprise, lieu, teletravail, contrat, datePublication, description, urlOrigine, sources, contacts…) | Référence du format |
| Tri d'un lot d'annonces d'un site | `retenir_agregateur($brutes, $sourceId, $nomSource, $note)` : pertinence + date + Europe | **À réutiliser pour l'import** |
| Doublons entre sources | `dedoublonner_offres()` | Automatique |
| Lecteur d'alertes e-mail (16 sites) | `source_alertes_email()`, boîte `alertes@kamicastle.art` | Prêt ; **le transfert Gmail n'est toujours pas fait** |
| Tiroir « Mes comptes emploi » (chambre) | `source/client/src/studio/Comptes.tsx` ; serveur `planete/api.php` actions `comptes`, `comptes_regler` | En ligne : code Gmail, filtre à copier, alertes par site, clés France Travail et Adzuna |
| API France Travail et Adzuna | `source_france_travail()`, `source_adzuna()` ; clés dans `kami_prive/veille/cles_api.json` (600) | En ligne, **clés pas encore posées par l'utilisateur** |

**Avant tout robot, fais poser les deux clés gratuites (France Travail, Adzuna) et faire le transfert Gmail** : c'est le plus gros gain pour le moins de risque, et c'est déjà codé. Le tiroir « Mes comptes emploi » guide l'utilisateur pas à pas.

## 5. L'architecture à construire

```
Ordinateur de l'utilisateur (Windows)                     Serveur kamicastle.art
┌──────────────────────────────────────────┐              ┌──────────────────────────────────────────┐
│ robot/ (Node 22 + Playwright)             │  HTTPS POST  │ veille/import.php  (nouveau)              │
│  - profil Chrome dédié, connecté à la main ├────────────►│  - vérifie le jeton d'import (HMAC)       │
│  - un « lecteur » par site                │  annonces    │  - nettoie, limite, range dans            │
│  - lit les pages de recherche/alertes     │  brutes      │    kami_prive/veille/comptes.json         │
│  - rythme humain, une passe par jour      │              │ veille.php : source_comptes()            │
│  - planificateur de tâches Windows        │              │  - retenir_agregateur() → pertinence,     │
└──────────────────────────────────────────┘              │    Europe, date ; « compte-<site> »       │
                                                           └──────────────────────────────────────────┘
```

### 5.1 Le robot local (`robot/` à la racine du dépôt, hors `source/`)

- **Node 22 + Playwright** (`npm i -D playwright`, navigateur `chromium` ou `chrome` installé par Playwright ; consigner l'installation dans le journal comme le demande `AGENTS.md`).
- **Profil persistant** : `chromium.launchPersistentContext('<dossier hors dépôt>\\kami-profil', { headless: false, channel: 'chrome' })`. Dossier recommandé : `%LOCALAPPDATA%\KamiRobot\profil` — **jamais dans le dépôt** (il contient les cookies). Ajouter tout `robot/profil*` et `robot/.env` au `.gitignore` par sécurité.
- **Premier lancement : `npm run robot:connexion`** ouvre ce profil, une page par site ; l'utilisateur se connecte à la main (et répond à la double authentification s'il y en a). Le robot ne voit ni ne garde aucun mot de passe.
- **Passe quotidienne : `npm run robot`**. En fenêtre visible au début (moins suspect, et l'utilisateur voit ce qui se passe), sans affichage plus tard si tout va bien.
- **Un fichier par site** : `robot/sites/<site>.ts` exporte `{ id, nom, urlsRecherche(motsCles), lire(page): AnnonceBrute[] , connecte(page): boolean }`.
- **Rythme humain** : une page à la fois ; 4 à 12 s entre deux pages (hasard) ; défilement progressif ; au plus 3 pages de résultats par recherche ; au plus ~6 recherches par site ; une passe par jour ; si captcha ou page de connexion → **arrêter ce site pour la journée** et le signaler (jamais d'essai de contournement de captcha).
- **Lecture** : préférer, dans l'ordre, (1) les données JSON que la page charge déjà (réponses réseau interceptées avec `page.on('response')`), (2) le JSON-LD `JobPosting` de la page, (3) le DOM. Ne jamais ouvrir 50 fiches détaillées : les listes suffisent, la fiche complète s'ouvre seulement si la liste n'a pas de lieu ou de date.
- **Annonce brute envoyée** (mêmes clés que les `$brutes` de `veille.php`) :
  ```json
  { "site": "hellowork", "titre": "Animateur 2D (H/F)", "lien": "https://www.hellowork.com/fr-fr/emplois/12345678.html",
    "desc": "texte de l'annonce (6000 caractères au plus)", "entreprise": "Studio X",
    "ville": "Angoulême", "pays": "FR", "texteLieu": "Angoulême (16)", "distance": false,
    "pub": "2026-10-20", "fin": null, "type": "CDD" }
  ```
- **Mots de recherche** : ceux du tiroir « Mes comptes emploi » (`MOTS` dans `Comptes.tsx`) : animateur 2D, animation 2D cut-out, layout posing, storyboard, motion design, vidéo mapping, régisseur vidéo, Toon Boom Harmony. Les pages « offres recommandées pour vous » des comptes connectés sont précieuses : ce sont exactement « les annonces que je verrais naturellement ».
- **Envoi** : `POST https://kamicastle.art/veille/import.php` avec `Authorization: Bearer <jeton>` et `{ "site": "...", "annonces": [ ... ] }` (500 au plus par envoi). Le jeton est dans `robot/.env` (`KAMI_IMPORT_JETON=...`), jamais dans Git.
- **Planification** : Planificateur de tâches Windows, chaque jour vers 7 h 40 (après la relecture du serveur à 6 h 17), « seulement si l'utilisateur est connecté », réveil de l'ordinateur non obligatoire.
- **Journal local** : `robot/journal.log` (ignoré par Git) : site, nombre d'annonces lues et envoyées, arrêts (captcha, déconnexion). **Ne jamais y écrire de cookie ni d'en-tête d'authentification.**

### 5.2 Côté serveur

1. **`source/client/public/veille/import.php`** (nouveau, PHP 8.2, même style que `veille.php`) :
   - `POST` seulement ; jeton comparé avec `hash_equals` à celui de `kami_prive/veille/jeton_import.txt` (600) ; 10 envois par heure au plus ;
   - corps JSON de 2 Mo au plus ; `site` dans une liste blanche (`hellowork`, `wttj`, `apec`, `cadremploi`, `meteojob`, `jooble`, `monster`, `profilculture`, `indeed`, `linkedin`, `glassdoor`, `malt`, `jobteaser`, `francetravail`) ;
   - chaque annonce : chaînes nettoyées et coupées, `lien` en `https://` uniquement, sur le domaine du site déclaré ;
   - range dans `kami_prive/veille/comptes.json` : `{ "<site>": { "maj": "...", "annonces": [...] } }`, en gardant 30 jours ;
   - répond `{ ok, recues, gardees }`.
   - Le jeton : le générer côté serveur (par exemple via `cpanel/commande.sh`, écrit directement dans `kami_prive`, **jamais recopié dans `cpanel/sortie`**), puis l'afficher une fois à l'utilisateur dans la chambre (tiroir « Mes comptes emploi », bouton « Créer le jeton du robot ») pour qu'il le colle dans `robot/.env`. C'est la voie la plus propre ; la chambre a déjà le motif pour les clés (voir `comptes_regler` dans `planete/api.php`).
2. **`veille.php`** : une source `source_comptes()` qui lit `comptes.json` et passe chaque site dans `retenir_agregateur($brutes, 'compte-' . $site, '<Nom> — ton compte', 'Candidature sur la page de l’annonce, depuis ton compte.')` ; l'ajouter dans `relire()` **après** les studios (les flux officiels gagnent les doublons). `ALERTES_SANS_VISITE` (Indeed, LinkedIn, Glassdoor) concerne le serveur : il ne doit toujours pas visiter ces sites lui-même (adresses bloquées) ; les annonces arrivent par le robot.
3. **Chambre, tiroir « Mes comptes emploi »** : une section « Le robot de ton ordinateur » : jeton à créer, dernier envoi par site, nombre d'annonces gardées, arrêts signalés (le robot envoie aussi `{ site, arret: "captcha" | "deconnecte" }`).

## 6. L'ordre des sites (le moins de double authentification et de détection d'abord)

Avancer **un site à la fois**, et ne passer au suivant que quand le précédent apporte des annonces au site en ligne.

| Étape | Site | Pourquoi à cette place | Remarque |
|---|---|---|---|
| 0 | **France Travail (API) + Adzuna (API) + transfert Gmail** | Déjà codé, zéro risque | Clés à poser dans le tiroir ; filtre Gmail à créer |
| 1 | **HelloWork** | Connexion simple par e-mail et mot de passe, peu de vérifications ; grosse base française (ex-RegionsJob) | Commencer par une seule recherche, valider de bout en bout |
| 2 | **Welcome to the Jungle** | Connexion simple, pages très structurées (JSON chargé par la page) | Bon pour les studios et les postes créatifs |
| 3 | **Apec, Cadremploi, Meteojob, Jooble, Monster, Profilculture** | Peu protégés ; Profilculture est utile pour la régie et le vidéo mapping | Jooble agrège beaucoup : attention aux doublons (gérés par `dedoublonner_offres`) |
| 4 | **Indeed** | Protection anti-robot forte (Cloudflare), captchas fréquents | Rythme très lent ; s'arrêter au premier captcha |
| 5 | **LinkedIn** | Le plus risqué : détection des automates et suspension de compte | Seulement la page « Offres recommandées » et 1 à 2 recherches par jour ; jamais plus de 2 pages ; jamais d'action |
| — | **Glassdoor, Malt, JobTeaser** | Selon l'intérêt, en dernier | |

## 7. Critères pour dire qu'une étape est finie

1. Le robot lit le site connecté, envoie N annonces, le serveur répond `gardees > 0`.
2. Après la relecture suivante de la veille (ou « Actualiser » sur l'accueil), les annonces du site apparaissent sur kamicastle.art, avec la source « <Site> — ton compte », notées, avec leur lien d'origine qui s'ouvre.
3. Aucune annonce hors métier ou hors Europe (vérifier 10 annonces au hasard).
4. Deux jours de suite sans captcha ni déconnexion.
5. Une entrée datée dans `docs/JOURNAL.md` (nombre d'annonces avant / après), une ligne dans `MANIFEST.md`.

## 8. Comment le dépôt et la mise en ligne fonctionnent

- Dépôt privé `Willtrah/kamicastle-site`. Code du site dans `source/` (React 19 + Vite + TypeScript strict, Vitest ; PHP 8.2 dans `source/client/public/*/`).
- **Branche d'essai** : pousser sur une branche `essai-…` lance `essai.yml` (types, tests, construction ; résultats dans `verif-essai/`). Toucher `source/client/public/veille/**` lance aussi `tester-veille.yml` (relecture complète de la veille sur GitHub, résultat dans `verif/veille_test.txt`).
- **Mise en ligne** : un push sur `main` qui touche `source/**` lance `publier.yml` (construction et tests sur une machine sans secret, puis mise en ligne FTP depuis une machine neuve). Ne jamais réécrire l'historique (`push --force`, `reset --hard` interdits).
- **Serveur** : `cpanel.yml` exécute `cpanel/commande.sh` quand ce fichier change (relancer la veille, lire un fichier privé, poser un réglage). Sa sortie est commitée dans `cpanel/sortie/` : **n'y écris jamais de secret**.
- Données privées du serveur : `kami_prive/` (hors du web) ; la veille : `kami_prive/veille/` (`snapshot.json`, `alertes.json`, `cles_api.json`).
- Relecture de la veille : chaque jour à 6 h 17, ou `https://kamicastle.art/veille/veille.php?a=rafraichir&force=1`.

## 9. Pièges connus

- Les pages de ces sites changent : écrire des lecteurs tolérants (plusieurs sélecteurs, JSON-LD d'abord) et un test par lecteur sur une page enregistrée **sans données personnelles** (`robot/tests/pages/*.html`, à nettoyer de tout nom, e-mail, cookie).
- `pertinence()` a besoin d'un titre et d'un peu de description : sans description, les intitulés vagues (« Animator ») sont écartés ; c'est voulu.
- Les liens de suivi (redirections publicitaires) : garder le lien direct de l'annonce sur le site (`/viewjob?jk=…` pour Indeed, `/jobs/view/<id>` pour LinkedIn).
- La date : souvent relative (« il y a 3 jours ») : la convertir côté robot.
- Ne pas laisser le robot tourner sur un compte déconnecté : `connecte(page)` vérifie d'abord, sinon arrêt et signalement.
- La limite hebdomadaire de Claude est presque atteinte (97 % le 24 octobre) : Claude reprendra ensuite ; laisse le journal à jour pour lui.

## 10. Ce qui attend aussi l'utilisateur (hors robot)

- Jeton GitHub pour les évolutions de Kami (lien pré-rempli dans la conversation, ou tiroir La clé).
- Crédits API Higgsfield (l'abonnement ne couvre pas l'API) puis la clé dans La clé.
- Transfert Gmail et clés France Travail / Adzuna (tiroir Mes comptes emploi).
