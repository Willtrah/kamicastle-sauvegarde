# Transformations et fusions de mondes — recherche pour le Château de papier

Mission : réussir le passage d'un château à l'autre (Nuit, Glace, Sakura, Nexus, Bureau) et la fusion de deux châteaux.
Méthode : recherches web (12 novembre 2026), pages lues ou résumées par l'outil de recherche. Chaque fait porte sa source. Quand une source est faible ou que je n'ai pas pu vérifier, je le dis. Les « lectures » (ce que le spectateur ressent, la chorégraphie déduite) sont mon analyse, pas des citations.

Contrainte de la direction (BETA_DIRECTION.md, lue) : « Les six portes gardent toujours la même place et la même couleur : on change de château sans perdre son chemin. » Le changement de dimension doit être une transformation visible, pièce par pièce. La fusion : deux châteaux se défont, leurs pièces tournent l'une autour de l'autre, se rassemblent en hybride ; un geste sépare ; signe visuel : deux anneaux de laiton en papier découpé. En mouvement réduit : affiche fixe, pas de dépliage.

---

## 1. Précédents

### 1.1 Monument Valley (ustwo games, 2014) — l'architecture qui tourne sans perdre le chemin
- Source : Game Developer, « Making the impossible possible in Monument Valley » — https://gamedeveloper.com/design/making-the-impossible-possible-in-i-monument-valley-i-
- Faits lus : l'architecture tourne, mais les points de décision de navigation ne sont posés que quand la géométrie est dans une de ses « snap positions » (positions d'arrêt). Les connexions ne sont recalculées qu'à certains moments et dans certaines configurations. Les zones marchables sont surlignées, et le surlignage suit la géométrie quand elle bouge. Le même endroit peut être une échelle sous un angle et un sol sous un autre (deux nœuds au même endroit). Des petites différences de couleur ont été ajoutées parce que les joueurs ne comprenaient pas certains éléments monochromes.
- Autres pistes (non visionnées) : conférence GDC Europe 2014 de Ken Wong « Designing Monument Valley: Less Game, More Experience » ; GDC 2018 de Lea Schönfelder sur Monument Valley 2 (couleur, niveaux et mécaniques au service du récit) — https://gamedeveloper.com/design/telling-an-emotional-tale-through-mechanics-in-i-monument-valley-2-i-
- Ce qui se transforme : des blocs de bâtiment pivotent ou glissent ; le personnage reste lisible.
- Chorégraphie (lecture) : mouvement continu entre deux états stables ; seuls les états stables « comptent ». Pas de son documenté dans l'article lu.
- Ressenti : l'impossible paraît calme et ordonné ; on n'est jamais perdu.
- Leçon pour Kami : **une transformation a des états d'arrêt ; on ne rend les portes cliquables qu'en état d'arrêt**, et le surlignage des portes suit les pièces pendant le mouvement.

### 1.2 Fez (Polytron, 2012) — un monde, quatre vues
- Sources : Wikipédia https://en.wikipedia.org/wiki/Fez_(video_game) ; Game Developer https://www.gamedeveloper.com/design/how-polytron-s-i-fez-i-was-inspired-by-ueda-s-i-ico-i- ; Inverse https://www.inverse.com/gaming/fez-10-year-anniversary
- Faits (rapportés par les résultats) : le joueur fait tourner un monde 3D entre quatre vues 2D, ce qui relie des plateformes autrement inaccessibles ; la mécanique arrive après un faux plantage / redémarrage du jeu ; Phil Fish cite la « conception par soustraction » de Fumito Ueda ; il dit que les niveaux devaient être hauts plutôt que larges car les niveaux larges « bougeaient trop » à la rotation (cité par Inverse d'après le documentaire Indie Game: The Movie).
- Leçon : **une silhouette haute et compacte se transforme mieux qu'une large** (moins de déplacement à l'écran, donc moins de perte de repères) — c'est exactement la forme d'un château. Et une rupture « simulée » (glitch puis reconstruction) est un précédent fort pour l'entrée dans le Nexus.

### 1.3 Gris (Nomada Studio, 2018) — la couleur qui revient, retenue
- Sources : Game Informer https://gameinformer.com/the-virtual-life/2019/01/16/gris-is-the-best-modern-game-about-overcoming-trauma ; Nintygamer (entretien) https://nintygamer.com/nomada-studio-gris-interview/ ; critique Twinfinite https://twinfinite.net/2018/12/gris-review/
- Faits : chaque niveau franchi rend une couleur au monde. Le fondateur parle d'un monde sans couleur qui la retrouve à mesure qu'on avance (Nintygamer, fragment). Un critique oppose Gris à Okami : la transformation n'y est pas un spectacle en soi, la couleur « gagne la scène petit à petit ».
- Leçon : **la couleur peut arriver avant la forme** : teinter la gélatine d'abord, rebâtir ensuite. Deux registres possibles : spectaculaire (Okami) ou insinué (Gris). Pour un site consulté souvent, l'insinué fatigue moins.

### 1.4 Okami (Clover Studio, 2006) — la floraison qui chasse la malédiction
- Sources : Wikipédia https://en.wikipedia.org/wiki/%C5%8Ckami ; Okami Wiki https://okami.fandom.com/wiki/Celestial_Brush_techniques ; PC Gamer https://pcgamer.com/4k-gallery-the-beautiful-painted-landscapes-of-okami
- Faits : en arrivant dans une zone, la terre est maudite ; il faut faire refleurir des arbres pour lever la malédiction ; le geste « Bloom » est un cercle dessiné autour d'une plante. Le style sumi-e en cel-shading est venu d'une contrainte de calcul (Wikipédia, via un miroir). La description « le gris explose en forêt en temps réel » vient d'une page de fans : anecdotique.
- Leçon : **un point d'origine (l'arbre) d'où la transformation se propage en onde**. Pour Kami : l'onde part de la porte ou du pantin, pas du centre de l'écran au hasard.

### 1.5 Paper Mario: The Origami King (Intelligent Systems, 2020)
- Sources : Wikipédia https://en.wikipedia.org/wiki/Paper_Mario:_The_Origami_King ; Super Mario Wiki https://www.mariowiki.com/PMOK
- Faits : le monde de papier est abîmé par des trous (« Not-Bottomless Holes ») qu'on rebouche ; le jeu est un monde continu. Je n'ai **pas** trouvé de source décrivant la chorégraphie de pliage/dépliage des transitions : à ne pas citer comme modèle précis.
- Leçon (limitée) : dans un monde de papier, l'absence (un trou blanc) est elle-même une matière qu'on répare.

### 1.6 Tearaway (Media Molecule, 2013)
- Sources : Game Informer https://gameinformer.com/b/news/archive/2013/03/28/media-molecule-talks-about-crafting-the-world-of-tearaway.aspx ; PlayStation Blog https://blog.playstation.com/?p=98952 ; Game Developer https://gamedeveloper.com/design/how-i-tearaway-i-s-emphasis-on-imperfection-made-the-game-more-personal
- Faits : le papier y plie, se froisse et se déchire de façon crédible ; Rex Crowle : les premiers modèles étaient low-poly, puis l'équipe a compris que le papier pouvait être « très high-poly » ; montrer les coutures et imperfections rend le jeu plus personnel (« You could see how we built everything »). Certains niveaux ont été construits en vrai papier.
- Leçon : **montrer les languettes, les plis, les rabats pendant la transformation** : c'est le moment où le spectateur « voit comment c'est fait », et c'est ce qui rend le château attachant. Prototyper chaque transformation en vrai papier avant de l'animer (Joanna sait faire).

### 1.7 The Legend of Zelda — trois manières de passer d'un monde à l'autre
- **A Link Between Worlds (2013)** : Link devient une peinture plate dans le mur et passe de Hyrule à Lorule par des fissures. Lorule reprend la géographie de Hyrule, déformée (une maison devient ruine). Sources : Wikipédia https://en.wikipedia.org/wiki/The_Legend_of_Zelda:_A_Link_Between_Worlds ; Zelda Wiki https://zeldawiki.wiki/wiki/Wall_Merging. Leçon : **deux mondes qui partagent le même plan sont lisibles** — c'est la règle des six portes fixes. Et le passage 3D → plat (devenir dessin) est un geste naturel pour un château pop-up qui se replie.
- **Twilight Princess (2006)** : dans le Crépuscule, brume orangée et « pixels noirs » flottants ; la frontière est un mur noir bordé d'or ; quand le crépuscule est levé, le mur disparaît. Source : Zelda Dungeon https://www.zeldadungeon.net/wiki/Twilight_Realm ; Zelda Wiki https://zeldawiki.wiki/wiki/Black_Barrier. Les interprétations « monde effacé » trouvées sont non sourcées. Leçon : **une matière en suspension propre à chaque monde** (ici les gélatines : neige, pétales, glyphes) signe le monde plus vite que l'architecture.
- **Tears of the Kingdom (2023), Fuse** : la fusion d'objets a été simplifiée pendant le développement ; les premières versions permettaient d'assembler plusieurs objets, jugées trop chaotiques, au profit d'une Fusion plus facile à comprendre. Sources : Nintendo « Ask the Developer » https://www.nintendo.com/sg/interview/totk/04.html ; OpenCritic https://opencritic.com/news/5203/zelda-tears-of-the-kingdom-s-fuse-ability-was-originally-much-more-powerful (lien du résultat ; l'URL exacte du résultat est https://opencritic.com/news/5203/zelda-tears-of-the-kingdoms-fuse-ability-was-originally-much-more-powerful). Leçon : **fusion à deux seulement**, jamais trois (la direction le prévoit déjà : dix paires).

### 1.8 Titanfall 2, « Effect and Cause » (Respawn, 2016) — deux époques superposées
- Sources : Wikipédia https://en.wikipedia.org/wiki/Effect_and_Cause ; Game Developer https://gamedeveloper.com/design/the-idea-for-i-titanfall-2-i-s-most-iconic-level-predates-the-series-itself ; MapCore https://www.mapcore.org/articles/development/effect-and-cause-titanfall-2-level-breakdown-r96/
- Faits : Jake Keating explique que les deux versions du niveau (passé, présent) sont deux cartes, l'une flottant directement au-dessus de l'autre ; le saut temporel téléporte le joueur entre elles. Le niveau commence par des sauts imposés avant de donner l'appareil au joueur.
- Leçon technique majeure : **garder les deux châteaux chargés en même temps, au même emplacement**, et basculer. Pour Kami : précharger le château cible dès le survol du sélecteur de dimension ; la transformation ne doit jamais attendre un chargement. Leçon de rythme : montrer d'abord une transformation « offerte » (à l'arrivée), avant de donner le pouvoir.

### 1.9 Ratchet & Clank: Rift Apart (Insomniac, 2021) — la faille qui cache le chargement
- Sources : TechRadar https://www.techradar.com/news/the-ps5s-ssd-is-actually-a-game-changer-for-exclusives ; VGC https://www.videogameschronicle.com/news/ratchet-clanks-rifts-could-easily-have-been-done-on-ps3-claims-travellers-tales-founder/ ; Push Square https://www.pushsquare.com/news/2021/04/this_ratchet_and_clank_rift_apart_loading_transition_is_a_reminder_of_what_ps5_can_do
- Faits : Insomniac attribue les sauts de dimension au SSD et au préchargement anticipé. Jon Burton (Traveller's Tales) conteste : un lieu intermédiaire très simple (« Void ») gardé en mémoire peut masquer la bascule, même sur du vieux matériel. La version PC fonctionne sur disque dur avec streaming adaptatif.
- Leçon pour un PC modeste et des téléphones : **l'astuce de Burton est la nôtre** : un « vide » intermédiaire peu coûteux (le disque lumineux nu, les pièces en vol) pendant lequel on échange les modèles. La transformation pièce par pièce EST le masque de chargement.

### 1.10 Doctor Strange (2016), la dimension miroir — ILM
- Sources : Cartoon Brew https://www.cartoonbrew.com/feature-film/ilm-made-insane-bending-buildings-doctor-strange-144770.html ; fxguide https://www.fxguide.com/?p=188403 ; AWN https://awn.com/vfxworld/ilm-works-its-magic-doctor-strange
- Faits : New York reconstruit entièrement en modèle numérique pour pouvoir le plier ; effet kaléidoscope : ville 3D, bords mis en miroir puis tournés à 360°, le spectateur se retrouve dans un tube de façades ; outils procéduraux ; chaîne : département artistique Marvel → prévisualisation The Third Floor → ILM. Stéphane Ceretti : Inception était l'étincelle.
- Leçon : **la symétrie en miroir rend lisible un monde qui se plie**. Pour la fusion : faire tourner les pièces des deux châteaux en symétrie autour de l'axe du disque, comme un kaléidoscope à deux couleurs.

### 1.11 Inception (2010), Paris qui se replie — Double Negative
- Sources : Studio Daily https://www.studiodaily.com/2011/02/vfx-supervisor-paul-franklin-talks-ingenuity-and-inception/ ; Art of VFX https://www.artofvfx.com/inception-paul-franklin-superviseur-vfx-double-negative/ ; DNEG https://dneg.com/show/inception
- Faits : relevé de deux semaines sur place, modèle photoréaliste de quatre pâtés de maisons à partir de scans lidar ; animatiques du pliage pour guider acteurs et caméra ; une séquence tournée à 24 i/s ralentie à l'équivalent de 720 i/s (rapporté par une source secondaire).
- Leçon : **le pliage d'un monde se lit parce que les personnages restent debout et calmes au premier plan**. Le pantin de Kami est notre point fixe : il ne doit jamais être emporté par la transformation.

### 1.12 Le « transformation scene » de la pantomime victorienne — le précédent théâtral
- Sources : Wikipédia https://en.wikipedia.org/wiki/Transformation_scene ; Victorian Web https://victorianweb.org/victorian/mt/vdelights/johnson.html ; Google Arts & Culture (scène de l'Alexandra Palace) https://artsandculture.google.com/story/MgUBF2DCIe1ZKg ; V&A https://www.vam.ac.uk/articles/victorian-pantomime
- Faits : au milieu du XIXe siècle, la scène de transformation pouvait durer jusqu'à 15 minutes ; une source Cambridge (citée par le résumé) décrit les gazes qui se lèvent lentement l'une derrière l'autre, découvrant le royaume au-delà ; gazes translucides éclairées par derrière, lumière colorée sur fumée, panoramas défilants, lanternes magiques ; trappes, ascenseurs, machinerie manuelle et hydraulique.
- Leçon : **la transformation par couches successives éclairées par l'arrière** — c'est littéralement une table lumineuse. Les gélatines de Kami sont des gazes : on peut changer de dimension en faisant glisser une gélatine par-dessus l'autre, plan après plan.

### 1.13 Le mapping architectural (spectacle vivant, et métier de Joanna)
- Sources : PALNOISE, cathédrale de Palma https://vimeo.com/35809459 (fiche : destruction virtuelle, façade fissurée, fenêtres qui éclatent, effondrement) ; EZ3kiel, « Évolutions » sur la cathédrale Saint-Jean, Fête des Lumières de Lyon (titre de travail « Ruines ») https://www.lightzoomlumiere.fr/realisation/participer-a-fete-lumieres-ez3kiel ; AntiVJ (Yannick Jacquet, Joanie Lemercier, Ratsi, Romain Tardy), Nuit Blanche Bruxelles 2008 https://vjstv.com/projects/nuit-blanche-bruxelles-antivj
- Je n'ai pas trouvé de description image par image de ces œuvres ; je ne les ai pas visionnées.
- Leçon (grammaire connue du mapping, à confirmer par Joanna) : le bâtiment réel reste en place, c'est la lumière qui le « démonte » ; on souligne d'abord les arêtes, puis on fait bouger les pièces, puis on restitue la façade intacte. Kami parle cette langue mieux que quiconque : **le château est mappé avant d'être démonté**.

### 1.14 Spider-Man: Across the Spider-Verse (2023)
- Sources : AWN https://www.awn.com/news/spider-man-across-spider-verse-feature-six-different-art-styles ; Axios https://www.axios.com/2023/06/01/spiderman-across-the-universe-animation-latino ; Toon Boom https://www.toonboom.com/?p=16859
- Faits : chaque dimension a son style, « comme dessinée par une autre main » (Chris Miller) ; six styles dominants (Phil Lord) ; les départements devaient garder une cohérence quand les personnages passent d'un monde à l'autre.
- Leçon : **chaque château a sa « main »** (conte, cristal, temple, lettres, atelier) mais le pantin garde la sienne. Le personnage est la constante.

### 1.15 The Matrix (1999), la pluie de code — pour le Nexus
- Sources : before & afters https://beforesandafters.com/2019/03/27/secrets-of-the-matrix-code/ ; Wikipédia https://en.wikipedia.org/wiki/Digital_rain
- Faits : glyphes dessinés à la main par Simon Whiteley (katakana demi-chasse en miroir, chiffres arabes) ; d'abord un défilement horizontal avec lettres qui se retournent, puis des colonnes verticales comme l'écriture japonaise ; certains caractères restent figés (persistance) ; deux caractères peuvent se superposer dans une case à des luminosités différentes ; le même shader a été plaqué sur les murs et sur les agents. L'histoire des « recettes de sushi » est contestée.
- Leçon : **un monde de lettres se lit grâce à la persistance** : quelques glyphes figés dessinent la silhouette pendant que les autres défilent. Et deux glyphes superposés à des intensités différentes = une transition douce entre lettre et forme. Ne pas copier l'esthétique verte Matrix (la direction dit « blanc froid ») : prendre la technique.

### 1.16 The Unfinished Swan (Giant Sparrow, 2012)
- Sources : Giant Sparrow https://www.giantsparrow.com/games/swan ; Game Developer https://www.gamedeveloper.com/design/a-narrative-dream-the-unfinished-swan-part-i-discovery
- Faits : on commence dans un blanc total, on révèle la géométrie en projetant de l'encre ; un critique trouve que l'effet s'use (comparable à lever un brouillard de guerre).
- Leçon : **la révélation par projection est magique une fois, lassante dix fois**. Pour un passage de dimension répété, prévoir une version courte (voir §2.4).

### 1.17 La Belle et la Bête (Disney, 1991), la transformation de la Bête
- Sources : Screen Rant (entretien Glen Keane) https://screenrant.com/beauty-beast-glen-keane-interview/ ; LaughingPlace https://www.laughingplace.com/News-PID114620-114623.asp
- Faits : Glen Keane a supervisé la Bête ; un blog secondaire rapporte que sa propre transformation spirituelle a inspiré la séquence ; l'édition Platinum contient la version crayonnée. Je n'ai rien trouvé de fiable sur le minutage : non utilisé comme référence chiffrée.
- Leçon (classique, mon analyse) : la transformation finit en lumière, le décor du château entier se transforme ensuite, pièce par pièce, en vague.

### 1.18 Le web : View Transitions
- Source : MDN https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- Faits : `document.startViewTransition(callback)` capture l'ancien état, applique le nouveau, anime par défaut un fondu ; un élément portant le même `view-transition-name` dans les deux états est apparié et morphé ; pseudo-éléments `::view-transition-old/new/group`. Détecter `document.startViewTransition` pour un repli.
- Leçon : **le principe d'appariement** (même nom = même objet qui voyage) est exactement celui qu'il faut pour les six portes : `porte_vigie` dans Nuit et `porte_vigie` dans Glace sont « le même objet » qui change de matière. Les feuilles HTML (réglette, panneaux) peuvent utiliser View Transitions ; le château three.js fait l'équivalent à la main.

### 1.19 Pop-up et papier (Robert Sabuda)
- Sources : Cooper Hewitt https://www.cooperhewitt.org/?p=34318 ; Smithsonian Libraries https://blog.library.si.edu/blog/tag/robert-sabuda
- Faits : maquettes grossières aux ciseaux et à la colle, essais-erreurs, jusqu'à une douzaine de prototypes ; plis en V, rabats, tirettes.
- Une citation attribuée à Sabuda (le plus dur n'est pas de faire surgir mais de faire se refermer) est apparue dans un résumé de recherche mais **je n'ai pas retrouvé sa source** : à ne pas citer.
- Leçon : un pop-up se déplie selon l'angle d'ouverture de la page ; **tout est piloté par un seul paramètre (l'angle)**. Une transformation de château pilotée par un seul `t` de 0 à 1 est réversible gratuitement (geste, retour arrière).

### 1.20 Accessibilité
- Source : W3C, WCAG 2.1, critère 2.3.3 (niveau AAA) https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- Faits : l'animation de mouvement déclenchée par une interaction doit pouvoir être désactivée sauf si elle est essentielle ; les changements de couleur, flou ou opacité seuls ne comptent pas comme « mouvement » ; exemple d'une transition de page qui respecte `prefers-reduced-motion`.
- Leçon : en mouvement réduit, **la transformation devient un fondu de couleur et d'opacité** (autorisé) entre deux affiches fixes, sans déplacement de pièces.

---

## 2. Principes de chorégraphie pour un décor qui se transforme

### 2.1 Les 12 principes de l'animation (Thomas et Johnston, The Illusion of Life, 1981), appliqués au château
1. **Écrasement-étirement** : les pièces de papier ne s'écrasent pas comme de la gomme ; on traduit par la *flexion* : une tour qui se lève se courbe légèrement (1 à 2 images) avant de se raidir. Le papier « claque » en se tendant.
2. **Anticipation** : avant de se défaire, le château se tasse de 2 à 3 % et les languettes se soulèvent (2 à 4 images). Le spectateur sait que « ça va bouger ».
3. **Mise en scène (staging)** : une seule chose importante à la fois ; la caméra ne bouge pas pendant une transformation (Monument Valley, Inception : le cadre reste stable).
4. **Animation directe / pose à pose** : pose à pose pour le château (états d'arrêt à la Monument Valley), direct pour les particules (neige, pétales, glyphes).
5. **Continuité et chevauchement** : les flèches, drapeaux, pétales continuent 2 à 4 images après l'arrêt des murs. La pièce maîtresse s'arrête, ses rubans non.
6. **Ralenti en début et fin (ease)** : jamais linéaire ; départ doux, arrivée avec léger dépassement pour le papier (overshoot de 3 à 6 %), arrivée amortie sans rebond pour la glace (rigide), avec rebond doux pour Sakura.
7. **Trajectoires en arc** : les pièces en vol décrivent des arcs autour de l'axe du disque, pas des lignes droites.
8. **Action secondaire** : la lumière du disque change de teinte, le pantin lève la tête vers le ciel, la gélatine glisse.
9. **Timing** : voir 2.4.
10. **Exagération** : modérée ; une seule exagération par transition (l'éclat final).
11. **Dessin solide** : pendant le vol, chaque pièce garde son épaisseur de papier visible (tranche claire) : on doit lire « carton », pas « hologramme ».
12. **Attrait** : le château d'arrivée est toujours plus beau à l'arrêt qu'en vol ; le vol est court.

### 2.2 Ordre des pièces (dérivé d'Okami, de la pantomime victorienne et de Fez)
- **Défaire du haut vers le bas et de l'extérieur vers l'intérieur** (girouettes, flèches, toits, murs, socle), **rebâtir du bas vers le haut** (socle, murs, toits, flèches). On démonte comme on démonte une maquette, on construit comme on construit.
- **Les six portes ne partent jamais** : elles restent ancrées, changent de matière sur place (appariement à la View Transitions). Ce sont les « clous » qui tiennent la feuille.
- **L'onde part d'un point** : la porte de la dimension choisie, ou le sélecteur, ou le pantin. Délai de propagation proportionnel à la distance au point d'origine.
- **Couleur d'abord, forme ensuite** (Gris) : la gélatine (ciel, teinte) commence à glisser avant que la première pièce ne bouge, pour que l'œil sache où l'on va.

### 2.3 Garder les repères pendant la transformation
- Portes fixes en position et couleur (règle de la direction), pastilles de couleur des portes jamais éteintes.
- Le pantin reste debout et immobile au sol (Inception) ; il réagit (tourne la tête) mais ne vole pas.
- La caméra ne bouge pas.
- La réglette HTML (liste des portes) ne change pas : seule son étiquette « Dimension : … » change, annoncée par `aria-live="polite"`.
- Interactivité : les portes restent cliquables pendant la transformation (un clic interrompt et finit la transformation immédiatement à l'état cible, puis ouvre la porte). Jamais de clic perdu.
- Silhouette compacte (Fez) : le château ne déborde jamais de son disque pendant la transformation, même en vol (rayon max ≈ 1,15 × rayon du château).

### 2.4 Durées idéales (mon estimation, à valider par des tests sur téléphone)
Repères lus : Material Design (Android) donne des jetons de durée courts de 50 à 150 ms ; une source tierce suggère des décalages de 20 à 100 ms et une séquence de moins de 500 ms pour l'interface (https://m1.material.io/motion/duration-easing.html et sources tierces, non officielles). Ces valeurs valent pour l'interface, pas pour un moment de spectacle.
- Passage de dimension, première fois de la session : **2,5 s (30 images à 12 i/s)**.
- Passage de dimension, fois suivantes : **1,25 s (15 images)** — même chorégraphie compressée, sans pause.
- Entrée dans le Nexus (monde à part) : **3 s (36 images)**, puis 1,5 s ensuite.
- Fusion : **4 s (48 images)** ; séparation : **2 s (24 images)**, chorégraphie inverse accélérée.
- Toute transformation saute à la fin au clic, à Échap, ou si l'onglet est caché.
- 12 i/s « en deux » est le langage du cut-out et de Joanna : on anime les pièces en pas tenus (chaque pose tenue 2 images à 24 i/s), sauf les particules qui peuvent être fluides. Recommandation : les pièces du château à 12 i/s « tenu » (effet stop-motion assumé), la lumière et les particules lissées au rythme de l'écran.

### 2.5 Rendre une fusion lisible et réversible
- **Le signe d'abord** : les deux anneaux de laiton apparaissent, chacun teinté de sa dimension, et s'enclenchent (comme une attache parisienne du pantin). Ce sont l'interface et l'emblème de la fusion.
- **Symétrie** (Doctor Strange) : les pièces des deux châteaux tournent en sens opposés autour de l'axe, chaque dimension garde sa teinte pendant le vol : on voit qui est qui.
- **Partage du plan** (Link Between Worlds) : l'hybride garde le plan des six portes ; chaque porte prend la matière de l'une OU de l'autre dimension en alternance (3 + 3), pour qu'on lise les deux origines.
- **Ciel coupé en deux puis mêlé** : deux gélatines se superposent (couches translucides à la victorienne), la zone de recouvrement crée une troisième teinte.
- **Un seul paramètre `f` de 0 à 1** (pop-up) : la séparation est la même animation jouée à l'envers ; le geste de séparation (écarter les deux anneaux, glisser à deux doigts, ou bouton « Séparer ») pilote `f` directement : on peut s'arrêter à mi-chemin et revenir.
- **Fusion à deux seulement** (leçon Fuse de TotK).
- **Mouvement réduit** : fondu croisé des deux affiches fixes en hybride, anneaux qui apparaissent sans tourner.

### 2.6 Son (proposition ; aucune source sonore précise lue pour ces œuvres)
- Papier : froissement court à l'anticipation, « clac » de carton à chaque pièce posée (pas à chaque pièce : au maximum 5 sons par transformation, sinon c'est du bruit).
- Glace : tintement cristallin à l'éclat final. Sakura : souffle. Nexus : cliquetis de machine à écrire / de touches qui se densifie. Nuit : grave doux.
- Fusion : deux notes, une par dimension, qui forment un accord à l'enclenchement des anneaux.
- Son coupé par défaut ou suivant le réglage du site ; jamais de son sans geste de l'utilisatrice.

### 2.7 Implémentation (pistes, non testées)
- Les deux châteaux chargés en même temps (Titanfall 2), même origine ; préchargement au survol / à l'ouverture du sélecteur.
- Le « vide » intermédiaire (Burton) : le disque nu + pièces en vol, pendant que l'on bascule la visibilité des maillages.
- Une animation = une fonction de `t` (0..1) par pièce, avec délai = f(distance à l'origine), quantifiée à 12 i/s : `tq = Math.floor(t*30)/30` pour 30 images. Réversible par construction.
- Pas d'allocation pendant l'animation ; les pièces sont des groupes déjà dans la scène, on ne fait que les transformer.

---

## 3. Trois chorégraphies image par image (12 i/s)

Conventions : « i » = image (1/12 s ≈ 83 ms). Origine de l'onde notée O. Le pantin reste au sol, à sa place, sauf mention. Les six portes ne bougent jamais de place. Les noms de pièces sont génériques (toits, flèches, murs) car le modèle final n'est pas encore figé.

### 3.1 Nuit → Glace (château de conte → palais de cristal) — 30 images (2,5 s), version courte 15 images

| Images | Ce qui se passe | Son |
|---|---|---|
| i1–i2 | **Anticipation.** Le sélecteur Glace est touché. La gélatine bleu froid entre par le bord du disque côté sélecteur (5 % de surface). Le château Nuit se tasse de 2 %. Les languettes des toits se soulèvent d'un cheveu. | froissement court |
| i3 | Le pantin lève la tête vers le ciel. Première neige : 3 flocons. | — |
| i4–i5 | **Défaire, haut d'abord.** Girouettes et flèches du château Nuit se décollent, s'inclinent de 15° vers l'extérieur, montent de 5 % (arc). Les fenêtres jaunes s'éteignent une à une (de O vers le fond). | — |
| i6–i7 | Les toits se replient vers l'extérieur comme des rabats de pop-up qui se couchent (rotation 0 → 60°). Les flèches sont en vol, tranche claire visible. La gélatine Glace couvre 40 % du disque. | — |
| i8–i9 | Les murs du conte se couchent à plat sur le disque (0 → 90°) en vague depuis O. Les **six portes restent debout**, leurs contours seuls, comme un mapping qui souligne les arêtes. | — |
| i10–i11 | **Le vide.** Disque presque nu, éclairé ; les six portes dressées, les pièces Nuit à plat qui glissent vers le bord et disparaissent sous le bord du disque. La gélatine Glace couvre 100 %. C'est l'instant de bascule des modèles. | silence (1 image) |
| i12 | **Pause** : une image tenue. Rien ne bouge sauf la neige. | — |
| i13–i14 | **Rebâtir, socle d'abord.** Le socle de cristal monte depuis le disque (pli en V qui se redresse, 0 → 45°). Les portes changent de matière sur place : papier crème → papier bleu translucide (fondu de 2 images), couleur de pastille intacte. | clac de carton |
| i15–i16 | Socle à 100 % avec léger dépassement amorti (glace = rigide, pas de rebond). Les murs-facettes se lèvent en éventail depuis O (0 → 70°). | — |
| i17–i18 | Murs à 100 %. Les tours de cristal surgissent du milieu, étirées de 4 % (flexion papier) puis raidies. | clac |
| i19–i20 | Les toits pointus se referment par-dessus comme des capuchons (rabats qui se lèvent). | — |
| i21–i22 | Les flèches se posent en dernier, en arc, avec 1 image de retard chacune. | — |
| i23 | Continuité : la plus haute flèche dépasse de 3 % et revient. Les rubans de l'aurore commencent à onduler. | — |
| i24–i25 | **Éclat final.** Un trait de lumière parcourt les arêtes du palais de bas en haut (comme un mapping qui « allume » la façade), 2 images. | tintement cristallin |
| i26–i27 | L'aurore s'installe dans le ciel ; le pantin baisse la tête, regarde la porte la plus proche. | — |
| i28–i30 | Repos. Les portes redeviennent cliquables (elles l'étaient déjà : un clic aurait sauté à i30). Annonce lecteur d'écran : « Dimension : Glace ». | — |

Version courte (15 i) : i1 anticipation, i2–i4 défaire (toits, murs ensemble), i5–i6 vide sans pause, i7–i11 rebâtir, i12–i13 éclat, i14–i15 repos.
Mouvement réduit : fondu de 6 images (0,5 s) entre l'affiche Nuit et l'affiche Glace, gélatine en fondu ; aucune pièce ne bouge.

### 3.2 Entrée dans le Nexus (forteresse de lettres) — 36 images (3 s), version courte 18 images

Idée : on ne démonte pas le château, on le **réécrit**. Chaque pièce de papier se résout en glyphes (persistance à la Matrix, glitch-redémarrage à la Fez), puis les glyphes se réorganisent en forteresse. Les portes deviennent des cadres de lettres, leurs pastilles de couleur intactes. Blanc froid, pas de vert.

| Images | Ce qui se passe | Son |
|---|---|---|
| i1–i2 | **Anticipation.** La lumière du disque baisse de 30 %. Une ligne de caractères apparaît sur le bord du disque comme une réglette. | une touche |
| i3 | **Faux accroc** (Fez) : le château d'origine saute d'1 pixel à droite et revient, une seule fois. | clic sec |
| i4–i5 | Les arêtes du château d'origine se couvrent de glyphes alignés (contour en lettres), comme un mapping qui détoure. Le pantin regarde ses mains. | — |
| i6–i8 | **Résolution, haut d'abord.** Flèches puis toits se remplissent de glyphes ; le papier disparaît derrière (les lettres sont devant, le papier s'efface en opacité). | cliquetis qui commence |
| i9–i11 | Murs et socle en glyphes. Les six portes deviennent des cadres de lettres ; leur pastille de couleur reste pleine (seul élément non-glyphe avec le pantin). | cliquetis |
| i12–i14 | **Pluie.** Les glyphes du château se détachent par colonnes verticales et tombent vers le disque ; quelques glyphes **restent figés** (persistance) et gardent la silhouette du château en pointillés. Ciel : vide sombre. | cliquetis dense |
| i15–i16 | Le disque est un tapis de lettres. Silhouette fantôme seulement. | — |
| i17–i18 | **Pause** : 2 images tenues, seule la pluie de fond défile. | silence |
| i19–i21 | **Écriture du socle** : les lettres du tapis remontent en colonnes et s'empilent en socle de forteresse, ligne par ligne, de gauche à droite, comme une ligne qui s'écrit. | frappe régulière |
| i22–i24 | Murs : les colonnes montent ; chaque case montre deux glyphes superposés à intensités différentes (fondu lettre → lettre) jusqu'à se fixer. | frappe |
| i25–i27 | Tours et créneaux s'écrivent ; les glyphes figés de la silhouette d'origine s'éteignent un par un (passage de relais). | — |
| i28–i29 | Flèches en dernier, une lettre au sommet de chacune. | dernière frappe |
| i30–i31 | **Éclat final** : un balayage clair descend la forteresse, chaque lettre s'allume un instant puis revient au blanc froid. | retour chariot |
| i32 | Le pantin, désormais fait de glyphes (direction), fait un pas sur place. | — |
| i33–i36 | Repos ; une pluie fine de lettres reste en fond (s'arrête avec « Pause » et en mouvement réduit). Annonce : « Dimension : Nexus ». | — |

Version courte (18 i) : i1 anticipation, i2 accroc, i3–i6 résolution, i7–i8 pluie, i9 pause, i10–i15 écriture, i16 éclat, i17–i18 repos.
Mouvement réduit : fondu d'opacité entre l'affiche d'origine et l'affiche Nexus, sans pluie ni glyphes en mouvement.
Performance : glyphes en atlas (direction), instanciés ; nombre de glyphes plafonné sur téléphone (à fixer par mesure, je n'ai pas de chiffre).

### 3.3 Fusion Sakura + Glace — 48 images (4 s), séparation 24 images

État de départ : château Sakura affiché. L'utilisatrice choisit « Fusionner avec Glace ».

| Images | Ce qui se passe | Son |
|---|---|---|
| i1–i3 | **Le signe.** Deux anneaux de laiton en papier découpé descendent au-dessus du disque, l'un bordé de rose, l'autre de bleu. Ils s'approchent sans se toucher. | — |
| i4–i5 | **Anticipation.** Le temple Sakura se tasse de 2 %. À côté, côté opposé du disque, le palais de Glace apparaît en fantôme (30 % d'opacité, contours seulement) : on voit les deux. | froissement |
| i6–i8 | Les deux gélatines se superposent : rose depuis la gauche, bleu depuis la droite ; au centre, une bande mauve pâle (zone de recouvrement). Pétales et neige tombent ensemble. | souffle + note rose |
| i9–i12 | **Défaire les deux, haut d'abord.** Toits et flèches du temple se soulèvent ; en symétrie miroir, ceux du palais (qui se solidifie à 100 % en vol). Chaque pièce garde sa teinte d'origine. | note bleue |
| i13–i18 | **La ronde.** Les pièces des deux châteaux tournent autour de l'axe du disque en sens opposés (rose dans le sens horaire, bleu dans le sens inverse), sur deux cercles concentriques, en arcs, rayon ≤ 1,15 × château. Six portes et pantin immobiles au centre. Les anneaux tournent lentement l'un vers l'autre. | les deux notes alternent |
| i19–i21 | Ralenti progressif de la ronde. Les pièces se croisent : chaque fois qu'une rose passe devant une bleue, un reflet mauve. | — |
| i22–i23 | **Enclenchement** : les deux anneaux s'imbriquent comme une attache de pantin. | accord (deux notes ensemble) + clac |
| i24–i25 | **Pause** : 2 images tenues. Tout est suspendu en l'air, pétales et neige compris. | silence |
| i26–i29 | **Rebâtir l'hybride, socle d'abord.** Le socle : base du temple (bois laqué en papier) cerclée d'une bordure de cristal. Les portes changent de matière en alternance 3 roses / 3 bleues, positions et pastilles intactes. | clac |
| i30–i33 | Murs : panneaux du temple encadrés de facettes de glace ; montée en éventail depuis la porte la plus proche du pantin. | — |
| i34–i37 | Toits : courbes du temple en papier bleu translucide (la forme de l'un, la matière de l'autre) ; rebond doux (hérité de Sakura). | clac |
| i38–i40 | Flèches de cristal se posent sur les toits courbes ; un cerisier en papier se givre (pétales roses bordés de blanc). | — |
| i41–i42 | Continuité : les pétales givrés tournent encore 2 images. | — |
| i43–i44 | **Éclat final** : un trait de lumière mauve parcourt les arêtes de bas en haut. | tintement + souffle |
| i45–i48 | Repos. Les anneaux enclenchés restent au-dessus du disque comme bouton « Séparer ». Ciel : aurore rose et bleue. Annonce : « Fusion : Sakura et Glace ». | — |

**Séparation (24 images)** : même animation jouée à l'envers en deux fois plus vite (`f` de 1 à 0), sans la pause, avec une seule différence : au lieu de s'imbriquer, les anneaux se désenclenchent à i3 (clac inversé) et la pièce de l'autre dimension (Glace) part par le bord du disque à la fin au lieu de revenir en fantôme. Le geste d'écarter les anneaux pilote `f` en direct : relâcher avant la moitié revient à la fusion, après la moitié finit la séparation.
Mouvement réduit : fondu d'opacité Sakura → hybride en 6 images ; anneaux qui apparaissent enclenchés.

---

## 4. Idées « divines » mises sur la table (à juger par la propriétaire)
1. **La transformation pilotée par le doigt** : sur téléphone, glisser le sélecteur de dimension fait avancer `t` à la main ; on peut « feuilleter » la transformation comme on feuillette un flip-book sur la table lumineuse. Relâcher finit dans le sens le plus proche.
2. **Le passage en flip-book réel** : pendant le vide (i10–i12 de Nuit → Glace), on voit brièvement la feuille perforée suivante se poser sur les ergots de la table — la dimension suivante est littéralement « la feuille d'après ».
3. **Le château mappé avant d'être démonté** : chaque transformation commence par un détourage lumineux des arêtes, signature du métier de video mapping de Joanna.
4. **La feuille d'exposition visible** : en mode atelier, une petite feuille d'exposition affiche les 30 images de la transformation en cours, le curseur avance image par image ; on peut la scrubber. Montre le métier, sert de débogage.
5. **Fusion à mi-chemin figée** : laisser l'utilisatrice arrêter la séparation à `f = 0,5` et garder un château « entre deux » comme dimension à part, sauvegardée.

## 5. Limites de cette recherche
- Je n'ai visionné aucune vidéo ; les chorégraphies des œuvres citées sont déduites de textes, pas observées image par image.
- Plusieurs résumés venaient de pages secondaires ou de miroirs de Wikipédia ; les faits les plus fragiles sont signalés.
- Aucun minutage officiel trouvé pour les transformations de Monument Valley, Gris, Okami, Paper Mario ou Disney.
- La citation attribuée à Sabuda n'a pas été retrouvée : écartée.
- Durées et nombres d'images proposés : estimations à tester sur le PC modeste et sur téléphone.
- Les noms de pièces dans les chorégraphies sont génériques : à recaler sur les nœuds Blender réels (`porte_vigie`, `porte_atelier`, `porte_mur`, `porte_observatoire`, `porte_chambre`, `porte_pont`).
