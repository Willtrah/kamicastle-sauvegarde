# Chapitre XXXV — Agent Ninja et groupes Facebook, prêt le jour où l'API reviendra

Titre proposé par Bond, Nova5 baptise.

Idée de Nova5, 21 décembre 2026 : l'Agent Ninja devrait aussi aller voir les offres publiées dans les groupes publics Facebook pertinents pour Joanna, puis déposer les pépites dans les annonces générales Kamicastle, source visible et dédoublonnées. Nova5 a tranché le rangement : cette idée va **seulement dans le Livre Magique**, pas dans le paquet Astra. Le jour où les API reviendront, l'archipel sera prêt.

## Désavantages d'abord

1. **Il n'y a plus d'API Facebook Groups.** Meta a déprécié la Groups API avec Graph API v19.0 le 23 janvier 2024, puis l'a retirée de toutes les versions le 22 avril 2024, avec notamment les permissions `publish_to_groups` et `groups_access_member_info`. Aucune route développeur officielle ne permet aujourd'hui à une application ordinaire de lire les publications d'un groupe, public ou privé.
2. **« Public » ne veut pas dire « librement aspirable ».** Un groupe public se consulte dans Facebook ; cela ne crée ni API, ni droit de scraping de contournement, ni accès aux listes de membres. Les services tiers qui promettent une « API groupes publics » lisent la page sans l'autorisation de Meta : ce n'est pas une fondation pour Kamicastle.
3. **La seule porte officielle restante n'est pas pour nous.** Meta Content Library couvre des groupes publics, mais elle est réservée aux chercheurs académiques et organismes de recherche qualifiés, dans un environnement contrôlé. Pas un connecteur pour un site d'offres.
4. **Le navigateur connecté est une voie humaine, pas une automatisation propre.** Consulter avec le compte de Joanna ou de Nova5 suppose session ouverte et autorisée, rythme humain, règles Facebook et de chaque groupe, arrêt franc au moindre blocage. C'est possible en geste manuel ou assisté, fragile en tournée quotidienne automatique, et risqué pour le compte si on force.
5. **Le signal est bruyant.** Les groupes mélangent offres, autopromotion, doublons, publications anciennes et contacts personnels. Sans critères stricts — métier de Joanna, France/Europe, date, lien exact — le Ninja ramènerait du bruit dans les annonces générales.

## Ce qui est vérifié

- **Retrait confirmé** : Groups API dépréciée le 23 janvier 2024, supprimée de toutes les versions le 22 avril 2024, permissions associées retirées, aucun remplacement officiel pour les applications ordinaires au contrôle du 21 décembre 2026.
- **Joanna avait nommé Facebook** parmi ses sources d'annonces, avec LinkedIn et Jobotropo. L'idée est donc fidèle à sa demande ; c'est l'accès technique qui manque, pas la pertinence.
- **Le Ninja publie déjà dans les annonces générales** depuis la PR #178 du 21 décembre 2026, source visible et dédoublonnage. Le jour où une source Facebook officielle existe, elle se branchera sur ce même tuyau, sans réinventer la publication.

## Prêt le jour où l'API reviendra

À garder en réserve, à n'activer que sur une API officielle documentée par Meta :

1. **Adaptateur isolé** `facebook-groupes` derrière la même interface que les autres sources du Ninja : entrée = liste de groupes publics validée par Nova5/Joanna ; sortie = offres normalisées (titre, studio ou auteur public, lieu, date, URL exacte, extrait minimal).
2. **Permissions minimales** : lecture seule, groupes publics seulement, aucune liste de membres, aucune donnée personnelle inutile, aucun commentaire/message/adhésion/publication.
3. **Critères Joanna** : 2D cut-out, layout/posing, vidéo-mapping, France/Europe, récence bornée ; le reste est écarté avec raison écrite au journal.
4. **Publication Kamicastle** : annonces générales, source visible « Agent Ninja · Facebook — [groupe public] », dédoublonnage avec veille, catalogue commun et imports, parchemin de retour nommant groupes consultés, pépites ajoutées, doublons et blocages.
5. **Preuves** : journal de mission daté, URL exacte de chaque publication retenue, date de consultation, décision ajouter/écarter. « Facebook consulté » sans liens ne compte pas.
6. **Tests avant branchement** : réponses API simulées (mock), doublons, publication supprimée, groupe devenu privé, limite de quota, offre sans date ni lieu. Aucune candidature sans choix et validation de Joanna ; les candidatures validées partent en lot par la fusion Super Kami, une par une avec progression.
7. **Veille de réouverture** : surveiller le changelog Graph API de Meta ; si une API Groupes revient, relire permissions, revue d'application et conditions avant d'écrire une ligne de connecteur.

En attendant : dépôt manuel d'un lien Facebook par Nova5 ou Joanna reste le repli propre, et le Ninja continue sa tournée sur les sources accessibles.

## Verdict du Juge

**Solide comme préparation, Fragile comme accès actuel.** L'idée est juste et fidèle à Joanna ; la porte technique est fermée depuis avril 2024. On range le plan dans le Livre, on ne construit ni sur une API morte ni sur un scraping de contournement, et le jour où Meta rouvre une porte officielle, le Ninja saura exactement quoi en faire.

## Sources

```text
https://getsocialexport.com/blog/facebook-public-data-export
https://bestfacebookgroupscheduler.com/glossary/groups-api/
https://bestfacebookgroupscheduler.com/guides/groups-api-shutdown-explained/
https://pipefetch.com/guides/facebook-groups-api-alternatives
https://scrapersocial.com/blog/facebook-group-api/
```
