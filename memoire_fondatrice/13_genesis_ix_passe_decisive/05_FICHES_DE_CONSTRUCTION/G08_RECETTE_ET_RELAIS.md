# G08 · Assembler les lots sur une branche BÊTA et livrer une preuve rejouable

**Objectif.** Valider parité professionnelle, visite artistique et reprise par une nouvelle intelligence.

**Dépendances.** G01–G07 pour la livraison complète. La première tranche G01+G02 peut recevoir une revue partielle datée.

**Connaissances à ouvrir.** [PLAN_PARTAGE.md](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/PLAN_PARTAGE.md) · [package.json](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/package.json) · [recette-genesis-vi.mjs](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/scripts/recette-genesis-vi.mjs) · [offres.json](https://github.com/Willtrah/kamicastle-site/blob/df9dc809a0d61f0dd8341b9f66c984ad2cd93f6c/source/client/public/data/offres.json) · [INCIDENT_CATALOGUE_GENESIS_VII.md](https://github.com/Willtrah/kamicastle-site/blob/ffca379e1e9dd48084d0cc1e5c33e371359c3ec4/source/docs/INCIDENT_CATALOGUE_GENESIS_VII.md). Les liens pointent vers les révisions du relevé.

## Fichiers de construction

- `source/docs/JOURNAL.md`, `source/MANIFEST.md`, `PLAN_PARTAGE.md` de la branche dédiée
- Fichiers de preuve locaux ou autorisés dans la PR BÊTA ; identifiants synthétiques pour les parcours métier.

## Exécution

1. Relever base et tête de chaque lot, inspecter les chemins en conflit. Former une branche d’intégration dérivée de la PR 115. Prélever les commits de feature relus, exclure les fichiers de production, données et workflows ; toute fusion de PR reste une décision humaine.

2. Sur le diff stabilisé, depuis `source` : `npm ci`, `npm run check`, `npm test`, `npm run build`. Comparer le blob du catalogue, les chemins API/porte et workflows avec la base de travail. La comparaison des 99 et 833 entrées sert à vérifier les sources, pas à remplacer la copie.

3. Recetter 390 px et bureau : six portes, liste/fiche d’offre, atelier, chambre, pont-levis ; bascule originale/BÊTA, clavier, plan sans WebGL, réduction du mouvement, mémoire refusée, refus de guidage et reprise d’un pli. Tester la tablette réelle seulement si disponible. Produire capture ou courte vidéo sans données personnelles.

**Critères de réussite.** Une intelligence fraîche refait le parcours avec la fiche et le commit. Toute différence de parité est documentée, chaque fichier modifié a une mission propriétaire, et la PR de site reste en brouillon. Aucun déploiement n’est nécessaire à la preuve.

**Conflits à surveiller.** Les PR d’exploitation et Renaissance peuvent évoluer pendant la refonte. Ne jamais forcer une tête qui a changé ; refaire uniquement les vérifications rendues caduques.

**Résultat visible.** Une PR relisible accompagne un parcours démontrable et un relevé sincère des validations sur matériel.
