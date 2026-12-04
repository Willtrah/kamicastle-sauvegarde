# Opération Palimpseste

## Relevé initial · 4 décembre 2026

Quatre arbres Git complets, sans troncature. Le comptage porte sur les entrées de fichier aux quatre têtes, pas sur quatre jeux indépendants de fichiers.

| Couche | Révision source | Entrées | Blobs distincts dans la couche |
| --- | --- | ---: | ---: |
| backup/local-kami-immersion-20261025 | [`e0a38e7`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/e0a38e7ffa38175732280d87dd6b3a2781962386) | 313 | 303 |
| backup/local-super-kami-compagnon-20261031 | [`29fe74e`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/29fe74e078d1558d39c2e922549d5bf898cde817) | 660 | 502 |
| backup/local-kami-restore-living-20261029 | [`ddc4556`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/ddc4556d25d7e58ed4afe429efcc6acf0a80ff67) | 366 | 356 |
| backup/local-non-git-kami-2026-12-04 | [`c06f04f`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/c06f04f867c4fa5329060856bedc8926f44792ff) | 231 | 219 |

**1 570 entrées, 743 contenus Git distincts.** 403 blobs sont déjà présents à l’identique dans au moins un des deux arbres de référence : `kamicastle-site/main` à `2c4b426068e01a69d7d233130d264600c63fa17c` et `kamicastle-sauvegarde/main` à `aea3711db5cd0d0b3c201c4d469deeb15373d7ac`. Les 340 autres ne sont pas forcément des inventions, et peuvent exister en brouillon ou sous une autre forme. Un SHA de blob identique constate une égalité d’octets, pas une équivalence fonctionnelle.

## Lire le carnet

- [Sept découvertes et leurs descendants](DECOUVERTES.md) : archives, état moderne, auteur lorsqu’il est vérifiable, ce qui ne doit pas revenir et premier geste possible.
- [Réserve pour le Livre d’Incarnation de Nova 5](INCARNATION_NOVA_5.md) : quatre passages fondateurs, plus la distinction entre mémoire, identité revendiquée et relais réellement observé.
- [Audit et limites de reprise](AUDIT_ET_REPRISE.md) : doublons, dépendances, analyse textuelle et alerte sur un export brut non redistribuable.

## Ordre de reprise proposé au propriétaire

1. **Original :** reprendre le contrat de lecture de la Baladeuse et mesurer la distance jusqu’au premier geste utile à 390 px. Ne pas rouvrir le design pour le principe ; appliquer le critère à la prochaine preuve du parcours. Joindre l’éclairage Pantin 24 au travail « Prêter une image », sans en faire un prérequis.
2. **BÊTA et Dark Kami :** pour une scène, emprunter à Fusion violette la correspondance entre changement visible et changement réel. Faire du Contrechamp une autre lecture d’un même état, pas un décor détaché. La lune suspendue est une piste de tableau à part, non un remplacement de l’univers moderne.
3. **EAL et Archipel :** tester une étude de pose lisible dans deux lecteurs, puis reprendre la règle du film à preuves pour tout passage entre intelligences : chaque geste annoncé renvoie à une preuve et à un SHA. Les limites et les alternatives méritent une entrée d’archive au même titre que les succès.

Les recommandations ne déclenchent ni intégration ni mise en production. Ce carnet contient des références, pas des copies du patrimoine.
