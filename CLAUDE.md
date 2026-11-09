# Kami — consignes pour Claude Code

Site privé de veille emploi de Joanna Albert (« Kami »), avec son atelier public et sa chambre (espace privé où elle règle son site).
Les règles du projet font autorité :

@source/AGENTS.md

## Travailler ici
- Le code est dans `source/` : React 19 + Vite + TypeScript strict, tests Vitest ; PHP 8.2 côté serveur dans `source/client/public/*/api.php`.
- Identité visuelle obligatoire : `source/docs/DIRECTION_ARTISTIQUE.md` (casse de phrase, typographie française, pas d'émoji en icône, cibles de 44 px, mouvement réduit respecté).
- Avant toute pull request : `cd source && npm ci && npm run check && npx vitest run && npm run build`.
- Ne jamais pousser sur `main` : un push sur `main` publie le site en ligne. Toujours une branche et une pull request ; c'est la fusion qui publie.
- Ajouter une entrée datée dans `source/docs/JOURNAL.md` et les lignes utiles dans `source/MANIFEST.md`.
- Aucun secret dans le dépôt. La clé Anthropic du site vit sur le serveur (`kami_prive/planete.json`), hors de Git.
- Interface en français, tutoiement. Le site ne postule jamais et n'envoie rien à la place de Joanna.
- Les issues « idée de Kami » viennent de la boîte à idées de la chambre : fais ce que l'idée demande, rien de plus, et pose une question dans l'issue si elle est floue.
- Les évolutions lancées par Kami depuis la chambre passent par `.github/workflows/kami-evolution.yml` : tu modifies seulement les fichiers ; le workflow vérifie (types, tests, construction), enregistre, publie et sait annuler. Consignes : `.github/kami/consignes-evolution.md`.

## Plan partagé et continuité
Avant une mission, lire `PLAN_PARTAGE.md` et `CARNET_PROJET.md` à la racine. Mettre à jour l’état des missions et le point de reprise à la fin ; ne pas confondre cadrage, réalisation, vérification et publication.
