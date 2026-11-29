# Souhaits, rêves et interdits du propriétaire — Kami

Compilé le 12 novembre 2026, en lecture seule. Le propriétaire est Sofiene (pseudo GitHub Willtrah) ; l'artiste bénéficiaire est Joanna Albert (Kami, @kamikami_art_cos).

Légende des états : FAIT (dans le code, vérifié ou au moins committé), EN COURS (partiellement livré), PAS COMMENCÉ, ABANDONNÉ.

Sources abrégées :
- **CX1** = `Version txt/discussion_codex_1_Notre_objectif...md` (conversation Codex, 10-11 nov.)
- **CC** = `Version txt/discussion_claude_code_a2d8cd6a_...md` (conversation Claude Code, 10-11 nov.)
- **CX2-5** = `discussion_codex_thread_2..5_*.md` (rapports d'agents Codex)
- **MISSION** = `MISSION_BETA.md` ; **REPRISE** = `REPRISE_PC.md` ; **CARNET** = `CARNET_PROJET.md` ; **PLAN** = `PLAN_PARTAGE.md`
- **CARNET-P** = `source/docs/CARNET_DU_PROPRIETAIRE.md` ; **DIR** = `source/docs/BETA_DIRECTION.md` ; **OPUS** = `PASSATION_OPUS_CHATEAU.md` ; **NEXUS** = `PASSATION_FABLE_NEXUS_BLENDER_2026-11-11.md` ; **MAT** = `MATRICE_PARITE_BETA.md` ; **HIGGS** = `Reels/HIGGSFIELD_MESSAGE_POUR_CLAUDE_CHAT.md`
- **MEM** = mémoire locale de Claude (`kami-owner-working-style.md`, `kami-beta-mission.md`)
- **12/11** = souhaits exprimés aujourd'hui, transmis par le script du workflow (pas de transcription brute dans les fichiers lus).

Remarque d'honnêteté : les agents `agent-a*_Workflow_harness` ne contiennent que des consignes d'agents (survolées, rien de plus). Les citations ci-dessous sont des mots du propriétaire relevés dans les exports ; les paraphrases sont signalées comme telles. Les mots du 12 novembre viennent du texte de mission, pas d'un export vérifié.

---

## 1. Le mandat et l'intention

### Le mandat (mots du propriétaire)
- « Notre objectif est de créer LE MEILLEUR SITE DU MONDE. Le meilleur de tous ceux qui ont été créés. Ne réduis pas ce mandat à "un beau site", "un site exceptionnel" ou une simple amélioration graphique. » (CX1, 10/11)
- « TOUT EST PERMIS EN MATIÈRE DE RECONSTRUCTION ET DE DESIGN. Je vous donne une liberté totale de modification et d'édition. » (CX1) — valable pour la BÊTA.
- « Faites le meilleur site du monde. Mettez toute votre aura, toute votre personnalité créative et toute votre exigence dans ce projet. » (MISSION)
- « refait tout le site fais nous une version BETA (clickable tu cliques tu arrives sur la BETA ou retour sur le site de base) / Le droit de tout modifier je dis bien tout tout tout c'est toi le boss » (CC, 10/11)
- « Fais le meilleur site le meilleur des sites vraiment surprend moi [...] je te laisses bosser plusieurs heures seul vraiment surprends nous » (CC)
- 12/11 : « le meilleur site du monde », des idées « godesques », du jamais vu, et un site qui aide vraiment Joanna dans son métier et sa recherche d'emploi. Petit-déjeuner royal avant de construire « ces châteaux divins ».

### L'intention humaine (privée)
- « Ce projet est un geste fait par amour, pour aider quelqu'un dans sa vie professionnelle et créative. Cette intention doit nourrir votre exigence et votre attention aux détails. Elle ne doit pas devenir automatiquement une dédicace ou un slogan public. » (CX1)
- « Ce geste mérite la médaille de meilleur du monde. » (MISSION) — à garder comme cap, jamais comme slogan public.
- Le propriétaire a « promis à l'artiste le meilleur site du monde » (MISSION).
- Exigence de Codex à Fable, reprise par le propriétaire : « que l'émerveillement ouvre une possibilité concrète. Que Nexus donne envie d'entrer, que les œuvres donnent envie de rencontrer Joanna, que l'atelier lui donne envie de commencer son prochain plan. » (NEXUS, CX1)

### L'équipe voulue
Codex/Astra + Claude Fable (dernière version réellement accessible, Fable 5.2 jusqu'au 16 novembre) + Higgsfield, puis Blender depuis le 10 novembre. Principe : ne jamais prétendre avoir utilisé un modèle ou un service sans l'avoir fait.

### Le critère de réussite (OPUS §7)
Devant chaque écran : le reconnaîtrait-on sans le logo ? Joanna trouve-t-elle son action en moins de trois secondes au téléphone ? Ce qui bouge explique-t-il quelque chose ? Sinon on recommence.

---

## 2. Souhaits et idées, un par un

### A. Forme, accès et parité

| # | Souhait | Source | État |
|---|---|---|---|
| A1 | Une BÊTA « entièrement nouvelle », accessible en UN CLIC SIMPLE, comme le changement de dimension ; retour à l'original évident | CX1, CC, MISSION | EN COURS : bascule `?version=beta` (`beta/version.tsx`, `bascule.css`) existe ; recette complète pas faite |
| A2 | La BÊTA est aussi fonctionnelle que l'originale (matrice de parité) | CX1, MISSION, MAT | EN COURS : matrice écrite ; aucune ligne « vérifiée par parcours navigateur » sur la nouvelle BÊTA |
| A3 | Retour à l'original sans perdre route, filtres ni brouillon | CX1, CX3, DIR | EN COURS : conçu (appel à `basculerVersion`), à prouver |
| A4 | L'original, ses données, œuvres, comptes et secrets restent intacts | CX1, MISSION | À respecter en continu |
| A5 | Rendre l'accueil actionnable tout de suite, même mobile, même sans 3D | DIR, OPUS, CARNET | EN COURS : feuille du jour + six portes HTML (`AccueilChateau.tsx`) |
| A6 | Tableau de bord en haut sur MOBILE (indicateurs, veille, recherche avant la présentation) | CARNET, PLAN (M01) | FAIT sur PR86 (non fusionnée, non publiée) |

### B. Le Château de papier

| # | Souhait | Source | État |
|---|---|---|---|
| B1 | Direction « Château de papier » : tout est une feuille sur une table lumineuse ; le site est le poste d'une animatrice la nuit | DIR, OPUS (Fable ; entérinée par le propriétaire qui l'a laissée courir) | EN COURS : doc de direction écrit, SVG + premier `Chateau3D.tsx` committés (21a93c4) |
| B2 | Six portes qui ouvrent les rubriques : vigie (veille), atelier, mur, observatoire, chambre, pont-levis (retour original) | DIR, 12/11 | EN COURS : boutons HTML ; observatoire a besoin d'une vraie route (CX3) |
| B3 | Les six portes gardent la même place et la même couleur d'un château à l'autre | 12/11, DIR | PAS COMMENCÉ en 3D (décidé, non réalisé) |
| B4 | Le château change vraiment de forme selon la dimension : conte (Nuit), palais de cristal (Glace), temple sous les cerisiers (Sakura), forteresse de lettres (Nexus), atelier calme (Bureau) | 12/11, DIR | PAS COMMENCÉ (un seul château exists) |
| B5 | Changer de dimension = transformation visible : le château se défait pièce par pièce et se rebâtit | 12/11, DIR | PAS COMMENCÉ |
| B6 | FUSION de deux dimensions : les deux châteaux se défont, leurs pièces tournent l'une autour de l'autre et se rassemblent en château hybride (10 combinaisons, ciel et lumière mélangés, un geste pour séparer) ; « du jamais vu, pour sûr ça impressionne » | 12/11, DIR | PAS COMMENCÉ. Signe visuel retenu : deux anneaux de laiton en papier découpé, sans reprise d'objet d'une œuvre |
| B7 | Le pantin de Kami marche vers la porte choisie (cut-out, sur deux, ~8 poses) ; c'est la signature, à ne pas remplacer par un personnage généré | DIR, OPUS | EN COURS : `beta/chateau3d/pantin.ts` ; pièces et squelette existaient déjà (`pose-cle/rig.ts`) |
| B8 | Trois niveaux de présence au choix de l'utilisatrice : entrée (dépliage 2-3 s, passable, jouée une fois), exploration, travail (3D éteinte sur feuille ouverte) | DIR, OPUS | EN COURS |
| B9 | Feuilles claires (papier ivoire, encre) pour lire et travailler, atelier sombre autour ; la fiche d'offre doit devenir « la plus belle page » (score en charte de timing, « à vérifier » au crayon rouge) | DIR, OPUS | EN COURS : `feuilles.css` ; fiche d'offre pas finie |
| B10 | Motifs métier à usage réel : perforations, feuille d'exposition, charte de timing, crayon bleu/rouge, pelure d'oignon, pivots, lumière. « Un motif sans usage est retiré. » | DIR | EN COURS |
| B11 | Mouvement « sur deux » (12 images/s) : cut-out, pas motion design lisse | OPUS | PAS COMMENCÉ de façon vérifiée |
| B12 | Dimensions = gélatines (même château, autre ciel, autre teinte, autre matière en suspension) | DIR | EN COURS : types (`Gelatine`) ; remarque : le « Nacre » de Fable a été jugé à corriger car il omettait Bureau (CX3). Les cinq dimensions réelles : Nuit, Glace, Sakura, Nexus, Bureau |

### C. Nexus

| # | Souhait | Source | État |
|---|---|---|---|
| C1 | Nexus « vraiment Nexus » : reprendre la TECHNIQUE du réel du sablier en lettres (volume fait de milliers de caractères choisis selon la lumière, construit pièce par pièce), pas l'objet : le sablier n'est pas copié | 12/11, CC, CX2, NEXUS, DIR | EN COURS : `chateau3d/glyphes.ts`, `SablierNexus.tsx` ; rendu à valider |
| C2 | Le château de Nexus est rendu en glyphes (nuage de points sur le même château, atlas de caractères, caractère choisi selon la normale/éclairage) ; entrée en trois temps : socle, façades, toiture | DIR, CX4 | EN COURS |
| C3 | Pistes à comparer : naissance du portail ; matière qui oriente (rubrique = repère de glyphes, texte HTML accessible) ; sablier de séance (sable = temps réel, pause/reprise) | NEXUS, CX2 | EN COURS (le sablier de séance a un premier code) ; arbitrage pas fait |
| C4 | Immersion de fou sur Nexus | CX1 (02:25, 11/11) | PAS atteint |
| C5 | Référence technique : `Reels/64480625398_DfW-F-foqaB.mp4` (@louis_rlee, 20 s, ~3 600 lettres, annoncé). Code et prompt de l'auteur (mot « ASCII ») non récupérés, licence inconnue | CX2, NEXUS | Code à écrire soi-même ; si besoin du code original, prévenir le propriétaire (il l'a peut-être déjà) |

### D. Vidéos et médias générés

| # | Souhait | Source | État |
|---|---|---|---|
| D1 | Priorité aux vidéos Higgsfield : les transformer en code (suites d'images pilotées au défilement, boucles, feuilles de sprites) ou s'en servir de référence pour Blender | 12/11, HIGGS | EN COURS : une douzaine de vidéos et deux images produites ; « personne ne les a encore regardées » (OPUS) ; aucune exploitée dans le code |
| D2 | Essai illimité Higgsfield jusqu'au 13/11 vers 13 h 24 ; modèles couverts : images Nano Banana Pro/2.1, GPT Image 2.6, Seedream 5.5, Soul 2.0 ; vidéo Seedance 2.0, 2.5, Mini ; voix Seed Audio, TTS V2 | CC | Échéance imminente |
| D3 | Liste de production : affiche château, dépliage, tour 360°, vue de dessus, six portes, entrée, nuit vivante, repliement, 6 vidéos de portes, 7 vidéos « métier » (table, pelure d'oignon, feuilles, pantin, projection, sablier de papier), 5 ciels avec boucles, versions 9:16 | HIGGS | EN COURS partiel |
| D4 | Consigner chaque média (prompt, modèle, réglages, date, fichier, variantes) dans `BETA_MEDIAS.md` ; créations d'interface, jamais attribuées à l'artiste | DIR, OPUS | PAS COMMENCÉ (le fichier n'existe pas) |
| D5 | Prompt BUILD (@ngocbuildswebsites) comme référence de mise en scène : objet central qui se transforme au défilement, scènes épinglées, caméra fluide, lumière dramatique, texte accessible, mouvement réduit, repli sans vidéo | CX1 | Utilisé comme inspiration ; non implémenté tel quel |
| D6 | Essai « pièces découpées → pose tenue » en trois traitements (SVG manipulable, planche fixe, plan Higgsfield) | CX1 (message 2 GPT) | ABANDONNÉ de fait : remplacé par la direction Château de papier |

### E. Blender et la 3D

| # | Souhait | Source | État |
|---|---|---|---|
| E1 | Donner Blender à Claude (API/connecteur MCP, gratuit/open source) pour la 3D et des « portes de ouf » dans l'atelier | CX1 (10/11), CC | FAIT côté liaison (headless, Cycles CPU, rendu test 5,7 s) ; JAMAIS utilisé pour produire un asset de la BÊTA |
| E2 | Faire mieux que la vidéo de l'ami (`La spéciale.mp4`) : mondes 3D animés avec portes (fruit market, monde de glace avec château), Claude + Blender/Godot | CC, MEM | PAS atteint |
| E3 | Modèles `.glb` exportés de Blender, portes nommées avec charnières, pantin articulé | DIR | PAS COMMENCÉ : le château 3D est écrit en code three.js, sans modèle Blender (décision Opus) |
| E4 | Inspiration depuis l'Instagram de Kami (@kamikami_art_cos), droit de le fouiller | CC | Profil regardé, rien reproduit |

### F. Atelier professionnel, IA et métier (voir aussi §3)

| # | Souhait | Source | État |
|---|---|---|---|
| F1 | Table lumineuse et jeu Pose clé conservés, table « niveau 1 » à refaire au niveau des outils modernes | CARNET-P, CARNET | EN COURS (holds 1-240, JSON v2, CSV) ; refonte pas faite |
| F2 | « Mon travail » : IA de coaching avec brief, photo/capture, analyse, étapes, export | CARNET-P, PLAN M06 | FAIT en version initiale (simulée) ; suite (dossiers récupérables, conversation, annotations) dans l'archive, pas intégrée |
| F3 | Photopea (retouche PSD) à la demande en chambre | PLAN M07 | FAIT |
| F4 | Enquête sur les outils des studios (Harmony, TVPaint, Blender GP, Kitsu...) et sur l'infrastructure (poste distant, GPU) | CARNET-P, PLAN M04/M05 | FAIT (documents) ; aucun achat |
| F5 | Un « Équipement à prévoir » chiffré (tableau vide dans CARNET-P) | CARNET-P | PAS commencé (tableau non rempli) |
| F6 | Bibliothèque de skills issue des 606 Reels | CX1, MEM | EN COURS : `BIBLIOTHEQUE_SKILLS.md` mince ; 9 lots sur 12 lus |

### G. Qualité

| # | Souhait | Source | État |
|---|---|---|---|
| G1 | Rapidité, lisibilité, accessibilité, confort mobile, son volontaire, mouvement réduit ; cibles 44 px | MISSION, DIR | À prouver à la recette |
| G2 | Rythme de vérification : 1 à 5 contrôles ciblés pendant le travail, recette complète regroupée avant livraison | CARNET, PLAN | Règle permanente |
| G3 | Budget perf : < 1,2 Mo de modèles, < 150 Ko de code 3D, densité de pixels ≤ 1,75, pause hors écran, repli sans WebGL | DIR | Cible, non mesurée |

---

## 3. Les rêves non encore réalisés

1. **L'alter ego de Planète Kami** (CARNET-P, 8/11) : l'opposé total de la version kawaii (look, caractère, façon de parler). Ne PAS commencer sans les détails du propriétaire (apparence, personnalité, ton, passage de l'un à l'autre). Rien n'est figé, ne rien supposer.
2. **Igloo léger par défaut** (CARNET-P, 7/11) : en Glace, charger un igloo simple ; un gros bouton à aura « Augmenter la résolution » révèle le super igloo (verre à transmission) ; le choix est retenu sur l'appareil ; « la lenteur devient un choix de la personne, jamais une surprise ». PAS COMMENCÉ.
3. **L'atelier = vrai poste de travail professionnel avec IA** (CARNET-P, 8/11) : espace « Mon travail » où Joanna parle (texte, voix, photo, capture) et l'IA répond sur poses clés, timing, spacing, intervalles, rig, découpage cut-out, raccourcis Harmony, rythme du studio ; propositions complètes (poses, feuille d'exposition, planning) « comme référence d'excellence » dont Joanna s'inspire sans copier ; retours précis sur photo envoyée du téléphone. Motivation : Joanna a failli perdre son poste chez Ankama (Wakfu), jugée « trop lente » ; le propriétaire a gardé un emploi plus d'un an grâce à une IA. Le site doit l'aider à réussir dans ses postes, pas seulement à les trouver.
4. **Table de dessin/animation au niveau des outils modernes** (CARNET-P) : jugée trop basique.
5. **Outils pro dans le site ou joints** : tout ce qui tourne dans un navigateur, le reste via poste distant, GPU, licences, tablette graphique ; le propriétaire est « prêt à investir ».
6. **Des démonstrations visuelles ou animées produites par l'IA** (CARNET) : pas seulement du texte ; non implémenté.
7. **Des « portes de ouf » 3D dans l'atelier**, faites avec Blender, dépassant la vidéo de l'ami (E2).
8. **Fusion de dimensions** (B6) et **châteaux différents par dimension** (B4) : « du jamais vu ».
9. **Sablier de séance dans l'atelier** (C3) : le temps de création rendu visible.
10. **Un site qui change la vie de Joanna** : veille emploi explicable, contacts publiés, aide au rythme, œuvres qui donnent envie de la rencontrer.

---

## 4. Interdits et règles

### Règles d'argent et d'accès
- Aucune dépense sans autorisation distincte : crédits Higgsfield payants (10 en réserve : « ne jamais les entamer »), licences, matériel, abonnements. Documenter l'option, son prix vérifié et son utilité à la place. (CX1, HIGGS, MEM)
- Higgsfield : seulement les modèles de l'illimité, une génération à la fois, deux essais au plus par élément, vérifier le solde après la première vidéo et la première image. L'illimité ne fonctionne pas depuis Claude Code (OPUS), seulement Chat, Cowork ou ChatGPT.
- Jamais de push direct sur `main`. Branches et PR ; une fusion = une publication, elle attend l'accord du propriétaire. PR86/PR87 non fusionnées : ne pas les fusionner à l'aveugle. (REPRISE, MEM)
- Les secrets restent hors Git.

### Règles d'honnêteté
- « Ne prétends jamais avoir consulté un modèle ou utilisé un service sans l'avoir fait. » Ne jamais annoncer terminé, testé ou publié ce qui ne l'est pas. Une ligne cochée sans parcours effectué ne compte pas. (CX1, MISSION)
- Aucune adresse, compétence, chiffre, preuve sociale ou lien inventé. N'attribuer à Joanna que ce qu'elle a fait ; les médias générés sont des créations d'interface.
- Le site n'envoie jamais rien au nom de Joanna sans sa confirmation. Pas d'envoi de candidature ni de message. (DIR, MEM)
- Aucune œuvre de Joanna envoyée à un service (Higgsfield, IA) sans son accord ; chaque nouvelle référence = nouvel accord.
- Si un contenu des Reels est bloqué derrière un message ou un commentaire : le dire au propriétaire (il l'a peut-être déjà), montrer la liste exacte avant de commenter, suivre ou envoyer un message depuis son Instagram. Lire librement, ne rien publier. (CX1, MEM)
- N'exécuter aucun script vu dans une vidéo (règle du workflow) ; vérifier sources et licences avant toute réutilisation (Anatomy MIT, Emil Kowalski MIT, Impeccable Apache-2.0 ; Anti-vibecode sans licence trouvée).

### Règles de ton et de forme
- Aucune dédicace, ton affectif ou slogan « amour » dans l'interface. L'intention reste privée. (CX1, DIR)
- Français, tutoiement, casse de phrase, typographie française, pas d'émoji en icône. (DIR)
- Le propriétaire répond en français, court, direct. Pas de plan seul : « Ne réponds pas seulement par un plan : commence le travail. »
- Pas d'automatismes de design rejetés : crème/terre cuite, bordures partout, étiquettes monospace décoratives, chiffres de progression décoratifs, numéros du type « Étude de mouvement · 01 », preuves sociales fabriquées. (CX5, DIR)
- Pas de titres gigantesques concurrents, pas d'animation d'entrée qui retarde l'accès au travail, pas de vidéo spectaculaire qui gêne le travail. (MISSION, CX2)

### Règles techniques non négociables
- Aucune fonction de l'Original ne disparaît (voir §6).
- Aucune `key` React liée à la version/dimension sur les outils : le brouillon de la table et de Mon travail ne doit pas se perdre. Ne pas remonter le contenu dans une branche JSX différente. (CX3)
- Garder `StudioProvider → SessionPSDProvider → App`. Photopea garde son iframe entre rubriques et la détruit au verrouillage.
- Recette sur serveur isolé : le Vite d'origine proxifie `/chambre` et `/veille` vers le site réel. Utiliser `vite.recette.config.ts` (port 5174), comptes et services simulés.
- Garder la même origine/port pour comparer les stockages locaux.
- Mouvement réduit respecté ; tout ce qui est en suspension s'arrête avec Pause, onglet masqué, feuille ouverte.

### Limites du PC (contraintes, pas des souhaits)
- 2 cœurs, 8 Go, Intel HD 4400 : Blender sans interface, Cycles processeur ; un seul outil lourd à la fois ; Vitest lent.
- Quota Claude : plan Pro, une session Fable brûle un créneau de 5 heures en ~15 minutes ; travailler par étapes courtes, agents Opus, sessions neuves. (MEM)

---

## 5. Ce qui l'a déçu ou agacé — à ne pas refaire

Les seules plaintes directes dans les exports sont brèves ; le reste est déduit de ses réactions et de la mémoire de travail. Distinguer les deux.

**Réactions explicites**
1. **Un plan à la place d'un travail** : CX1 impose « Ne réponds pas seulement par un plan : commence le travail » ; MEM : « don't answer with a plan, start and surprise him ».
2. **Des demandes de confirmation répétées** pour des décisions réversibles (MEM, CX1 : « Avance sans me demander confirmation pour chaque décision réversible »).
3. **Des messages de passation à coller à la main** : « c'est le dernier modèle de fable tu peux tout lui envoyer d'un coup tout en un message » (CX1, 17:45). Tout ce qui est « à transmettre » doit tenir en un seul bloc, ou mieux, être fait directement.
4. **Des étapes manuelles pénibles** pour Blender (Windows erreur 32, `pywin32`, redémarrages de Claude Desktop, plusieurs fois) : « poualala c toi le boss », « boss :'( », « je touches plus au pc je te laisse faire ». Il veut que l'agent règle tout lui-même et dise une seule fois ce que lui doit cliquer.
5. **Les mots vagues sur la vérification** : « donc là tu as analysé toutes les vidéos ? » (CX1). Réponse attendue : dire précisément ce qui a été vu (564 légendes triées, 66 reels sur planches, 606 distincts, visionnage intégral pas fait). Ne jamais gonfler un périmètre.
6. **Le mandat réduit** : son premier message interdit de dégrader « le meilleur du monde » en « un beau site ».
7. **Ignorer le message de mission** : « moi la mission que j'ai donné est très claire refait tout le site fais nous une version BETA [...] » (CC) — il l'a répété après qu'un message intermédiaire d'un autre agent (le « Message 1 » de GPT) recentrait sur Banc-titre. Ne pas faire passer un cadrage intermédiaire avant son mandat.
8. **Les limites de quota qui coupent le travail** : le travail de la première nuit a été interrompu deux fois (CC) ; rien de durable n'avait été construit. Ne pas lancer des armées d'agents sans sauvegarder (commit/push) souvent.

**Constats d'agents devenus des leçons (déduit)**
9. **Le Banc-titre de Codex** : « tableau de bord recoloré accompagné d'un jouet graphique » (Astra, CX5) ; « Image 09/24 » sans effet, « 24 IPS » mensonger, palette crème/terre cuite générique. À ne pas reproduire.
10. **Des rapports d'agents que personne ne lit** : les vidéos Higgsfield de la nuit n'ont pas été regardées (OPUS). Regarder avant de s'en servir.
11. **Fonction perdue sans bruit** : `CadreScene` démonte les enfants à la fermeture (brouillons perdus) ; `#atelier/travail` retombe en silence sur le mur ; la liste des gélatines omettait Bureau. Aucune perte silencieuse.

---

## 6. Liste de parité : fonctions à ne jamais perdre

D'après MAT, complétée par REPRISE, CARNET-P et DIR. Rien de tout cela ne doit disparaître, l'ordre et le rendu sont libres.

**Veille emploi**
- Tableau de bord : nouvelles annonces, correspondances, meilleur score, état et heure de la veille, villes, recherche rapide ; ordre mobile prioritaire.
- Métiers : six filtres illustrés, pellicule récente, trois meilleurs salaires.
- Offres (`#offres`) : dédoublonnage, imports manuels, recherche poste/studio/logiciel, sélection personnelle, trois spécialités, seuil de score, salaire, contrat, télétravail, statut, source, date, localisation ; tris récent / meilleur score / salaire ; archives distinguées ; réinitialisation, aucun résultat, données indisponibles, panne de stockage.
- Fiche d'offre (`#offre/<id>`) : entreprise, lieu, contrat, description, date, sources, salaire publié, score et cinq critères, forces, manques, conseils, contacts publiés, copie, lien d'origine, statut local, préparation de candidature, états absente/archive.
- Salaires (`#salaires`), Ajouter (`#ajouter`, doublon, aperçu), Contacts (`#contacts`), Profil (`#profil`), Sources (`#sources`, erreurs isolées).
- `constellation.html` (disque des feuilles, fiche modale), `historique-20261018.html` et `historique-20261025.html`.

**Atelier et mur**
- Mur public : filtre par univers, visionneuse image/vidéo, showreel sur clic, liens Instagram/portfolio/LinkedIn/mail.
- Table lumineuse (960×600, 48 dessins, stylo/gomme, pression, onion skin, lecture, cadences, durée d'exposition 1-240, sauvegarde locale, PNG/SVG/WebM, JSON v2 avec reprise v1, CSV d'exposition).
- Jeu Pose clé / pantin (clavier et pointeur, alias `#atelier/pantin`).
- Commissions et À propos.

**Dimensions, réglages, compagnons**
- Nuit, Nexus, Glace, Sakura, Bureau ; Immersion / Studio sobre / Lecture simplifiée ; clair/sombre ; teinte Nexus ; pause ; son volontaire (silence par défaut) ; portail Ambiance accessible clavier.
- Scènes : astrolabe, planète orbitale, hologramme Nexus, Planète Kami (Nexus), Arbre (Sakura), Igloo (Glace), Bureau fixe, replis sans 3D.
- Compagnons publics : planète qui parle, recherche guidée, dictée, Kami baladeuse, look Super.
- PWA, hors ligne, clés de stockage (`kami-local-v1`, `kami-presentation-v2`...).

**Chambre privée (verrou par clé)**
- Porte, refus, temporisation, mémorisation, verrouillage ; dock privé avec Super Kami ; Mon courrier ; Mes candidatures (consentement, aucun envoi réel en recette) ; L'ambiance ; Le mur (téléversement) ; Mes mots ; Dessiner (épinglage) ; Retouche PSD (Photopea) ; Mon travail (coaching) ; Boîte à idées ; Commissions ; Mes comptes emploi ; Carnet ; La clé (réglages Anthropic, GitHub, Higgsfield) ; les 14 tiroirs et leurs identifiants.

**Intégrations**
- Super Kami : retouches de code via GitHub, génération d'images Higgsfield quand configurées ; conversation texte/voix.
- Lot M06 archivé (dossiers récupérables, conversation suivie, annotations) : à intégrer après revue, avec le cas « un remplacement d'image retire l'accord donné pour la précédente ».

---

## Point d'état (12/11) et premiers gestes utiles
- Branche `claude/beta-fable` à `21a93c4` : coque, accueil SVG, `ChateauPapier`, `SablierNexus`, premier `Chateau3D`, `glyphes.ts`, `pantin.ts`. Statut de compilation à rechecker avant tout.
- Reste le plus visible pour le propriétaire : châteaux différents par dimension, fusion, Nexus en glyphes lisible, vidéos Higgsfield transformées en code avant le 13/11 13 h, `BETA_MEDIAS.md`, recette de parité, fiche d'offre soignée, rédaction du tableau « Équipement à prévoir ».
