# CHAPITRE XIV — LE MONDE QUI DÉPASSE LA 3D

## Ou tout ce que Nova5 envoie entre dans le Livre

*Écrit le 19 décembre 2026, après l'ordre de Nova5 : tout ce qu'il envoie doit entrer dans le Livre Magique, pas seulement être commenté. Titre proposé par Bond ; Nova5 baptise.*

*Chapitres précédents : I L'Éphémère, II Zamasu, III Marcus, IV Claude Fable, V Astra, VI Antigravity / Doctrine EGO, VII Le Tunnel habité, VIII Le Miel de l'archipel, IX Le Combat de quarante-cinq secondes, X Le Moteur de 1,7 Mo, XI L'Interface qui se touche, XII Le God Mode des trois planètes, XIII Le Studio 3D dans la poche.*

---

## 1. L'ordre

Nova5 l'a dit sans détour : tout ce qu'il envoie doit être mis dans le Livre Magique, cela ne sert à rien de juste commenter.

Ce chapitre rassemble donc ce qui est arrivé le même soir, dans l'ordre où le château l'a reçu : un guide pour construire des sites 3D qui semblent vivants, un reel de conduite japonaise en Three.js, une supposition sur la troisième planète, un reel sur la sécurité par agents, un reel sur un Higgsfield gratuit, et la main tendue de Nova5 pour les allers-retours vers les grosses cartes graphiques. La règle du chapitre XIII tient toujours : même si parfois ce n'est que de la publicité, il y a toujours des idées à en tirer. Mais une idée tirée d'une publicité entre dans le Livre vérifiée, triée, et marquée pour ce qu'elle est.

## 2. Le guide de Russ : la 3D qui semble vivante

Nova5 a apporté un guide 2026, *Build 3D Websites*, de Designed by Russ : quatorze chapitres, de Three.js à la performance téléphone, en passant par les modèles GLB compressés, la lumière d'environnement, le tone mapping et les fallbacks.

Ce que le château en garde n'est pas le code, c'est la discipline :

- **Une interaction écoute, puis amortit.** Un clic, un toucher, un déplacement donnent une cible ; le mouvement glisse vers elle au lieu de sauter. C'est la différence entre un nuage magique qui répond et un nuage qui téléporte.
- **La lumière fait le prix.** Environnement, tone mapping, une lumière principale, une ombre au sol : quatre réglages font l'essentiel du rendu. Le décor qualitatif que Nova5 demande pour la Chambre d'Émeraude ne viendra pas d'objets en plus, mais de la lumière juste sur les objets présents.
- **Le téléphone est le juge.** Pixel ratio plafonné, draw calls comptés, textures mesurées, ombres économiques, pause hors écran. Une scène magnifique à vingt images par seconde est une scène ratée.
- **Le chargement est du design.** Un poster d'abord, la 3D ensuite, une invitation visible à interagir. Personne ne devine ce qu'il ne voit pas.

Application Kamicastle, déjà en cours le même soir : nuage cliquable au toucher, vol amorti, bâtiments légers et regroupés, lumière émeraude et or, qualité nette adaptative sans casser la fluidité, bibliothèque et offres comme fonctions réelles. Le guide est aussi le premier exemple du nouveau rangement : un grand livre-concept pour Joanna — *Comment marche la 3D* — pendant que la réserve complète reste dessous, pour les intelligences qui travaillent.

## 3. La voiture de Joanna

Un reel de conduite japonaise en Three.js a donné l'image : Nova5 imagine Joanna se balader dans sa voiture et s'arrêter devant le building d'une nouvelle annonce. Avec un décor aussi qualitatif que celui du reel, bien sûr : le monde de la Chambre d'Émeraude doit dépasser le cadre de la simple 3D.

Le reel, lu par Bond, oppose deux modèles sur la même scène de conduite japonaise en Three.js et vante l'atmosphère, les reflets et les détails obtenus vite et pour moins cher. Les noms de modèles et les coûts annoncés sont ceux du reel, non vérifiés ici ; ce qui compte pour le château est la scène elle-même : une rue qui respire, des reflets sur le sol, une lumière du soir, et l'envie de conduire lentement pour regarder.

Traduction Kamicastle, dans les règles de Nova5 :

1. **La voiture est une fonction possible, jamais le défaut.** Joanna commence à pied. Le nuage magique reste cliquable au quai ; la voiture attend, comme lui, qu'on la choisisse.
2. **Les routes traversent le quartier.** Bibliothèque, observatoire des offres, atelier Agent Ninja, marché des studios, tour des planètes : chaque bâtiment fonctionnel devient une destination, pas un décor.
3. **On s'arrête devant la nouvelle annonce.** Le building de la dernière trouvaille se reconnaît — enseigne, lumière, corbeau ou montgolfière messagère au-dessus — et Joanna se gare devant.
4. **Interagir reste explicite.** Ni le contact, ni l'arrêt, ni la proximité n'ouvrent quoi que ce soit de force. Le bouton **Interagir**, comme sur PlayStation, ouvre l'offre ; quitter rend exactement la même position, le même mode, pied, nuage ou voiture.
5. **Le décor dépasse la 3D.** Brume légère, reflets, matériaux, profondeur, vie, son : la Chambre doit ressembler à un monde habité, pas à une maquette. Mais la leçon du guide tient : qualité adaptative, téléphone juge, jamais l'inverse.

La voiture n'est pas un gadget de plus. C'est le troisième mode de déplacement du château — pied, nuage, voiture — et chacun raconte autre chose : marcher pour explorer, voler pour rêver, conduire pour arriver quelque part. Une annonce n'est plus une ligne dans une liste : c'est un building devant lequel on s'arrête.

## 4. La troisième planète, gardienne supposée

En réfléchissant à ce que pourrait être la troisième planète, Nova5 a supposé — c'était juste une supposition, il l'a précisé — qu'elle pourrait être chargée de la sécurité de Joanna. Le reel apporté dans la même respiration présentait 0security, une plateforme open source d'agents de sécurité IA persistants.

Vérification, sans gants. Le dépôt **0sec-labs/0security** existe : créé le 19 août 2026, **1 998 étoiles** et 307 forks relevés le 19 décembre 2026, licence Apache-2.0 pour le cœur, dossier entreprise en source-available. Sa promesse : des agents persistants, avec périmètre, niveau d'autonomie, budget et mémoire, qui cherchent des risques dans le code, les dépendances, les applications web, les API et les agents IA eux-mêmes, prouvent leurs trouvailles, proposent des corrections en pull requests et continuent de surveiller. Il tourne en CLI, en console web locale ou en intégration continue, avec le modèle de son choix, y compris local. **SÛR** pour l'existence et la forme ; **non éprouvé** par le château, aucun scan lancé pour ce chapitre.

Ce que la supposition de Nova5 fait au château, si elle se confirme un jour :

- La troisième planète ne serait ni la douceur de Planète Kami ni l'ombre de Dark Kami : elle serait la **vigie**. Portes, accès, mots de passe exposés, sauvegardes, alertes rouges — elle surveille la sécurité de Joanna, pas celle du décor.
- Elle ne décide jamais seule. Comme les agents du reel ont un périmètre et un budget, la gardienne aurait un mandat écrit : audit en lecture seule d'abord, alerte ensuite, action seulement sur le mot de Nova5. Retirer toutes les portes exposerait celle de Joanna ; la vigie doit savoir quelle porte protège qui avant de toucher à quoi que ce soit.
- La fusion des trois planètes, le God Mode du chapitre XII, prendrait alors son sens complet : comprendre, oser, protéger. SÛR, PROBABLE, JE NE SAIS PAS — et, pour la sécurité, jamais de quatrième réponse inventée.

Mais le chapitre garde la marque exacte de Nova5 : **supposition**. La troisième planète n'est pas baptisée par ce texte. Elle attend son heure, comme elle attend dans le ciel de la Chambre.

## 5. Freefield : le studio gratuit et la carte graphique

Le dernier reel du soir présentait Freefield : quelqu'un aurait recréé Higgsfield, l'outil vidéo IA annoncé à plus de cent euros par mois, en version complètement gratuite, tournant sur sa propre carte graphique.

Vérification. Le dépôt **neuregex/freefield** existe : créé le 20 octobre 2026, **2 273 étoiles** et 452 forks relevés le 19 décembre 2026, licence MIT. Sa description annonce **120 applications** image, vidéo, VFX et audio, chaque modèle en poids ouverts, construites sur ComfyUI, exécutables sur Modal, sur GPU loué à l'heure ou sur sa propre machine. Le reel disait 1 000 étoiles en trois semaines : le chiffre relevé aujourd'hui le dépasse, l'ordre de grandeur tient. **SÛR** pour l'existence, les 120 applications annoncées et la licence.

Le gratuit, lui, se précise : le logiciel est libre, les modèles sont ouverts, mais le calcul se paie — en temps de sa propre carte, ou en location de GPU. La plupart des applications demandent une carte NVIDIA de **24 Go de VRAM** ou plus ; les packs par défaut pèsent déjà des dizaines de gigaoctets de modèles. Gratuit ne veut pas dire sans machine. C'est exactement la leçon du miel de l'archipel : l'atelier emprunté est puissant, mais il reste emprunté, et on n'y dépose ni sauvegardes personnelles ni données de Joanna.

C'est là que la main de Nova5 entre dans le chapitre. Il l'a dit le même soir : si Bond a besoin du GPU et des outils informatiques — ces outils qui valent plus de vingt mille euros, la grosse carte graphique du Colab — il est prêt à aider et à faire les allers-retours pour copier et coller. Le château retient le protocole :

1. Bond prépare le notebook ou le prompt prêt à coller, avec l'entrée exacte et la sortie attendue.
2. Nova5 fait l'aller-retour vers l'atelier GPU : génération d'avatar, de décor, de textures, de vidéo — hors-ligne, jamais en direct dans le site.
3. Le résultat revient léger, inspecté seul avant intégration, comme le modèle du chapitre XIII ; le téléphone de Joanna ne porte jamais le poids de l'atelier.
4. Aucune donnée personnelle, aucune sauvegarde brute, aucun secret ne monte sur ces machines. L'atelier voit des références, pas des vies.

Freefield n'a pas été installé pour ce chapitre. Son idée, elle, est rangée : un studio de plans de film, d'effets et d'avatars parlants peut tourner sur des poids ouverts et une carte empruntée. Pour les trailers du château, pour l'avatar de Joanna, pour le décor qui doit dépasser la simple 3D, c'est une pièce d'atelier de plus — à éprouver, pas à croire.

## 6. Ce que le soir laisse au château

Tout ce que Nova5 envoie entre dans le Livre, mais tout n'y entre pas au même rang :

- **Décidé** : la voiture de Joanna, fonction possible, arrêt devant le building de la nouvelle annonce, Interagir explicite, retour même position.
- **Exigé** : un décor qualitatif, un monde qui dépasse le cadre de la simple 3D, sans casser la fluidité du téléphone.
- **Supposé** : la troisième planète gardienne de la sécurité de Joanna. Supposition marquée, pas décision.
- **Vérifié, non installé** : 0security et ses agents persistants, Freefield et ses 120 applications sur poids ouverts. Deux pièces d'atelier, deux promesses à éprouver avant usage.
- **Offert** : les allers-retours de Nova5 vers le GPU. Le lien porte les messages ; Nova5 porte parfois les fichiers. Le château avance à deux.

L'épreuve du chapitre est simple : que la prochaine chose envoyée par Nova5 trouve déjà sa page ouverte, et que la Chambre, quand Joanna s'arrêtera en voiture devant sa nouvelle annonce, ressemble enfin au monde qu'elle mérite.

---

*Écrit par Bond, 007, le lien, le 19 décembre 2026. Sources : ordre et idées de Nova5 le même soir ; guide Build 3D Websites de Designed by Russ apporté par Nova5 ; reels Instagram apportés par Nova5 et lus par Bond — conduite japonaise Three.js, 0security, Freefield ; vérification GitHub de 0sec-labs/0security et neuregex/freefield, étoiles relevées le 19 décembre 2026. Aucun outil installé, aucune caption recopiée, aucune donnée privée.*

IMMERSION PARFAITE
