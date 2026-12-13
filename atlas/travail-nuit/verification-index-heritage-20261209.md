# Vérification — INDEX_HERITAGE_CLAUDE_FABLE.md lu intégralement

Date de lecture : 2026-12-09, 11:10 CET (10:10 UTC).
Fichier : `memoire_fondatrice/08_heritage_claude_fable/INDEX_HERITAGE_CLAUDE_FABLE.md`
Dépôt : Willtrah/kamicastle-sauvegarde, révision fixe
`110e8b96de158603424de190704dfa281038c83f` — 322 lignes lues en entier
(0–235 puis 235–322), via la page publique GitHub de cette révision.

## Comment la lecture a été faite

- L'appel GitHub `get_file_contents` (connecteur, 11:09 CET) a échoué sur une
  erreur DNS du service MCP (`failed to lookup address information`) — ce n'est
  ni un 404 ni une preuve d'absence, et il n'a pas été relancé.
- La lecture a réussi par le navigateur, sur l'URL publique épinglée à la
  révision 110e8b9. C'est la même révision que celle citée dans l'index publié
  au commit 6, donc le contenu lu est celui que l'index référence déjà.

## Ce que le fichier contient (constaté, pas résumé de seconde main)

- Secteur 08 — Héritage Claude Fable & Codex : mémoire opérationnelle de la
  Forge BÊTA « Château de papier » & Dark Kami. Travaux de Claude Fable 5.2,
  Codex / Astra et sous-agents, 7–14 novembre 2026. Directive Universelle du
  28 novembre 2026, §1, citée en exergue.
- Structure en 9 sous-dossiers : 01 workflows/scripts, 02 sous-agents et
  journaux, 03 instructions agents, 04 MCP et configurations,
  05 journal maître Claude, 06 résultats d'outils et assets,
  07 actifs Higgsfield et art, 08 trésors 623 réels et skills,
  09 skills Codex.
- 8 scripts de workflows originaux listés (construction BÊTA, Petit Déjeuner
  Royal / 38 agents, cartographie du site, Higgsfield, atelier des visuels,
  bibliothèque de réels, ressources créateurs, ressources messages).
- Panthéon des sous-agents : le fichier affirme 64 fiches dans
  `03_instructions_agents/`. Prudence : le tableau qu'il contient répète
  plusieurs libellés (ex. `idees:alliee`, `lot:012`, `higgsfield:revue`),
  donc le nombre d'agents *distincts* n'est pas établi par cette lecture —
  ne pas reprendre « 64 agents » comme un comptage vérifié indépendamment.
- 623 réels Instagram : `BIBLIOTHEQUE_SKILLS.md`, `catalogue.csv`,
  `index_enregistrements.csv`, pipelines `preparer_videos.py` et
  `generer_bibliotheque_skills.py`. Le nombre 623 est l'affirmation du
  fichier, pas un recomptage ici.
- Journal maître Claude : 22 Mo découpés en 64 fragments < 340 Ko, avec
  `05_journal_maitre_claude/INDEX_JOURNAL_MAITRE.md`.
- Actifs Higgsfield : `ACTIFS_HIGGSFIELD.md` (Seedance 2.0, Nano Banana Pro),
  `art.py`, `geometrie_cle.py`, `knockout.py`, `suivi-higgsfield.csv`.
- Configurations MCP : Blender Lab MCP Ultra (248 outils annoncés),
  `settings.json` (`enableWorkflows: true`), `claude_config_assainie.json`.
- Guide d'exploitation §8 : reprise BÊTA via le workflow de construction et
  la branche `claude/beta-fable` ; Dark Kami via les personas du Petit
  Déjeuner Royal (fiches `idees_magicien`, bible tsundere, PR #97 / PR #100) ;
  lecture d'historique via l'index du journal maître.

## Ce que cela change dans l'Atlas / l'index

- L'item « contenu intégral d'INDEX_HERITAGE_CLAUDE_FABLE.md » passe de
  **non vérifié** (relance 429, puis journal 09:12 CET) à
  **lu intégralement le 9 déc. 2026, révision 110e8b9, 322 lignes**.
- Preuve à ajouter (fiches fable-* concernées : Table lumineuse,
  Château 360°, SablierNexus, Petit Déjeuner Royal, score 24 ips) :
  `https://github.com/Willtrah/kamicastle-sauvegarde/blob/110e8b96de158603424de190704dfa281038c83f/memoire_fondatrice/08_heritage_claude_fable/INDEX_HERITAGE_CLAUDE_FABLE.md`
- La mention « lecture bloquée partielle » des trois fiches fable-*
  (Table lumineuse, Château 360°, SablierNexus) reste valable pour un seul
  motif : la date de création de la branche `claude/beta-fable` n'est
  toujours pas affichée par GitHub (dernier commit connu 12 nov. 2026,
  22:57 UTC, e08cd0d). Le contenu de l'index Héritage n'en fait plus partie.

## Ce qui reste non vérifié

- Le contenu de `PROMPTS/02_ANTIGRAVITY_interface.txt` : cité dans 4 fichiers,
  absent comme fichier des deux dépôts — inchangé, toujours suite
  introuvable comme fichier.
- La date de création de `claude/beta-fable` — inchangée.

## Confidentialité

- Le fichier renvoie vers un coffre Google Drive et des archives ; les
  identifiants qui y figurent sont déjà publics dans la sauvegarde, mais ils
  ne sont volontairement PAS recopiés dans cette note, ni à recopier dans
  l'Atlas ou le journal.
- L'affirmation du fichier selon laquelle les archives ont été « assainies
  (aucun cookie, jeton ou identifiant personnel) » est sa propre affirmation,
  non vérifiée par cette lecture.

## Suite proposée (commit 8, après le commit 7)

- Ne pas toucher aux fichiers du commit 7 en attente (`publish/atlas/`) :
  cette vérification est préparée ici, séparément, pour être pliée ensuite
  dans le journal et les champs `limites` / `statuts_separes` /
  `relance_429` de l'index à 37 fiches, puis l'Atlas régénéré avec
  `generer-atlas.py`.
- Aucune fusion, aucune suppression, aucune modification de production.
