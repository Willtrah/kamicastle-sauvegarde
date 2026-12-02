# Renaissance II — Passe décisive · relevé 2026-12-02

Statut : étude du meneur, préparatoire à la mission Astra ULTRA. Ce n'est pas une livraison attribuée à Astra. Accès PC non confirmé ; lectures GitHub uniquement. Aucun déploiement. KAMI Original exclusivement.

## Décision de convergence

Une opportunité peut devenir un parcours professionnel : annonce réelle → Écho studio (preuve ou hypothèse) → brief d'exercice → atelier existant → réalisation privée et évaluation formative → préparation manuelle de candidature. Ne pas reconstruire l'atelier ni le collecteur. L'utilisateur garde le choix de postuler sans exercice.

## Constats vérifiés dans les sources GitHub

- [PR 123](https://github.com/Willtrah/kamicastle-site/pull/123), branche feat/renaissance-kami-original, ouverte vers main. La liste de fichiers inclut aussi le catalogue et l'atelier 3D : ne pas fusionner aveuglément.
- [FicheOffre.tsx](https://github.com/Willtrah/kamicastle-site/blob/feat/renaissance-kami-original/source/client/src/v2/fiche/FicheOffre.tsx), blob ed8cda813142944b1c7aab4bb04ca194a7cb5df7 : le bouton exercice est un lien vers #atelier/table ou #atelier/pose-cle ; aucun identifiant de brief transmis dans ce lien. La candidature existe séparément.
- [studios-adn.ts](https://github.com/Willtrah/kamicastle-site/blob/feat/renaissance-kami-original/source/shared/studios-adn.ts), blob c7de0e4c0309c68d358feec89379f4218ac3882e : sept presets, détection par sous-chaîne dans entreprise+titre+description, fallback déduit. Le booléen identifie ne prouve ni le pipeline réel ni des critères de recrutement. Exemple de risque : un autre studio citant Arcane peut être identifié Fortiche. Préférer un alias d'entreprise confirmé, et étiqueter les inférences et exercices comme tels.
- [Atelier.tsx](https://github.com/Willtrah/kamicastle-site/blob/feat/renaissance-kami-original/source/client/src/studio/Atelier.tsx), blob a6e01837c280c682b659d89a33b2705f3bc2f800 : route par onglets, TableLumineuse et PoseCle chargées à la demande. [TableLumineuse.tsx](https://github.com/Willtrah/kamicastle-site/blob/feat/renaissance-kami-original/source/client/src/studio/TableLumineuse.tsx), blob c6738e33d681f131126df70b8ee91c08fa54c99a : projet, pelure, 24 ips, confirmation nouveau/reprise, export ; ne rien réinitialiser automatiquement.
- [types.ts](https://github.com/Willtrah/kamicastle-site/blob/feat/renaissance-kami-original/source/shared/types.ts), blob 7a64de477350393e7c3ec5d9509180acd3edc520, schéma Zod Offre existant. [offres.ts](https://github.com/Willtrah/kamicastle-site/blob/feat/renaissance-kami-original/source/shared/offres.ts), blob 27e4715262f0851de5b979821bf5acf93b0bd289 : urlCanonique, indexOffres, memeOffre, dedoublonner ; réutiliser plutôt que créer une seconde identité d'offre.
- [PR 4](https://github.com/Willtrah/kamicastle-sauvegarde/pull/4) ouverte, modèle de workflow non activé d'après son auteur. [nouveautes_diff.json](https://github.com/Willtrah/kamicastle-sauvegarde/blob/google/mission-004-explorateur-h24/memoire_fondatrice/15_explorateur_h24_kami/nouveautes_diff.json), blob a645ec25f41c6b00078c03cefff5a1127a24af1a : cycle 4, status ok, nouvelles_offres_nettes=0, total_offres_inedites_actives=10, nouvelles_offres=[] ; deux nouveaux connecteurs. Le différentiel n'est PAS un snapshot et 0 nouveauté ne signifie pas 0 offre active. Ne pas importer les compteurs comme offres. Ne pas présenter les 10 comme vérifiées en temps réel.
- [PR 3](https://github.com/Willtrah/kamicastle-sauvegarde/pull/3) ouverte ; BUREAU.md blob 2ee864ae6ccf908a4164f27e51cae69356d93a43 : état des missions et ressources avec références Git.
- [Catalogue Genesis IX](https://github.com/Willtrah/kamicastle-sauvegarde/blob/docs/genesis-ix-passe-decisive/memoire_fondatrice/13_genesis_ix_passe_decisive/02_PATRIMOINE_REUTILISABLE/CATALOGUE.md), blob a6777c86a383df0a1d7fa6ef1990a1ea95a7c603 : réutilisation de la Table, Pose clé, primitives de mouvement, bibliothèque artistique et charte des quatre dimensions. Les ressources ne sont pas toutes exécutables ou autorisées.
- ATELIER_PRO_CADRAGE.md, ARCHITECTURE_COACHING_ATELIER.md, ENQUETE_OUTILS_ATELIER.md : 404 sur la branche Renaissance ; ne pas supposer leur intégration. Rechercher leur révision d'origine si nécessaire.

## Priorité P0

Préserver l'identité des offres, les statuts utilisateur, le catalogue de référence PR 120 (833 entrées rapportées), ses protections, et les services voisins. Aucune écriture du catalogue dans cette passe. Ni merge, ni déploiement, ni activation H24. Ne pas utiliser un nombre cible comme preuve de contenu ; comparer identifiants, provenance et empreintes des données avant/après sur la base validée.

## Premier objectif visible

Une annonce donne accès à un brief pédagogique contextualisé, persistant localement, sans écraser un dessin en cours. Joanna peut reprendre le brief, pratiquer, revenir à l'offre et choisir elle-même son action. Démontrer sur une fixture fictive explicitement marquée, puis sur une offre autorisée. Les lots Google seront détaillés dans la passation suivante.
