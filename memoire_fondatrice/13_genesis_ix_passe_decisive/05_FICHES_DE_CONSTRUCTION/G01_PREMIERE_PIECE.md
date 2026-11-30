# G01 · Faire entrer la passerelle dans le château

**Objectif.** Depuis la réglette historique, ouvrir la table des caps, jouer un premier vol et revenir au contrôle qui l’a ouverte.

**Dépendances.** Aucun lot préalable. Base site PR 115. Modèle du prototype déjà exécutable.

**Connaissances à ouvrir.** [AccueilChateau.tsx](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/AccueilChateau.tsx) · [version.tsx](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/version.tsx) · [Liaison.tsx](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/incarnation/Liaison.tsx) · [entree.mjs](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/serre/entree.mjs). Les liens pointent vers les révisions du relevé.

## Fichiers de construction

- `source/client/src/beta/AccueilChateau.tsx` (point d’entrée réservé à l’intégrateur)
- `source/client/src/beta/exploration/HoteSalle.tsx`, `PliDesMarees.tsx` et `passerelle.mjs` dans ce même dossier (nouveaux)

## Exécution

1. Suivre `ouvrir('observatoire')` jusqu’au `<details>` qui restaure le focus sur `summary`. Ajouter l’invitation « Le Pli des marées » à l’intérieur de ce panneau, y compris quand l’autre présentation masque les scènes. Conserver les six `PorteId`.

2. Copier `passerelle.mjs` du kit. Injecter `simuler` et `sonder` depuis l’actif de la base, via l’URL que la Serre résout relativement à `document.baseURI` avec la base Vite. Encapsuler le chargement et son erreur dans la salle. Créer des contrôles React avec refs locales ; le script de démonstration utilise des IDs et se monte au chargement.

3. Monter la salle après le clic. Au retour et au changement de version, annuler le vol, nettoyer l’écouteur et replacer le focus sur le bouton d’entrée. Rejouer `0°,185`, puis le conseil de Dark et le retour.

**Critères de réussite.** La nouvelle entrée est disponible sous `?version=beta`. Le premier vol manque la porte, l’adoption de `6°,185` la rejoint. Cinq plis s’affichent. Les six boutons, les statuts d’offres et le pont-levis restent utilisables au clavier.

**Conflits à surveiller.** `AccueilChateau` est partagé par les missions et héberge les compteurs ; un seul rédacteur. `App.tsx` peut contenir d’autres travaux. Examiner les différences de SHA avant tout changement.

**Résultat visible.** Une scène de papier se déplie à l’intérieur de l’Observatoire et se referme en rendant la main à Joanna.
