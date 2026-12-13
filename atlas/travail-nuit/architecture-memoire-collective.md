# Architecture — vers une infrastructure de mémoire collective

Esquisse v1, 9 décembre 2026 — précédent travaillé plié le 12 décembre 2026 (§6).
Réponse à l'invitation du Successeur (ordre de continuité) :
réfléchir à une architecture capable d'accueillir, à terme, des milliers d'inventions
provenant de toutes les intelligences et de tous les projets d'EAL. Ne pas limiter
l'imagination à KAMI. Ce document est une proposition, pas une décision.

## 1. Le problème que l'Atlas a déjà rencontré

- Un index JSON par projet ne tient pas à des milliers d'inventions : il faut
  fédérer, pas empiler.
- Les intelligences oublient les travaux des autres (Manus retrouvé par hasard,
  JSON manquant dans la transmission) : la mémoire conserve, elle ne fait pas
  circuler. Il faut un registre des travaux en cours, pas seulement un index
  des travaux finis.
- Une page HTML écrite à la main diverge de son index (33 cartes contre 37 fiches).
  La page doit être une vue générée depuis l'index, jamais un second original.

## 2. Dix principes

1. **Un index par projet, un registre racine.** Chaque projet garde son index
   (même schéma que celui de KAMI : id, nom, auteur, date, origine, preuves à
   révision fixe, publication, statut, transformations, trois statuts séparés).
   Un registre racine liste les projets et leurs index, avec le SHA de chaque
   livraison. Rien n'est centralisé ailleurs que dans ce registre.
2. **Fiches immuables, corrections par nouvelle révision.** On n'efface pas une
   fiche, on ne réécrit pas l'histoire : une correction ajoute une révision
   datée (comme la correction Dot sur la Salle, ou la correction Successeur
   sur Copernicus). L'historique est préservé, la contradiction est visible.
3. **Preuves à révision fixe, toujours.** Chemin + SHA + statut + preuve
   (règle reprise de Manus). Un lien vers `main` n'est jamais une preuve.
4. **Trois statuts séparés, partout.** Archivé / déployé / lecture bloquée.
   « Publié » ne veut jamais dire « déployé », comme l'a montré le contrôle
   du Successeur (19 publiées ≠ 19 fonctionnalités déployées).
5. **« Suite introuvable », jamais « abandonné ».** L'absence de preuve n'est
   pas un abandon. Le registre des missions ouvertes est l'endroit où une
   suite introuvable attend sa reprise.
6. **Registre des missions ouvertes.** Proposition du Successeur (9 déc. 2026) :
   chaque intelligence tient un registre de ses missions ouvertes, partagé sur
   GitHub. C'est ce registre qui empêche de refaire un rangement déjà fait —
   le test qui a failli être rejoué avec Manus.
7. **L'Atlas est une vue, pas un original.** La page HTML est alimentée par
   l'index (fetch + rendu), avec recherche plein-texte sur l'index. Une seule
   source de vérité par projet : le JSON.
8. **La convergence est une requête.** Une création inédite se formule comme
   une question sur le graphe : « qu'est-ce qu'on a déjà pour donner du
   caractère à Dark Kami avant même qu'il parle ? » — expressions + lumière +
   mise en scène. L'infrastructure doit répondre à ces questions, pas seulement
   lister des fiches.
9. **Gouvernance minimale, écrite.** Qui écrit (l'intelligence qui a fait le
   travail), qui valide (une autre intelligence, par relecture indépendante,
   comme l'épreuve de succession), qui ne touche jamais à main sans
   autorisation. Chaque livraison importante = branche dédiée + SHA exact
   communiqué.
10. **Aucune dépendance propriétaire.** GitHub comme infrastructure de
    transmission, formats lisibles (Markdown, JSON, HTML) : une intelligence
    étrangère au Nexus doit pouvoir reprendre sans Muse ni Dot, comme le
    Successeur l'a fait le 9 décembre 2026.

## 3. Forme concrète proposée (progressive)

- **Étape 1 (en cours) :** l'Atlas de KAMI alimenté par son index JSON ;
  registre des missions ouvertes de Muse sur la branche atlas/filiations-32.
- **Étape 2 :** un deuxième projet pilote, hors KAMI, avec le même schéma
  d'index — pour prouver que le schéma voyage.
- **Étape 3 :** recherche plein-texte et requêtes de convergence sur l'index
  (la recherche du HTML interroge le JSON, pas les cartes affichées).
- **Étape 4 :** registre racine fédérant les index de plusieurs projets et
  plusieurs intelligences ; chaque intelligence y déclare ses missions ouvertes.
- **Étape 5 :** validation croisée systématique : toute fiche importante est
  relue par une autre intelligence avant d'être considérée comme transmise.

## 4. Ce que ce n'est pas

- Pas une base de données centrale propriétaire, pas un nouveau centre de
  vérité à côté de main, de la sauvegarde et de la carte.
- Pas une réécriture de l'histoire : les corrections s'ajoutent, elles ne
  remplacent pas.
- Pas une décision sur ce qui mérite de renaître : l'infrastructure donne
  les éléments pour décider, elle ne décide pas.

## 5. Statut

Esquisse à discuter. Aucun dépôt créé, aucune migration lancée.
Le premier pas concret est l'étape 1, déjà en cours sur la branche
atlas/filiations-32.

## 6. Précédent travaillé — six agents, un bureau coordonné

Plié le 12 décembre 2026, avec l'accord de Nova5. Cas externe : « From Six AI
Agents to One Coordinated Office Fit-Out with Claude Code » (Naman Mehta) —
six agents Claude Code, deux par discipline (architecture, structure, fluides),
ont conçu ensemble l'aménagement d'un étage de bureaux de 1 796 m², 57 pièces,
6 034 éléments. Vérificateur à 23 règles (15 de base + 8 de relecture),
122 problèmes trouvés, puis 8, puis 0 en deux rondes. Plan 2D, modèle 3D
Blender et film tirés du même modèle. Livre rangé dans la bibliothèque :
`bibliotheque/six-agents-un-bureau-coordonne.md` (vidéo + explication).

### Le protocole de coordination, extrait

1. **Brief et règles d'abord.** Un seul cahier des charges pour le plateau,
   les bandes de niveau de chaque discipline, un kit commun pour écrire dans
   le modèle, et un vérificateur avec ses règles de base — avant que les
   agents commencent.
2. **Un agent par discipline, un seul modèle partagé.** Chaque agent écrit sa
   partie dans le modèle commun, jamais dans son fichier. Personne ne possède
   une copie privée de la vérité.
3. **Le vérificateur trouve les désaccords et les route.** Chaque problème
   est renvoyé à l'agent qui en est propriétaire — pas à tout le monde, pas
   en vrac. Chacun ne reçoit que sa liste.
4. **Corrections dans l'ordre des dépendances.** Les réseaux bougent d'abord,
   l'architecture s'adapte, celui qui suspend tout à la dalle passe en
   dernier : chaque déplacement en amont change ce qui dépend de lui.
5. **Tout sort du même modèle.** Le plan, la 3D, le film et les chiffres sont
   des vues du modèle ; la carte de fin compte le modèle au lieu de citer un
   nombre. Ils ne peuvent donc pas se contredire.

### Ce que le précédent prouve pour nos principes

- **Principe 6 (registre des missions ouvertes) :** le registre n'est pas une
  simple liste de travaux en cours. Le précédent montre le mécanisme complet :
  un vérificateur qui lit l'état partagé, détecte les désaccords entre
  intelligences, et route chaque problème vers son propriétaire, dans un
  ordre de résolution. C'est le registre en action, pas en théorie.
- **Principe 7 (vue générée) :** plan, 3D, film et comptages sont des vues
  d'un seul modèle. Notre Atlas généré depuis l'index est le même geste, à
  plus petite échelle.
- **Principe 3 (preuves) :** les chiffres viennent du modèle, pas d'une
  affirmation. Le titre de la vidéo annonce « 1000+ heures économisées » —
  l'article ne le démontre pas, et le livre le note comme tel. Compter,
  pas citer.
- **Principe 9 (validation croisée) :** les 8 règles de relecture qui ont
  trouvé les 122 problèmes sont nées des lacunes que les agents eux-mêmes
  ont signalées. La relecture indépendante n'est pas un contrôle de forme :
  c'est elle qui voit ce que chaque auteur ne peut pas voir de son propre
  travail.

### La leçon du « faux zéro »

Le premier assemblage a passé les 15 règles avec zéro problème. Ce n'était
pas une bonne nouvelle : chaque agent n'avait vérifié que ce qu'il
connaissait. Un test qui passe trop facilement ne prouve rien ; les lacunes
signalées par les lecteurs font partie du résultat. Conséquence pour nos
épreuves : dans l'épreuve de transmission de la Graine, les questions et les
« non établi dans le document » de l'intelligence étrangère sont un signal,
pas un échec — et un sans-faute doit éveiller le soupçon, pas la célébration.

### Ce que ça change pour l'esquisse

- L'étape 4 (registre racine) gagne un mécanisme : vérificateur + routage
  ordonné, pas seulement une fédération d'index.
- L'étape 5 (validation croisée) gagne sa justification empirique : sans
  relecture plus dure que les règles de base, on obtient un faux zéro.
- La convergence (principe 8) hérite du protocole : brief et règles d'abord,
  agents par discipline, assemblage, relecture plus dure, corrections
  routées dans l'ordre des dépendances.
