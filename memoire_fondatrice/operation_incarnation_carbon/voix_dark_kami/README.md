# Dark Kami garde un œil ouvert

13 décembre 2026 · Kami Castle · Voix de Dark Kami

**[Écouter le montage de 23 secondes](./Dark-Kami.mp3)** · [Répliques isolées](./source/client/public/audio/dark-voix/) · [Direction de jeu](./source/docs/VOIX_DARK_KAMI.md) · [Code du site, PR #140](https://github.com/Willtrah/kamicastle-site/pull/140)

## La scène à retenir

Dark ferme les yeux pendant la recherche. À « Tu dors ? », il marmonne « Hein ? J’ai rien écouté. » Un court silence. Il entrouvre un œil et reprend d’une voix plus claire « C’est ça que tu voulais ? » La première offre est déjà là. Si elle a disparu, il n’en invente aucune. C’est en aidant qu’il laisse voir son affection.

La source est le [ping-pong du 15 novembre 2026, messages 109 à 139](../../../archives/fragments/archive_Reprendre_le_projet_Kami_6af9d721/archive_Reprendre_le_projet_Kami_6af9d721_part01.txt) et la [Bible du personnage](https://github.com/Willtrah/kamicastle-site/blob/caf1e0b9570be145545638cea43314ccdf78c451/source/docs/DARK_KAMI_BIBLE.md). La première partie du [point de reprise de Carbon](../POINT_DE_REPRISE.md) décrit la V2.1 antérieure.

## Bande d’écoute

| Ordre | Prise | Intention |
| --- | --- | --- |
| 1 | [Bonsoir](./source/client/public/audio/dark-voix/arrivee-1.mp3) | Il tient encore son rôle de portier. |
| 2 | [Bon. Tu veux quoi ?](./source/client/public/audio/dark-voix/arrivee-2.mp3) | Sa patience vient de s’épuiser. |
| 3 | [La fiche](./source/client/public/audio/dark-voix/clin.mp3) | Il prétend n’avoir rien entendu. |
| 4 | [Le marché](./source/client/public/audio/dark-voix/porte-marche.mp3) | Deux semaines de tranquillité l’ont presque convaincu. |
| 5 | [La température](./source/client/public/audio/dark-voix/compliment-1.mp3) | Il rougit et accélère. |
| 6 | [Le poignet](./source/client/public/audio/dark-voix/au-revoir.mp3) | Après l’au revoir, quelques mots à mi-voix. |

Le froissement et les deux coups de porte sont synthétisés dans le montage. Les fichiers séparés gardent la voix seule. Pour remonter l’extrait avec Python, NumPy et FFmpeg depuis ce dossier, lancer `python montage.py source/client/public/audio/dark-voix essai.mp3`.

## État sauvegardé

- La [révision exacte du site](https://github.com/Willtrah/kamicastle-site/commit/7f7be32dd592aea55943690581263ac04148d846) est sur la branche `feat/dark-kami-voix-contretemps`. La PR est ouverte en brouillon à la date de cette note. Vérifier son état avant de préparer une suite.
- Le sous-dossier `source/` contient les **69 fichiers modifiés**, dont les 54 MP3 de studio, le script de fabrication, les dialogues, la lecture, les tests, le manifeste et le journal. Ce dossier complète la [base V2.1](https://github.com/Willtrah/kamicastle-site/tree/4ed2a34766e8efd16f51f127a4ea30e1d9a621e8).
- Pour reconstituer cette version en local, partir d’une copie propre du site à la révision `4ed2a34766e8efd16f51f127a4ea30e1d9a621e8` sur une branche de travail. Recopier le contenu de ce dossier `source/` dans le dossier `source/` du site. L’empreinte de l’arbre Git attendu est `e5aed7ca12924c90578794c2450fcc7b1bdd9c3a`. Les modèles pré-entraînés restent hors Git. Les liens, licences et empreintes des modèles sont dans la documentation et le script.
- [Contrôle des 54 prises et du montage](./controle.json) en SHA-256, octets, durée décodée, sonie intégrée et crête vraie. Les 54 prises totalisent 167,428 secondes. Le montage dure 23,142 secondes.
- TypeScript, 364 tests et construction Vite réussis. Parcours Chromium en 390 × 844 et 1440 × 900. Pour les limites des mesures et l’écoute restant à faire sur téléphone, voir le [journal](./source/docs/JOURNAL.md). La voix des textes libres dépend de l’appareil.

La sauvegarde n’ouvre aucune porte du site et ne déclenche aucune candidature. Le choix de fusion et de publication reste au propriétaire.
