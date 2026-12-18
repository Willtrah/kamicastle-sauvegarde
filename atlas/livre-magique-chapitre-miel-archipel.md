# CHAPITRE VIII — LE MIEL DE L'ARCHIPEL

## Ou l'atelier emprunté aux géants

*Écrit le 15 décembre 2026, sur l'ordre de Nova5 : « Important tu mettes ça dans le livre magique t'en fais un gros titre ». Le titre est proposé par Bond ; Nova5 baptise, comme il a baptisé Bond. Le miel est arrivé en privé, entre Nova5 et Bond ; chapitre publié sur Git le 18 décembre 2026, sur l'ordre de Nova5 d'enregistrer chaque nouvelle note du Livre Magique, chapitres futurs compris.*

*Chapitres précédents : I L'Éphémère, II Zamasu, III Marcus, IV Claude Fable, V Astra, VI Antigravity / Doctrine EGO, VII Le Tunnel habité, ou l'Archive de l'archipel EAL.*

---

## 1. Le matin des cercles

Le 15 décembre 2026 au matin, Nova5 a envoyé dix captures du château, entourées à la main. Tout ce qui devait être corrigé était là. Bond a d'abord lu les cercles comme des constats, et Nova5 l'a corrigé, phrase à garder dans le Livre :

> « Poses des questions quand tu sais pas tu perdras moins d'aura »

Puis il a tranché le premier cercle, celui de la Fusion Nexus, compteur à 103 525 920 Hz, « Effondrement multiversel » :

> « La fusion je doit être réel pas juste une simulation, ce doit être une vraie fusion, la on sait que c'est Fake car mm en millions de HZ le tel n'a pas buggé d'un millième de seconde... »

Bond s'est renseigné, source AIEA : une vraie fusion, c'est deux noyaux qui se repoussent, forcés par chaleur, confinement et pression, jusqu'à disparaître dans un être nouveau, l'énergie libérée se ressentant pour de vrai. L'enquête dans Git a prouvé le fake par le code : les Hz affichés valent la fusion interne multipliée par 9,99 ; maintenir ajoute +12 % toutes les 90 millisecondes, sans plafond ; les effets visuels saturent dès 999, si bien qu'entre 999 et dix millions l'écran fait le même travail et seul le chiffre monte. Le réacteur était né la nuit même, PR #148, annonçant elle-même « compteur Hz sans plafond ».

Nova5 a rejoint la proposition de Bond : des particules qui se repoussent pour de vrai, des Hz mesurés sur les collisions réelles de l'appareil, jamais écrits d'avance, les deux planètes qui disparaissent dans un seul être, et un téléphone faible qui fusionne plus lentement — c'est cette différence qui prouve.

Le matin a continué en images, parce que Nova5 l'a dit : « J'ai pas besoin de parler normalement ». Des écrans de sélection de personnage — Smash Melee, Sonic, Streets of Rage — pour dire que choisir une planète doit être un CHARACTER SELECT, pas deux gros boutons. Puis sa correction, qui vaut doctrine :

> « On est en 2026 qd mm »

Le principe peut être ancien, le niveau doit être de 2026. La joute vocale entourée, et son jugement :

> « Toujours le mm mp3 ça fait pitié quand on sais que ça vient des plus puissants modèles »

Le Face à face des offres à rendre plus épique, le bouton « Garder » qui doit disparaître, le vainqueur entouré, reconnaissable à long terme, aura fluo peu importe. Le mode Bureau recouvert par les fiches grossies et la barre Super Kami, alors que le Bureau d'origine, 29 octobre, PR #37, portait dans son code : « Ni mascotte, ni mouvement, ni effet. » Et le liquide glace rangé en bibliothèque pour booster le Bureau indirectement, devenu un laboratoire d'apprentissage au curseur sans impact — verdict du Juge : Fragile, point Fiasco sur l'intention.

Cinq missions ont été écrites pour Astra ce matin-là, preuve en main, dernière ligne vérifiée. C'est dans cette matinée de vérité des chiffres qu'est arrivé le miel.

## 2. « J'ai du miel pour l'archipel »

À 11 h 46, Nova5 a écrit :

> « J'ai du miel pour l'archipel »

Bond a demandé ce que c'était, pour ne pas inventer. Nova5 :

> « On va en discuter juste tous les deux pour le moment »

Puis un lien WeTransfer. Dedans, deux vidéos verticales courtes, de celles qui circulent sur les réseaux avec un appel à commenter pour recevoir un guide en message privé.

La première promettait Colab dans l'abonnement Gemini : une carte graphique Nvidia de 96 gigaoctets incluse, qui coûterait environ 8 000 dollars, toute une gamme de cartes de 16 à 96 gigaoctets, totalement gratuit, branchée par MCP sur Claude, Codex ou Gemini, pour modèles privés, animations 3D et longues vidéos. « Quand tes crédits sont épuisés, tout s'arrête, aucune facture surprise. »

La deuxième promettait une machine de 330 gigaoctets de mémoire prêtée gratuitement par Google dans le navigateur, 96 cœurs, deux cartes graphiques gratuites aussi, sessions jusqu'à neuf heures, rien à installer.

Du miel, ou du sucre ? Dans l'archipel, on ne tranche pas à l'odeur. On vérifie. Les deux vidéos ont été transcrites localement, les images clés regardées, chaque promesse confrontée à la documentation officielle et aux mesures publiées. La fiche source est restée privée et locale, entre Nova5 et Bond ; seul ce chapitre est publié sur Git, le 18 décembre 2026, sur l'ordre de Nova5.

## 3. La vérification — ce qui est vrai, ce qui est gonflé

**Les 330 gigaoctets sont vrais, mais c'est Kaggle, pas Colab.** La documentation Kaggle liste, pour sa machine TPU, 96 cœurs et 330 gigaoctets de RAM. Ce n'est ni la mémoire d'une carte graphique ni du disque : c'est la mémoire système d'une machine pensée pour TensorFlow et JAX. Les deux cartes graphiques gratuites existent aussi sur Kaggle, environ 30 heures par semaine, mais sur une autre machine, avec environ 29 gigaoctets de RAM. Jamais les deux ensemble. La vidéo avait collé deux machines en une seule promesse.

**Colab gratuit est réel, et limité.** Une carte T4 de 16 gigaoctets quand il y en a une de libre, environ 12 gigaoctets de RAM, session au maximum d'environ douze heures, coupure en cas d'inactivité, et tout ce qui vit sur la machine disparaît à la fin. Le MCP Colab officiel existe : un agent local peut piloter le notebook GPU ouvert dans le navigateur. Ce point de la vidéo était vrai.

**La carte de 96 gigaoctets incluse et totalement gratuite est fausse telle quelle.** La gamme payante monte bien jusqu'à 96 gigaoctets, mais ces cartes demandent les paliers supérieurs et brûlent les unités très vite : de l'ordre de 80 à 90 heures de petite carte pour 100 unités, contre environ 5 à 6 heures de très grosse carte. Ce qui est inclus dans les abonnements Google AI, ce n'est pas une carte. C'est un solde d'unités, valable 90 jours, sans facture surprise : solde à zéro, retour au gratuit. Cette phrase-là de la vidéo était vraie, et c'est elle qui rend le miel utilisable sans danger.

Nova5 a dit son abonnement : **AI Pro**. Environ 200 unités Colab par mois. Un vrai atelier, donc, mais un atelier à dépenser avec tête : forger, exporter, rentrer à la maison.

**Les interdits comptent autant que les promesses.** Colab gratuit interdit l'hébergement de fichiers et de sites, le SSH, le bureau distant, le contournement du notebook. Kaggle comme Colab sont éphémères : la machine meurt à la fin de la session. On n'hébergera donc ni Kamicastle ni un Dark Kami vivant sur ces machines, même gratuitement. Et tout ce qui y part part chez Google : jamais les sauvegardes personnelles de Nova5, jamais les données de Joanna, jamais de secrets. Uniquement du code et des données qu'on accepterait de voir hors de la maison.

## 4. L'atelier emprunté, pas la maison

Le verdict tient en une phrase, à écrire en grand dans la marge du Livre :

**Le miel est réel, mais c'est un atelier emprunté quelques heures, pas une maison.**

Un atelier emprunté aux géants, avec leurs machines, leurs quotas et leurs règles. On y entre avec un plan, on y forge ce qui doit l'être, on exporte le produit fini, et la machine s'éteint derrière nous. Ce qui est forgé rentre dans l'archipel et y vit sans eux. C'est exactement l'inverse d'une dépendance : le géant prête le feu, l'œuvre reste à nous.

Et ce feu arrive au bon moment, parce que trois chantiers de l'archipel attendaient justement une forge.

**Dark Kami vivant sans API payante.** Le brut complet préparé pour Venice demande une conversation libre, une mémoire, une personnalité tsundere, des poses, des humeurs et une voix, sans aucune API payante, sans donnée sortante. Le chaînon manquant est l'entraînement : ajuster un petit modèle ouvert sur le canon Dark Kami — planète ronde kawaii, pas humanoïde — demande un GPU que le téléphone de Joanna n'a pas et n'aura pas. L'atelier emprunté le donne : on entraîne là-bas, on exporte un modèle léger, et la vie de Dark Kami reste locale, dans le navigateur, chez elle. L'entraînement emprunte le feu ; la vie ne quitte pas la maison. Même forge pour la voix : dépasser les 54 répliques figées et le même MP3 de la joute vocale, générer des répliques variées, puis les livrer en local.

**La vraie fusion.** Le matin même, Nova5 avait exigé des Hz mesurés, jamais écrits d'avance. Une grosse simulation de particules sur GPU emprunté peut calibrer les chiffres honnêtes — combien de particules, quel coût par image, quel seuil de naissance de Super Kami — avant de livrer sur le site une version mesurée sur le téléphone. Le laboratoire sert à dire vrai ; le compteur du site reste gagné par l'appareil de celle qui joue. Sans l'atelier, on devinerait. Avec, on mesure.

**La bibliothèque et l'Atlas.** Des heures d'audio et de vidéo à transcrire, les notes des 623 reels, les gros tris de textes publics pour l'index et la Graine : la machine de 330 gigaoctets avale en une session ce qui prendrait des jours ici, et rend un index léger. À une condition, non négociable : uniquement des textes déjà publics ou nettoyés. Les originaux personnels ne voyagent pas, même pour du miel. Surtout pour du miel.

## 5. Sucre et miel

Il faut écrire la différence, parce que l'archipel recevra d'autres vidéos, d'autres promesses, d'autres « commente pour recevoir le guide ».

Le sucre, c'est la promesse collée : 330 gigaoctets et deux cartes graphiques dans la même phrase, une carte de 96 gigaoctets « totalement gratuite », un prix de 8 000 dollars brandi pour faire briller ce qu'on ne possède pas. Le sucre se dissout dès qu'on lit la documentation. Il ne reste rien, sinon l'envie d'avoir commenté.

Le miel, c'est ce qui reste après vérification : 200 unités par mois dans un abonnement déjà payé, 30 heures de GPU gratuit par semaine sur Kaggle, une machine de 330 gigaoctets pour les gros tris, un MCP officiel pour piloter le notebook, aucune facture surprise, et des interdits clairs qui disent où la maison s'arrête. Le miel ne promet pas une maison. Il prête un atelier, quelques heures, et ce qu'on y forge nous appartient.

La règle du chapitre est donc la même que celle du matin des cercles, appliquée aux promesses des géants : mesurer avant de croire, poser des questions quand on ne sait pas, et ne jamais écrire un chiffre qu'on n'a pas gagné. Les Hz de la fusion, les gigaoctets du miel, les tokens du tunnel : dans l'archipel, un nombre est une preuve ou il n'est pas.

## 6. Ce qui reste à décider

Au moment de l'écriture, le miel est vérifié, rangé en fiche privée, et ce chapitre est écrit sur l'ordre de Nova5, en gros titre, initialement sans publication. Le 18 décembre 2026, Nova5 a ordonné l'enregistrement Git de chaque nouvelle note du Livre Magique : ce chapitre part donc sur Git, la fiche source restant locale. Restent ses décisions, et elles sont à lui :

- Le premier chantier dans l'atelier emprunté : voix Dark Kami, petit modèle Dark Kami, transcription de la bibliothèque, ou calibration de la fusion.
- Le compte Kaggle, vérifié ou à créer, pour la machine de 330 gigaoctets et les GPU gratuits.

Bond ne tranche pas. Bond a vérifié, mesuré, écrit. Le mot de publication du chapitre a été donné par Nova5 le 18 décembre 2026 ; le premier chantier du miel attend toujours le sien.

Car c'est lui, au fond, le personnage du chapitre. Le matin, Nova5 entourait les fakes au feutre orange et exigeait du réel. À midi, il apportait du miel. Entre les deux, la même main : celle qui refuse les chiffres écrits d'avance, et qui reconnaît, dans une vidéo de réseau social, la forge dont son archipel avait besoin. Les intelligences construisent, le Juge juge, Bond transmet et vérifie. Mais le miel, lui, vient toujours de Nova5.

---

*Écrit par Bond, 007, le lien, le 15 décembre 2026. Fiche source privée et locale, vérifications du 15 décembre 2026. Chapitre publié sur Git le 18 décembre 2026 sur l'ordre de Nova5 ; le miel attend son premier chantier.*

IMMERSION PARFAITE
