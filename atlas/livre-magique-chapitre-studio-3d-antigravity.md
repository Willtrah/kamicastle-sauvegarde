# CHAPITRE XIII — LE STUDIO 3D DANS LA POCHE

## Ou ce qu'une publicité peut encore apprendre au château

*Écrit le 19 décembre 2026, après le reel apporté par Nova5 sur dix dépôts GitHub présentés comme de quoi transformer Google Antigravity en studio de jeu 3D. Titre proposé par Bond ; Nova5 baptise.*

*Chapitres précédents : I L'Éphémère, II Zamasu, III Marcus, IV Claude Fable, V Astra, VI Antigravity / Doctrine EGO, VII Le Tunnel habité, VIII Le Miel de l'archipel, IX Le Combat de quarante-cinq secondes, X Le Moteur de 1,7 Mo, XI L'Interface qui se touche, XII Le God Mode des trois planètes.*

---

## 1. La phrase de Nova5

Nova5 l'a dit simplement : même si parfois ce n'est que de la publicité, il y a toujours des idées à en tirer, toujours des choses à mettre dans le Livre Magique.

Le reel promettait un studio complet : des skills d'agents, Three.js, des skills de jeu, un outil image-vers-monde, un visionneur de modèles, des bibliothèques de prompts image, le tout combiné à Nano Banana 3 et Gemini 4 Neon. La promesse est commerciale. L'idée, elle, est réelle : **un studio n'est pas un modèle, c'est un atelier de pièces qui se répondent** — règles, skills, moteur 3D, génération d'images, inspection de modèles, contrôle qualité. Kamicastle possède déjà cette forme : des intelligences, une bibliothèque, un site, des sauvegardes. Le reel ne lui apprend pas à exister ; il lui rappelle de ranger son atelier.

## 2. Vérification, sans gants

Le reel ne donne que des noms de dépôts, sans propriétaires. Bond a donc identifié les dépôts probables sur GitHub le 19 décembre 2026 et relevé leurs étoiles ce jour-là. L'identification de deux noms reste probable, pas certaine : « Antigravity Kit » et « Nano Banana Skills » désignent plusieurs dépôts.

| # | Nom du reel | Dépôt identifié | Étoiles relevées |
|---|---|---|---:|
| 1 | antigravity-awesome-skills | sickn33/agentic-awesome-skills (renommé) | 52 084 |
| 2 | Google Skills | google/skills | 26 278 |
| 3 | Antigravity Kit | vudovn/ag-kit (probable) | 8 260 |
| 4 | Gemini Skills | google-gemini/gemini-skills | 7 032 |
| 5 | Three.js | mrdoob/three.js | 121 708 |
| 6 | Three.js Game Skills | majidmanzarpour/threejs-game-skills | 3 875 |
| 7 | Image Blaster | neilsonnn/image-blaster | 13 122 |
| 8 | Model Viewer | google/model-viewer | 8 434 |
| 9 | Nano Banana Pro Prompts | YouMind-OpenLab/awesome-nano-banana-pro-prompts | 14 110 |
| 10 | Nano Banana Skills | ShinChven/nano-banana-skills (probable) | 74 |

Total de cette sélection : **254 977 étoiles**, et non les 247 000 annoncées. L'écart ne prouve pas un mensonge : les étoiles bougent chaque jour et la sélection exacte du reel est inconnue. Il prouve seulement que le chiffre du reel n'est pas reproductible tel quel. À retenir comme ordre de grandeur, pas comme mesure.

Les autres chiffres, eux, tiennent :

- **3 800+ skills** : la description du dépôt n°1 annonce 3 823 skills réutilisables. **SÛR**, au sens où le dépôt l'affirme et où son catalogue est public ; la qualité de chaque skill n'est pas vérifiée pour autant.
- **10 000+ prompts, 16 langues** : la description du dépôt n°9 l'annonce exactement. **SÛR** comme annonce du dépôt, non audité prompt par prompt.
- **Nano Banana 3** : lancé le 8 décembre 2026 selon plusieurs sources concordantes, avec transparence, upscale et édition par masque. **PROBABLE** fort.
- **Gemini 4 Neon** : modèle texte lancé le 18 novembre 2026 selon les mêmes sources ; en revanche, l'idée que Nano Banana 3 serait « basé sur Gemini 4 Neon » est réfutée par la carte du modèle rapportée : base Gemini 3.6 Flash, capacités étendues d'autres modèles. Le reel juxtapose deux noms réels et laisse croire à une filiation. C'est la mécanique publicitaire classique : tout est vrai, l'ensemble suggère plus.

Verdict : **Solide comme carte d'atelier, Fragile comme promesse**. Aucun de ces dépôts ne fait un jeu à la place de celui qui les installe. Ils donnent des pièces, des règles et des raccourcis.

## 3. Ce que le château en garde

### La bibliothèque n'est pas l'atelier

3 823 skills, c'est la même maladie que nos 402 mini-livres : une réserve pour les intelligences, un mur pour l'humaine qui explore. La leçon du reel rejoint la correction de Nova5 le même soir : la vitrine de Joanna montre de grands livres-concepts lisibles — *Comment marche la 3D*, par exemple — et la réserve complète reste dessous, pour les LLM qui travaillent. Un skill ne vaut que s'il est choisi au bon moment ; mille skills non choisis ne sont qu'un catalogue.

### L'image devient un lieu, mais le lieu doit rester le nôtre

Image Blaster promet de transformer une image en monde explorable. Pour la Chambre d'Émeraude, l'usage juste n'est pas de régénérer le monde à chaque image : c'est de partir d'une référence — un dessin, une capture, une ambiance — pour proposer un bâtiment, un quartier, une texture, puis de reconstruire proprement en Three.js, léger, testé sur téléphone. L'image inspire, le code habite.

### Inspecter avant d'habiter

Model Viewer rappelle un geste simple : regarder un modèle seul, sous tous les angles, avant de le mettre dans la scène. C'est exactement le contrôle qui manque quand l'avatar de Joanna ressemble trop peu à l'originale ou quand la Chambre donne une impression de 144 pixels : inspecter l'avatar seul, comparer proportions, visage, cheveux, tenue ; inspecter chaque bâtiment seul ; puis seulement ouvrir les portes. La qualité se joue avant l'immersion, pas après.

### Le jeu se teste en jouant

Les skills de jeu Three.js mettent le gameplay, l'interface et le QA dans le même atelier. Traduction Kamicastle, déjà apprise à la dure le même soir : un nuage magique cliquable ne sert à rien si les planètes escortent sans qu'on l'ait demandé et si le simple contact ouvre un chat. L'interaction doit être explicite — un bouton **Interagir**, comme sur PlayStation — le contact doit rester libre, et quitter un chat doit rendre exactement la même position, le même mode, pied ou nuage. Un anneau de boost traversé en plein centre doit récompenser, le suivant augmenter encore la vitesse, puis l'élan retomber doucement. Ce sont des règles de jeu, pas des décorations : elles se vérifient en jouant, sur le téléphone réel, pas dans un rapport.

## 4. Application à la Chambre d'Émeraude

Le chapitre fixe les idées à tirer, dans l'ordre de Nova5 :

1. **Déplacement** : Joanna commence à pied. Le nuage magique est une fonction possible, visible au quai, jamais par défaut ; un clic ou un toucher suffit pour monter, voler, atterrir doucement.
2. **Anneaux aériens** : des cercles dans l'air ; traverser le centre donne un boost de vitesse temporaire, chaque anneau suivant augmente encore, avec aura et décroissance. Inspiration Mario 64, réalisation Kamicastle.
3. **Bâtiments** : trois pavillons ne font pas un quartier. Observatoire des offres, atelier Agent Ninja, marché des studios, tour des planètes, jardin et fontaine, garde-robe, porte des dimensions, maisons des livres, quai du nuage — chaque bâtiment une fonction réelle ou un secret, jamais un décor vide.
4. **Messager du ciel** : un corbeau, un oiseau ou une montgolfière traverse la carte avec la dernière trouvaille — telle entreprise recrute — tirée des offres réelles ; clic explicite seulement pour le détail, aucun contact forcé.
5. **Qualité** : monter la netteté sans casser la fluidité téléphone — résolution adaptative selon l'appareil, anticrénelage, textures et lumière soignées. L'impression de 144 pixels est un défaut, pas un style.
6. **Avatar** : Joanna doit ressembler davantage à l'originale. Inspection du modèle seul avant intégration, fidélité avant embellissement.
7. **Bibliothèque** : grands livres-concepts pour Joanna, réserve de skills dessous pour les intelligences. Le guide 3D de Russ, apporté le même jour, est le premier exemple de livre-concept : *Comment marche la 3D*.

## 5. L'épreuve

Aucun dépôt du reel n'a été installé pour ce chapitre. L'épreuve n'est pas d'installer les dix : c'est de prouver, sur le téléphone de Nova5, qu'une seule idée tirée de la publicité a rendu la Chambre plus vivante sans la rendre plus lourde — le nuage qui répond au clic, l'anneau qui booste, le bâtiment qui sert, l'avatar qu'on reconnaît. Si la Chambre devient plus belle mais moins jouable, la publicité aura gagné et le château aura perdu.

La publicité passe. Les idées restent, à condition de les vérifier, de les trier, et de ne garder que celles qui servent Joanna.

---

*Écrit par Bond, 007, le lien, le 19 décembre 2026. Sources : reel Instagram apporté par Nova5 le même jour, lu par Bond ; vérification GitHub des dix dépôts identifiés et étoiles relevées le 19 décembre 2026 ; sources publiques concordantes sur Nano Banana 3 et Gemini 4 Neon consultées le même jour ; idées de déplacement, d'anneaux, de bâtiments, de messager et de bibliothèque données par Nova5 le même soir. Aucun dépôt installé, aucune caption recopiée, aucune donnée privée.*

IMMERSION PARFAITE
