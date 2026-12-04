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

Les fiches distingueront code archivé, prototype rejouable, trace d’une intention et adaptation proposée. Aucune archive n’est recopiée ou exécutée. Le contrôle de secrets n’est pas terminé ; l’absence de fichier nommé comme un secret ne vaut pas assainissement.
