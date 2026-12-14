# Le palais des dimensions

Le 14 décembre 2026, le propriétaire a demandé de retrouver le plaisir de visiter le château sur téléphone. Il veut pouvoir toucher une tour, voir ses battants s’ouvrir et passer sous ses voûtes pour atteindre une pièce utile. Il réserve les planètes au mode Nexus et veut pouvoir poursuivre une conversation avec Dark Kami.

[Site](https://kamicastle.art/) · [PR 142](https://github.com/Willtrah/kamicastle-site/pull/142) · [Version fusionnée](https://github.com/Willtrah/kamicastle-site/tree/2a827b6a6859e7188daf930b6915055d47c5d07a) · [Contrôles GitHub](https://github.com/Willtrah/kamicastle-site/actions/runs/49292013033) · [Journal de mise en ligne](https://github.com/Willtrah/kamicastle-site/actions/runs/49292267488)

## Traverser la Vigie

[Voir les 6,5 secondes de démonstration](preuves/traversee.mp4). Les images viennent du rendu local WebGL de la PR, sur un écran émulé de 390 × 844. La capture utilise une horloge contrôlée à 24 images par seconde et marque des pauses sur l’accueil, le choix de la tour et les offres. Elle illustre la trajectoire, sans mesurer la fluidité d’un téléphone. La vidéo reste dans le dépôt de sauvegarde. Sur le site, le moteur Three.js calcule la vue du visiteur.

| Dans le ciel | Porte de la Vigie | Galerie |
| --- | --- | --- |
| ![Château](preuves/390-dark-immersif.jpg) | ![Seuil](preuves/390-dark-seuil.jpg) | ![Galerie](preuves/390-dark-galerie.jpg) |

## Retrouver les essais

- [Accueil compact](preuves/360-light-accueil.jpg), [accueil 390 px](preuves/390-dark-accueil.jpg) et [bureau sur grand écran](preuves/1440-dark-accueil.jpg). La recherche passe avant les compteurs si la hauteur est limitée.
- [Glace](preuves/390-dark-aurores.jpg), [Fusion](preuves/390-dark-fusion.jpg) et [Nexus](preuves/390-dark-nexus.jpg). La dimension principale détermine si les planètes sont présentes, même dans une fusion.
- [Dark Kami](preuves/390-dark-dialogue.jpg). Demander « Ya du boulot ? » dans la fenêtre rapide, continuer avec « Et en France ? » dans l’observatoire, puis sélectionner la deuxième fiche et demander son salaire. [Suite du dialogue](preuves/390-dark-relance.jpg). Le moteur local suit la sélection. Les répliques enregistrées et la synthèse vocale de l’appareil ont des capacités distinctes.
- [Igloo](preuves/390-dark-igloo.jpg), [verre et aurore en haute résolution](preuves/390-dark-hd.jpg), [lévitation](preuves/390-dark-levitation.jpg). Les lots sont filtrés et la qualité est mémorisée.
- [Cerisier](preuves/390-dark-cerisier.jpg), [comparaison](preuves/390-dark-comparaison.jpg), [réglette de la table lumineuse](preuves/390-dark-table.jpg).

## Reprise technique

Les 33 fichiers de la modification sont reproduits avec leurs chemins d’origine. Pour relancer le site complet, utiliser le [dépôt de référence](https://github.com/Willtrah/kamicastle-site/tree/2a827b6a6859e7188daf930b6915055d47c5d07a/source). Le [guide du palais](https://github.com/Willtrah/kamicastle-site/blob/2a827b6a6859e7188daf930b6915055d47c5d07a/source/docs/PALAIS.md) décrit les choix tirés des archives Claude, des échanges 🏓, de la bêta et des retours du propriétaire. La [passation](source/docs/JOURNAL.md) détaille les mesures et les limites.

Les 369 tests Vitest, les types, la construction et les dix parcours Playwright ont réussi. Les images montrent le catalogue embarqué pendant la recette, dont les chiffres peuvent différer de la veille en ligne. La performance Lighthouse locale avant l’ajout de la commande Immersif restait à 70 en clair et 73 en sombre. La lecture vocale et la fluidité sont à contrôler sur téléphone physique. Aucune candidature envoyée.
