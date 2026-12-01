# Reprise par Hydrogen

[Ouvrir le Bureau sur GitHub](BUREAU.md) · [Ouvrir la cartographie](CARTOGRAPHIE.md) · [Consulter le Livre vivant](https://github.com/Willtrah/kamicastle-sauvegarde/tree/docs/livre-missions-google/instructions/google)

## Premier accès

Sur téléphone, ouvrir le Bureau ci-dessus dans GitHub. Pour rechercher, filtrer ou préparer une passation, télécharger **Bureau_du_Nexus.html** et l’ouvrir dans un navigateur. Les fiches et l’Arsenal sont intégrés au fichier. Le bouton GitHub rejoint la source privée avec les droits habituels. Un aperçu de fichiers qui désactive JavaScript laisse les fiches consultables.

En Remote Cloud, Python 3.9 ou ultérieur et Git suffisent pour lire le Bureau, préparer les brouillons et écrire les checkpoints. Aucune installation Python. Pour vérifier une PR ou interroger GitHub en direct, utiliser GitHub CLI déjà authentifié pour les dépôts. Les preuves de fichier ou de commit se vérifient également dans un clone Git actualisé. Le Bureau ne demande aucun jeton dans le navigateur.

Dans un espace de travail neuf et avec l’accès GitHub habituel, récupérer uniquement les chemins utiles.

~~~sh
git clone --filter=blob:none --sparse --branch feat/genesis-x-bureau-nexus https://github.com/Willtrah/kamicastle-sauvegarde.git nexus-memoire
cd nexus-memoire
git sparse-checkout set instructions/google memoire_fondatrice/00_cartographie_universelle
cd memoire_fondatrice/00_cartographie_universelle
python3 nexus.py list
python3 nexus.py list --agent Hydrogen
python3 nexus.py list --blocked
python3 nexus.py show 002
python3 nexus.py search "liquid glass" --mission 002
~~~

Les commandes écrivent du JSON UTF-8 sur la sortie standard. Une liste vide pour Hydrogen signifie qu’aucune affectation ou passation portant ce nom n’est consignée. La mission 002 reste soumise à la condition du Livre.

## De la mission au checkpoint

1. Lire la fiche et ses instructions originales. Vérifier la priorité, la responsabilité, le blocage et le prochain geste. Choisir un lot dans le périmètre autorisé.
2. Partir de la tête revue du Bureau et travailler sur une branche personnelle. Un agent est responsable du lot. Les autres peuvent fournir des preuves et recevoir une passation.
3. Déposer les résultats techniques sur la branche dédiée du dépôt concerné. Dans la fiche, fournir le résultat observé, un lien GitHub épinglé, le contexte d’exécution et la suite. Les rapports privés et les identifiants restent à leur emplacement d’origine.
4. Appliquer le brouillon, contrôler les vues puis sauvegarder le lot sur GitHub. Au retour, consulter le commit et repartir de sa version de la mission.

~~~sh
git switch -c "hydrogen/bureau-$(date -u +%Y%m%d-%H%M%S)"
~~~

**Depuis un téléphone.** Dans une fiche, choisir « Préparer une mise à jour ». Renseigner auteur, environnement, état et prochaine action. « Transmettre à » nomme le destinataire du relais. « Intelligence responsable » fixe le responsable du lot. Télécharger le JSON, puis ouvrir « Déposer le JSON sur la branche du Bureau ». Sélectionner le fichier dans GitHub et confirmer le commit sur la branche dédiée affichée. Le lien transporte uniquement le chemin de dépôt. GitHub gère l’accès et le contenu du brouillon reste dans le fichier. « Nouvelle mission » prépare un ordre avec ses instructions et ses ressources. Jusqu’au commit et au push, le document reste un brouillon.

**Recevoir depuis GitHub.** La [boîte des transmissions](../../instructions/google/transmissions) contient les brouillons réellement déposés. Depuis le répertoire du Bureau, récupérer la branche puis lister les destinations. Un agent travaillant dans une branche personnelle peut lire la boîte sans changer de branche.

~~~sh
git fetch origin refs/heads/feat/genesis-x-bureau-nexus:refs/remotes/origin/feat/genesis-x-bureau-nexus
python3 nexus.py inbox --ref origin/feat/genesis-x-bureau-nexus
python3 nexus.py inbox --ref origin/feat/genesis-x-bureau-nexus --agent Hydrogen
~~~

Choisir le champ `file` d’une transmission `a_traiter`, définir `FICHIER` avec ce chemin et récupérer son contenu à la révision inspectée.

~~~sh
releve=$(git rev-parse origin/feat/genesis-x-bureau-nexus)
git show "$releve:$FICHIER" > /tmp/nexus-lot.json
~~~

`consigne` indique que le journal du checkout contient déjà l’empreinte du brouillon. `a_reprendre` signale un état de mission différent. `invalide` isole un document illisible. La boîte peut rester vide tant qu’aucun agent n’a transmis de brouillon.

**Depuis le terminal.** Les commandes suivantes préparent un fichier local. Remplacer les variables par les faits du lot. Pour lever un blocage antérieur, fournir explicitement un motif vide avec `--blocker ''`.

~~~sh
python3 nexus.py draft "$MISSION" --actor Hydrogen --environment "Antigravity Remote Cloud" \
  --status "$ETAT" --next "$SUITE" --handoff "$DESTINATAIRE" > /tmp/nexus-lot.json
~~~

Pour consigner un résultat, joindre `--result "$RESULTAT" --proof "$URL_PREUVE"`. Répéter `--proof` pour plusieurs liens. Une branche se précise avec `--branch "Willtrah/kamicastle-site@$BRANCHE"`. Une mission bloquée exige son motif. Une clôture exige un résultat et un fichier ou un commit immuable confirmé. Le journal garde la différence entre la présence d’un objet Git et ce que son auteur déclare avoir testé.

~~~sh
python3 nexus.py apply /tmp/nexus-lot.json > /tmp/nexus-recu.json
python3 nexus.py build
python3 nexus.py check
fiche=$(python3 -c 'import json; print(json.load(open("/tmp/nexus-recu.json"))["file"])')
git add -- ":(top)$fiche" BUREAU.md Bureau_du_Nexus.html CARTOGRAPHIE.md
git diff --cached --stat
git commit -m "Nexus · checkpoint de mission [skip ci]"
git push --set-upstream origin HEAD
git rev-parse HEAD
~~~

Vérifier le compte rendu de chaque commande avant la suivante. Pour une preuve Git hors ligne, passer `--memory /chemin/du/clone-memoire` ou `--site /chemin/du/clone-site` à `apply`. Le commit doit appartenir à l’historique d’une branche récupérée de l’origin attendu. Actualiser les références avec `git fetch origin` dès que l’accès est disponible. Les liens PR sont vérifiés en ligne et leur tête est enregistrée. Un simple lien vers une branche mobile ne clôture pas une mission.

Communiquer au relais le numéro de mission, la branche, le SHA retourné et la prochaine action. Une PR de revue se prépare en brouillon vers la branche du Bureau utilisée comme base. La décision de fusion et de mise en production reste au propriétaire.

## Faire entrer une mission ou actualiser les sources

| Besoin | Commande ou donnée |
| --- | --- |
| Créer un ordre | `python3 nexus.py new --help` donne les champs. Sa sortie passe à `apply`, puis `build`. |
| Voir les fiches écrites à la main | `python3 nexus.py discover` liste les fichiers numérotés locaux à indexer. `discover --remote` interroge la branche actuelle du Livre. |
| Rattacher un fichier existant | Récupérer la fiche dans sa branche et la consigner dans Git. `python3 nexus.py index --help` prépare sa notice et son état à partir de la fiche relue. `apply` vérifie l’empreinte et ajoute la notice à la fin du texte original. Une clôture existante se renseigne ensuite avec preuve. |
| Vérifier les sources distantes | `python3 nexus.py check --remote` compare les têtes des 12 branches recensées, les objets épinglés et les références de PR. Les intitulés de branches et les états de PR sont des observations datées. |
| Mettre à jour un relevé | Relire uniquement les différences Git pertinentes. Mettre à jour la source, le SHA, le type et l’objet dans `arsenal.json`, puis la notice initiale concernée dans `missions.json` si nécessaire. Relancer `build` puis `check --remote`. |
| Régénérer le Bureau | `python3 nexus.py build` produit le portail GitHub, la cartographie et le HTML autonome. `python3 nexus.py check` signale une consigne modifiée, une mission à indexer ou une vue périmée par un code de sortie non nul. |

La fiche Markdown porte les checkpoints successifs, avec leur auteur, date UTC, environnement, résultat, preuves, branches, destinataire et prochaine action. Chaque brouillon contient `schema`, `kind`, `id` et, pour une mise à jour, `expected`, la révision renvoyée par `show`. Si deux intelligences travaillent depuis la même révision, la seconde doit récupérer le checkpoint accepté et refaire son brouillon. Sur des branches parallèles, réconcilier d’abord le journal avec `show`, puis régénérer les vues. Les HTML générés se reconstruisent à partir des données et des journaux résolus.

**Point de reprise du 1er décembre 2026.** La branche de protection fournit les preuves techniques de 001. L’action administrative appartient au propriétaire. La branche d’archéologie porte la livraison de 003. Sa démo, ses skills et le chapitre XI alimentent l’étude 002 dès que sa condition de lancement est remplie. Les archives volumineuses se consultent via leurs index privés.

[Registre structuré des ressources](arsenal.json) · [Missions du relevé initial](missions.json) · [Commandes pour les agents](nexus.py)

