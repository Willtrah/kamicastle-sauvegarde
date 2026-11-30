# G04 · Donner une réaction juste à chaque habitant

**Objectif.** Une hésitation, un échec et une réussite produisent trois réactions distinctes. Dark Kami a une posture et des expressions masculines cohérentes avec sa bible.

**Dépendances.** G01 expose commandes et pause ; G02 donne le fait et les témoins.

**Connaissances à ouvrir.** [Visage.tsx](https://github.com/Willtrah/kamicastle-site/blob/d3d0c7a0a55dcc18b00f9896df8b1603cd5161a6/source/client/src/beta/incarnation/Visage.tsx) · [monde.ts](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/incarnation/monde.ts) · [memoire.ts](https://github.com/Willtrah/kamicastle-site/blob/d3d0c7a0a55dcc18b00f9896df8b1603cd5161a6/source/client/src/beta/incarnation/memoire.ts) · [EpreuveDarkKami.tsx](https://github.com/Willtrah/kamicastle-site/blob/9dc21e0c6a35cc34f0cd953bedf07671a8d345b7/source/client/src/beta/incarnation/EpreuveDarkKami.tsx) · [DARK_KAMI_BIBLE.md](https://github.com/Willtrah/kamicastle-site/blob/caf1e0b9570be145545638cea43314ccdf78c451/source/docs/DARK_KAMI_BIBLE.md) · [useParoleKami.ts](https://github.com/Willtrah/kamicastle-site/blob/c381f48bd2f62bc06e519cb5e1361804e93e49ce/source/client/src/components/voix/useParoleKami.ts). Les liens pointent vers les révisions du relevé.

## Fichiers de construction

- `source/client/src/beta/exploration/GuidesDuPli.tsx` et `reactions.ts` (nouveaux)
- Consommer `incarnation/Visage.tsx` et les types de pose actuels ; réserver tout changement aux fichiers historiques pour une revue commune.

## Exécution

1. Décrire la table événement × témoin × phase. Exemple : PK observe un essai, incline la tête et propose un nouveau regard ; DK voit le résultat, suit l’impact des yeux, compte les caps et attend l’accord. Un guide absent ne cite aucun fait reçu en privé.

2. Réutiliser les poses réellement déclarées par `Visage`. Pour la future silhouette de DK, cadrer mâchoire, sourcil et épaules d’après la bible, retenir le sourire avant l’indice. Faire relire le résultat à l’échelle du téléphone. PK garde son initiative et sa palette.

3. Animer sur deux quand la scène est active, garder les contrôles immédiatement interruptibles. Après un refus, mémoriser le silence jusqu’à une nouvelle action de Joanna. À la sortie, annuler parole, minuterie et réaction en attente.

**Critères de réussite.** Un échec ne déverrouille aucune aile. Un refus de conseil n’est pas relancé au repos. Un succès vu par un seul guide donne une réplique au bon témoin. Les deux poses restent distinctes avec mouvement et son coupés.

**Conflits à surveiller.** `Liaison` gère déjà sa présence et son consentement au contact d’un lien Offres. La salle réagit aux objets de jeu uniquement. Ne pas monter un deuxième compagnon persistant dans `App`.

**Résultat visible.** Le regard des deux Kami précède leurs mots. Une réplique diminue le nombre d’essais nécessaires, sans prendre le contrôle du lancer.
