# Reprendre sans historique

**Point de départ.** Le secteur 13 livre un kit et un jeu autonome. Google peut commencer la refonte sur la branche BÊTA de la Serre. L’intégration du kit au site est le prochain chantier.

| Question de reprise | Réponse |
| --- | --- |
| Où est la dernière copie ? | `Willtrah/kamicastle-sauvegarde` → branche `docs/genesis-ix-passe-decisive` → `memoire_fondatrice/13_genesis_ix_passe_decisive/`. L’index de secteur à la racine de ce dossier donne l’état courant. |
| Quelle base de site ? | `Willtrah/kamicastle-site`, PR 115, `feat/genesis-vi-serre-des-plis@1475f7d3feb3632cfaa22db7830c5d9d060f34dd`. Fable, Genesis III, l’encre, les marées et la Serre sont déjà dans son ascendance. |
| Qui prend quoi ? | A démarre [G01](../05_FICHES_DE_CONSTRUCTION/G01_PREMIERE_PIECE.md). B démarre [G02](../05_FICHES_DE_CONSTRUCTION/G02_REGISTRE_ET_PANTHEON.md). Chaque session peut recevoir directement [son prompt](../08_PROMPTS_DE_PRODUCTION_GOOGLE/LANCEMENT.md). Le tableau [Ordre](../05_FICHES_DE_CONSTRUCTION/ORDRE.md) donne les six lots suivants. |
| Comment reconnaître le premier résultat ? | Une invitation dans l’Observatoire BÊTA. Un premier tir à 0°, force 185, atteint Dark Kami. Son conseil de 6°, force 185, traverse la porte. Cinq plis relient alors le château à la nouvelle aile. Joanna peut partir ou conserver son pli. |
| Où reprendre si le temps manque ? | Si l’invitation manque, reprendre G01 à son premier point de raccord. Si elle existe, vérifier le retour et la mémoire. Si les cinq plis sont jouables en plan, ouvrir G03 pour les rendre traversables en 3D. Noter le dernier SHA distant avant de transmettre. |
| Que faire d’une branche devenue plus récente ? | Comparer la tête annoncée à celle du tableau des révisions. Examiner les fichiers touchés depuis le SHA de référence et conserver la branche de travail existante. Refaire les seules mesures impactées. |
| Où s’arrête la mission Genesis IX ? | Le kit, le prototype et leurs preuves se trouvent dans le dépôt de mémoire. L’intégration BÊTA, la revue artistique et l’essai physique restent entre les mains de l’équipe de construction. Renaissance et l’exploitation du catalogue ont leurs propres PR. |

## Rejouer le prototype

Télécharger [Le_Pli_des_marees.html](../06_PROTOTYPES_ET_COMPOSANTS/pli-des-marees/Le_Pli_des_marees.html) avec le bouton de téléchargement de GitHub, puis l’ouvrir dans un navigateur. C’est la page assemblée à partir des sources reproductibles du kit. Une sauvegarde volontaire sur l’appareil dépend des capacités du navigateur. Le parcours peut être joué en mémoire. Le [mode d’emploi](../06_PROTOTYPES_ET_COMPOSANTS/pli-des-marees/README.md) indique comment reconstruire le fichier et exécuter les tests.

## Preuves disponibles au 30 novembre 2026

| Vérification | Résultat constaté | Portée |
| --- | --- | --- |
| Dépôts et lignées | Têtes revérifiées pour les deux `main`, la Serre, le Livre du 28 novembre et Renaissance. La chaîne 90 → 106 → 108 → 112 → 115 a été confirmée par comparaison de commits. | Deux dépôts Git privés. Les révisions et bases de PR sont dans la [carte](../01_CARTOGRAPHIE_ARCHITECTURALE/EXISTANT.md). |
| Sources du catalogue et des fiches | Le vérificateur a retrouvé 106 emplacements distincts dans 22 couples dépôt/révision en comparant le chemin et le type Git. Il vérifie aussi les profils, workflows, strips et planches. | [Script d’inventaire](../01_CARTOGRAPHIE_ARCHITECTURALE/inventorier.py). Lecture des arbres, sans téléchargement de vidéos. |
| Argon et Sonnet | Le manifeste et la télémétrie ont exactement les mêmes 105 identifiants uniques. Le JSON consolidé contient 193 pépites, 150 moments, 255 outils et 79 sélections. L’arbre compte 47 archives, 7 planches et 105 strips. | L’index d’Argon décrit aussi des livrables prévus. Aucune matrice d’analyse des 105 vidéos, fiche de technique des dossiers 02–10 ni série de prototypes de ces dossiers n’est suivie à la révision de référence. |
| Secteur 09 | 72 profils et 13 workflows dans les deux registres JSON. Sept fiches Markdown dans le dossier de compétences. Le code du moteur et la branche de traitement du CLI ont été lus. | Les allocations et le statut interne « completed » ne prouvent pas une exécution par un fournisseur. Les mandats Google fonctionnent manuellement avec le protocole livré. |
| Catalogue | 99 entrées dans le JSON de `main` du site, même blob sur la Serre. 833 dans la PR 120, avec le même blob que la sauvegarde des 833 offres. | État des fichiers Git uniquement. Aucun nombre d’offres servies en production n’a été déduit. |
| Modules hérités | Sous Node, le chemin de la table à la forge dans la Serre est praticable. Le façonnage et la relecture d'une mémoire vide passent. Les trois stations de la Galerie se terminent. Les trois anneaux d’Émeraude produisent `envol`. | Exécution des modules de règles extraits aux SHA de leurs PR. Les rendus WebGL, le serveur PHP, Blender et Godot ne sont pas couverts par cet essai. |
| GLB optimisé de Joanna | À chemin identique, le fichier de Google (PR 117) pèse 62 108 octets et déclare un canal par clip. Celui de la Galerie (PR 121) pèse 149 964 octets et en déclare treize par clip. Le vérificateur de la Galerie mesure 47,7° pour la marche et 78° pour la course. | Lecture des en-têtes glTF et des rotations du fichier binaire. La ressemblance du personnage relève d’une revue artistique. |
| Le Pli des marées | Six tests passent. Trois portent sur le modèle et le calcul des plis. Trois exécutent le JavaScript du HTML autonome avec un DOM simulé. Sont couverts le rappel, l’échec initial, l’adoption du cap de DK, les cinq pas, l’oubli, le rechargement et les formats futurs. | [Tests du modèle](../06_PROTOTYPES_ET_COMPOSANTS/pli-des-marees/passerelle.test.mjs) et [tests du parcours](../06_PROTOTYPES_ET_COMPOSANTS/pli-des-marees/parcours.test.mjs). Le moteur historique a le blob `82652e27fa9d877e66d33d32d705cce5c32dbb6b`. |
| Rendu, téléphone et stylet | Le scénario Playwright est fourni. La recette visuelle et les mesures réelles de pression, cadence et latence restent à faire. | Le lancement de Chromium n’a pas abouti dans l’environnement de construction. Consigner le matériel et la version lors de la première recette réelle. |

## En cas d’interruption

Depuis les clones autorisés, récupérer les branches du kit et de la Serre. Une lecture de la tête distante et de la liste des chemins suffit pour retrouver la dernière avance.

```sh
git -C kamicastle-sauvegarde fetch origin docs/genesis-ix-passe-decisive
git -C kamicastle-sauvegarde log -1 --oneline FETCH_HEAD
git -C kamicastle-sauvegarde ls-tree -r --name-only FETCH_HEAD -- memoire_fondatrice/13_genesis_ix_passe_decisive
git -C kamicastle-site fetch origin feat/genesis-vi-serre-des-plis
git -C kamicastle-site log -1 --oneline FETCH_HEAD
```

Dans un clone complet de chaque dépôt, après récupération des branches de référence, le contrôle du catalogue de sources se rejoue depuis le dossier du kit.

```sh
python3 01_CARTOGRAPHIE_ARCHITECTURALE/inventorier.py --site /chemin/kamicastle-site --memoire /chemin/kamicastle-sauvegarde
```

Quand une session s’arrête, consigner la fiche possédée, les fichiers écrits, le dernier SHA poussé, la preuve rejouée, la limite réelle et la prochaine action. Une nouvelle session peut ainsi poursuivre sans relire les archives. Le numéro 12 reste réservé à la Cartographie LLMique comparative.
