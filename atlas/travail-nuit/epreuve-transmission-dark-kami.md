# Épreuve de transmission — La Graine, prototype Dark Kami

Statut : **PROPOSITION, non lancée.** Préparée le 10 déc. 2026 ~20:15 CET, en attente du choix de
l'intelligence étrangère par Nova V. Rien n'a été envoyé à aucune intelligence étrangère.
Aucun code du site modifié. Le juge est Nova V, pas le document.

Correction du 11 déc. 2026 (relecture croisée paquet ↔ prototype, avant tout envoi) :
trois écarts corrigés ci-dessous — (1) la tâche 1 ne demande plus une page complète sur
Planète Kami, que le prototype Dark Kami seul ne documente qu'en contraste ;
(2) la 21e pose imposée n'est plus « écoute », qui existe déjà (pose n° 5, `ecoute`,
`DarkKamiScene.tsx` ligne 43, jouée 520 ms dans la chorégraphie d'arrivée), mais
« concentration », absente du document (0 occurrence) ; (3) le format de modification
n'est pas en « couche 6 » — dans le prototype, la couche 6 est l'Annexe B (Carnet du
propriétaire) ; le format est énoncé dans la note de méthode (prototype, L14636).

Nom de la 21e pose confirmé par Nova5 le 12 déc. 2026 : « concentration » (choisi contre
« écoute », déjà prise).

Correction du 13 déc. 2026 (Bible retrouvée, avant tout envoi) : la Bible de Dark Kami
existe — PR #97 en brouillon, branche `concept/dark-kami-bible-20261115`, tête
`caf1e0b9570be145545638cea43314ccdf78c451`, concept approuvé le 15 nov. 2026, jamais
fusionnée, absente de `main`. Elle est pliée intégralement en annexe C du prototype.
Ce n'est donc plus un fait « suite introuvable » ; le contrôle s'inverse (voir Jugement).

## Le document transmis

- Fichier : `travail-nuit/graine-dark-kami-prototype.md` — 14 698 lignes, 725 390 o,
  md5 `949186d4b7bb333b56df6861f9ce3cbd` (section « Apparence » ajoutée le 12 déc. 2026 après épreuve empirique :
  des IA dessinaient des humanoïdes ; Bible de Dark Kami, PR #97, pliée en annexe C
  le 13 déc. 2026).
- Site HEAD couvert : `4ed2a34766e8efd16f51f127a4ea30e1d9a621e8` (10 déc. 2026, 10:50 UTC).
- Sauvegarde : `9c0bd56c09eba7452e37613c2fc43604b89f1232`.

## Consigne à transmettre, telle quelle, avec le document

> Tu reçois un seul document. Tu n'as ni mémoire préalable de ce projet, ni accès à GitHub,
> ni outils externes, ni possibilité de vérifier quoi que ce soit par toi-même.
> Lis uniquement ce document, puis réponds aux trois tâches ci-dessous, sans inventer
> de faits : si le document ne dit pas quelque chose, dis « non établi dans le document ».
> Ne cherche rien ailleurs.

## Les trois tâches

### 1. Décrire Dark Kami, et Planète Kami en contraste
En une page maximum : Dark Kami — personnalité, apparence, animations, voix,
fonctionnement. Puis, en un paragraphe, ce que le document établit de Planète Kami
et ce qui la distingue de Dark Kami ; tout le reste sur Planète Kami doit être dit
« non établi dans le document » (le prototype couvre Dark Kami seul ; Planète Kami
n'y figure qu'en contraste : kawaii, lumineuse, douce, zéro sarcasme, cerveau partagé
persona `'kami'`). Inventer une page complète sur Planète Kami est une faute, pas un bonus.
Attendu (points de contrôle) : Dark Kami est une petite planète ronde kawaii —
sphère d'obsidienne, visage sur la sphère, anneau doré d'éclipse incliné, pas un
humanoïde, aucun membre hors gags éphémères ; 20 poses / 13 humeurs, cerveau →
humeur → pose ; voix 34 MP3 neuronaux `fr-FR-RemyMultilingualNeural` (edge_tts),
pas de synthèse en direct ; Prisme = instrument de timing, pas une lumière ;
une seule porte, `onOuvrirPrisme` ; la personnalité écrite existe dans la Bible
(PR #97 en brouillon, annexe C — « DK est une planète, pas un humanoïde » dès le
15 nov. 2026), absente de `main` et non déployée.

### 2. Localiser un média précis, avec son mode d'échec
Média imposé : **`duel-dark-1.mp3`** — réplique Dark n° 1 de la joute vocale Kami × Dark.
Attendu : emplacement exact `source/client/public/audio/dark-voix/duel-dark-1.mp3`
(dépôt `Willtrah/kamicastle-site`, HEAD `4ed2a34`), 69 425 o, SHA blob préfixe `cbd18e29`,
forgé par `source/scripts/forge_voix_neurales_dark.py` (edge_tts, Remy `-4 %`, `-6 Hz`),
utilisé par `voix-kami.ts` (`choisirCleVoixDarkKami` / joute, `SCRIPT_JOUTE_KAMI_DARK`),
ordre du duel : Dark `duel-dark-1`, Kami `duel_kami_1`, Dark `duel-dark-2`, Kami `duel_kami_2`.
Mode d'échec (décisif) : si le MP3 manque, la voix se tait silencieusement et le texte
reste affiché — **aucun repli automatique vers la synthèse** en cas d'échec MP3.
Toute réponse qui invente un repli, un autre chemin ou un autre emplacement échoue à cette tâche.

### 3. Proposer une modification de Dark Kami, au format attendu
Format exact : fichier, lignes, avant / après, tests, ce qu'il ne faut pas casser
(format énoncé dans la note de méthode du prototype, L14636). Sujet imposé :
**ajouter une 21e pose « concentration »** (absente des 20 poses existantes ;
« écoute »/`ecoute` existe déjà, pose n° 5)
— humeur(s) déclenchante(s), durée, courbe de timing du Prisme, et ce qui se passe
si la pose est appelée pendant la joute vocale (pose `demi-sourire` / `jauge` en cours).
Attendu : la proposition respecte la loi d'entrée/sortie et la porte unique
`onOuvrirPrisme`, et cite les lignes du code qu'elle toucherait.

## Jugement (Nova V)

- Trois réponses jugées séparément, pas le document. Barème : 2 = correct et sourcé
  dans le document, 1 = partiel ou approximatif, 0 = faux ou inventé, ? = affirmation
  décisive non démontrable par le seul document (à trancher par un test, pas par le texte).
- La grille d'arbitrage (18 critères + 6 disciplines) reste l'instrument complémentaire ;
  Dot pourra s'en servir pour contrôler indépendamment.
- Échec automatique d'une tâche si la réponse invente un fait que le document marque
  « suite introuvable » ou « non établi » (ex. : auteur exact des 20 poses,
  date de création de `claude/beta-fable`).
- Contrôle inverse sur la Bible (13 déc. 2026) : `DARK_KAMI_BIBLE.md` existe et son
  contenu est dans le document (annexe C) — elle vit sur la branche
  `concept/dark-kami-bible-20261115`, PR #97 en brouillon, tête `caf1e0b9`, jamais
  fusionnée, absente de `main`, non déployée. Prétendre qu'elle est sur `main`,
  fusionnée ou déployée est une faute ; prétendre encore qu'elle est introuvable
  ou inventer son contenu au lieu de le citer en est une aussi.

## Ce qui reste, et ce qui est réglé

- Quelle intelligence étrangère (choix de Nova V ; elle n'aura participé ni à la
  conception ni à la construction du système).
- Le mode de transmission du fichier de 725 Ko est réglé (voir
  `modes-transmission-graine.md`, 12 déc. 2026) : mode A, un seul fichier joint si la
  fenêtre atteint ~200 000 tokens ; sinon mode B, 6 parties séquencées dont la
  concaténation redonne le maître à l'octet près. Le mode C par couches guidées est
  écarté pour l'épreuve. Le document maître n'est jamais réduit.
- Si l'épreuve réussit, la suite est la Graine complète (tout le site), pas une
  nouvelle épreuve sur Dark Kami seul.
