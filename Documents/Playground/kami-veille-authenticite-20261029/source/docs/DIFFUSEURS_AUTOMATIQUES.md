# Diffuseurs et contrôles automatiques — 30 octobre 2026

## Sources directes ajoutées

- Easybrain : flux public Lever `https://api.lever.co/v0/postings/easybrain?mode=json`, relié à la page carrière officielle `https://easybrain.com/careers`. Intitulés et descriptions du studio, sans réemploi de l'ancien titre « Animator, 2D ».
- Disguise : flux Greenhouse `https://boards-api.greenhouse.io/v1/boards/disguisetechnologiesltd/jobs?content=true`, postes liés depuis `https://www.disguise.one/en/about/join-us`. Le métier est filtré : zéro poste artistique admissible aujourd'hui n'est pas une panne.
- Fortiche : RSS officiel `https://forticheprod.com/job-offers/feed/`. Nouveaux postes lus automatiquement, filtrés sur métier, date et pays.
- Stim Studio : `https://www.stimstudio.com/en/careers/`, puis chaque fiche liée et son formulaire. Les candidatures spontanées sont exclues. Le lieu vient du poste, pas du pied de page. Sans date publiée, `datePublication` reste null.

Les sources déjà connectées (dont Adzuna, Careerjet, Reed et les ATS des studios) sont conservées. Aucune clé déplacée, aucun abonnement ajouté. Les autres pistes contrôlées ne sont pas annoncées comme connectées : Blue Zoo nécessite une pagination ASP.NET supplémentaire ; Cartoon Saloon ne publie aucun poste au moment de l'audit ; Moment Factory utilise une liste JavaScript à intégrer ultérieurement.

## Sans visiteur, sans PC allumé

`.github/workflows/collecter-annonces.yml` demande une collecte à 00:23, 06:23, 12:23 et 18:23 UTC et vérifie une nouvelle date de collecte. GitHub peut retarder une exécution : ce n'est pas une garantie à la minute. Les clés restent sur l'hébergement. Un échec du résultat récent fait échouer le workflow, visible dans Actions.

Après collecte, `?a=verifier` examine jusqu'à 40 pages (les plus anciennes d'abord, contrôle au plus une fois par jour/page), sans URL arbitraire fourni par l'appelant. Le serveur impose un verrou et 15 minutes entre passages. Les redirections sont contrôlées et leurs adresses privées refusées. Les 404/410, fermetures explicites et retours à une page générale sont retirés des offres actives ; les blocages réseau restent indéterminés. Un refus établi ne disparaît pas après un simple 403. Les anciennes pages retirées sont revisitées pour détecter une vraie réouverture.

Cache : `kami_prive/veille/controle-liens.json` hors du web. Le fichier de secours `data/offres.json` est actualisé avec le filtre. Les archives historiques ne sont pas présentées comme des postes ouverts. L'accessibilité HTTP et la présence dans un flux sont des preuves techniques limitées, pas une certification contre toute escroquerie.

## Vérifier ou reprendre

`php source/tests/authenticite.php`, `php source/tests/diffuseurs.php`, CI complète sur la PR. Contrôler `veille/veille.php?a=etat`, les nouveaux IDs de sources et le workflow planifié. Ne jamais augmenter artificiellement la quantité en inventant titres, dates, lieux ou en réactivant `source_reprise`.
