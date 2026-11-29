# Culture du métier et art du papier — nourrir la BÊTA « Château de papier »

Recherche du 12/11/2026 (WebSearch + WebFetch). Toutes les affirmations ci-dessous viennent des pages listées en lien ; quand les sources divergent ou que je n'ai pas pu vérifier, c'est écrit **[incertain]**. Aucun chiffre ni lien inventé. Les « interactions BÊTA » sont mes propositions de design, pas des faits.

Format de chaque fiche :
- **Unique** : ce qui rend la référence singulière (sourcé).
- **Image mentale** : la vignette à garder en tête.
- **Interaction BÊTA** : UNE interaction concrète pour le Château de papier.

---

## A. Les maîtres du livre animé (pop-up et livres à système)

### 1. Lothar Meggendorfer (Allemagne, XIXe s.) — le levier caché
- **Unique** : commence les livres animés en 1878 (*Living Pictures*, cadeau de Noël pour son fils). Une seule tirette actionne un réseau de plusieurs leviers qui animent plusieurs parties de l'image en même temps ; mécanismes parmi les plus complexes du genre, et fragiles. *Internationaler Zirkus* (vers 1888) : six numéros de cirque dépliés en accordéon. *Merry Company* (1891) : leviers de carton reliés par de minuscules spirales de fil de cuivre. Jusqu'à environ 200 livres animés.
- **Image mentale** : on tire une languette en bas de page et, d'un seul geste, le clown cligne, lève le bras et tourne la tête.
- **Interaction BÊTA** : **la tirette-maîtresse**. Sous chaque porte, une languette de papier qui dépasse ; la tirer (glisser vers le bas, au doigt ou à la souris) déclenche une chaîne de leviers visibles en transparence : la porte s'entrouvre, le pantin lève la tête, la lanterne s'allume. Une seule action → trois réactions décalées de quelques images (overlap).
- Liens : https://exhibits.library.unt.edu/pop-ups/lothar-meggendorfer/ (lu) ; https://explore.lib.virginia.edu/exhibits/show/popgoesthepage/walkthrough/meggendorfer ; https://www.cooperhewitt.org/2018/06/05/living-pictures/

### 2. Ernest Nister (Londres/Nuremberg, fin XIXe s.) — l'image qui se dissout
- **Unique** : « revolving / dissolving pictures » : disques rotatifs à ruban, une même page porte plusieurs scènes ; ses pop-ups se dressent à la simple ouverture de la page (pas besoin de tirer, contrairement aux Dean's antérieurs). « Magic Windows » : disques imbriqués par des fentes, effet kaléidoscope. *Revolving Pictures* (1892, réédité en fac-similé Collins 1979).
- **Image mentale** : un vitrail rond découpé en lamelles ; on tourne, les lamelles glissent les unes sous les autres et l'été devient hiver.
- **Interaction BÊTA** : **la volvelle des dimensions**. Le changement de dimension (Nuit, Glace, Sakura, Nexus, Bureau) se fait par un disque à lamelles : on le fait tourner et le décor se « dissout » par secteurs radiaux (masque en lamelles en CSS/shader), plutôt qu'un fondu.
- Liens : https://library.bowdoin.edu/arch/exhibits/popup/prelude.shtml ; https://exhibits.library.unt.edu/pop-ups/ernest-nister ; https://stellabooks.com/books/ernest-nister/revolving-pictures/606520

### 3. Vojtěch Kubašta (Prague, 1914-1992) — le décor de conte en un pli
- **Unique** : premier conte pop-up *Le Petit Chaperon rouge* (1956) chez Artia (Prague). Une source annonce plus de 300 livres, une autre 35 millions d'exemplaires en 24 langues **[chiffres non recoupés par une source primaire]**. Robert Sabuda le cite comme influence. Exposition « Pop-Ups from Prague » au Grolier Club (2014), collection d'Ellen G. K. Rubin (« The Pop-up Lady »).
- **Image mentale** : on ouvre le livre et tout un village se lève d'un bloc, avec ses plans successifs comme une scène de théâtre.
- **Interaction BÊTA** : **la scène en plans étagés**. Chaque rubrique s'ouvre comme un décor Kubašta : 3 à 4 plans de papier qui se lèvent dans l'ordre (fond, milieu, premier plan, puis le texte sur une feuille claire tout devant), avec un léger retard entre chaque plan.
- Liens : https://en.wikipedia.org/wiki/Vojt%C4%9Bch_Kuba%C5%A1ta ; https://hyperallergic.com/the-possibilities-of-paper-czech-pop-up-book-art ; https://www.thehenryford.org/collections/explore/articles/vojtech-kubasta-beyond-borders ; https://english.radio.cz/node/8683955

### 4. Robert Sabuda — l'ingénieur qui fait replier à plat
- **Unique** : un livre fait avec Matthew Reinhart compte 35 constructions en V-fold spectaculaires plus de nombreux rabats et tirettes (Smithsonian Libraries). Wired souligne que la difficulté n'est pas de faire monter la forme mais de la faire se replier à plat quand on ferme le livre.
- **Image mentale** : un château blanc immense qui jaillit, puis se couche sans un froissement quand on referme.
- **Interaction BÊTA** : **la fermeture parfaite**. Quitter une rubrique = la feuille se replie à plat en sens inverse, exactement le même chemin qu'à l'ouverture (animation réversible, pas un simple fondu). C'est la preuve d'« ingénierie » qui rend le château crédible.
- Liens : https://blog.library.si.edu/blog/tag/robert-sabuda (cité par la recherche ; le WebFetch direct a renvoyé 403) ; https://wirednews.pages.dev/2007/04/pl-printpop-p84 **[miroir de l'article Wired, pas l'URL officielle]**

### 5. Matthew Reinhart — l'encyclopédie en livrets
- **Unique** : co-créateur avec Sabuda d'*Encyclopedia Prehistorica* (*Dinosaurs* 2005, *Sharks and Other Sea Monsters* 2006, *Mega-Beasts* 2007) et d'*Encyclopedia Mythologica*. Dans *Dinosaurs*, chaque double page porte un grand pop-up central PLUS des petits livrets avec de petits pop-ups et du texte. Aussi *Star Wars: The Pop-Up Guide to the Galaxy*, *Cinderella*.
- **Image mentale** : un T-rex énorme au centre et, collés dans les coins, de petits carnets qu'on ouvre pour en savoir plus.
- **Interaction BÊTA** : **le grand pop-up + les livrets**. Dans la Veille emploi : la meilleure offre est le grand pop-up central ; les offres secondaires sont de petits livrets agrafés dans les coins qui s'ouvrent au clic (salaire, contact, note expliquée). Hiérarchie de lecture claire sans liste plate.
- Liens : https://en.wikipedia.org/wiki/Matthew_Reinhart ; https://www.penguinrandomhouse.com/books/159503/encyclopedia-prehistorica-dinosaurs-pop-up-by-sabuda-robert/9780763622282

### 6. Jan Pieńkowski & Tor Lokvig — *Haunted House* (1979)
- **Unique** : pop-up de maison hantée, ingénierie papier de Tor Lokvig (Intervisual Communications), premier livre pop-up à recevoir la Kate Greenaway Medal (1980).
- **Image mentale** : on ouvre une porte de placard et quelque chose en sort ; chaque pièce cache une surprise derrière un rabat.
- **Interaction BÊTA** : **les rabats-surprises de la chambre privée**. La chambre est une maison de poupée de papier : chaque meuble est un rabat (tiroir, rideau, porte d'armoire) qui révèle une œuvre, un souvenir, un easter egg. Bonne façon de cacher des contenus sans menu.
- Liens : https://library.unt.edu/rarebooks/exhibits/popup/haunted.htm ; https://booksforkeeps.co.uk/article/a-moveable-feast/ ; https://movablebooksociety.org/wp-content/uploads/Movable_Stationery_vol281-2-1.pdf

### 7. Le vocabulaire des mécanismes (V-fold, tirette, automatique vs interactif)
- **Unique** : le V-fold à 90° se dresse automatiquement perpendiculaire à la double page et disparaît à plat quand on ferme, si la languette est placée avec précision ; le V-fold à angle aigu est décrit comme le mécanisme le plus courant et le plus polyvalent. Distinction utile : mécanismes **automatiques** (se lèvent à l'ouverture) vs **interactifs** (tirette, roue, rabat).
- **Image mentale** : un « V » de papier collé dans la pliure, qui se redresse comme une tente.
- **Interaction BÊTA** : **grammaire de mouvement à deux familles**. Tout ce qui est décor = automatique (se lève quand la rubrique s'ouvre). Tout ce qui est action = interactif (une languette, une roue, un rabat que l'utilisateur manipule). L'utilisateur apprend vite : « ce qui dépasse se tire ».
- Liens : https://new.superplexus.com/3d-design/possible-projects/pop-up-book/mechanisms-1/v-folds ; https://school.superplexus.com/3d-design/pop-up-book/concepts/automatic-versus-interactive-mechanisms ; https://howardpwardinkle.github.io/terminology.html ; recherche académique de pop-ups V-fold : https://www.cs.wustl.edu/~taoju/research/vpopup_small.pdf

---

## B. Théâtres de papier

### 8. Kamishibai (Japon) — le butai et les cartes qu'on glisse
- **Unique** : conteurs de rue (gaito kamishibai) apparus vers 1930 dans le Shitamachi de Tokyo **[date à recouper]** ; ils arrivaient à vélo avec un petit proscenium de bois (butai), frappaient des claquoirs (hyoshigi) pour rassembler les enfants, puis faisaient glisser les planches illustrées une à une en racontant ; certains vendaient des bonbons, un petit meuble à tiroirs était intégré au butai. Format standard des cartes cité : 10,5 × 15 pouces. Racines rattachées aux rouleaux emaki.
- **Image mentale** : un cadre de bois à deux battants qui s'ouvre, la planche du dessus qu'on retire lentement pour révéler la suivante, à moitié d'abord (suspense), puis d'un coup.
- **Interaction BÊTA** : **le butai des œuvres**. Le mur d'œuvres se regarde dans un petit théâtre à volets : les volets s'ouvrent (claquement de hyoshigi en son, coupable), et on fait glisser les planches latéralement ; glisser à moitié = suspense (on voit la moitié de l'œuvre suivante), relâcher = la planche revient. C'est aussi un excellent pattern de carrousel au pouce sur téléphone.
- Liens : https://en.wikipedia.org/wiki/Kamishibai ; https://aboutjapan.japansociety.org/the-many-faces-of-kamishibai ; https://www.wlu.edu/japanese-tearoom/outreach-and-class-materials/classroom-materials/rp2-background-on-kamishibai ; https://theconversation.com/kamishibai-how-the-magical-art-of-japanese-storytelling-is-being-revived-and-promoting-bilingualism-97041

### 9. Le toy theatre victorien — Benjamin Pollock (Londres)
- **Unique** : « juvenile drama » vendu « a penny plain, twopence coloured » (un penny en noir, deux pence colorié) ; Pollock (1856-1937) hérite des planches de J. K. Green et J. Redington ; éloge de Robert Louis Stevenson ; boutique aujourd'hui à Covent Garden.
- **Image mentale** : une planche imprimée de personnages et de toiles de fond à découper, coloriée ou non, montée sur un petit théâtre de carton avec des rainures pour glisser les personnages sur tiges.
- **Interaction BÊTA** : **« Plain ou coloured »**. Chaque œuvre de Joanna s'affiche d'abord « plain » (trait noir, comme une planche à découper) ; un geste (passer le doigt, ou une petite boîte de couleurs) la colorie, comme on passait de 1 à 2 pence. Raconte le métier (du trait à la couleur) et sert de chargement progressif (le trait léger s'affiche d'abord, l'image couleur ensuite).
- Liens : https://en.wikipedia.org/wiki/Benjamin_Pollock%27s_Toy_Shop ; https://www.pollocks-coventgarden.co.uk/about-us/our-history/ ; https://collections.vam.ac.uk/item/O147882/toy-theatre-pollock-benjamin/

### 10. Le théâtre de papier français — Imagerie Pellerin d'Épinal
- **Unique** : à partir de 1842, l'Imagerie Pellerin fabrique des théâtres de papier (décors miniatures à monter) et des « constructions » en papier fort à découper et assembler ; décors passe-partout, personnages standards ; exemple : « Grand théâtre nouveau » (vers 1889-1921) au musée de l'Image d'Épinal. Fondation de l'imagerie : 1796 dans la plupart des sources françaises **[une source anglaise dit fin XVIIe]**.
- **Image mentale** : une planche avec des pointillés et des languettes numérotées « coller ici », le château à construire soi-même.
- **Interaction BÊTA** : **le château en planche à découper**. Au tout premier chargement (ou en mode « économie »), le château s'affiche à plat comme une planche d'Épinal avec pointillés et numéros ; il se plie et se monte tout seul en quelques secondes. C'est l'écran de chargement le plus légitime possible pour un château de papier.
- Liens : https://www.gadagne-lyon.fr/sites/gadagne/files/medias/documents/2020-11/MAM-Gadagne_FicheTheme_TheatrePapierImagerie.pdf ; https://www.bnf.fr/fr/mediatheque/jeux-decouper ; https://edition-originale.com/en/works/artworks-12/19th-century-prints-and-lithographs-50/grandes-constructions-bateau-pecheur-imagerie-d-epinal-pellerin-n-555-1890-35393

---

## C. Ombres, silhouettes, découpe

### 11. Lotte Reiniger — *Die Abenteuer des Prinzen Achmed* (1926)
- **Unique** : plus ancien long métrage d'animation conservé ; silhouettes en carton découpé et fines feuilles de plomb manipulées sous la caméra (parenté avec le wayang) ; on lui attribue une première forme de caméra multiplane (1923-1926), couches de verre pour la profondeur — la Library of Congress rappelle que Disney a breveté la multiplane mais que Reiniger avait développé la technique avant. ACMI parle de « premier long métrage d'animation en couleur » **[non recoupé]** (teintages).
- **Image mentale** : silhouettes noires ultra-fines aux articulations visibles, sur un fond teinté ambre ou bleu, avec des ornements de dentelle.
- **Interaction BÊTA** : **les dimensions comme teintages Reiniger**. Chaque dimension garde les silhouettes noires mais change la teinte du fond (Nuit = bleu profond, Sakura = rose, Glace = cyan pâle…) comme les teintages de pellicule. Et au survol du pantin : ses articulations (attaches parisiennes) apparaissent, hommage aux silhouettes articulées.
- Liens : https://en.wikipedia.org/wiki/Lotte_Reiniger ; https://blogs.loc.gov/inside_adams/2025/04/lotte-reiniger/ ; https://www.acmi.net.au/works/100855--die-abenteuer-des-prinzen-achmed-the-adventures-of-prince-achmed/

### 12. Michel Ocelot — *Princes et Princesses* (2000), *Ciné si* (1989)
- **Unique** : six contes en théâtre d'ombres d'environ 12 minutes, issus de la série TV *Ciné si* (1989) ; personnages en papier découpé, animation directe sous la caméra ; Ocelot dit que seul *Princes et Princesses* a été fait avec de vraies marionnettes de papier et qu'ensuite il a demandé à ses équipes numériques de garder la simplicité des silhouettes plates ; il décrit le théâtre d'ombres comme une nuit magique où tout peut arriver, le spectateur complétant ce que les formes noires taisent. Influences : ombres chinoises et Reiniger. Cadre de *Ciné si* : un vieux projectionniste et deux enfants inventent les histoires dans un cinéma désaffecté **[cadre connu, non relu dans les sources de cette séance]**.
- **Image mentale** : une silhouette noire de princesse sur un ciel dégradé turquoise, avec des arbres en dentelle noire.
- **Interaction BÊTA** : **« Et si… ? » — le choix du costume**. Comme les enfants de *Ciné si* qui choisissent qui jouera quoi, le visiteur choisit le costume/la dimension du pantin avant d'entrer ; la silhouette reste la même (le rig), seuls le costume et le fond changent. Principe Ocelot assumé : le numérique qui garde la simplicité de la silhouette plate.
- Liens : https://artefake.fr/rencontre-avec-michel-ocelot ; https://www.michelocelot.fr/attachments/DP_DP.pdf ; https://www.unifrance.org/film/20666/princes-et-princesses ; https://api-www.louvre.fr/sites/default/files/2022-04/20220420_FILM_OCELOT_BAT%20WEB%20COULEUR.pdf

### 13. Wayang kulit (Indonésie) — le dalang et la lampe blencong
- **Unique** : patrimoine immatériel UNESCO (proclamé 2003, inscrit 2008) ; un seul marionnettiste, le dalang, manipule les figures de cuir découpé entre la lampe et l'écran ; la lampe blencong, suspendue au-dessus, autrefois à huile de coco, symbolise le soleil et l'œil du dalang ; représentations jusqu'à l'aube.
- **Image mentale** : une flamme qui vacille derrière l'écran ; la silhouette grandit et devient floue quand le dalang la rapproche de la lampe.
- **Interaction BÊTA** : **la lampe = le curseur**. La lumière du château suit le doigt/la souris : approcher le pointeur d'un élément découpé agrandit et floute son ombre projetée (comme une marionnette rapprochée de la lampe). Le pointeur devient la blencong. Coût faible : une ombre CSS/une texture d'ombre décalée selon la position.
- Liens : https://ich.unesco.org/en/lists?RL=00063 ; https://wikiwand.com/en/articles/Wayang_kulit ; https://www.wikipedia.org/wiki/Dhalang

### 14. Jianzhi, papier découpé chinois — les « fleurs de fenêtre »
- **Unique** : inscrit en 2009 sur la Liste représentative UNESCO ; les chuāng huā (« fleurs de fenêtre ») étaient collées sur les fenêtres de papier pour former, la nuit, un motif rétro-éclairé ; plus ancien découpage conservé : VIe siècle (Xinjiang, découvert en 1959).
- **Image mentale** : une fenêtre de papier éclairée de l'intérieur, et le motif rouge découpé qui se dessine en ombre vers la rue.
- **Interaction BÊTA** : **les fenêtres allumées = les rubriques vivantes**. Chaque fenêtre du château porte un découpage (un pantin, une étoile, une caméra…). Quand une rubrique a du nouveau (nouvelle offre dans la veille, nouvelle œuvre), sa fenêtre s'allume de l'intérieur et le découpage apparaît en contre-jour. Notification sans pastille rouge.
- Liens : https://ich.unesco.org/ar/RL/-00219 ; https://en.unesco.org/silkroad/silk-road-themes/intangible-cultural-heritage/chinese-paper-cut ; https://paper.gatech.edu/index.php/artifact/chinese-paper-cutting

### 15. Kirigami et « origamic architecture » — Masahiro Chatani
- **Unique** : architecte, professeur au Tokyo Institute of Technology, développe au début des années 1980 avec Keiko Nakazawa l'architecture origamique : bâtiments en relief tirés d'une seule feuille, coupée et pliée, au cutter et à la règle ; partie de cartes de vœux ; plus de 50 livres ; décédé en 2008. Autres praticiens : Ingrid Siliakus, Marc Hagan-Guirey, Takaaki Kihara…
- **Image mentale** : une carte blanche ouverte à 90°, une façade de cathédrale entière qui se tient debout, sans un gramme de colle.
- **Interaction BÊTA** : **la règle « une seule feuille »**. Contrainte de direction artistique : le château entier est modélisé (Blender) comme UNE feuille coupée et pliée à 90° (deux plans : sol et mur). Ouvrir le site = ouvrir la carte de 0° à 90°. Contrainte forte, lisible, peu coûteuse en polygones, et vraie (on pourrait l'imprimer et la découper : goodies, carte de vœux de Joanna).
- Liens : https://en.wikipedia.org/wiki/Origamic_architecture ; https://cooperhewitt.org/?p=29508 ; https://origami-resource-center.com/origamic-architecture/

### 16. Su Blackwell — sculptures dans les livres
- **Unique** : artiste londonienne (Royal College of Art), « book-cut sculpture » : scènes en 3D découpées dans des pages de vieux livres d'occasion ; univers de contes, mélancolique, souvent une fillette perdue dans les bois ; *The Fairy-Tale Princess* (Thames & Hudson, 2012), où chaque conte a sa couleur d'ambiance ; *Into the Dark Woods* **[date de parution exacte non vérifiée]**.
- **Image mentale** : un livre ouvert dont les pages se changent en forêt, une petite maison éclairée au centre.
- **Interaction BÊTA** : **la forêt qui pousse du texte**. Sur les feuilles claires de lecture, les marges se découpent en silhouettes d'arbres faites… des lettres du texte lui-même (découpe dans la feuille). Et l'idée « chaque conte sa couleur » valide la logique des dimensions.
- Liens : https://mymodernmet.com/su-blackwell-book-sculptures ; https://www.thamesandhudson.com/products/the-fairytale-princess ; https://www.qest.org.uk/into-the-dark-woods-by-su-blackwell-to-be-published-november-2022/

---

## D. Animation en papier découpé et cut-out

### 17. Youri Norstein — *Le Hérisson dans le brouillard* (1975)
- **Unique** : caméra en haut, plusieurs plaques de verre empilées (environ 1 m de profondeur, une plaque tous les 25-30 cm), jusqu'à dix plaques ou plus dans les films suivants ; personnages peints sur celluloïd pour la transparence ; développé avec le chef opérateur Alexandre Joukovski au Soyouzmoultfilm. Le brouillard : papier calque / papier dépoli / papier translucide selon les sources **[matière exacte divergente]** ; posé juste sur le hérisson il est presque invisible, remonté de quelques plaques il le fait disparaître.
- **Image mentale** : le hérisson qui s'efface dans le blanc, non pas parce qu'il devient transparent, mais parce qu'une feuille s'éloigne de lui vers la caméra.
- **Interaction BÊTA** : **le brouillard de calque pour les transitions**. Entre le château et une rubrique, on ne fait pas de fondu : une feuille de calque (plan semi-transparent) monte de plaque en plaque vers la caméra ; le château disparaît dans le blanc, puis la feuille claire de la rubrique apparaît. Trois plans de profondeur suffisent, très léger pour un téléphone.
- Liens : https://animationobsessive.substack.com/p/a-guide-to-yuri-norstein-hedgehog ; https://animationobsessive.substack.com/p/magic-paper ; https://en.wikipedia.org/wiki/Yuri_Norstein

### 18. Terry Gilliam — les collages animés des Monty Python
- **Unique** : cut-out comme stop-motion 2D, à partir d'images de magazines, gravures, photos, cartes postales, chaque figure découpée en plusieurs morceaux pour bouger ; choix dicté par le manque de temps et d'argent (« the quickest and easiest form of animation that I know ») ; tutoriel télévisé en 1974 dans l'émission de Bob Godfrey (*Do-It-Yourself Film Animation Show*, BBC).
- **Image mentale** : une tête gravée victorienne dont la mâchoire s'ouvre à charnière, avec un bruit de bouche absurde.
- **Interaction BÊTA** : **le pied qui écrase (version Kami)**. Easter egg : dans l'atelier, on peut découper et articuler n'importe quelle image (par exemple une photo uploadée ou une œuvre) en 3 morceaux avec un « ciseau », et elle bouge à charnière. Version modeste et cohérente du jeu Pose clé : « fais ton propre pantin ».
- Liens : https://laughingsquid.com/terry-gilliam-explains-monty-python-cutout-animation/ ; https://makezine.com/article/craft/how-to_cut-out_animation_with ; https://www.pixartprinting.co.uk/blog/terry-gilliams-unusual-animated-collages/

### 19. Toon Boom Harmony — le rig cut-out (master peg, déformeurs, master controllers)
- **Unique** : la doc officielle : un rig doit toujours avoir un master peg relié à toutes ses parties (déplacer le personnage entier depuis un seul calque), on l'appelle « Master + nom du personnage » ; un déformeur se crée comme parent des enfants d'un peg et affecte tout ce qui est dessous ; les déformeurs étendent le rig sans nouveaux dessins ; les Master Controllers sont des nœuds pilotés en JavaScript qui créent des poignées dans la vue Camera, souvent ajoutés par un TD.
- **Image mentale** : le pantin avec sa hiérarchie visible : MASTER → corps → épaule → bras → main, et des poignées de couleur dans la vue caméra.
- **Interaction BÊTA** : **le pantin à poignées « master controller »**. Dans Pose clé, au lieu de cliquer des membres, le pantin de Kami affiche de petites poignées colorées (une pour le corps entier = master peg, une par membre) ; une poignée « master controller » spéciale (curseur unique) fait passer le pantin d'une pose à une autre en interpolant (ex. « tristesse ↔ joie »). C'est exactement le métier de Joanna, montré, pas décrit.
- Liens : https://docs.toonboom.com/help/harmony-24/premium/getting-started/character-building.html ; https://docs.toonboom.com/help/harmony-20/advanced/getting-started/deformation.html ; https://learn.toonboom.com/modules/master-controllers/topic/introduction-to-master-controllers ; https://docs.toonboom.com/help/harmony-12-2/paint/animation-workflow/cut-out-animation.html

### 20. Le cut-out dans les séries et studios francophones
- **Unique** (faits lus) :
  - *Le Petit Spirou* (2011, 78 épisodes) : Dupuis Édition & Audiovisuel avec Luxanimation et Aranéo, pipeline Toon Boom, mélange cut-out et traditionnel ; HLC à Paris, Dreamwall en Belgique.
  - *Sacré-Cœur* : Dreamwall (Belgique), « nurseries » de marionnettes (rigs) complexes dans Harmony, environ 20 % d'animation traditionnelle en complément.
  - Fost Studio (France) : pré-production et production pour Stinky Dog avec Storyboard Pro et Harmony.
  - Je Suis Bien Content (Paris) : long métrage sous Harmony, environ 30 animateurs à Paris.
  - Studio Unagi : *BESTIALE* pour Ankama, mélange dessin traditionnel et rig dans Harmony.
  - **[Non confirmé]** : Xilam/Oggy et Cube Creative ne sont PAS attestés comme cut-out dans mes sources (Cube Creative fait de la 3D).
- **Image mentale** : une « nurserie » de pantins, chaque personnage décliné en têtes de profil, de face, de trois-quarts, rangés comme des costumes.
- **Interaction BÊTA** : **la nurserie de la Veille emploi**. Pour chaque studio présent dans la veille, une petite fiche « dans quel logiciel / quelle technique » quand l'info est publiée (Harmony, cut-out, mixte). Et dans l'atelier, une « nurserie » où l'on voit les têtes du pantin de Kami sous plusieurs angles, rangées comme une planche de rig.
- Liens : https://www.prnewswire.com/news-releases/entirely-made-in-europe-le-petit-spirou-gets-the-harmony-treatment-130968903.html ; https://www.dreamwall.be/en/blog/sacre-coeur-2d-cut-out-and-embarker-innovation ; https://www.toonboom.com/?p=12786 ; https://animationxpress.com/?p=156113 ; https://www.toonboom.com/?p=20978

---

## E. Le métier : layout, posing, outils de la table

### 21. Layout et posing — ligne d'action, silhouette, staging
- **Unique** : la ligne d'action traverse tout le corps, montre la force de l'action, unifie la pose ; le test de silhouette vérifie que la pose se lit sans détails internes ; chez Disney, Walt exigeait des poses lisibles ; Bill Peet utilisait des lignes invisibles dans les layouts pour guider le regard vers le point focal. Référence d'école : *Cartoon Animation* de Preston Blair **[texte complet non relu]**.
- **Image mentale** : une seule courbe en C tracée au crayon bleu, puis le corps qui s'habille autour.
- **Interaction BÊTA** : **le défi « ligne d'action »** dans Pose clé : le visiteur trace une courbe au doigt, le pantin de Kami prend une pose qui épouse cette courbe ; un bouton « silhouette » passe le pantin en noir plein pour vérifier si la pose se lit. Deux vrais outils de chara layout transformés en jeu de 10 secondes.
- Liens : https://animationresources.org/drawing-drawing-100k-animation-drawing-course-05-line-of-action-silhouettes/ ; https://andreasdeja.blogspot.com/2011/08/disney-staging.html ; https://courses.cs.washington.edu/courses/cse459/10wi/reading/posing.pdf ; https://cartoonresearch.com/index.php/walt-disney-classified-the-layout-manual-part-3-the-11-field-crane/

### 22. La feuille d'exposition (X-sheet / dope sheet)
- **Unique** : outil traditionnel qui organise la pensée de l'animateur et donne les instructions au caméraman ; chaque ligne = 1/24e de seconde ; la colonne de gauche porte le timing indiqué par le réalisateur ; reprise numériquement dans Harmony, Animate, Tahoma2d.
- **Image mentale** : une longue feuille à lignes numérotées, colonnes de calques, une ligne de dialogue phonétique, des notes caméra au crayon rouge.
- **Interaction BÊTA** : **la navigation en feuille d'exposition**. Sur téléphone, la Veille emploi peut se lire comme une X-sheet : chaque offre est une ligne numérotée (« image 001, 002… »), les colonnes sont les calques (poste, studio, salaire, note). Et un clin d'œil : le pied de page indique « durée de lecture : 48 images » au lieu de « 2 s ».
- Liens : https://en.wikipedia.org/wiki/Exposure_sheet ; https://docs.toonboom.com/help/harmony-12-2/premium/basics/xsheet-and-timeline.html ; https://tahoma2d.readthedocs.io/en/latest/working_in_xsheet.html ; https://www.globalspec.com/reference/39923/203279/exposure-charts

### 23. La charte de timing (timing chart) — Richard Williams
- **Unique** : la charte, écrite par l'animateur, indique combien de dessins vont entre deux clés et où ils tombent (moitié, tiers…) ; timing = nombre d'images, spacing = position des intervalles ; le *Animator's Survival Kit* contient les chapitres « Passing Position or Breakdown », « History of the Chart », « Inbetween, Extremes and Breakdowns, Keys » (table des matières lue sur archive.org).
- **Image mentale** : un petit trait vertical à côté du dessin clé, avec des graduations qui se resserrent vers la fin (ralenti).
- **Interaction BÊTA** : **la charte comme barre de progression**. Les chargements et les transitions affichent une petite charte de timing : clé 1 et clé 9 aux extrémités, graduations serrées en fin de course (ease-out) ; elles se cochent pendant l'animation. Et dans Pose clé, le joueur peut placer lui-même les graduations pour sentir le ralenti.
- Liens : https://archive.org/details/animatorssurviva0000will/page/78/mode/2up ; https://brianlemay.com/Pages/animationschool/animation/lipsyncbook/timingcharts.html ; https://fullfrontal.moe/animation-fundamentals-timing-and-spacing/

### 24. La table lumineuse et la réglette à tenons (pegbar, Acme)
- **Unique** : le système de repérage à tenons a été établi et breveté par John Randolph Bray en 1915 ; les tenons Acme : un trou rond central et deux fentes fines de part et d'autre ; Disney est passé aux tenons Acme ; la table lumineuse affiche par transparence les dessins précédents et suivants (onion skin) ; « out of pegs » : sortir la feuille des tenons pour garder les proportions d'un personnage.
- **Image mentale** : trois feuilles superposées sur le disque lumineux, les tenons métalliques en bas, le dessin précédent en bleu pâle, le suivant en rouge pâle.
- **Interaction BÊTA** : **les tenons comme ancre de lecture**. Chaque feuille claire de rubrique porte en bas trois perforations Acme (rond + 2 fentes) ; on « enfile » une feuille sur la réglette pour l'épingler (favori / à relire), et les feuilles épinglées se superposent en pelure d'oignon sur le disque lumineux. Glisser la feuille hors des tenons = la libérer (« out of pegs »).
- Liens : https://www.printmag.com/comics-animation-design/thought-you-had-animation-pegged-not-for-much-longer/ ; https://en.wikipedia.org/wiki/Exposure_sheet ; https://doc.praxinos.coop/v5.X.58/OdysseyAssets/Animation2D/LightTable.html ; https://doc.tvpaint.com/docs/animation-advanced-functions/light-table/light-table-out-of-pegs

---

## F. Video mapping

### 25. Moment Factory — *Foresta Lumina* (Coaticook, 2014) et les « Lumina »
- **Unique** : première marche nocturne Lumina, au Parc de la Gorge de Coaticook (Québec) : parcours à son rythme (1,2 mile ou 2 km selon les sources), son + lumière + projection, mapping vidéo sur éléments naturels, un arbre mort ramené à la vie, légendes locales ; depuis, plus de 18 autres Lumina (Terra Lumina, Vallea Lumina à Whistler…).
- **Image mentale** : un sentier dans le noir, et l'écorce d'un arbre qui se met à respirer en lumière quand on passe.
- **Interaction BÊTA** : **le chemin du pantin = sentier Lumina**. Quand le pantin marche vers la porte choisie, les éléments du décor qu'il frôle s'allument sur son passage (mapping « déclenché par le passage »), puis s'éteignent derrière lui. Le trajet devient une petite promenade, pas un temps mort.
- Liens : https://momentfactory.com/products/foresta-lumina ; https://segd.org/?p=3429 ; https://www.inparkmagazine.com/moment-factory-breathes-new-light-into-parc-de-la-gorge-de-coaticook-after-dark/amp/ ; https://momentfactory.com/news/vallea-lumina-whistler-bc

### 26. teamLab — *Sketch Aquarium* (depuis 2013 environ)
- **Unique** : les visiteurs colorient un poisson sur papier, le dessin est scanné et nage aussitôt dans un aquarium virtuel projeté ; on touche les poissons pour les disperser, on les nourrit ; version Borderless Odaiba « Connected World » : les thons dessinés « traversent » vers les Sketch Aquariums/Oceans d'autres expositions dans le monde ; Sketch Ocean permanent au teamLab Borderless Azabudai Hills depuis 2024.
- **Image mentale** : le poisson maladroit dessiné par un enfant, avec ses débordements, qui nage parmi des centaines d'autres.
- **Interaction BÊTA** : **le pantin dessiné par le visiteur**. Dans l'atelier, le visiteur colorie un gabarit du pantin (ou d'une silhouette en papier) ; son dessin devient une marionnette qui rejoint une petite parade sur le disque lumineux (et, si la base partagée de l'artefact/serveur le permet, reste visible pour les visiteurs suivants : « le mur des pantins »). **[Le partage entre visiteurs demande un stockage côté serveur — à valider techniquement.]**
- Liens : https://futurepark.teamlab.art/en/playinstallations/sketch_aquarium ; https://www.teamlab.art/ew/sketchocean-azabudai/borderless-azabudai/ ; https://www.teamlab.art/pt/ew/aquarium-odaiba/borderless-odaiba/

### 27. Joanie Lemercier — *Paper and Light* (origami + projection)
- **Unique** : artiste visuel français, travaille la lumière projetée depuis 2006, co-fondateur du label AntiVJ (2008), studio à Bruxelles ; depuis 2007, projections sur structures en papier plié ; méthode manuelle : pyramides de papier au mur, le projecteur trace leurs arêtes, code adapté d'un outil de dessin dans le navigateur (Method Draw).
- **Image mentale** : un mur de pyramides blanches, des lignes de lumière qui courent sur les arêtes, puis toute la surface qui bascule entre ombre et lumière.
- **Interaction BÊTA** : **le château mappé à la main**. Le château en papier blanc reste blanc ; c'est une « projection » qui le colore : chaque dimension est un calque de lumière qui court le long des arêtes (shader d'arêtes ou texture émissive animée). Mode spécial « mapping » : on voit le tracé des arêtes s'animer avant que la couleur n'arrive — c'est le métier de technicienne en mapping de Joanna, rendu visible.
- Liens : https://www.hackster.io/news/projection-mapping-turns-folded-paper-into-an-ever-shifting-art-installation-81cb0e081cba ; https://joanielemercier.com/light_sculpture ; https://www.murielguepingallery.com/exhibitions/joanie-lemercier

### 28. 1024 architecture (Paris) et MadMapper
- **Unique** : studio fondé en 2007 par Pier Schneider et François Wunschel (anciens de l'ENSA Strasbourg) ; nom tiré de la résolution des vidéos projetées sur le *Square Cube* d'Étienne de Crécy ; avec Garage Cube (organisateurs du Mapping Festival de Genève, créateurs de Modul8), ils développent MadMapper, logiciel dédié au mapping ; projets : VTLZR pour Vitalic, Bal Blanc avec Daniel Buren, Fête des Lumières.
- **Image mentale** : un cube de toile, un musicien dedans, et le cube entier qui devient pixels.
- **Interaction BÊTA** : **les poignées de mapping sur la porte**. Mode « technicienne » caché : les quatre coins de chaque porte deviennent des poignées de déformation (comme dans un logiciel de mapping) ; on peut caler une vidéo Higgsfield sur la porte en tirant les coins. Petit jeu de métier qui montre ce que veut dire « caler un mapping ».
- Liens : https://visualmusicarchive.org/artists/a/1024-architecture.html ; https://www.gaite-lyrique.net/organisations/1024-architecture/ ; https://2016.kikk.be/en/program/conferences/1024-architecture

### 29. Festivals français : Fête des Lumières de Lyon, *Chroma* à Amiens
- **Unique** : la cathédrale Saint-Jean est illuminée par la Fête des Lumières depuis 2003 ; *Évolutions* d'EZ3kiel (2016, projection + laser + lumière, Trophée des Lumières) ; *Pigments de Lumière* du studio portugais OCUBO (2018) ; *Kernel3* (2023) ; à Amiens, *Chroma* de Spectre Lab sur la cathédrale Notre-Dame (24 novembre-31 décembre 2017) **[éditions ultérieures non vérifiées]**.
- **Image mentale** : une façade gothique qui, statue après statue, retrouve des couleurs peintes (idée de la polychromie médiévale) — **[le principe de restitution des couleurs de Chroma est connu mais je ne l'ai pas relu dans les sources de cette séance]**.
- **Interaction BÊTA** : **la façade qui se colorie statue par statue**. Au passage dans une nouvelle dimension, le château ne change pas d'un bloc : les ornements de la façade se colorent un par un, de bas en haut, comme une restitution de polychromie.
- Liens : https://www.lightzoomlumiere.fr/photos/10-video-mapping-sur-facade-des-cathedrales-de-france/ ; https://www.christiedigital.com/trade-shows-and-events/fete-des-lumieres-2024 ; https://lsionline.com/news/av-stumpfl-media-server-debuts-in-lyon

---

## G. Jeux en papier

### 30. *Tearaway* (Media Molecule, PS Vita, 2013)
- **Unique** : monde entièrement en papier ; on joue Iota, un messager de papier qui doit livrer un message… à la personne qui tient la console ; le doigt posé sur le pavé tactile arrière « traverse » le sol de papier et entre dans le monde ; micro pour souffler du vent, caméra pour photographier ; 6-7 heures de jeu.
- **Image mentale** : un énorme doigt humain qui crève le sol de papier, et les personnages qui le regardent, ébahis.
- **Interaction BÊTA** : **le doigt de Joanna à travers le papier**. Un appui long sur le disque lumineux fait apparaître un trou déchiré dans la feuille et un « doigt » (ou une gomme, un crayon) qui pousse le pantin ou soulève un élément. Et le principe narratif : le pantin de Kami est un messager qui vient DÉLIVRER quelque chose au visiteur (une offre, une œuvre) — il s'adresse à lui.
- Liens : https://gameinformer.com/b/news/archive/2013/03/28/media-molecule-talks-about-crafting-the-world-of-tearaway.aspx ; https://www.trustedreviews.com/tearaway-review ; https://gamesbeat.com/how-the-creators-of-tearaway-tapped-their-creativity-to-make-a-video-game-world-built-from-paper-interview

### 31. *Paper Mario: The Origami King* (Nintendo) — les 1000-Fold Arms
- **Unique** : sur un cercle magique, Mario déploie des bras d'origami extensibles pour frapper, tirer et décoller des pans de décor afin de révéler des zones cachées ; héritier du « paperize » de *Sticker Star* et du « cutout » de *Color Splash*.
- **Image mentale** : un coin de mur en papier qu'on attrape et qu'on arrache, et derrière, un passage secret.
- **Interaction BÊTA** : **le coin qui se décolle**. Certains coins du décor (ou d'une feuille claire) se soulèvent légèrement au survol ; les attraper et tirer décolle la feuille et révèle un contenu caché (portfolio bonus, making-of, contact direct). Toujours signalé par le même petit coin corné : convention apprise une fois.
- Liens : https://www.mariowiki.com/1,000-Fold_Arms ; https://gamewith.net/paper-mario-the-origami-king/article/show/20137

### 32. *Lumino City* (State of Play, 2014)
- **Unique** : jeu dont tout le décor a été construit à la main en papier, carton et colle (plus balsa, mini-lampes et moteurs), une ville-maquette d'environ 3 m de haut (« ten-foot high ») filmée et photographiée ; petite équipe (architecte, designer, maquettiste, photographe), trois ans ; suite de *Lume* ; prix Artistic Achievement aux BAFTA Games Awards 2015 (« British Games Academy Awards » dans la source).
- **Image mentale** : une vraie maquette éclairée par de petites ampoules, avec la profondeur de champ d'une photo macro.
- **Interaction BÊTA** : **le vrai château photographié**. Idée forte et faisable : construire (ou faire construire) un vrai petit château de papier, le photographier/filmer sur une vraie table lumineuse, et utiliser ces images (ou des vidéos Higgsfield calées dessus) comme fond « hero » sur téléphone, à la place de la 3D temps réel. Le flou de profondeur réel vend instantanément le papier. Côté desktop, la 3D three.js reprend le relais.
- Liens : https://mcvuk.com/development-news/crafting-the-lumino-city ; https://boingboing.net/2015/12/05/lumino-city-a-game-by-make.html ; https://www.pcgamer.com/uk/state-of-play-show-off-lumina-city-the-handcrafted-sequel-to-their-gorgeous-lume

### 33. *Paper Trail* (Newfangled Games, 2024)
- **Unique** : aventure-puzzle vue de dessus dans un monde de papier pliable ; Paige quitte la maison pour ses études ; on replie les bords et les coins de chaque « tuile » du niveau pour faire se rejoindre deux côtés et révéler des chemins ; sorti le 21 mai 2024 (PS5, Xbox, Switch, PC, iOS, Android) ; tampon d'approbation de la British Origami Society cité ; sélection A MAZE. Berlin 2025.
- **Image mentale** : on prend le coin du paysage, on le rabat, et le chemin du recto se raccorde au pont du verso.
- **Interaction BÊTA** : **plier pour relier** (et résonance narrative : une jeune femme qui part de chez elle pour son avenir, comme une recherche d'emploi). Dans la Veille emploi : rabattre le coin d'une offre sur le profil de Joanna fait apparaître au verso ce qui « se raccorde » (compétences qui matchent, en surbrillance) et ce qui ne se raccorde pas.
- Liens : https://www.gematsu.com/2024/03/puzzle-adventure-game-paper-trail-launches-may-21-for-ps5-xbox-series-ps4-xbox-one-switch-pc-ios-and-android ; https://80.lv/articles/an-upcoming-puzzle-game-set-in-a-foldable-paper-world ; https://2025.award.amaze-berlin.de/node/9739

---

## Synthèse : idées « godesques » pour la BÊTA

1. **Une grammaire unique du geste papier** (réf. 1, 7, 31) : *ce qui dépasse se tire, ce qui est corné se décolle, ce qui est perforé s'enfile sur les tenons*. Trois conventions, apprises une fois, valables partout (desktop et téléphone).
2. **Le château « une seule feuille » à 90°** (réf. 15, 4, 10) : modéliser le château comme une carte d'architecture origamique ; chargement = la planche d'Épinal à plat qui se plie et se lève ; sortie = repli à plat parfait (Sabuda). Faible coût géométrique, cohérence totale, et imprimable en vrai.
3. **Le brouillard de calque Norstein** (réf. 17) comme transition universelle entre château et feuilles claires : trois plans semi-transparents, quasi gratuit en performance.
4. **La lampe = le pointeur** (réf. 13, 11) : la lumière suit le doigt, les ombres des découpes grandissent et floutent ; les dimensions deviennent des teintages Reiniger.
5. **Les fenêtres allumées** (réf. 14) comme système de notification : une rubrique « vivante » s'éclaire de l'intérieur, son motif découpé apparaît en contre-jour.
6. **Le métier rendu jouable** (réf. 19, 21, 23, 24, 28) : poignées de master controller sur le pantin, défi ligne d'action + test silhouette, charte de timing comme barre de progression, mode « technicienne mapping » avec poignées de coins. Le site ne dit pas « je sais rigger, poser, mapper » : il le fait faire.
7. **Le pantin messager** (réf. 30, 25) : le pantin de Kami livre quelque chose au visiteur, et le décor s'allume sur son passage comme une Lumina.
8. **Le vrai château photographié** (réf. 32) pour le téléphone modeste : image/vidéo d'une vraie maquette sur table lumineuse comme fond, 3D réservée aux machines capables.
9. **Kamishibai au pouce** (réf. 8) pour le mur d'œuvres sur mobile : glisser à moitié = suspense, relâcher = retour.
10. **« Plain ou coloured »** (réf. 9) : trait d'abord, couleur ensuite — narration du métier et chargement progressif en un seul geste.

## Limites de cette recherche
- Plusieurs pages n'ont été vues qu'à travers les résumés du moteur de recherche ; seule la page UNT sur Meggendorfer a été relue intégralement (WebFetch). Le blog Smithsonian sur Sabuda a renvoyé une erreur 403.
- Chiffres divergents ou non recoupés signalés **[incertain]** : nombre de livres de Kubašta, date d'apparition du gaito kamishibai, matière du brouillard de Norstein, longueur du sentier Foresta Lumina, date de parution d'*Into the Dark Woods*.
- Studios français : je n'ai PAS trouvé de preuve qu'Oggy (Xilam) ou Cube Creative soient faits en cut-out ; les exemples cut-out attestés sont *Le Petit Spirou* (Dupuis/HLC/Dreamwall) et *Sacré-Cœur* (Dreamwall, belge).
- Aucune licence d'image n'a été vérifiée : ces références servent d'inspiration, pas de ressources à intégrer telles quelles.
- Les « interactions BÊTA » sont des propositions de design non prototypées ; leur coût réel sur téléphone reste à mesurer.
