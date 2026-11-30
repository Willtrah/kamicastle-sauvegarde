# Le Pli des marées

Une graine tourne autour des deux Kami. Un cap gagnant produit cinq panneaux de papier que Joanna peut parcourir. Le choix d’un guide, l’adoption de son conseil et la conservation de la passerelle demandent chacun un geste distinct.

## Ouvrir le jeu

Télécharger [Le_Pli_des_marees.html](Le_Pli_des_marees.html) et ouvrir le fichier dans un navigateur moderne. Pour le reconstruire avec Python 3.9+, exécuter la commande suivante depuis ce dossier. La page emporte son dessin, ses styles, le moteur et la scène.

```sh
python3 exporter.py Le_Pli_des_marees.html
```

Pour travailler sur les modules, servir le dossier sur l’interface locale.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:8000/index.html`. Le cap initial (0°, 185) manque la porte. Demander le cap de Dark Kami, l’adopter, lancer la graine puis avancer cinq fois. « Garder ma passerelle ici » active la mémoire locale de l’origine du navigateur. Un navigateur qui refuse le stockage permet de finir la visite en mémoire. Un format futur ou illisible reste conservé jusqu’au geste « Oublier ».

## Ce qui se réutilise

| Fichier | Rôle |
| --- | --- |
| [moteur-genesis-v.mjs](moteur-genesis-v.mjs) | Copie exacte du [moteur de la base BÊTA](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/public/genesis-v/moteur.mjs), blob Git `82652e27fa9d877e66d33d32d705cce5c32dbb6b`. Cette copie rend le prototype autonome. Dans le site, injecter le moteur existant. |
| [passerelle.mjs](passerelle.mjs) | Valide un accomplissement et découpe la ligne de vol en parties de longueur égale. Module sans DOM ni stockage. |
| [scene.mjs](scene.mjs) | Commandes, guides, rendu SVG, déplacement et conservation facultative sous une seule clé. À adapter au cycle de vie React dans le lot G01. |
| [index.html](index.html) | Plan du jeu, paysage de papier, contrôles clavier, tactile et mode calme. |
| [exporter.py](exporter.py) | Assemble les trois modules privés dans un HTML autonome. Aucune requête externe. |

La conservation utilise un verrou d’origine quand disponible pour préserver le premier pli écrit entre deux onglets. La version, le type et les paramètres sont contrôlés à la lecture. Un prétendu succès est rejoué par le moteur. La figure représente une salle en plan et les cinq stations. La promenade libre 3D relève de G03.

## Recette

```sh
node --test passerelle.test.mjs parcours.test.mjs
```

Six tests passent sous Node 24.22.3. Trois vérifient le modèle. Trois exécutent la page assemblée avec un DOM simulé et contrôlent commandes, persistance et refus de stockage. Pour la recette graphique, [recette_navigateur.py](recette_navigateur.py) exerce le rappel en vol, les cinq stations, l’oubli entre onglets, un format futur, le refus de stockage et le fichier autonome à 390 px. Exécuter la recette avec Playwright Python et Chromium déjà installés.

```sh
python3 recette_navigateur.py
# ou, pour un Chromium installé séparément
python3 recette_navigateur.py --chromium /chemin/vers/chromium
```

Le lancement Chromium local était indisponible dans l’environnement de construction de Genesis IX. La validation visuelle finale sur navigateur et la prise en main sur téléphone physique restent ouvertes. La recette n’appelle aucun service du château.
