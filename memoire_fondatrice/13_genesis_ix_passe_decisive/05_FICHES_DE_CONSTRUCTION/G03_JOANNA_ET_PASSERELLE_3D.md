# G03 · Traverser en 3D le pli que Joanna a fabriqué

**Objectif.** Greffer sur la passerelle une seule scène explorée à pied et un avatar animé. Conserver le plan jouable comme second rendu.

**Dépendances.** G01 fournit le cycle de vie. G02 fournit la clé durable. Une session en mémoire suffit au développement.

**Connaissances à ouvrir.** [monde.mjs](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/serre/monde.mjs) · [vue.mjs](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/serre/vue.mjs) · [cadence.mjs](https://github.com/Willtrah/kamicastle-site/blob/8a613cb6636d913466e98a22da1df5d97821fd03/atelier_3d/galerie/cadence.mjs) · [character_optimized.glb](https://github.com/Willtrah/kamicastle-site/blob/8a613cb6636d913466e98a22da1df5d97821fd03/atelier_3d/assets/character/character_optimized.glb) · [verifier_clips.py](https://github.com/Willtrah/kamicastle-site/blob/8a613cb6636d913466e98a22da1df5d97821fd03/atelier_3d/scripts/verifier_clips.py) · [CHARTE_AVATAR_JOANNA_4_DIMENSIONS.md](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/10_incarnation_joanna/CHARTE_AVATAR_JOANNA_4_DIMENSIONS.md). Les liens pointent vers les révisions du relevé.

## Fichiers de construction

- `source/client/src/beta/exploration/Passerelle3D.ts` et `avatar.ts` (nouveaux)
- `source/client/public/media/beta/genesis-ix/joanna.glb` (nouvel actif dérivé du GLB sélectionné)

## Exécution

1. Construire le ruban en cinq panneaux depuis `profiler`. Normaliser le repère de la carte, calculer une tangente puis sa normale pour les deux bords. Projeter les déplacements sur la surface praticable et borner les extrémités. La position dans le plan est l’indice du même panneau.

2. Utiliser `cadence.mjs` comme contrôleur et `monde.mjs` comme exemple d’AnimationMixer. Le GLB optimisé de la PR 121 a treize pistes par clip contre une dans celui de la PR 117. Le script de la Galerie mesure 47,7° à la marche et 78° à la course sur le premier. Vérifier les clips idle/walk/run et les axes du GLB avec le script de la Galerie. Appliquer les repères visuels de la charte après revue privée de la silhouette. Relever le SHA des actifs dérivés.

3. Charger Three et le GLB après l’entrée. Joystick, flèches/ZQSD et boutons du plan partagent le même déplacement. Prévoir la perte de contexte et la sortie avant fin du chargement. Détacher renderer et écouteurs. Revenir sur la même station depuis le plan.

**Critères de réussite.** Joanna parcourt les cinq panneaux, s’arrête sur commande et garde son emplacement après bascule au plan. Les trois clips sont identifiés. Trois visites successives ne multiplient pas les contextes. La taille du média et la cadence mesurée figurent dans la preuve.

**Conflits à surveiller.** La Galerie et l’atelier Google ont des versions différentes du même chemin GLB. Utiliser le SHA de la PR 121, conserver les noms d’os. Les scripts de page globaux et le cache Godot ne sont pas des imports de scène.

**Résultat visible.** La forme Paper peut devenir Genesis sur la même passerelle avec une silhouette et un cycle de marche reconnaissables.
