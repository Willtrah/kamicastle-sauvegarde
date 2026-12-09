# Grande Bibliothèque · Phantom Tech — des orbites au choix d'une planète

- **Source :** [Phantom Tech, Interactive 3D Solar System](https://techwithphantom.wordpress.com/2026/12/07/phantom-tech-interactive-3d-solar-system/), article du 7 décembre 2026 ; référence apportée par Nova V, consultée le 9 décembre.
- **Rayonnage :** Atlas 3D / navigation dans une scène / Planètes bavardes.
- **État :** référence et idée de transposition ; aucune intégration dans KAMI.

## Ce qui a été observé

L'article présente deux dispositions pour les mêmes planètes : orbite autour du Soleil et alignement. Il montre un extrait HTML/JavaScript utilisant Three.js r128 et OrbitControls, un sélecteur de planètes, des libellés, deux ambiances visuelles, une pause, une vitesse réglable et un mode cinéma qui masque l'interface. La scène n'a pas été exécutée dans le cadre de cette fiche.

**Principe à retenir :** dissocier la disposition de découverte de la disposition de choix. Les mêmes objets gardent leur identité alors que leur mise en scène change ; pas besoin de refaire une deuxième scène ni de dupliquer les personnages.

## Transposition proposée : l'Orbite des voix

1. **Découvrir.** Une composition plein écran montre les planètes de KAMI en mouvement. On peut mettre la scène en pause.
2. **Choisir.** À la demande, les mêmes planètes se rangent en une bande stable, nommée et accessible sur téléphone. L'ordre des commandes ne dépend pas de leurs positions 3D. Le choix reste possible sans mouvement ni WebGL.
3. **Parler.** La caméra se fixe sur la planète choisie ; les autres quittent le cadre. Pour Dark Kami, préserver son théâtre de papier et son silence avant la première réplique. Revenir au système ne réinitialise pas la planète choisie ni la discussion. Ne pas importer la fiche astronomique ni ses commandes dans le dialogue.

**Première preuve, si cette idée est reprise :** une seule scène fictive à 390 px : orbite → alignement → Dark Kami → retour. Le même choix doit fonctionner au clavier et avec mouvement réduit. Aucun changement de la production, de la voix ou du moteur de conversation n'est nécessaire pour éprouver ce geste.

## Réemploi

Aucun dépôt, licence explicite de réutilisation ou lien vers une démo jouable n'a été trouvé sur la page inspectée. L'article annonce le code complet, mais l'extrait accessible n'a pas permis de le confirmer. **Conserver le lien et réimplémenter le principe avec les briques de KAMI ; ne pas recopier le code ni les visuels de Phantom sans vérifier leurs droits.**
