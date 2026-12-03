# 001 — France Travail IO — P0 — en cours
Compte développeur retrouvé et application Kami liée à kamicastle.art. Le propriétaire a accès au portail. Captures : client ID expirant le 28/10/2027, aucune API autorisée affichée. Anciens identifiants annoncés désactivés fin novembre. Ne pas confondre compte candidat et partenaire.
Question immédiate : depuis ton environnement Antigravity Remote Cloud, peux-tu ouvrir un navigateur intégré, donner la main au propriétaire pour qu'il se connecte personnellement à francetravail.io et Namecheap/cPanel dans deux onglets, puis reprendre les sessions authentifiées ? Vérifie réellement les capacités et distingue Cloud, Remote Control et PC. Si impossible, propose le chemin le plus court et sûr, sans demander les mots de passe dans le chat ni exporter les cookies.
Après accord du propriétaire : inspecter les autorisations de l'application existante, demander l'accès officiel à Offres d'emploi si éligible, identifier les référentiels utiles, respecter les restrictions et éventuelles validations administratives. Examiner les PR #15, #17 et #120 de Willtrah/kamicastle-site et la configuration serveur avant modification. Ne renouveler les clés que si nécessaire et avec accord. Stocker les secrets exclusivement dans la configuration privée autorisée. Vérifier OAuth et récupération effective des offres, préserver le catalogue restauré de 833 offres, conserver dernier catalogue valide en cas d'erreur, sauvegarder et prévoir rollback. Protéger jaune.lol, autres domaines et messageries. Aucun merge, déploiement ou paiement sans accord. Rapport bref avec preuves, blocages et prochaine action.

---

## Journal d'avancement (Google / Antigravity)

- **Date** : 2026-11-30
- **Modèle / Agent** : Antigravity (Google)
- **Environnement** : Remote Cloud VM Linux (Ubuntu 24.04, headless, sans navigateur graphique interactif)
- **Branche de travail (`kamicastle-site`)** : `google/france-travail-protection` (commit `99a9253`, non mergée, non déployée)

### Résultats & vérifications
1. **Modalités France Travail IO (vérifiées sur `data.gouv.fr/dataservices/api-offres-demploi` et `francetravail.io`)** :
   - L'API **Offres d'emploi v2** est officiellement en **Accès restreint** (retirée du catalogue libre-service sur `francetravail.io` suite à des usages automatisés massifs par des outils d'IA).
   - Éligibilité confirmée : *Particulier, Entreprise et Association, Collectivité et Administration*.
   - Procédure : demande manuelle via le formulaire `https://francetravail.io/contact` (ou « Demander un accès » sur `data.gouv.fr`).
2. **Audit PR #15, #17, #120 (`Willtrah/kamicastle-site`)** :
   - PR #15 & #17 (mergées) : diagnostic OAuth explicite et documentation de la restriction d'octobre 2026.
   - PR #120 (`OPEN`) : restauration de 833 offres et workflow `.github/workflows/retablir-catalogue-833.yml` (attention : `source/client/public/data/offres.json` sur `main` n'a encore que 99 offres tant que #120 n'est pas intégrée).
3. **Sécurité de `/chambre` pour saisie sur téléphone** :
   - Vérifiée dans `source/client/public/planete/api.php` (`comptes_regler`, `exiger_cle_chambre`, `controler_origine`) et `Comptes.tsx`.
   - Authentification PBKDF2-SHA256 (200 000 tours, rate-limit 6 essais / 15 min), contrôle d'origine anti-CSRF, stockage hors racine web dans `kami_prive/veille/cles_api.json` (`0600`), secret jamais renvoyé au client.
   - Parfaitement utilisable depuis un navigateur mobile.
4. **Protections techniques préparées sur `google/france-travail-protection` (`99a9253`)** :
   - `source/client/public/veille/veille.php` : garde-fou anti-chute brutale (> 50 % sur un catalogue >= 200 offres), sauvegarde atomique `snapshot.bak.json` avant écriture, repli automatique sur `snapshot.bak.json` dans `etat_public()`.
   - `source/client/public/planete/api.php` : `verifier_cles_veille('francetravail', ...)` vérifie désormais le jeton OAuth **et** un appel réel léger à `/partenaire/offresdemploi/v2/offres/search?range=0-0`.
   - Validation syntaxique `php -l` OK sur les deux fichiers.

### Blocage actuel
- En attente de l'autorisation administrative France Travail sur l'application Kami (`francetravail.io/contact`).

### Prochaine action
1. Le propriétaire soumet la demande d'accès sur `https://francetravail.io/contact` depuis son téléphone/PC avec le descriptif préparé.
2. Une fois l'accès accordé, saisir `Client ID` et `Client Secret` sur téléphone via `/chambre` (ou via GitHub Secrets si workflow dédié).
3. Après accord du propriétaire : merger `google/france-travail-protection` et tester la collecte réelle France Travail.

---

## Journal d'avancement — Reprise authentifiée PC (2026-12-02)

- **Date** : 2026-12-02
- **Modèle / Agent** : Antigravity (Google) — session locale Windows avec navigateur intégré authentifié sur `francetravail.io`
- **Branche technique (`kamicastle-site`)** : `google/france-travail-protection` (synchronisée avec `origin/main` / PR #124, commit `2dbd54a`, non mergée, non déployée)
- **Branche journal (`kamicastle-sauvegarde`)** : `google/mission-001-france-travail-journal`

### Constats directs sur la session authentifiée `francetravail.io`
1. **Application Kami (`/compte/applications/27766`)** :
   - Application active (`Kami`, site `https://kamicastle.art/`, description `Overflux de proposition d'emploi lié à l'animation.`), `Client ID` actif expirant le `28/10/2027`, clé secrète configurée (non renouvelée, aucun secret exposé).
   - **0 API autorisée** (« Ajouter ma première API »), aucune demande en attente ni erreur affichée sur la fiche.
2. **Cause exacte du blocage (`API Offres d'emploi v2`)** :
   - Dans la liste « Ajouter une API », seules **18 API** apparaissent (dont `ROME 4.0` et `ROMEO v2`), **sans `API Offres d'emploi`**.
   - L'accès direct à `/produits-partages/catalogue/offres-emploi` en session authentifiée retourne `HTTP 403` : `{"codeHttp":403,"message":"l'accès à cette API vous est interdit"}`.
   - Confirmation sur l'API publique `data.gouv.fr/api/1/dataservices/api-offres-demploi/` : `access_type: "restricted"`, `authorization_request_url: "https://francetravail.io/contact"`, `access_audiences` indique `under_condition` pour `company_and_association` et `local_authority_and_administration`, et **`no` pour `private` (particuliers)** — point important à vérifier côté statut du porteur lors de la demande.
3. **Demande officielle préparée dans le navigateur (`https://francetravail.io/contact`)** :
   - Notice sur la page « Votre demande concerne l'API Offres d'emploi ? » exigeant **8 éléments** (porteur/statut juridique, nom/URL, finalité/bénéficiaires, affichage/réutilisation, modèle économique, volumétrie/fréquence, conservation/IA, mentions légales/CGU/confidentialité).
   - Formulaire pré-rempli en session authentifiée (`Autre demande`, `Par e-mail`, message complet en 8 points), **case CGU non cochée et envoi bloqué pour validation manuelle du propriétaire**.

### Résolutions techniques livrées sur `google/france-travail-protection` (`2dbd54a`)
1. **Endpoint OAuth2 officiel (`4.1. Client Credentials`)** :
   - Passage à `https://authentification-partenaire.francetravail.io/connexion/oauth2/access_token?realm=%2Fpartenaire` dans `veille.php`, `planete/api.php`, `collector/connectors/api.ts` et `http.ts` (vérifié en direct contre `entreprise.francetravail.fr` : même backend PEAME).
   - Gestion de la durée de vie du jeton (`expires_in`, 25 min) et renouvellement automatique sur `HTTP 401`.
2. **Pagination `HTTP 206` + `Content-Range`, quota `4 req/s` et `HTTP 429`** :
   - Pagination `range` (`0-149`, `150-299`, etc., jusqu'à 5 pages/requête) dans `veille.php` et `collector/connectors/api.ts`.
   - Espacement `270 ms` (`~3,7 req/s`, sous la limite officielle de `4 appels/s` par application) + repli `Retry-After` sur `HTTP 429` + diagnostic explicite sur `HTTP 403` sans jamais effacer les autres sources.
3. **Couverture maximale du profil de Joanna** :
   - Codes ROME vérifiés : `L1510` (Films d'animation et effets spéciaux), `E1205` (Réalisation de contenus multimédias), `E1104` (Conception de contenus multimédias), `L1509` (Régie générale), `L1504` (Éclairage spectacle).
   - Mots-clés et outils : `animateur 2D`, `animateur cut-out`, `layout artist`, `layout posing`, `storyboard`, `illustrateur`, `character designer`, `motion designer`, `vidéo mapping`, `Toon Boom Harmony`, `TVPaint`, `After Effects`, etc., avec dédoublonnage par ID avant filtrage.
4. **Tests et préservation du catalogue** :
   - `npm run check` (`tsc --noEmit`) : 0 erreur.
   - `npx vitest run collector/connectors/connectors.test.ts` : **12/12 tests réussis** (pagination `range`, codes ROME, dédoublonnage, préservation du catalogue sur `HTTP 403`, aucun secret exposé).
   - Référence historique PR #120 (`833` offres) vs `main` (`99` offres) vérifiée : `850` URLs uniques combinées (`79` en recouvrement), aucune perte en cas d'erreur France Travail.

### Ce qui reste bloqué (externe)
- **Autorisation administrative France Travail** : aucune offre live France Travail (`0`) ne peut encore être récupérée tant que France Travail n'a pas activé `API Offres d'emploi v2` sur l'application `Kami` après réception de la demande `/contact`.

### Prochaine action (pour le propriétaire)
1. Relire le formulaire déjà pré-rempli sur `https://francetravail.io/contact` dans le navigateur intégré (compléter le statut juridique / éventuels liens mentions légales & CGU si nécessaire), cocher l'autorisation et cliquer sur **Envoyer**.
2. Après validation par France Travail, enregistrer le `Client ID` et le `Client Secret` dans `/chambre` (ou `.env` privé), puis valider une collecte réelle et le merge des branches/PR (`#120`, `google/france-travail-protection`).

---

## Journal de récupération et poursuite (2026-12-02 — 12 h 40 CET)

- **Modèle / Agent** : Antigravity (Google) — reprise après suppression accidentelle de la discussion locale précédente.
- **Branche technique (`kamicastle-site`)** : `google/reprise-catalogue-et-france-travail` (partie de `origin/main` `2c4b426` / PR #125, non mergée, non déployée ; branche précédente `google/france-travail-protection` conservée intacte).
- **Branche journal (`kamicastle-sauvegarde`)** : `google/reprise-mission-001-2026-12-02` (partie de `google/mission-001-france-travail-journal` `85c5d19`).
- **Vérification navigateur `francetravail.io` (lecture seule)** :
  - Aucune demande `/contact` soumise en double (formulaire actuellement vide en mode non connecté).
  - `/compte/applications/27766` redirige vers `https://authentification-partenaire.francetravail.io` (`AUTH_REQUIRED` — session expirée/fermée suite à la suppression/redémarrage).
- **Poursuite réalisée sur `kamicastle-site` (`google/reprise-catalogue-et-france-travail`)** :
  - Réconciliation de France Travail v2 (`2dbd54a` + `99a9253`) par-dessus PR #125 (`qualite-catalogue.php` et rétention permanente conservées), + ajout additif `CrazyGames` (Explorateur H24).
  - Rétablissement additif de `source/client/public/data/offres.json` : **815 offres uniques réelles valides** (fusion dédoublonnée de `offres_833.json` -> 796 uniques + `verif/dist/data/offres.json` +9 + `Explorateur H24` `offres_inedites.json` +10 ; validées Zod `offresFichierSchema` et `dedoublonner()`).
- **Dossier complet** : `archives/reprise_discussion_antigravity_2026-12-02.md`.
- **Prochaine action** : vous reconnecter sur `francetravail.io` dans le navigateur intégré (pour re-vérifier l'application `27766` et re-préremplir/valider `/contact`), puis examiner les PRs sur les branches dédiées avant tout merge.

---

## Journal de suivi — Session authentifiée & protection permanente (2026-12-03 — 11 h 20 CET)

- **Navigateur `francetravail.io`** :
  - Session authentifiée vérifiée (`Sofiene Saidi`), application `Kami` (`27766`, `Client ID` valide jusqu'au `28/10/2027`, **0 API autorisée**, `API Offres d'emploi v2` absente des 18 API libre-service).
  - Formulaire `https://francetravail.io/contact` pré-rempli en 8 points (`Autre demande`, `Par e-mail`, case CGU cochée), complété avec les informations légales du porteur (**SASU « sofie shop »**, SIREN `102 290 103`, SIRET `102 290 103 00013`, URL privée `https://kamicastle.art/`) et **envoyé par le propriétaire** à `11 h 53 CET` après déclenchement du contrôle anti-bot sur l’agent navigateur ; **en attente de réponse par e-mail de France Travail IO**.
- **Protection permanente des offres (`google/reprise-catalogue-et-france-travail`)** :
  - Réhydratation automatique (`kami_charger_catalogue_secours()`) dans `veille.php` (`snapshot.json` → `snapshot.bak.json` → `catalogue-reference.json` → `data/offres.json`).
  - Double confirmation (`a_confirmer` → `retiree` après 2 échecs consécutifs, repassage 6 h) dans `controle_liens.php`.
  - Garde-fou additif `fusionnerOffresActives()` dans `shared/offres.ts` + `App.tsx`.
  - Sauvegarde hors-serveur automatisée `.github/workflows/sauvegarder-catalogue-cpanel.yml` vers la branche dédiée `sauvegardes/catalogue-cpanel`.
  - Tests locaux : `npm run check` (0 erreur), `npm run build` OK, `npx vitest run` (`32/32` fichiers, `290/290` tests).