# G06 · Transmettre un trait physique à la table virtuelle

**Objectif.** Dessiner trois poses sur une table locale, matérialiser un trait et permettre une saisie équivalente au clavier.

**Dépendances.** G02 pour les preuves ; contrat d’hôte de G01 pour l’entrée dans la BÊTA. Le poste de travail peut avancer indépendamment de G03–G05.

**Connaissances à ouvrir.** [TableLumineuse.tsx](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/studio/TableLumineuse.tsx) · [tableModel.ts](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/studio/tableModel.ts) · [LIVRE_MAGIQUE_20261128.md](https://github.com/Willtrah/kamicastle-site/blob/da6591e2b822c8027644edeaa0f1879bf2eb0ba9/source/docs/LIVRE_MAGIQUE_20261128.md). Les liens pointent vers les révisions du relevé.

## Fichiers de construction

- `source/client/src/beta/bridge/TableDesGestes.tsx`, `trait.ts` et `exportLocal.ts` (nouveaux)

## Exécution

1. Au pointerdown volontaire, capturer le pointeur de la surface. Transformer `clientX/Y` dans son rectangle, borner pression [0,1], traiter annulation et perte de focus. Préserver le brouillon précédent quand un trait est interrompu.

2. Ajouter un contrôle d’épaisseur et une commande clavier pour poser, déplacer et valider des points. Montrer le résultat à l’échelle de la table et exporter un PNG local à la demande. Utiliser un tampon borné et échantillonner par distance.

3. Relier au ruban seulement après « Matérialiser ». Mesurer entre arrivée de l’événement et peinture, puis essayer sur une vraie tablette si disponible. Les protocoles matériels natifs, le contrôle distant et le son restent des lots séparés.

**Critères de réussite.** Trois poses peuvent être produites à la souris ou au clavier, un tracé interrompu ne se ferme pas accidentellement et le PNG s’ouvre localement. Indiquer séparément pression synthétique et pression mesurée sur appareil.

**Conflits à surveiller.** La Table lumineuse historique contient les travaux réels et son modèle de projet. Garder un format BÊTA indépendant et ouvrir l’atelier par choix explicite.

**Résultat visible.** Un trait change d’épaisseur sous le geste et se plie en un objet de papier après validation.
