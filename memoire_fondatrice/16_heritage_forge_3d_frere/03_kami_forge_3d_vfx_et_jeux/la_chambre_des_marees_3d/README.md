# La Chambre des marées — version 3D

Une tranche d’horreur à la première personne dans la station océanographique Saint-Lazare.
La map, le Veilleur et ses animations viennent d’une scène Blender 4.5 générée en Python.
Le jeu charge l’export glTF binaire (assets/la-chambre-des-marees.glb) et fonctionne en local.

## Lancer le jeu

Sous Windows, double-clique sur run-game.bat. Le navigateur s’ouvre sur le jeu et la fenêtre
de commande sert de serveur local. Garde-la ouverte pendant la partie.

Si le navigateur ne s’ouvre pas, lance py -m http.server 8765 dans ce dossier puis ouvre
http://127.0.0.1:8765.

## Commandes

- WASD : se déplacer
- Souris : regarder (cliquer sur le jeu pour reprendre le pointeur)
- E : interagir ou accorder une impulsion
- F : lampe torche
- Maj : courir (le Veilleur entend les pas)
- C : s’accroupir
- G : retenir son souffle
- M : afficher ou masquer le plan
- Échap : pause
- 1 ou 2 : choisir une fin

## Contenu

- LaChambreDesMarees.blend : scène source, collections nommées, textures intégrées et rig.
- build_scene.py : construction de la map, des props, des textures, des collisions et des animations.
- assets/la-chambre-des-marees.glb : niveau et personnage animés, prêt pour le jeu.
- assets/colliders.json : volumes de collision utilisés par le contrôleur à pied.
- assets/textures : matériaux et illustration générés pour ce projet.
- vendor : modules Three.js et GLTFLoader locaux; le jeu ne dépend pas d’un CDN.

Pour régénérer la scène, ouvre build_scene.py dans Blender 4.5 ou exécute :

    & "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" --background --python .\build_scene.py
