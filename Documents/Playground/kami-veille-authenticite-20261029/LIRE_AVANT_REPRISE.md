# Collecteur Kami — copie de travail partielle

Cette copie contient les fichiers du lot authenticité/diffuseurs des PR #49 et #50. **Ce n'est pas une copie complète du site et elle ne doit pas servir à republier l'interface.**

Dépôt actif : https://github.com/Willtrah/kamicastle-site, branche main après fusion. Les sources locales de V2 dans d'autres dossiers ont pu être dépassées par Claude.

- PR #49 : nettoyage, protection du snapshot et du secours, arrêt de la reprise historique non prouvée, correction des audits CI concurrents. Fusion f0b7cd19, publication vérifiée.
- PR #50 : nouveaux diffuseurs, collecte planifiée, contrôle tournant. Fusion e79b2619 ; lire le rapport commun pour l'état de vérification en ligne.
- Les clés API n'ont pas été copiées. Les quatre nouvelles sources n'en demandent pas.
- Preuves et rapport : `../SITE_JOANNA/06_CONTROLES/VEILLE_AUTHENTICITE_20261029/`.
- Coordination : `../SITE_JOANNA/07_COORDINATION/MISSION_FINALE_V2_CODEX_CLAUDE.md`.

PHP de test local : `../tmp/php-runtime/php.exe`, extensions mbstring et curl dans ext. Tests métier ajoutés : `source/tests/authenticite.php` et `source/tests/diffuseurs.php`. La CI teste également tout le site (types, tests React, build, anciens tests PHP).

Une offre accessible sur le web n'est pas automatiquement authentique au sens anti-escroquerie. Le filtrage retire les cas établis/non prouvés identifiés et surveille les disparitions ; les blocages HTTP restent indéterminés. Ne jamais promettre « 100 % sans fraude » ni gonfler les compteurs avec des pages carrières ou des titres reconstitués.
