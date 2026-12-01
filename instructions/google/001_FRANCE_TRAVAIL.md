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