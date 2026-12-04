# MISSION — Site de veille emploi de Joanna

## Demande d’origine (mots de Joanna)
> « Perso quand je vais chercher du travail j’aimerais bien avoir accès à ton site ! Un site ciblé pour mon profil réparti en 3 spécialités (animatrice 2D cut out, chara Layout Posing artiste et technicienne vidéo mapping). Je veux pas qu’il envoie / candidate à ma place mais j’aimerais bien avoir le même système de menu dans lequel il me répertorie toutes les annonces qu’il trouve en ligne, que ce soit sur LinkedIn, Facebook ou des sites spécialisés comme Jobotropo. Qu’il analyse les descriptions des jobs et qu’il me mette à combien de % mon profil colle à l’annonce et qu’il me donne les contacts, les mails, tout ça. Comme ça moi derrière je regarde ce qu’il manque à mon CV pour le modifier par exemple et je postule à la main pour contrôler ce que j’envoie. […] Mon problème c’est pas que j’ai la flemme de postuler, c’est de trouver les annonces surtout (partout en France / Europe). Si un petit bot travaille pour moi un peu tous les jours et que j’ai juste à checker mon site pour voir si j’ai de nouvelles opportunités, c’est cool ! »

## Ce que le site doit faire
1. **Collecter chaque jour** des offres en France et en Europe pour les 3 spécialités (sources : `docs/SOURCES.md`).
2. **Dédoublonner** : une même offre publiée sur plusieurs sites n’apparaît qu’une fois, avec toutes ses sources.
3. **Classer** chaque offre dans une ou plusieurs spécialités.
4. **Noter** l’adéquation profil/offre de 0 à 100 %, avec :
   - les **points forts** : compétences et logiciels de Joanna présents dans l’annonce ;
   - les **manques** : compétences, logiciels ou langues demandés absents du profil → ce qu’elle pourrait ajouter ou mettre en avant dans son CV.
5. **Extraire les contacts publiés** : e-mail, téléphone, nom du recruteur, lien de candidature. Rien d’inventé.
6. **Signaler les nouveautés** depuis la dernière visite.
7. **Ne jamais postuler.** Les seules actions sont : ouvrir l’annonce, copier l’e-mail, marquer un statut, masquer.

## Menu (même logique que Sofiene Job, adapté)
| Menu | Contenu |
|---|---|
| Tableau de bord | Compteurs : nouvelles offres, offres ≥ 70 %, par spécialité, dernière collecte |
| Offres | Liste filtrable : spécialité, score minimum, pays/ville, télétravail, contrat, source, statut, date |
| Contacts | Studios et recruteurs issus des annonces, avec contacts publiés et lien vers l’offre |
| Mon profil & CV | Résumé du profil + manques les plus fréquents dans les offres (« ajouter à mon CV ? ») |
| Ajouter une annonce | Coller un lien ou le texte d’une annonce LinkedIn/Facebook → analyse et notation |
| Sources | État de chaque source : dernière collecte, nombre d’offres, erreur éventuelle |

Statuts d’une offre : Nouvelle → À regarder → Postulé à la main → Réponse reçue / Écartée.

## Barème de score (V1 déterministe, ajustable dans `profil/joanna_profil.yaml`)
| Critère | Poids |
|---|---|
| Spécialité et intitulé du poste | 40 |
| Logiciels demandés / maîtrisés | 25 |
| Lieu, mobilité, télétravail | 15 |
| Contrat et niveau d’expérience | 10 |
| Langues | 10 |

Une analyse rédigée par IA est optionnelle (V2), désactivée par défaut, et ne remplace jamais le score calculé.

## Hors périmètre V1
- Envoi de candidatures, lettres de motivation automatiques, messages aux recruteurs.
- Comptes utilisateurs multiples. Le site est privé, pour Joanna seule.
