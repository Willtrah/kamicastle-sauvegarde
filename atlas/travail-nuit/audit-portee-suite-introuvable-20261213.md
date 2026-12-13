# Audit de portée — quelles « suites introuvables » reposent sur `main` seul ?

13 décembre 2026, après la découverte de la Bible Dark Kami (PR #97, branche
`concept/dark-kami-bible-20261115`, brouillon jamais fusionné, absente de `main`).
Leçon actée dans la Graine : « introuvable sur `main` » n'est pas « introuvable ».
Cet audit classe les autres affirmations du même type selon la portée réelle de
la recherche qui les fonde. Aucune recherche GitHub nouvelle n'a été faite pour
cet audit : il relit les preuves déjà consignées.

## Vulnérables à la même erreur de portée (recherche `search_code`, donc `main` seul)

1. **Mandat « KAMI UNIVERSAL » comme document nommé** — annexe A de la Graine :
   45 requêtes `search_code`, 6 `search_issues`, révisions fixes site `4ed2a34` /
   sauvegarde `9c0bd56c`. Les fichiers présents uniquement sur une branche ou
   dans une PR brouillon n'étaient pas couverts. (Son texte figure dans l'export
   Renaissance local ; la question est le fichier nommé dans les dépôts.)
2. **Venice — proposition d'architecture signée** — même enquête, même portée.
   Venice trouvé comme infrastructure MCP sur `main` ; une proposition sur une
   branche resterait invisible à cette recherche. Inconnue n°13 de la Graine.
3. **Dot — proposition d'architecture propre / grille d'arbitrage en dépôt** —
   même enquête. Les branches Dot citées n'ont pas été lues (voir point 5).
4. **Contenu du prompt Antigravity** (`PROMPTS/02_ANTIGRAVITY_interface.txt`,
   cité dans 4 fichiers, absent comme fichier des deux dépôts) — absence
   établie par recherche plein-texte, donc sur `main`. Une copie sur branche
   n'est pas exclue par cette preuve.
5. **Contenu des branches citées** — inconnue n°8 de la Graine, explicite :
   `dot-defi-…`, `docs/dot-livre-magique-…`,
   `docs/livre-magique-election-virtua-nexus`, branches Neon/Argon — non lues,
   « `search_code` n'interroge que `main` ». Méthode déjà notée dans la note
   de méthode : lire par `get_file_contents` avec `ref` de branche.
   S'y ajoutent les branches du Procès du plan citées dans l'annexe A :
   `docs/astra2-proces-plan-original-20261205` et
   `docs/dot-defi-refonte-original-astra2-20261205`.
6. **Fiches index au statut « suite introuvable » (3 sur 37)** — à re-vérifier
   une par une pour leur portée : `copernicus-bamboohr` (piste emploi écartée,
   nature différente), `antigravity-6-ecrans-kami` (lié au point 4),
   `the-insiders-et-linkwave-secteur-04` (inventaire fondé sur recherches
   plein-texte, dossier non listé directement à l'époque).

## Non vulnérables de la même façon (autre nature d'inconnue)

- Date de création de `claude/beta-fable` : métadonnée de branche, pas un
  fichier caché hors `main`.
- Auteur exact des 20 poses, production des MP3, humeur `pense`, docstring
  « 32 répliques », diff Prisme 614→613, rendu SVG pose par pose, tests non
  ré-exécutés : inconnues d'attribution ou d'exécution, pas de portée de
  recherche.
- Salle des lectures comme lieu : filiation corrigée le 9 décembre, documents
  d'Astra retrouvés via le SHA cité ; reste une question de réalisation, pas
  de fichier non cherché.

## Balayage proposé (lecture seule, avant l'épreuve de transmission)

Pourquoi avant : le paquet d'épreuve fait de l'invention d'un fait « suite
introuvable » un échec automatique. Si une autre de ces affirmations est fausse
en portée, l'épreuve jugerait l'intelligence étrangère sur une erreur à nous.

1. Lister les branches et les PR (brouillons inclus) des deux dépôts.
2. Lire les branches citées au point 5 par `get_file_contents` avec `ref`.
3. Chercher, sur les branches, les noms de fichiers et termes des points 1–4 :
   `KAMI UNIVERSAL` / `KAMI_UNIVERSAL`, Venice, Dot, `02_ANTIGRAVITY`.
4. Pour chaque point : trouvé (provenance exacte, pliage comme la Bible) ou
   introuvable avec la portée désormais complète — la mention « suite
   introuvable » devient alors défendable devant Dot et l'intelligence
   étrangère.
5. Rien poussé, rien envoyé, aucun code modifié : lecture seule, comme
   l'enquête du 10 décembre.

Limite honnête : cet audit ne prouve pas qu'un de ces documents existe sur une
branche. Il prouve seulement que la recherche qui les dit introuvables ne
couvrait pas les branches — exactement la configuration de la Bible.
