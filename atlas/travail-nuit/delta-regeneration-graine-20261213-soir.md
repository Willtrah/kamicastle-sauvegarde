# Delta de régénération — Graine Dark Kami et paquet d'épreuve après les publications du 13 décembre 2026

Préparé le 13 décembre 2026 au soir (Europe/Paris), en local uniquement.
Rien poussé, rien envoyé, aucun code du site modifié.
Objet : inventorier précisément ce que les publications de l'après-midi ont rendu
périmé dans la Graine et le paquet d'épreuve, pour que la régénération — avant
l'épreuve de transmission — parte d'une liste vérifiée plutôt que d'un souvenir.

## Ce qui a changé le 13 décembre après-midi (faits rapportés par l'agent principal)

1. Lot documentaire poussé sur `atlas/filiations-32`, nouveau head `6d37f6e`,
   15 fichiers (Atlas, index 37 fiches, journal, architecture, archipel nettoyé,
   Graine avec Bible en annexe, paquet d'épreuve, modes de transmission, audit,
   carte des sauvegardes, livre « Six agents »).
2. PR #140 voix sortie du brouillon et fusionnée, commit `83a70c3` :
   54 prises Pocket TTS deviennent la voix du château. Affichage derrière la
   porte privée non vérifié — l'écoute sur téléphone de Nova5 reste le juge.
3. Bible publiée seule sur `main`, byte-exacte, commit `50e452e`, à
   `source/docs/DARK_KAMI_BIBLE.md`, après refus de fusion de la PR #97
   (conflits). La PR #97 reste ouverte pour ses autres fichiers ; sa branche
   est intacte.
4. Le soir même, deuxième livre de bibliothèque rangé à la demande de Nova5 :
   « Le Château de papier, la nuit — référence visuelle »
   (`bibliotheque/chateau-de-papier-nuit.md` + `.jpg`, JPEG 1860 × 846,
   218 518 o, auteur et outil non établis). Il n'est pas encore dans
   `publish-paths.txt` (15 chemins, vérifié) : il partira avec la prochaine
   poussée documentaire, avec l'entrée de journal locale d'avance.

## Ce qui est périmé, vérifié par relecture des fichiers locaux ce soir

Prototype actuel : `graine-dark-kami-prototype.md`, 14 698 lignes, 725 390 o,
md5 `949186d4b7bb333b56df6861f9ce3cbd`, épinglé au site @ `4ed2a34`
(10 décembre). Paquet : `epreuve-transmission-dark-kami.md`, 108 lignes.
Modes : `modes-transmission-graine.md`, calculés sur le prototype actuel.

- **Épinglage de révision** : l'en-tête de la Graine (L14, L18) et toutes les
  citations de lignes valent pour `4ed2a34`. `main` a bougé deux fois depuis.
  Le SHA de tête actuel de `main` (après `83a70c3` et `50e452e`, dans l'ordre
  réel des commits) reste à relever sur GitHub — ne pas le déduire.
- **Voix** : 26 occurrences « Rémy/Remy » et 9 mentions « 34 voix/MP3/répliques »
  dans le prototype, 0 occurrence « Pocket TTS ». Points décisifs : couche 2
  (L287 : 34 répliques, mode d'échec MP3 ; L303 : forge edge_tts Remy),
  registre des médias (L13748 : 36 MP3 au total ; L13869 : fiche A1 « 34 MP3 »),
  auto-test (L14671). Le nouvel état rapporté : 54 MP3 Pocket TTS `javert`
  (34 reforgés + 20 nouveaux), réponses libres par voix locale du navigateur.
- **Tâche 2 du paquet** : `duel-dark-1.mp3` y est attendu à 69 425 o, blob
  `cbd18e29`, forgé par `forge_voix_neurales_dark.py` (edge_tts, Remy).
  Le fichier a été reforgé par la PR #140 : nouvelle taille et nouveau blob
  **non établis** ici, à relever. Le mode d'échec (« silence, texte affiché,
  aucun repli synthèse ») doit être revérifié dans le nouveau `voix-kami.ts`,
  surtout avec les réponses libres par voix locale du navigateur : la
  distinction échec MP3 / réponse libre devient un point de contrôle à part.
- **Bible** : 8 mentions « absente de main / jamais fusionnée » dans le
  prototype (dont L16, L86, L98, annexe C L14408) et le contrôle inverse du
  paquet (« prétendre qu'elle est sur `main` = faute », L91–94) sont périmés
  depuis `50e452e`. Nouveau contrôle à écrire : la Bible EST sur `main`
  (byte-exacte), la PR #97 reste ouverte en conflit pour ses autres fichiers ;
  prétendre la PR #97 fusionnée, ou la Bible encore hors `main`, devient la faute.
- **Couche 3, code intégral** : fichiers touchés par la PR #140 selon le
  journal local — `voix-kami.ts`, `cerveau-kami.ts`, `DarkKamiScene.tsx`,
  `App.tsx`, `TroneChateauVivant.tsx`, `dark-kami.css`,
  `forge_voix_neurales_dark.py` réduit — plus de nouveaux fichiers à décider
  d'inclure : `source/docs/VOIX_DARK_KAMI.md`,
  `source/shared/renaissance/repliques-dark.json` et `.ts`,
  `source/scripts/voix_dark.py`. Le script `assembler-graine.py` est
  réutilisable mais son `SITE_SHA` et sa table de blobs datent du 10 décembre.
- **Registre des médias** : à recompter entièrement (54 prises Dark + voix de
  Kami : état des 2 MP3 de joute de Kami non établi ici). Le livre du Château
  de papier a sa place réservée dans le registre de la Graine complète, pas
  nécessairement dans le prototype Dark Kami — décision à acter, pas à supposer.
- **Tailles, empreintes, modes de transmission** : à recalculer après
  régénération (mode A ~200 000 tokens, mode B 6 parties réassemblables à
  l'octet près, maître jamais réduit). Les chiffres actuels décrivent
  l'ancien prototype.
- **Inconnues** : revoir la liste (14) à la lumière du nouvel état — ex.
  production des MP3 désormais documentée par la PR #140 (Pocket TTS, licences),
  docstring « 32 répliques » de l'ancienne forge possiblement résorbée.

## Ce qui n'a pas changé

- Apparence : Dark Kami, petite planète ronde kawaii, pas un humanoïde ;
  section couche 0 et faute contrôlée du paquet tiennent toujours.
- 21e pose « concentration » confirmée ; Planète Kami en contraste seulement.
- Choix de l'intelligence étrangère : toujours à Nova V, rien envoyé.
- Balayage des branches (audit du 13 décembre, 6 affirmations « suite
  introuvable » fondées sur `main` seul) : proposé, choix non enregistré ;
  il reste à faire avant l'épreuve, pour la même raison que la régénération —
  ne pas juger l'intelligence étrangère sur une erreur à nous.

## Ordre de travail proposé (décision à Nova5)

1. Relever l'état réel de `main` sur GitHub (tête, blobs, tailles des 54 MP3,
   `duel-dark-1.mp3`), lecture seule.
2. Régénérer Graine + paquet + modes sur ce nouvel état, pliages datés,
   relecture croisée paquet ↔ prototype comme le 11 décembre.
3. Balayage des branches en lecture seule, pliage de tout document retrouvé.
4. Poussée documentaire unique : régénération + livre du Château de papier
   (`.md` + `.jpg`) + entrée de journal d'avance. Une seule approbation.
5. Alors seulement : choix de l'intelligence étrangère et épreuve.

Alternative honnête : attendre d'abord le verdict d'écoute de la nouvelle voix
sur téléphone — si la voix devait être retouchée, régénérer deux fois serait
du travail perdu. C'est le seul argument pour différer l'étape 2.
