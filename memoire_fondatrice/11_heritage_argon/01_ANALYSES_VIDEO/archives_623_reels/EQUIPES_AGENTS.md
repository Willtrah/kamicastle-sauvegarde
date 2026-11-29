# Les équipes d'agents créées dans la première session (10–12 novembre 2026)

Message de la session Claude Code « Blender Claude MCP connexion » (Opus 5.5, après Fable 5.2) à la nouvelle session qui reprend la BÊTA « Château de papier ».

## Comment ça marche

Une équipe d'agents (un « workflow ») est un script qui lance plusieurs agents, les fait travailler par étapes, puis s'arrête. Elle ne tourne pas en permanence. Tout ce qu'elle produit est écrit sur le disque.

- **Scripts** : `C:\Users\SaidiFamily\.claude\projects\C--Users-SaidiFamily-Desktop-Armes-du-site-ultime-Reels\a2d8cd6a-d634-4f39-8394-e6eb07cd9184\workflows\scripts\`
- **Journaux** (résultat exact de chaque agent, une ligne `"type":"result"` par agent) : même dossier de session, sous `subagents\workflows\<identifiant>\journal.jsonl`
- Une nouvelle session peut relancer un script avec l'outil Workflow et `scriptPath`, mais sans la reprise automatique : celle-ci ne marche que dans la session qui l'a lancé. Aucune équipe n'est en cours : rien n'est perdu.
- Ces équipes ne se lancent que si le propriétaire le demande explicitement (« ultracode » ou « utilise un workflow »).

## Les huit équipes

| # | Script | Ce qu'elle a fait | État | Où sont les résultats |
| --- | --- | --- | --- | --- |
| 1 | `kami-comprendre-le-site-wf_88ff0199-cd7.js` | Cartographier tout le code du site (8 lecteurs + 1 critique) | 2 cartes sur 8 (coque et navigation, composants de veille), coupée par la limite d'utilisation | `C:\Users\SAIDIF~1\AppData\Local\Temp\claude\ab4be128f082d76c\a2d8cd6a-d634-4f39-8394-e6eb07cd9184\scratchpad\cartes\` (dossier temporaire : à recopier s'il sert) |
| 2 | `kami-bibliotheque-reels-wf_b3e09533-133.js` | Lire les 12 lots de réels et écrire la bibliothèque des skills | Lots lus ; vérification et rédaction non faites. Remplacée par l'équipe 6 | Journal `wf_b3e09533-133` |
| 3 | `kami-beta-atelier-des-visuels-wf_4f65bef4-0f0.js` | Château, ciels et pantin dans Blender et Higgsfield | Rien produit (limite d'utilisation). Abandonnée | — |
| 4 | `kami-beta-construction-wf_09179514-cfe.js` | Construire la BÊTA : coque et feuilles, scène 3D, relecture | Étape 1 faite (accueil, habillage papier), étape 2 (château 3D) coupée | Fichiers dans `source/client/src/beta/`, **non enregistrés dans Git** |
| 5 | `kami-beta-higgsfield-wf_238e2d9f-24b.js` | Générer les médias Higgsfield depuis Claude Code | Refusé : l'illimité ne marche que depuis Chat, Cowork ou ChatGPT. Abandonnée | — |
| 6 | `kami-petit-dejeuner-royal-wf_6be35709-847.js` | La grande recherche : 14 lecteurs de réels, revue Higgsfield, style de Kami, souhaits du propriétaire, 5 recherches web, condensé, 5 créateurs d'idées, 3 juges, carnet, contre-épreuve (33 agents) | Terminée | `petit-dejeuner\` (`CONDENSE.md`, `lecture\`, `recherche\`, `higgsfield\REVUE.md`, `kami\`, `proprietaire\`) et `source/docs/BETA_INSPIRATION.md` |
| 7 | `kami-ressources-messages-wf_b7a1d352-86d.js` | Vérifier les liens trouvés dans les messages Instagram | Arrêtée, remplacée par l'équipe 8 | — |
| 8 | `kami-ressources-createurs-wf_a611d28e-aff.js` | Croiser les créateurs des réels avec les messages, vérifier 30 ressources, classer 25 ressources à demander | Terminée | `petit-dejeuner\messages\RESSOURCES_CREATEURS.md` |

## Les agents de l'équipe 6, réutilisables tels quels

- **Lecteurs de réels** (14) : un par lot de réels, plus deux pour les enregistrements jamais téléchargés. Ils lisent le texte, les légendes et les mosaïques d'images.
- **Revue Higgsfield** (1) : télécharge, fait des planches, juge chaque vidéo. Interdit de générer.
- **Style de Kami** (1) : n'a pas pu lire Instagram depuis l'arrière-plan. À refaire par la session principale dans le navigateur intégré.
- **Souhaits du propriétaire** (1).
- **Recherches web** (5) : sites primés, techniques 3D, métier et papier, transformations de mondes, recruteurs.
- **Condensé** (1).
- **Créateurs d'idées** (5 regards) : l'animatrice, le magicien, l'alliée de carrière, l'ingénieur, le poète.
- **Juges** (3) : éblouissement, utilité, faisabilité.
- **Rédacteur du carnet** (1) et **contre-épreuve** (1).

## Outils faits main, réutilisables

- `scratchpad\outils\capture.mjs` : captures plein format avec le Chrome du PC (Playwright, spécification JSON).
- `scratchpad\outils\preparer_legendes.py` : joint les légendes Instagram aux lots de réels.
- `scratchpad\outils\createurs_messages.py` et `extraire_liens_messages.py` : retrouvent les ressources reçues en message, sans lire les conversations privées.
- `petit-dejeuner\cle-ascii\art.py` : le moteur ASCII de @louis_rlee adapté en clé dorée.
- `source\vite.recette.config.ts` : serveur de recette sur le port 5174, API de production neutralisées.

## Si tu as besoin d'une équipe

Écris ta demande dans un fichier `.md` dans `petit-dejeuner\demandes\` (par exemple `demande-revue-videos.md`) : le but, les fichiers à lire, ce qu'il faut produire, et les agents à créer ou à personnaliser. Le propriétaire le transmettra à la première session, qui lancera l'équipe et écrira le résultat sur le disque. Tu peux aussi la lancer toi-même si le propriétaire te le demande explicitement.

Attention au quota : la limite hebdomadaire était à 92 % le 12 novembre au soir (remise à zéro le mardi 17 novembre à 14 h). Une grande équipe coûte cher : préférer des équipes courtes, une étape à la fois.
