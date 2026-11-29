# Message à coller dans Claude, onglet « Chat », avec le connecteur Higgsfield

À joindre à la conversation si possible : `C:\Users\SaidiFamily\Desktop\kamicastle-site\source\docs\BETA_DIRECTION.md` et les images `sakura.webp` et `glace.webp` de `kamicastle-site\source\client\public\media\v2\` (références de style).

Colle tout ce qui suit la ligne.

---

Tu pilotes Higgsfield pour la BÊTA « Château de papier » du site de Kami, une animatrice 2D cut-out. Le site devient un atelier d'animation la nuit : un château de conte en papier découpé (pop-up) posé sur le disque lumineux d'une table d'animation, six portes qui ouvrent les rubriques, un pantin de papier articulé. Travaille sans me poser de questions et enchaîne jusqu'au bout de la liste.

## Priorité : les vidéos

L'essai illimité finit le 13 novembre vers 13 h. Les vidéos sont ce qui a le plus de valeur : **génère le plus de vidéos possible, d'abord**, les images ensuite seulement quand une vidéo en a besoin comme image de départ. Ces vidéos seront ensuite transformées en code (suites d'images pilotées au défilement, boucles de fond, feuilles de sprites) et serviront de références pour modéliser dans Blender.

## Règles d'argent, absolues

- Commence par `models_explore` (filtre illimité) pour lire les modèles vidéo et image couverts et leurs réglages (durée, résolution, mode). Tiens-t'en à eux, en prenant la meilleure qualité et la plus longue durée couvertes.
- Le compte a 10 crédits payants : ne les entame jamais. Vérifie le solde après la première vidéo et après la première image. S'il baisse, arrête et dis-le.
- Si un élément n'est pas couvert par l'illimité, ne le lance pas.
- Une génération à la fois. Deux essais au plus par élément, puis passe au suivant.

## Réglages communs des vidéos

Sans son. Caméra fixe sauf mention contraire. Fond uni très sombre aubergine quand il n'y a pas de décor. Quand le modèle accepte une image de départ et une image de fin, donne la même aux deux pour les boucles.

Style à ajouter à chaque prompt :
`layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, stop-motion feel, storybook charm, no text, no letters, no watermark`

## A. Vidéos du château (les plus importantes)

Génère d'abord l'image `chateau-affiche` (16:9, meilleure résolution couverte), elle sert de départ :
A storybook pop-up castle made of cut paper, standing on the round glowing disc of an animator's light table with a registration peg bar at the front edge (one round peg between two rectangular pegs), dark animation studio at night. Ivory and kraft paper walls with crenellations, conical roofs in vermilion red and midnight blue, six small doors each in a different colour, paper stars and a pale paper moon on thin wires, warm amber halo under the castle, three-quarter view from slightly above, deep aubergine-black background, no people.

1. `v-chateau-depliage` — The flat sheet of paper on the light table unfolds into the pop-up castle: paper pieces rise one by one and lock upright, locked camera.
2. `v-chateau-tour-360` — Slow smooth 360-degree turntable orbit around the paper castle on its glowing disc, constant speed, the castle stays centred. (Référence de modélisation : durée la plus longue possible.)
3. `v-chateau-dessus` — Slow camera move from a top-down view of the castle on the disc down to a low three-quarter view.
4. `v-chateau-portes` — The six small paper doors of the castle swing open one after another, warm light pours out of each, locked camera.
5. `v-chateau-entree` — The camera glides forward through the main gate of the paper castle into pure warm white light.
6. `v-chateau-nuit-vivante` — Idle loop: paper flags flutter slightly, stars sway on their wires, lantern flickers, locked camera, seamless loop.
7. `v-chateau-replie` — The pop-up castle folds back flat into the sheet of paper, pieces lying down one by one, locked camera.

## B. Une vidéo par porte (plan rapproché, la porte s'ouvre sur de la lumière)

8. `v-porte-vigie` — Close shot of a paper watchtower with a glowing lantern; its small red door opens, warm light pours out.
9. `v-porte-atelier` — Close shot of a paper workshop wing with a large lit window; its blue door opens, warm light pours out.
10. `v-porte-mur` — A small paper projector on a tripod switches on and throws a beam onto a blank ivory paper wall; a rectangle of light appears.
11. `v-porte-observatoire` — A small paper observatory dome opens its slit; a ringed paper planet on a wire rises above it.
12. `v-porte-chambre` — A golden paper key turns in the keyhole of a small turret door, the door opens a crack, soft light.
13. `v-porte-pont` — The paper drawbridge of the castle gate lowers slowly.

## C. Le métier, en gros plan (pour l'atelier du site)

14. `v-table-allumage` — Top-down view of a round animation light table disc with its peg bar: the light switches on, a sheet of animation paper is placed on the pegs.
15. `v-pelure-oignon` — Top-down: several translucent sheets of animation paper stacked on a light table, flipped back and forth by an unseen hand so the drawings underneath show through; abstract simple shapes only.
16. `v-feuilles-volent` — Sheets of punched animation paper fly in from the edges and stack neatly in the centre, top-down, dark background.
17. `v-pantin-pieces` — Top-down on a light table: the separate cut-paper pieces of a simple articulated puppet (head, torso, arms, legs) slide together and are joined by small brass paper fasteners at the joints.
18. `v-pantin-marche` — Side view, plain dark background: a simple cut-paper articulated puppet with brass fasteners at the joints walks in place, stop-motion on twos, seamless loop.
19. `v-projection` — A dark paper wall; a projector beam sweeps across and reveals abstract coloured paper shapes sliding over the wall, like video mapping.
20. `v-sablier-papier` — A paper hourglass on a light table, fine paper confetti flows from the top bulb to the bottom, locked camera.

## D. Ciels vivants (un par dimension du site, boucles)

Génère d'abord chaque image de ciel (16:9) : horizon at about 58% of the height; lower third and centre calm, dark and almost empty; no castle, no building, no character.

- `ciel-nuit` — overlapping hills of indigo and violet paper, pale paper moon upper right, cut-out stars hanging from thin threads, faint amber glow on the horizon.
- `ciel-glace` — mountains of blue and white paper, aurora of translucent turquoise tracing-paper ribbons, paper ice crystals on the left and right edges.
- `ciel-sakura` — valley of pink and plum paper hills, cherry blossom branches entering from both edges, low warm sun.
- `ciel-nexus` — very dark void, thin perspective grid receding to the horizon, slender vertical columns of tiny cold-white luminous abstract marks falling like rain.
- `ciel-bureau` — calm animator's studio at early morning, large window with soft daylight, empty drawing desk, pale paper sheets, muted greys and ivory.

Puis les boucles, départ et fin sur l'image du ciel :

21. `v-ciel-nuit` — Paper stars sway on their threads, one small paper shooting star crosses the sky, seamless loop.
22. `v-ciel-glace` — The tracing-paper aurora ribbons ripple slowly, a few paper snowflakes fall, seamless loop.
23. `v-ciel-sakura` — Small paper petals drift down, branches barely move, seamless loop.
24. `v-ciel-nexus` — The columns of luminous marks fall steadily, the grid pulses faintly, seamless loop.
25. `v-ciel-bureau` — Dust motes float in the window light, a sheet of paper lifts slightly, seamless loop.

## E. S'il reste du temps

- Les cinq ciels en vertical 9:16 (`ciel-<nom>-m`) et leurs boucles (`v-ciel-<nom>-m`).
- Une deuxième variante des vidéos 1, 2 et 4, avec un autre cadrage.
- Six vignettes carrées, une par porte, fond uni sombre (`porte-vigie`, `porte-atelier`, `porte-mur`, `porte-observatoire`, `porte-chambre`, `porte-pont`).
- Deux matières plein cadre, éclairage uniforme : `matiere-papier` (ivory animation paper with fine fibres) et `matiere-table` (dark aubergine matte desk surface).

## À la fin

Donne-moi un tableau : nom de l'élément, identifiant de génération, modèle, durée et résolution, lien du fichier, et une note sur la qualité (raccord de boucle, artefacts). Liste aussi ce qui n'a pas pu être fait et pourquoi, et le solde de crédits au début et à la fin.
