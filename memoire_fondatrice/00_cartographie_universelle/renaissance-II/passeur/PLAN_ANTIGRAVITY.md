# Prêter une image · plan pour Antigravity

**Décision à matérialiser dans KAMI Original.** Permettre à Joanna de juger un changement de rythme sur le dessin qu’elle a sous la main. Le temps qu’une pose gagne se prend sur la suivante. Elle peut voir exactement quelle image a changé et revenir immédiatement au crayon. La première livraison est un essai en lecture seule.

## La même demi-seconde, avant et après

Scène fictive, dans une journée de travail. Le pied d’un personnage touche le sol. Le genou se plie, puis le corps se redresse. La coupe est déjà calée. Joanna soupçonne un problème de poids. Elle hésite à redessiner le genou.

**Aujourd’hui.** Sur la Table, elle peut dupliquer le contact et lancer la lecture. Son plan gagne alors une image. Pour le comparer à durée égale, il lui faut retirer une autre image, confirmer la suppression puis retrouver le rythme de départ. Le mécanisme d’annulation décrit dans la Table concerne les traits de chaque dessin. Essayer une hypothèse de timing demande donc de manipuler le film qui lui sert de référence.

**Avec la passe.** Elle s’arrête sur la dernière image du contact, touche **Essayer +1 image**, puis **Lire l’essai**. Si le personnage paraît enfin peser, elle sait quel réglage reporter. S’il flotte encore, elle revient directement à sa pose pour travailler l’amorti. Dans les deux cas, elle peut montrer du doigt l’unique instant sur lequel elle a fondé sa décision.

| Plan fictif à 24 images/s | Approche | Pied au sol | Genou fléchi | Redressement |
| --- | --- | --- | --- | --- |
| Original, 12 images | 01–04 | 05–06 | 07–09 | 10–12 |
| Essai, 12 images | 01–04 | 05–07 | 08–09 | 10–12 |

À **07**, l’original montre le genou fléchi et l’essai montre encore le pied au contact. À **08**, les deux versions se retrouvent. Le premier contact, la fin de la coupe et la demi-seconde totale restent calés. Cette seule cellule permet d’expliquer l’essai à quelqu’un qui a manqué la différence en lecture.

## L’idée que j’ai écartée

Ma première piste était un coach capable de désigner la pose à corriger. Il lui aurait fallu connaître l’intention du plan avant même que Joanna l’ait formulée. Ici, elle désigne le contact. Kami lui prête une variante et lui laisse le verdict.

J’admire la modification compensée au montage (*rolling edit*). Dans Premiere, déplacer la coupe entre deux plans conserve leur durée cumulée. Le défi précis de Kami est plus étroit. Sur un téléphone, en partant du crayon, Joanna doit pouvoir éprouver un décalage d’une image, l’inspecter à l’arrêt et retrouver son dessin en cours, même sans projet enregistré. Une monteuse qui doit régler plusieurs coupes et pistes audio gagnera à rester dans Premiere. Pour changer les expositions d’un plan multicouche, Harmony garde sa place. La supériorité du geste mobile reste à éprouver avec Joanna. [Montage dans Premiere](https://helpx.adobe.com/premiere/desktop/edit-projects/trim-clips/perform-rolling-edits.html) · [Expositions dans Harmony](https://docs.toonboom.com/help/harmony-24/premium/timing/extend-single-exposure.html)

J’avais imaginé deux bandes de celluloïd translucides, qui glissaient l’une sur l’autre pour révéler le pied. Je les retire. Deux boutons, la même feuille aux mêmes coordonnées et la possibilité de rester sur l’image 07 portent toute l’idée. Le comparateur de plaques de Lowell m’intéresse pour cette raison. Quand le regard reste au même endroit, un seul détail peut devenir lisible. Ici, Joanna choisit chaque bascule. [Archives de l’observatoire Lowell](https://collectionslowellobservatory.omeka.net/exhibits/show/historic-buildings/pluto-discovery-telescope-dome)

## Ce que Joanna voit à 390 px

Dans la Table en pause, la commande se trouve à côté du transport, après la sélection d’une image. L’ouverture conserve le canevas au même endroit. À 390 px de large, viser 16 px de marge de chaque côté et un cadre de 358 × 224 px au rapport actuel du dessin. L’essai utilise ce cadre. Le bandeau du brief garde sa position et son état de pliage.

| Sur l’écran | Comportement attendu |
| --- | --- |
| **Image 07 sur 12 · 24 images/s** | À l’ouverture, montrer la cellule qui diffère, à l’arrêt. À l’oral comme à l’écran, on sait quelle version est affichée. |
| **Original** / **Essai +1** | Deux commandes côte à côte, 44 px de haut au minimum. Un toucher sélectionne une version. Clavier et lecteur d’écran donnent accès au même choix et à son état. |
| **Lire l’original** ou **Lire l’essai** | Une seule lecture, du même début à la même cadence. À la fin, revenir à 07. Changer de version pendant la lecture l’arrête sur 07. En mouvement réduit, conserver les deux vues fixes. « Précédente » et « Suivante » déplacent seulement le curseur d’essai. |
| **Contact jusqu’à 07 · pose suivante à 08** | Ligne courte qui permet de reporter le réglage si Joanna le souhaite. « Contact » est le mot de la fixture. Pour un dessin libre, afficher les numéros des poses et des images. |
| **Revenir au dessin** | Retrouver l’image 06 choisie à l’entrée, sa couleur, son outil et sa pelure. Échap ferme aussi l’essai et restitue le focus. |

Papier layout, encre indigo et chiffres tabulaires de la charte. Un trait bleu sous la cellule 07 guide l’œil. Le libellé et l’état sélectionné portent la même information. En Salle noire, le cadre autour du dessin adopte les tons du thème, le dessin garde son fond de travail. De l’affiche de l’équipe, je garde la direction des regards vers un même point. Ici ce point est le talon. Le raccord fonctionne en silence.

## Décisions de construction

**Point de départ.** La tête de conception est le site #127 à `19772c0a16eb8c94cfbe245a50fe1dcbb8e92c93`, empilée sur le socle #126. Le jour du raccord, relever la tête courante de cette lignée et vérifier la propriété de la Table. Le mode d’essai vit au niveau du plan ouvert. L’atelier libre et l’arrivée par un brief y accèdent de la même façon. [Points de raccord vérifiés](SOURCES_ET_SUITES.md)

1. **Entrée unique.** Prévoir un petit composant `source/client/src/studio/EssaiExposition.tsx` et une fonction pure dans `source/client/src/studio/essai-exposition.ts` (chemins proposés). À l’ouverture, `TableLumineuse.tsx` leur fournit les images en mémoire, la cadence et l’index sélectionné en lecture seule. La Table reste montée. Admettre le geste lorsque le crayon est levé, le film arrêté et les commandes de confirmation, d’export ou de publication fermées. Cela inclut un film qui comporte des traits non enregistrés.
2. **Trouver une tenue.** Dans le modèle actuel, chaque cellule a son propre identifiant, même après duplication. Deux cellules sont une tenue si leur séquence ordonnée de traits est exactement identique, y compris outil, couleur, taille, ordre des points, coordonnées et pression. Comparer les valeurs de dessin en ignorant seulement l’identifiant de cellule. Partant de la sélection, suivre les copies contiguës du dessin courant jusqu’au premier dessin différent. L’essai est possible si ce dessin suivant a lui-même au moins deux cellules identiques et si les deux poses portent des traits. Dès que cette condition échoue, l’original reste disponible. Expliquer par exemple « La pose suivante ne tient qu’une image. » Le film de démonstration actuel compte six poses animées. Utiliser un plan fictif préparé pour la revue, accessible séparément du film en cours. Ne jamais fabriquer une tenue dans le dessin de Joanna pour rendre le bouton actif.
3. **Prêter sans éditer.** Soit `r` l’index de la première cellule de la pose suivante, compté depuis zéro. Pour lire l’original à l’instant `k`, afficher la cellule `k`. Dans l’essai, afficher `r − 1` uniquement lorsque `k = r`. Partout ailleurs, conserver `k`. L’index témoin affiché à Joanna vaut `r + 1`. Le nombre de cellules et la cadence restent identiques. Une forme redessinée presque à l’identique constitue un dessin distinct. Aucun jugement de ressemblance visuelle n’est nécessaire.
4. **Rendu et retour.** Réemployer `dessinerImage` de `tableModel.ts` dans une surface de comparaison en lecture seule, au même cadrage et avec le même fond pour les deux versions. Garder la tête de lecture d’essai et son horloge locales. Ni la pelure ni le pointeur du crayon ne sont rendus dans les deux aperçus. Pendant l’essai, neutraliser la saisie sur le canevas de travail et les commandes qui modifient le film. Fermer l’essai sur demande, au passage en arrière-plan ou en quittant l’atelier. Arrêter alors son horloge et libérer ses références. Si le plan source change, fermer l’essai. Un rechargement suit le comportement habituel de la Table, y compris pour un dessin non enregistré.
5. **Frontière de données.** L’aperçu n’appelle aucun mutateur du projet, aucune commande du Fil et aucune sauvegarde. Il n’accède ni au réseau ni au stockage. La clé `kami-table-lumineuse-v1`, le préfixe `kami-fil-carriere-v1:`, les révisions d’exercice, le catalogue, la porte privée et l’action de candidature restent sous leurs propriétaires existants. La capacité de conserver une nouvelle version du timing fait l’objet d’une décision ultérieure et explicite.

**Antigravity** possède ce raccord, les libellés, le dessin de la commande et la preuve mobile. À lui de choisir le relief du bouton et la manière de loger la frise au-dessus du pouce. Le cadrage commun, le retour au bon dessin et l’absence d’écriture font partie du geste. **Codex** intervient sur demande si l’aperçu exige un mutateur de la Table, si l’historique change en le fermant ou si une future application du réglage réclame un contrat réversible. Dans ce cas, suspendre uniquement l’application du réglage et conserver l’essai en lecture seule si son indépendance est démontrée.

## La preuve qui termine la passe

Antigravity remet une courte séquence sur un plan fictif à 390 × 844. Partir d’un dessin avec une modification non enregistrée et une sauvegarde antérieure distincte. Montrer l’original, l’essai, la cellule 07 à l’arrêt, le retour à 06 puis la reprise du crayon. Comparer le plan en mémoire et les octets sauvegardés juste avant l’entrée et juste après le retour, avant le nouveau trait. Rendre l’essai également lisible en mouvement réduit. Distinguer appareil physique et émulation dans le compte rendu.

La question de recette à poser à Joanna est « Sur quelle image ça change, et qu’as-tu envie de faire de ton genou maintenant ? » Elle peut préférer l’original ou juger l’écart imperceptible. Si elle doit agrandir deux vignettes, redessiner, enregistrer ou quitter son plan pour comprendre l’essai, revenir au geste avant d’élargir Renaissance. La [recette en quatre lignes](README.md#recette-de-la-première-passe) fixe la fin de cette première matérialisation.
