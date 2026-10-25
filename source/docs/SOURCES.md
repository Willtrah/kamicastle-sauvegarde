# SOURCES — où chercher et comment

Règle : privilégier les **API officielles**, puis les pages publiques consultées avec modération (une fois par jour, User-Agent identifiable, délai entre requêtes, respect de robots.txt et des CGU). Pas de connexion à un compte dans le collecteur.

| Source | Couverture | Accès | Remarques |
|---|---|---|---|
| France Travail — API Offres d’emploi v2 | France | API officielle gratuite (francetravail.io, OAuth2 client_credentials) | Inclut la section Culture & Spectacle ; clés dans `.env` |
| Adzuna API | France + plusieurs pays européens | API officielle (app_id + app_key gratuits) | Description tronquée → garder le lien d’origine ; vérifier la liste des pays dans la doc |
| Jobotropo (jobotropo.com) | Animation FR | Pages publiques `/jobs`, lecture légère 1×/jour | Les coordonnées de contact sont derrière connexion → ne pas les récupérer, afficher le lien de l’offre |
| ProfilCulture | Audiovisuel / spectacle FR | Pages publiques des annonces | Utile pour vidéo mapping, régie vidéo |
| Pages carrières des studios | FR / Europe | Pages publiques ou flux ATS publics (Workable, Lever, Greenhouse, applytojob…) | Liste configurable dans `collector/studios.yaml` |
| LinkedIn | Monde | **Pas de scraping.** Alertes e-mail LinkedIn (quotidiennes) et import manuel | Interdiction du scraping dans l’accord utilisateur LinkedIn |
| Facebook (groupes) | Variable | **Pas de scraping.** Import manuel (« Ajouter une annonce ») | Joanna colle le texte ou le lien |
| Alertes e-mail (option V2) | — | Lecture d’un libellé Gmail dédié via l’API Gmail, avec l’accord de Joanna | Permet d’intégrer LinkedIn, Indeed, etc. sans scraping |

## Veille du serveur (`client/public/veille/veille.php`, v1.4)
Relecture chaque jour (et à la demande depuis le site), sans compte ni connexion, Europe stricte (France, outre-mer et Belgique d'abord) :

| Source | Accès | Remarques |
|---|---|---|
| Pages carrières des studios | Flux publics Lever, Greenhouse, Ashby, BambooHR, SmartRecruiters, Workable, Teamtailor | Liste `STUDIOS_ATS` et `TEAMTAILOR` ; une ligne par studio |
| ArtStation Jobs | Liste publique en JSON | Lieu, télétravail, dates de publication et de fin fournis |
| EURES (portail européen de l'emploi) | Recherche publique de la Commission européenne | Métiers ISCO 2166 (graphistes, animation) et 2651 (artistes plasticiens), mots du métier, offres du dernier mois |
| Himalayas, Jobicy, Remote OK | API publiques d'offres à distance | Gardées seulement si ouvertes à l'Europe ; lien d'origine et nom de la source affichés |
| jobvfx, AFJV, Magelis, Superprod | Pages publiques | Lecture légère, annonces disparues écartées |
| Dribbble, We Work Remotely | Flux RSS publics | Offres à distance ouvertes à l'Europe |
| Alertes e-mail (`alertes@kamicastle.art`) | Messages transférés par Joanna | LinkedIn, Indeed et Glassdoor ne sont jamais visités : l'annonce est faite avec le texte de l'alerte |

Les mots qui décident si une annonce est pour Joanna sont dans `client/public/veille/motifs.json` (modifiable sans toucher au programme).

## Mots-clés de recherche par spécialité (point de départ)
- **2D cut-out** : animation cut-out, cut out, animateur 2D, animatrice 2D, 2D animator, rigging 2D, Toon Boom Harmony, Moho
- **Chara layout / posing** : layout posing, posing artist, character layout, layout personnages, layout 2D, Storyboard Pro, Toon Boom Harmony, TVPaint
- **Vidéo mapping** : vidéo mapping, video mapping, projection mapping, régie vidéo, technicien vidéo, MadMapper, Resolume, Millumin, TouchDesigner, vidéoprojection

Ces mots-clés servent à **chercher** des offres. Ils ne décrivent pas les compétences de Joanna : celles-ci viennent de son CV, dans `profil/joanna_profil.yaml`.
