# G05 · Changer de dimension en conservant le même seuil

**Objectif.** Ouvrir deux représentations d’une même salle à travers un miroir. Ajouter une première interaction d’accord dans une verrière de papier.

**Dépendances.** G03 et G02. Utiliser la version calme de G01 en attendant le rendu enrichi.

**Connaissances à ouvrir.** [accords.mjs](https://github.com/Willtrah/kamicastle-site/blob/da0e7f7b4dddf89134a8beede62fc3d438a65167/atelier_3d/chambre_emeraude/accords.mjs) · [projecteur.mjs](https://github.com/Willtrah/kamicastle-site/blob/da0e7f7b4dddf89134a8beede62fc3d438a65167/atelier_3d/chambre_emeraude/projecteur.mjs) · [glyphes.ts](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/source/client/src/beta/chateau3d/glyphes.ts) · [FEUILLE_DE_ROUTE_ASTRA.md](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/07_cinematiques_et_laboratoire_visuel/FEUILLE_DE_ROUTE_ASTRA.md) · [CONVERGENCE_DES_TRAVAUX_JOANNA.md](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/10_incarnation_joanna/CONVERGENCE_DES_TRAVAUX_JOANNA.md). Les liens pointent vers les révisions du relevé.

## Fichiers de construction

- `source/client/src/beta/exploration/miroir/` (nouveaux `passage.ts`, `materiau.ts`, `Verriere.tsx`)
- `atelier_3d/chambre_emeraude/` sur la PR 119 reste la source du jeu d’anneaux.

## Exécution

1. Faire passer Paper → Genesis puis retour avec un bouton et deux silhouettes ancrées. Tester la restitution du contrôle avant toute réfraction. Définir Glace, Nuit, Sakura, Nexus et Bureau par une table de capacités ; conserver la route et les outils métier lors du changement.

2. Implémenter la passe et le masque C2. Ajouter un seul verre C3 correspondant à un couple de modes, puis la règle pure `tourner`. Si la salle suivante n’est pas chargée, garder le plan et proposer réessayer. Calme/économie conserve le bouton et le dessin.

3. Porter une seule interaction de la Chambre. Pour le théâtre ASCII C5, réserver un lecteur de faits ; livrer un storyboard à trois vignettes avant toute seconde passe GPU. Vérifier l’absence de dispersion de média privé.

**Critères de réussite.** Même ancre et même porte au retour. En réduisant le mouvement, on peut encore accorder un anneau et changer de salle. Échec de chargement récupérable. L’état réel de chaque matière (esquisse ou rendu) est crédité.

**Conflits à surveiller.** Les gélatines des portes et les dimensions d’ambiance utilisent des ensembles distincts. Mapper explicitement les valeurs. Le PHP du seuil et le DOM autonome d’Émeraude appartiennent aux autres branches.

**Résultat visible.** Un éclat traversé laisse apparaître une autre incarnation de Joanna. Une nervure du château prend la forme du motif accordé.
