# Palimpseste : intégrité, doublons et limites de reprise

## Arbres et histoires

- **Immersion** : l’historique conservé repart du snapshot Codex du 25 octobre (`90d4fd1`), puis traverse les commits immersion, planète et Sakura ; la tête `e0a38e7ffa38175732280d87dd6b3a2781962386` est une trace de test de veille, pas la création de l’ensemble. Par rapport à la source moderne : 246 fichiers strictement identiques au même chemin, 65 modifiés au même chemin, 2 chemins absents.
- **Compagnon** : l’historique conserve le rapprochement de la planète vivante et du compagnon, l’intégration des apports d’Antigravity et les étapes de candidature/courrier. La tête `29fe74e078d1558d39c2e922549d5bf898cde817` est une trace cPanel, pas une mise en production. 543 fichiers identiques au même chemin ; 33 chemins absents dont 32 bundles générés sous `verif/dist`. Il ne faut pas remettre ces bundles dans les sources.
- **Restore Living** : commit racine `ddc4556d25d7e58ed4afe429efcc6acf0a80ff67`, sans parents. 290 fichiers identiques au même chemin ; seul `Pantin24.tsx` n’a plus ce chemin sur le site moderne. Le journal et l’historique du dépôt site suppléent à l’absence de généalogie locale.
- **Non-Git** : snapshot des fichiers locaux `c06f04f867c4fa5329060856bedc8926f44792ff`. 35 de ses entrées correspondent octet pour octet à des contenus du site moderne malgré le déplacement. Le plan papier V3 existe en quatre copies identiques ; journal et manifeste en triples copies. Les noms de dossier ne justifient pas de les traiter comme des étapes distinctes. Les masters vidéo d’avant compression sont des références, pas des assets à injecter dans le site.

**Référence pour les nombres par branche :** site `2c4b426068e01a69d7d233130d264600c63fa17c`. En union, 396 blobs sont identiques à un blob du site moderne et 403 à un blob d’au moins un des deux arbres de référence (voir [relevé](README.md)). Aucune supposition de doublon à partir du seul nom.

## Contrôle de secrets · Ne pas diffuser l’export brut

Les **593 blobs textuels distincts** aux quatre têtes ont fait l’objet d’un contrôle par motifs : 592 par lecture du blob Git, et le gros export par 14 fenêtres contiguës, lignes 1 à 55 154. Les motifs couvrent des formats usuels de clés OpenAI, Anthropic, GitHub, AWS et Google, des JWT et des en-têtes de clés privées ; un repérage de certains littéraux d’assignation a également été fait sur les 592 blobs. Le seul nom de fichier apparenté à une configuration privée dans les quatre arbres est le modèle `.env.example`, pas un fichier de secrets.

**Résultat d’alerte :** cinq chaînes de forme clé OpenAI ou Anthropic dans un même export ChatGPT de la couche non-Git (quatre ressemblances fortes et une chaîne possiblement tronquée). Aucun test de validité ni de compte, aucune valeur ou capture publiée. Deux en-têtes PEM isolés dans une explication ne constituent pas une clé complète. Aucun résultat positif dans les 592 autres blobs pour les motifs contrôlés. L’export brut n’est pas relié ici.

**Action du propriétaire :** identifier et révoquer ou remplacer toute clé effectivement émise, puis préparer une copie expurgée des passages à transmettre. Un nouveau commit expurgé n’efface pas l’ancien objet Git. Toute décision concernant les anciennes références, les accès ou l’historique est séparée de Palimpseste : rien n’a été supprimé ni réécrit.

**Périmètre non certifié :** 150 blobs binaires, dont deux ZIP, les images, vidéos et données éventuellement incorporées ; l’ensemble des versions supprimées dans les anciens commits ; les contenus qui ne correspondent pas aux motifs. Le contrôle n’atteste ni l’absence d’autres secrets ni l’exhaustivité de ce qui se trouvait sur le PC. Les ZIP n’ont pas été ouverts ; aucun binaire ni script de sauvegarde n’a été exécuté.

## Dépendances à ne pas supposer

- L’extension film n’est pas directement reconstruisible : voir la chaîne et les éléments manquants dans [les découvertes](DECOUVERTES.md). Les rendus finis sont présents, pas relus.
- Pantin 24 a conservé sa source, mais plus de routage actif ni la garantie que ses styles historiques s’appliquent sur le site actuel. Une étude isolée est différente d’une restauration.
- Les recettes locales clonées et les états de déploiement décrits dans l’archive ne sont pas des preuves modernes. La boîte privée, les secrets serveur, l’hébergement et le catalogue ne font pas partie d’une reprise.
