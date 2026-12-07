# 02 — Deux espaces, pas deux palettes
Étape déposée après la lecture `eadd2b48bc54a3f486e7f7a5e99470efc68adf78`. Les preuves ci-dessous sont des maquettes composées à 1440 × 900 pixels CSS, pas des captures d’un site refondu.

## A — La Chambre des calques
![Accueil A](planches/direction-A-accueil.webp)

Joanna entre dans un film dont les matières sont celles de son métier. Une découpe immense se prolonge au-delà de l’écran ; son épaisseur est visible. Le ciel appartient au papier indigo, à gauche comme à droite. Plusieurs plans de relief s’écartent vers une lumière minuscule. Aucun dessin de château ne fait le travail de la marque.

L’accueil garde ses accès et son astrolabe. Les mots sont posés dans la zone la moins contrastée du monde, sans gros panneau qui enfermerait la scène. Les informations denses reçoivent une surface pleine, brève et tactile. La même logique doit aller jusqu’à la fiche : tranche, repères bleus, encre dense, rouge réservé à l’action. À la table, le monde reste au-delà du cadre ; le papier de dessin conserve sa couleur.

L’effet vedette envisagé est une étoile qui traverse plusieurs plans réels de la composition. Son passage doit rendre leur distance sensible, sans caméra flottante, sans défilement forcé et sans lumière mobile sous les lettres. La première planche est volontairement SANS cette étoile. La direction existe déjà grâce au rapport entre silhouette, lumière et papier.

**Ce que l’Original conserve de meilleur :** identité Kami en pièces, Bricolage et Atkinson, cinq dimensions, barre mobile, repères, rouge clé, atelier neutre, les trois modes de l’astrolabe. Le dessin linéaire de cet instrument dans la planche est une indication de place ; son rendu existant est plus abouti et doit être conservé, pas remplacé par cette simplification.

**Risque propre :** une grande découpe pourrait ressembler à un portail publicitaire. Le ciel doit se poursuivre dans son papier sombre, et non être limité au trou clair. Sur mobile, une fiche opaque peut cacher la majorité du paysage ; cela ne justifie ni de rendre les mots translucides ni d’ajouter 200 px de ciel avant les résultats. C’est la prochaine épreuve.

## B — Le Plateau d’encre
![Accueil B](planches/direction-B-accueil.webp)

Aucun horizon. Le regard tombe verticalement sur une table de tournage qui déborde de tous les côtés. Calques, pivot, crayon rough et papier de pose occupent le même espace que les offres. L’échelle devient celle d’une main. Une grande feuille claire porte les informations ; la lumière oblique révèle les distances par des ombres de contact. La structure est frontale et compacte, presque un outil réel posé sous une caméra.

Cette piste réinvente la scène au lieu de conserver le ciel. La lumière pleine surface et le recouvrement des feuilles remplacent l’étoile. Pas d’étoile dans un bandeau. Le grain et la projection des ombres donnent une présence même à l’arrêt. Sur la table lumineuse, cette continuité matérielle est naturelle.

**Là où B peut gagner :** lecture prolongée en environnement lumineux, sensation d’instrument, cohérence immédiate avec le dessin.

**Là où l’Original gagne :** ouverture, respiration du grand ciel, plaisir de changer de dimension sans se retrouver toujours devant une table. La grande feuille tend aussi à former un conteneur de plus. Une belle macro de papier ne suffit pas à justifier cette perte d’étendue.

## Références précises et transpositions
| Référence regardée/lue | Principe retenu | Application | Ce qui n’est pas repris |
|---|---|---|---|
| Direction artistique KAMI, blob `63fe9f9` | Le métier cut-out donne la matière, le rythme et les repères | A : monde en calques. B : table verticale | Aucun nouveau parcours imposé |
| Plein champ, `246725a` | Monde à la taille de la vitre et cadrage portrait distinct | A conserve cette échelle | Grande italique de prestige et reproduction de son observatoire |
| Ouvrage 02, chap. 2, `3ee0304` | Géométrie du pli et reflet au bord | Coupe monumentale A ; chant de feuille B | Confettis, éclatement de panneaux, empilement de moteurs |
| Chambre des marées, `a3cbcf7` | Une lumière forte situe un lointain ; les plans règlent le regard | Lumière ambre minuscule A ; lampe hors champ B | Import de scène, menace, déplacements de jeu |
| [Walt Disney Family Museum, Lucas Seastrom, 18 septembre 2016](https://www.waltdisney.org/blog/machine-imagination-walt-disneys-pinocchio-and-multiplane-camera) | Plusieurs plans photographiés donnent profondeur et texture | A : occlusion et échelle. B : logique du banc | Aucun décor de film, aucun mouvement caméra obligatoire |
| [Lotte Reiniger, texte de 1936 republié par le BFI](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations) | Personnages et fonds construits avec une matière commune | Même langage pour la scène et la feuille | Aucun personnage ou photogramme de Reiniger |

Les deux sources externes ont été ouvertes. Elles documentent des principes ; elles ne certifient pas cette proposition. Aucun de leurs visuels n’est redistribué.

## Ce qui départagera
Les deux pistes portent les mêmes informations fictives sur l’accueil. Le choix reste provisoire en faveur de A. Il doit tenir sur la fiche à 390 px, en plein écran ET sans étoile, et préserver le dessin dans une vue d’atelier. L’Original doit gagner explicitement là où la proposition régresse.

## Fichiers et limites
- `planches/direction-A-accueil.webp`, `direction-B-accueil.webp` : premières preuves.
- `maquettes/assets/chambre.webp`, `plateau.webp` : peintures générées pour ce dossier, conservées sans dépendance distante.
- `PROMPTS_VISUELS.json` : demandes de génération ; les images sauvegardées font foi, une nouvelle génération peut varier.
- `scripts/composer.py` : reproduction des compositions exactes à partir des actifs archivés.
- Polices embarquées et licences OFL dans `maquettes/assets/`.
- Les planches ne démontrent ni les clics, ni les filtres, ni la persistance du dessin. L’essai d’aperçu navigateur local a échoué ; aucun contournement n’a été tenté. Les compositions sont rendues hors navigateur.
- La reproduction fixe de l’astrolabe simplifie son rendu. Le conserver en production fait partie des invariants.
- Le film n’est pas encore produit à cette étape.
