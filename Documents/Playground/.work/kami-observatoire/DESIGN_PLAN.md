# Kami — Fusion violette / Observatoire créatif — JOA-013

Direction active du 18 octobre 2026. Elle remplace le plan V3 papier et le premier essai bleu-noir de JOA-013, sur demande explicite de l'utilisateur. Les règles métier de MISSION.md restent applicables.

## Intention retenue après retour utilisateur

Fusionner l'univers violet, lumineux et féminin d'Antigravity avec la planète sculpturale, la lecture en lignes, les reflets au curseur et la dopesheet appréciés dans la proposition Codex. Le noir reste profond, mais teinté de prune ; les textes passent à la lavande. Ni retour au dashboard corporate ni remplacement intégral de l'héritage astral.

## Système visuel

- Fond #100A1D, surfaces #191127 / #251936, texte #E5D9F2, secondaire #B3A2C7, accent #C5A3F4. Cut-out rose poudré #E7ADCB, layout pervenche #B1AAF4, mapping lilas #C5A3F4. Le thème clair conserve ces familles dans une base #F5EFF9 avec encres foncées.
- Space Grotesk local pour les titres ; Atkinson local pour la lecture. Licence Space jointe, aucun appel de fonte externe. Pas de titre arc-en-ciel ou de blanc pur dominant.
- Une scène continue avec le héros, trois repères de métier, puis une recherche et des lignes d'offres. Navigation basse fixe au mobile, horizontale au desktop. Les formulaires restent lisibles à 16 px.
- Les offres montrent métier, provenance Exemple si nécessaire, titre, studio, lieu, contrat, télétravail, points du CV, point à vérifier, source, publication, score et sélection. Le détail ouvre la décomposition des cinq critères et les contacts réellement publiés.

## Planète personnelle : une fonction, pas une statistique inventée

Observatoire.tsx calcule le nombre d'offres associées à chacun des trois métiers à partir du même catalogue que la liste. Les trois segments colorés de l'anneau occupent une part proportionnelle à ces associations. Une annonce peut correspondre à plusieurs métiers : la somme des compteurs n'est donc pas obligatoirement le total d'offres uniques. Les offres hors des trois spécialités ne prennent pas de segment. Sans résultat, trois segments neutres de même taille servent de décor.

Un repère filtre la liste ; un second clic désélectionne. Le filtre se reflète dans les boutons de discipline, les résultats et l'intensité du segment. Les étiquettes sont des boutons HTML, accessibles au clavier et au toucher ; la 3D reste décorative et n'est jamais nécessaire à la navigation. Leur position ne prétend pas cartographier des pays ou continents.

## Technique et mouvement

- Un seul canvas WebGL 1 dans le héros. Sphère et anneaux calculés dans un fragment shader analytique, surface lilas marbrée, reflets rosés, étoiles projetées et un court sillage diagonal. Aucun modèle externe, moteur 3D ou texture téléchargée.
- Le pointeur fin module légèrement le regard ; amortissement corrigé par delta temps. Pas d'état React à chaque frame. Taille du canvas limitée à un DPR de 1,5. ResizeObserver et cache de géométrie.
- Animation suspendue hors écran ou onglet masqué. Pause explicite et prefers-reduced-motion : une image fixe, pas de RAF continu. Le tactile garde la scène animée mais aucun suivi de doigt.
- Perte ou absence WebGL : sphère et anneau CSS ; boutons de discipline toujours présents. Après restauration du contexte, le repli demeure jusqu'au prochain montage, choix volontaire de robustesse.
- Reflet des lignes : suivi amorti, RAF seulement pendant convergence, arrêt au départ, scroll/resize, onglet masqué ou préférence réduite. Dopesheet : 24 cases en séquence au survol/focus, désactivée en mouvement réduit.
- Le champ d'étoiles en fond est statique en CSS. Pas de deuxième canvas ou blur plein écran continu.

## Architecture et continuité

`client/index.html` et `client/constellation.html` chargent désormais le même App.tsx. Même stockage `kami-local-v1`, même profil, scoring et import. Les anciens composants Kami, CosmosCanvas et Constellation restent dans les sources historiques mais ne sont pas importés par ces deux entrées. Ne pas éditer leurs anciens CSS en croyant changer l'écran courant.

Routes : #today, #offres, #offre/ID, #contacts, #profil, #ajouter, #sources. Les imports ne visitent pas le lien saisi ; aucun envoi de candidature. Les exemples sont signalés sobrement et leurs liens de candidature restent désactivés. Les statuts invalides/inaccessibles sont signalés sans écraser le stockage.

## Reprendre et vérifier

Réserver la tâche dans SITE_JOANNA/07_COORDINATION/TACHES.md et examiner git status. Les sources avant JOA-013 sont sauvegardées dans SITE_JOANNA/06_CONTROLES/JOA_013_OBSERVATOIRE/avant. Ne pas supprimer les modifications préexistantes non commitées.

1. `npm run dev -- --port 5193 --strictPort` : aperçu courant, si le port est libre.
2. `npm run check`, `npm run test`, `npm run build`, `npm run test:e2e` (port isolé 5195).
3. `npm run preview -- --port 5194 --strictPort`, puis `KAMI_QA_URL` vers cette URL et `node scripts/recette-observatoire.mjs`.
4. `node scripts/lighthouse-observatoire.mjs` seul, sans autre navigateur de recette en charge. `KAMI_QA_OUT` désigne le dossier des preuves ; par défaut design/captures/observatoire.

La recette passée n'est jamais une garantie de 60 fps universels ni une certification sur Safari/iPhone physique. Mesures effectives et réserves dans docs/RECETTE_OBSERVATOIRE.md et le rapport partagé. La validation artistique finale appartient à l'utilisateur.
