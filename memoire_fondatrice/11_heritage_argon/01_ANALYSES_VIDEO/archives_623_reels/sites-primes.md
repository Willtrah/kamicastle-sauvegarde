# Sites primés qui peuvent inspirer la BÊTA « Château de papier »

Recherche du 12/11/2026 (WebSearch + WebFetch). Sources principales : fiches Awwwards (`awwwards.com/sites/...`), études de cas Awwwards, pages de studios, liste officielle CSSDA. Les pages Codrops (tympanus.net) renvoient une erreur 403 au robot : je ne connais leur contenu que par les résumés des moteurs de recherche, et je le signale à chaque fois.

Légende : **[vérifié]** = URL et prix lus sur une fiche officielle (Awwwards, CSSDA ou page du studio). **[indirect]** = information lue seulement dans un résumé de recherche ou dans un listing ambigu.

---

## 0. Repères : les « Sites de l'année » 2023 à 2026

| Prix | 2023 | 2024 | 2025 |
|---|---|---|---|
| Awwwards Site of the Year | Lusion v3 (Lusion) | Igloo Inc (abeto + Bureaux) | Lando Norris (OFF+BRAND) [indirect, voir plus bas] |
| Awwwards Developer SOTY | Lusion v3 | Igloo Inc | Messenger (abeto) [indirect] |
| Awwwards Users' Choice | ? | Don't Board Me (The First The Last) | ? |
| Awwwards Studio of the Year | ? | Immersive Garden (Paris) | non trouvé |
| FWA of the Year | Lusion v3 (People's Choice : Loewe x Howl's Moving Castle) [indirect, LinkedIn FWA] | annoncé le 15/01/2025, **nom non trouvé** | annoncé le 15/01/2026, **nom non trouvé** |
| CSSDA Website of the Year | Lusion v3 | Buttermax (2e Active Theory V6, 3e Cartier Watches & Wonders 2024 par Immersive Garden et 60fps) | pas encore listé sur la page des gagnants |

- La page Awwwards « Sites of the Year » (https://www.awwwards.com/websites/sites_of_the_year/) affiche le badge SOTY 2025 sur Lando Norris **et** sur Messenger. D'après un résumé de recherche, Lando Norris aurait le prix principal et Messenger le prix Développeur. Je n'ai pas pu ouvrir la page officielle 2025 (erreur 404), donc c'est à confirmer.
- Les pages SOTY 2024 sur Awwwards ne listent aussi que des sites à badge SOTY : Igloo Inc, Don't Board Me, Opal Tadpole. En 2023 : Lusion v3, Noomo Agency, Mana Yerba Mate.

---

## 1. Classement par pertinence pour la BÊTA

Critères : papier, livre ou conte ; monde à explorer ; portes et changements de monde ; personnage qui guide ; art 2D dans de la 3D ; faisable sur un PC modeste et sur téléphone.

### 1. KOKUYO « Curiosity is Life » (mount inc.) [vérifié]
- URL : https://www.kokuyo.com/en/special/curiosity-is-life/
- Prix : Awwwards Site of the Day le 14/12/2025 (7,13/10, prix Développeur 7,72 avec Animations à 8,80).
- **Le moment fort** : un livre animé en relief (pop-up) en 3D raconte 120 ans d'histoire du papetier. Les éléments mis en avant sur la fiche sont « Turn the Page », les transitions, le chargement et l'espace.
- **Technique** : WebGL, Blender, Figma (tags de la fiche). Pas d'étude de cas trouvée.
- **Pour la BÊTA** : c'est le cousin le plus proche du château de papier, puisque des volumes de papier se déplient. On peut s'en inspirer pour faire de l'ouverture d'une porte un **pli qui se déplie** : la rubrique se lève comme une page pop-up depuis le disque lumineux, puis se rabat en sortant. Ça se fait avec des charnières (pivots) dans three.js et une animation préparée dans Blender, sans physique.

### 2. Aimee's Papercraft World (Andrew Woan) [vérifié]
- URL : https://aimees-papercraft-world.com/
- Prix : Awwwards SOTD le 24/05/2026 (7,33 ; Animations 8,00 au prix Développeur).
- **Le moment fort** : un monde entièrement en papier découpé qui raconte une histoire personnelle et grave (la reconversion d'une personne victime d'abus dans le milieu créatif). D'après les tags, la navigation est inhabituelle et le défilement infini.
- **Technique** : Three.js, React, Blender (tags de la fiche). C'est la même pile que la BÊTA (React + three.js + Blender).
- **Pour la BÊTA** : c'est la preuve qu'un site d'auteur en papier, avec React et three.js, peut être primé en 2026. Je ne l'ai pas visité en détail : il faut aller regarder comment les bords du papier et les ombres portées sont rendus, sans rien copier.

### 3. Messenger (abeto) [vérifié pour le SOTD, indirect pour le SOTY]
- URL : https://messenger.abeto.co
- Prix : Awwwards SOTD le 10/11/2025 (7,92 ; prix Développeur 8,21). Badge SOTY 2025 sur la page « Sites of the Year », probablement le **Developer Site of the Year 2025**.
- **Le moment fort** : « It's a small planet, but someone's gotta make the deliveries. » Le visiteur incarne un petit facteur qui fait le tour d'une planète miniature pour livrer des lettres, et il y a du multijoueur (WebSockets).
- **Technique** : Three.js, WebGL, WebSockets. Développé par Vicente Lucendo et Michael Sungaila (source : page Wikiwand, non vérifiée en profondeur).
- **Pour la BÊTA** : **un personnage qui porte des messages dans un monde minuscule**, c'est exactement le pantin de Kami qui marche vers une porte. Idée à creuser : les offres d'emploi de la veille deviennent des « lettres » que le pantin dépose à la bonne porte. Il n'y a pas besoin de multijoueur.

### 4. Ponpon Mania (Patrick Heng et Justine Soulié) [vérifié]
- URL : https://ponpon-mania.com/
- Prix : Awwwards SOTD le 22/10/2025 (7,64 ; prix Développeur 7,72 avec **Animations 9,00** et WPO 8,20).
- **Le moment fort** : une BD interactive où un mouton avide de pouvoir veut faire danser le monde entier. La caméra se déplace de case en case, on choisit son chapitre, et la page « À propos » réagit à la physique.
- **Technique** : WebGL, GSAP, Nuxt. Il existe un article Codrops du 07/10/2025, « How WebGL and GSAP Bring a Comic Sheep's Dream to Life », que je n'ai pas pu lire (403).
- **Pour la BÊTA** : c'est le meilleur exemple d'**illustration 2D animée dans du WebGL**, donc le métier de Joanna. La caméra qui va de case en case peut servir de modèle pour la table lumineuse : on passe d'un dessin de la pile au suivant. Le WPO à 8,2 montre que c'est léger.

### 5. My Little Storybook (Lusion) [vérifié]
- URL : https://exp-my-little-storybook.lusion.co/
- Prix : Awwwards SOTD le 24/11/2021 (7,77 ; Animations 9,00). Une page D&AD 2022 existe aussi (https://dandad.org/awards/professional/2022/235261/my-little-storybook, prix exact non lu).
- **Le moment fort** : une famille d'oiseaux traverse une rivière dans un livre d'images interactif, inspiré de l'anime japonais.
- **Technique** : Three.js, GSAP, **Lottie**, Cinema 4D, Blender. On y voit des dessins faits main mêlés à de la 3D faite main.
- **Pour la BÊTA** : c'est la recette « dessins 2D (Lottie) posés dans une scène three.js », adaptée à une animatrice cut-out. Les animations de Joanna exportées en Lottie ou en suites d'images pourraient habiter le château sans moteur lourd.

### 6. Oat the Goat (Assembly, pour le ministère de l'Éducation néo-zélandais) [vérifié]
- URL : http://oatthegoat.co.nz/intl.html
- Prix : Awwwards SOTD le 13/06/2018 (7,88 ; Animations 9,00, WPO 8,33). Webby 2019, catégorie « animation or motion graphics ». Purple Pin aux Best Design Awards NZ (source : NZ Herald).
- **Le moment fort** : un livre de conte animé en WebGL, avec des choix qui font avancer l'histoire d'une chèvre qui apprend la gentillesse.
- **Technique** : WebGL, Three.js, GSAP. La mise en page est horizontale et plein écran.
- **Pour la BÊTA** : il est ancien, mais c'est la référence du **conte animé jouable sur un petit appareil**. Retenir l'idée d'un rythme de livre (une scène, un choix, la page suivante) plutôt que celle d'un monde libre.

### 7. Nomadic Tribe (makemepulse) [vérifié]
- URL : https://2019.makemepulse.com/ (étude de cas : https://www.makemepulse.com/case-study/nomadic-tribe/)
- Prix : **Awwwards Site of the Year 2019 et FWA Site of the Year 2019**, ainsi que SOTM, SOTD (8,3) et Eurobest. Il date d'avant 2023, mais il fait partie des incontournables.
- **Le moment fort** : un conte méditatif en 4 chapitres en hommage à Moebius, sur une bande-son originale de Press Play On Tape. Les plantes et les arbres poussent sous les yeux du visiteur.
- **Technique** : tout est en 3D, mais avec les codes de la bande dessinée et un texturage très soigné. Le moteur maison s'appelle NanoGL.
- **Pour la BÊTA** : un conte en chapitres où chaque chapitre a son monde, comme les cinq dimensions de Kami. La **croissance** (une plante qui pousse, un trait qui se dessine) est un bon modèle pour l'apparition des portes.

### 8. David Whyte Experience (Immersive Garden) [vérifié]
- URL de la fiche : https://www.awwwards.com/sites/david-whyte-experience ; page du studio : https://immersive-g.com/projects/david-whyte-experience
- Prix : Awwwards SOTM décembre 2024 et SOTD ; FWA SOTD ; CSSDA SOTD (d'après la page du studio).
- **Le moment fort** : la vie du poète racontée par des aquarelles posées comme des **feuilles de papier dans un paysage 3D**. Le curseur fait couler l'aquarelle, et chaque peinture apparaît comme des gouttes d'eau qui s'accumulent en couches.
- **Technique (étude de cas Awwwards du 21/01/2025)** :
  - le décor et les mouvements de caméra sont faits dans Blender puis refaits dans Three.js ;
  - **une simulation de fluide par feuille**, avec toutes les simulations dans un seul atlas de textures et un stencil buffer qui n'active que la zone utile ;
  - l'apparition des peintures se fait en couches de bruit **précalculées**, ce qui coûte moins en temps réel ;
  - le reste de la pile : Nuxt, GSAP, Lenis, WordPress, Vercel.
- **Pour la BÊTA** : c'est la meilleure référence pour **des « feuilles claires » qui vivent dans un monde 3D**. Le bruit précalculé et l'atlas partagé conviennent au PC modeste. Idée : les dessins du mur d'œuvres se « révèlent » sur la table lumineuse comme un crayonné qui se remplit.

### 9. Aten7, « Toom Archives » (Immersive Garden) [vérifié]
- URL de la fiche : https://www.awwwards.com/sites/aten7 (je n'ai pas lu l'adresse du site en ligne)
- Prix : Awwwards **SOTM juillet 2023** et SOTD ; FWA SOTD ; CSSDA SOTD.
- **Le moment fort** : un temple qui se métamorphose. On **tire puis on relâche** pour traverser les saisons et les années, et toute la 3D change en temps réel. Il y a un alphabet inventé (« Silhoutine ») et une musique de Ben Lukas Boysen pour chaque saison.
- **Technique** : Nuxt, Three.js, Blender, GSAP, Lenis, DatoCMS, Pizzicato (audio).
- **Pour la BÊTA** : le geste « tirer et relâcher » est un modèle pour **changer de dimension** (Nuit → Glace → Sakura → Nexus → Bureau). Le même château se transforme au lieu de charger une autre scène.

### 10. Noomo ValenTime (Noomo Agency) [vérifié pour l'étude de cas]
- URL : https://valentime.vercel.app/
- Prix : je n'ai pas trouvé de prix sur l'étude de cas Awwwards du 18/06/2025. En revanche, Noomo Agency a eu un SOTY 2023 pour son propre site.
- **Le moment fort** : un **miroir se brise en centaines d'éclats pour laisser entrer le visiteur**, qui parcourt six brumes différentes, d'île en île. À la fin, un cœur se reforme en l'air à partir de fragments.
- **Technique (étude de cas)** :
  - WebGPU et TSL ;
  - un **effet de portail** ;
  - couleurs de sommets peintes dans Blender et lues par les shaders, ce qui évite des textures ;
  - **casse et collisions simulées dans Blender puis rejouées** dans le navigateur ;
  - un chemin de caméra piloté par le défilement ;
  - Houdini.
- **Pour la BÊTA** : c'est **la porte comme seuil** : entrer en brisant ou en traversant une surface. Rejouer dans le navigateur une physique préparée dans Blender est exactement ce qu'il faut pour un PC modeste (Blender sans interface sait le faire).

### 11. Aurel's Grand Theater (Aurélien Vigne) [vérifié]
- URL : https://aurelienvigne.com
- Prix : Awwwards SOTD le 12/05/2025 (7,39 ; prix Développeur 7,85).
- **Le moment fort** : un portfolio qui prend la forme d'un **théâtre** dont les projets sont les « représentations ». On peut lire, résoudre des énigmes pour ouvrir une page secrète, ou casser des objets. Codrops a publié « Behind the Curtain », le 20/05/2025 (non lu, 403).
- **Technique** : Three.js, Vue, GSAP, Blender (d'après le résumé de l'article Codrops).
- **Pour la BÊTA** : c'est **un lieu-métaphore qui est un portfolio**, comme le château de Kami. On y apprend le mélange entre une scène 3D et des pages classiques lisibles, comme les feuilles claires de la BÊTA. On peut aussi reprendre l'idée d'une page secrète débloquée par une énigme pour la chambre privée.

### 12. The Spark (Digital Panda) [vérifié pour la fiche]
- URL : https://spark.thedigitalpanda.com/
- Prix : Awwwards SOTD le 08/12/2025 (7,29).
- **Le moment fort** : une histoire en 3D dans le navigateur où l'on « libère l'étincelle créative ». La fiche met en avant **les animations de personnages** et un paysage 3D qui défile.
- **Technique** : Webflow, **Cables** (outil visuel de WebGL), Blender. Codrops a publié « Engineering an Immersive Story-First Web Experience » le 09/01/2026 (non lu).
- **Pour la BÊTA** : c'est un petit studio qui fait parler des personnages en 3D avec des outils légers. C'est un repère d'ambition réaliste.

### 13. Bruno's, le portfolio de Bruno Simon (version 2025) [vérifié pour le site, indirect pour les prix]
- URL : https://bruno-simon.com (code source « folio-2025 » sur GitHub, sous licence MIT d'après l'étude de cas)
- Prix : la version 2019 a eu un Awwwards SOTY 2019. D'après un listing Awwwards, la version 2025 a eu Portfolio Honors en décembre 2025 et un **SOTM en janvier 2026** [indirect].
- **Le moment fort** : on conduit une petite voiture sur une île. Le temps qu'il fait (jour et nuit, saisons, pluie, neige, feuilles d'automne, éclairs) est **le même pour tous les visiteurs au même moment**. Il y a des « whispers » laissés par les visiteurs et un classement.
- **Technique (étude de cas Awwwards du 11/03/2026)** :
  - Three.js et TSL, avec WebGPU quand il est disponible et WebGL sinon ;
  - Rapier pour la physique, Howler pour le son ;
  - **la logique est donnée par les noms des objets dans Blender** : des Empties servent de zones et de points de réapparition ;
  - environ 78 400 brins d'herbe d'un seul triangle chacun ;
  - **une texture-palette unique pour toutes les couleurs** ;
  - compression KTX2 (ETC1S/UASTC) et Draco ;
  - **un réglage plus léger sur mobile** (sans flou ni profondeur de champ, avec des ombres réduites).
- **Pour la BÊTA** : c'est **le manuel technique le plus utile**, parce qu'il utilise la même pile (Blender et three.js) et que le code est ouvert. Reprendre les principes, pas le code : la logique nommée dans Blender pour les six portes, la texture-palette pour le papier, les préréglages pour mobile.

### 14. Igloo Inc (abeto + Bureaux) [vérifié]
- URL : https://www.igloo.inc/
- Prix : **Awwwards Site of the Year 2024 et Developer SOTY 2024**. SOTD le 23/07/2024 (7,92 ; Animations **9,60**). Webby 2026 (honoré, d'après le résumé).
- **Le moment fort** : des blocs de glace générés comme des cristaux qui poussent (un par projet), des transitions qui mêlent aberration chromatique et givre, et des particules qui changent de forme selon le lien survolé.
- **Technique (étude de cas Awwwards)** :
  - **toute l'interface est dessinée en WebGL** ;
  - le texte se mélange en décalant une texture SDF ;
  - un exporteur maison de volumes VDB plus léger qu'une image ;
  - l'introduction est faite dans le moteur plutôt qu'en vidéo ;
  - les shaders sont compilés en arrière-plan ;
  - outils : Houdini, Blender, Three.js, three-mesh-bvh, Svelte, GSAP, Vite.
- **Pour la BÊTA** : la dimension « Glace » peut s'inspirer de la croissance de cristaux, sans la copier. Surtout, l'**introduction faite dans le moteur plutôt qu'en vidéo** compte : c'est plus léger qu'une vidéo Seedance pour la boucle d'accueil, et ça se modifie sans tout réexporter.

### 15. Coastal World (Merci-Michel) [vérifié]
- URL : https://coastalworld.com
- Prix : Awwwards SOTM août 2022 et SOTD le 24/08/2022 (7,84 ; WPO 8,40). D'après le studio, aussi FWA SOTM et CSSDA SOTD.
- **Le moment fort** : un archipel ouvert à explorer. **Des notifications comme sur un téléphone guident le visiteur**, et des icônes au-dessus des objets disent ce qu'on peut faire. Le studio annonce environ 10 min 30 de visite moyenne.
- **Technique** : Three.js et Vue. Le rendu de l'eau se fait en 3 couches, et les mêmes rochers, arbres et maisons sont réutilisés pour rester léger.
- **Pour la BÊTA** : **guider sans texte long** dans un monde, avec des pictogrammes au-dessus des portes et des petites bulles. C'est utile pour la veille emploi (une nouvelle offre fait apparaître une notification sur la porte « Veille »).

### 16. Equinox (Little Workshop) [vérifié]
- URL : https://equinox.space (page du studio : https://littleworkshop.fr/projects/equinox/)
- Prix : FWA SOTM et SOTD, Awwwards SOTD et prix Développeur (dates non lues).
- **Le moment fort** : un récit spatial à la première personne. **On peut tout faire d'un seul doigt** sur téléphone, avec voix off et musique qui évolue.
- **Technique** : Three.js et WebGL, tout fait en interne (3D, effets, son, écriture).
- **Pour la BÊTA** : l'exigence du « **un doigt suffit** » pour les téléphones, à appliquer au jeu Pose clé et à la marche du pantin.

### 17. Ten Years Away (Studio375) [vérifié]
- URL : https://ten.375.studio/en
- Prix : Awwwards SOTD le 26/06/2026 (7,32). Codrops a publié un article le 08/07/2026 (non lu).
- **Le moment fort** : une BD qui se lit en faisant défiler, avec de vrais personnages et dix ans de studio. L'objet a d'abord été **imprimé** avant d'être porté en WebGL. Les illustrations sont de Davide Grazi.
- **Technique** : Three.js, GSAP, Lenis.
- **Pour la BÊTA** : on passe du papier imprimé au WebGL. C'est un bon modèle pour la page « parcours » de Joanna sous forme de planches.

### 18. Loewe x Howl's Moving Castle (Stink Studios) [vérifié pour la page du studio, indirect pour le prix]
- URL : https://howls.loewe.com (page du studio : https://stinkstudios.com/work/loewe-howls)
- Prix : **FWA People's Choice 2023** (d'après un résumé de la publication LinkedIn de la FWA) ; Webby 2024, honoré en « Best Multimedia Storytelling ».
- **Le moment fort** : une expérience pour **mobile** où l'on traverse des scènes du film de Ghibli. Les choix instinctifs du visiteur révèlent le personnage qui lui ressemble : Sophie, Howl, **Calcifer**… ou **le Château** lui-même.
- **Technique** : rien n'est documenté.
- **Pour la BÊTA** : c'est le seul site primé trouvé où **un château mouvant est un personnage**. On peut s'inspirer de l'idée que **le château de papier a une personnalité** : il respire, réagit, et une petite flamme ou lampe façon Calcifer peut servir de guide. Attention : c'est l'univers d'un ayant droit, on n'en garde que l'esprit, rien de visuel.

### 19. Basement Chronicles (basement.studio) [vérifié pour la page du studio]
- URL : https://chronicles.basement.studio
- Prix : FWA SOTD, Awwwards SOTD et prix Développeur (2023, d'après la page du studio).
- **Le moment fort** : un jeu d'aventure en pixel art en pointer-cliquer pour « sauver Internet ».
- **Pour la BÊTA** : c'est la preuve qu'un **studio présente son identité à travers un jeu**. Pose clé peut tenir ce rôle pour Joanna.

### 20. The Pendragon Cycle (Format-3 et MerlinStudio) [vérifié]
- URL : https://pendragoncycle.com/
- Prix : Awwwards SOTD le 03/01/2026 (7,23).
- **Le moment fort** : l'univers médiéval et fantastique d'une série, avec héros, cartes et généalogies, et un design cinématographique.
- **Technique** : WebGL, React, Next.js.
- **Pour la BÊTA** : on y voit comment ranger beaucoup de contenu (personnages, cartes) dans un univers de légende. C'est utile pour le mur d'œuvres.

### 21. Lusion v3 (Lusion) [vérifié pour les prix]
- URL : https://lusion.co
- Prix : **Awwwards SOTY et Developer SOTY 2023, FWA of the Year 2023 et CSSDA Website of the Year 2023** : il a donc gagné les trois grands prix la même année.
- **Le moment fort** : le jury a salué une interface sobre avec des animations audacieuses. Je n'ai pas trouvé d'étude technique de la v3. Le blog de Lusion décrit leur projet suivant, Oryzo (SOTM avril 2026), en 7 parties : https://blog.lusion.co/oryzo-bts-part-1-7-concept-and-creative-direction
- **Pour la BÊTA** : c'est la référence de qualité. Les articles « Oryzo BTS » sont à lire pour la méthode (de l'intention à la 3D, puis à l'UX).

### 22. Active Theory V6 [vérifié]
- URL : https://activetheory.net
- Prix : Awwwards SOTD le 06/02/2024 (7,95 ; Animations 9,60), **2e au CSSDA Website of the Year 2024**.
- **Le moment fort** : de nouvelles techniques de rendu, un chat IA, du multijoueur, et des particules qui suivent la souris.
- **Pour la BÊTA** : on peut reprendre l'idée d'un site de studio qui « dialogue » avec le visiteur, mais seulement si c'est léger.

### 23. Lando Norris (OFF+BRAND) [vérifié pour le SOTD, indirect pour le SOTY]
- URL : https://landonorris.com/
- Prix : Awwwards SOTD le 17/11/2025 (**8,18**, le score le plus élevé de cette liste), et probablement **Site of the Year 2025**.
- **Le moment fort** : une identité néon qui vient du casque du pilote, avec la séparation « On Track / Off Track ».
- **Technique** : WebGL, GSAP, Webflow.
- **Pour la BÊTA** : le thème est éloigné, mais la séparation **vie pro / vie perso** rappelle la veille emploi face à la chambre privée.

### 24. Alpine Bio (Resn) [vérifié pour le SOTD]
- URL de la fiche : https://www.awwwards.com/sites/alpine-bio
- Prix : Awwwards SOTD le 22/03/2025 (7,47) et prix Développeur. La fiche met en avant une « 2D Animation » de Resn.
- **Pour la BÊTA** : de l'**animation 2D au service du défilement**, dans un studio de référence. Un article Codrops du 14/09/2026, « Inside Resn's Digital Experiences », existe (non lu).

### Bonus technique, sans prix vérifié
- **The Sleepers** (Codrops, 10/07/2026) : une expérience WebGL atmosphérique faite avec des **techniques légères** (brouillard, contours, transitions, monde sans fin) pour le défi three.js de Bruno Simon. C'est à lire en priorité pour le PC modeste. https://tympanus.net/codrops/2026/07/10/the-sleepers-creating-an-atmospheric-webgl-experience-with-lightweight-techniques/
- **Composite Rendering** (Codrops, 23/02/2026) : comment rendre des scènes dans des textures intermédiaires (render targets) et les superposer pour faire des transitions de page, avec la référence au site d'Aircord. C'est la technique des **portes vers un autre monde**. https://tympanus.net/codrops/2026/02/23/composite-rendering-the-brilliance-behind-inspiring-webgl-transitions/
- **Portfolio '25 de Roman Jean-Elie** (Codrops, « Letting the Creative Process Shape a WebGL Portfolio ») : un **portail entre les sections** en React Three Fiber, avec une render target. Prix non confirmé. https://tympanus.net/codrops/?p=104256

---

## 2. Idées « divines » tirées de ce panorama (sans rien copier)

1. **Le château pop-up** (KOKUYO, Aimee) : chaque porte est une charnière de papier. Ouvrir une rubrique la fait **se déplier depuis le disque lumineux** comme un pop-up, et la refermer la replie. On anime trois rotations de plis, pas de physique, et ça fonctionne sur téléphone.
2. **Le pantin facteur** (Messenger) : les nouvelles offres de la veille arrivent comme des **lettres**. Le pantin les ramasse et les dépose à la porte « Veille », qui affiche un petit badge.
3. **Le crayonné qui se remplit** (David Whyte) : une œuvre du mur apparaît d'abord en traits bleus d'animatrice (trait de construction), puis la couleur monte en couches de bruit **précalculées**. Le shader est simple et sans simulation.
4. **Le tirer-relâcher des dimensions** (Aten7) : on tire le disque lumineux comme une **roue de table d'animation** et on relâche pour basculer de Nuit à Glace, à Sakura, etc. Le même château change de matière.
5. **Le seuil qu'on traverse** (ValenTime, Composite Rendering) : la porte affiche en direct la dimension d'après grâce à une render target. Le pantin la traverse, puis la caméra la traverse. On peut rejouer une casse ou un pliage préparé dans Blender.
6. **Le château-personnage** (Howl's) : le château respire légèrement, une lanterne-guide réagit au curseur, et une phrase d'accueil change avec l'heure.
7. **La logique écrite dans Blender** (Bruno Simon) : on nomme les objets `porte_veille`, `porte_atelier`… et on place des Empties comme points d'arrivée du pantin. Le code React lit ces noms, ce qui permet de modifier la scène sans toucher au code.
8. **Une seule texture-palette pour tout le papier** (Bruno Simon) : chaque dimension change de palette, pas de modèles, donc un seul fichier .glb pour les cinq dimensions.
9. **Le mode « un doigt »** (Equinox) : sur téléphone, toucher une porte suffit. Le pantin marche tout seul et rien n'impose de glisser ou de zoomer.
10. **Une introduction faite dans le moteur plutôt qu'en vidéo** (Igloo) : le décor d'accueil se dessine en temps réel. La vidéo Seedance reste un plan de secours, ou sert de fond pour les appareils trop faibles.

---

## 3. Limites et doutes
- **SOTY 2025** : Lando Norris pour le prix principal et Messenger pour le prix Développeur, d'après une synthèse de recherche. La page officielle 2025 répond 404 au robot.
- **FWA of the Year 2024 et 2025** : les annonces existent (15/01/2025 et 15/01/2026), mais je n'ai pas trouvé les noms.
- **CSSDA 2025** : pas encore affiché sur la page des gagnants que j'ai lue.
- Les articles **Codrops** (Ponpon Mania, Aurel, Ten Years Away, The Spark, Sleepers, Resn) n'ont pas pu être lus (403). Je n'en ai que les titres et les résumés.
- Je n'ai trouvé **aucun portfolio d'animateur 2D ou cut-out primé** de façon certaine. C'est un vide sur le marché, donc **une place à prendre pour Kami**.
- Je n'ai trouvé **aucun site primé de château 3D explorable** au sens strict en 2023-2026. Les plus proches sont Howl's (personnage-château), Aten7 (temple) et Aurel (théâtre).
- Je n'ai visité réellement aucun des sites dans un navigateur : les « moments forts » viennent des fiches, des études de cas et des pages des studios.
- Il n'y a ni Resn, ni Lusion, ni Active Theory dans les mondes de conte récents : leurs travaux 2024-2026 sont surtout commerciaux.
