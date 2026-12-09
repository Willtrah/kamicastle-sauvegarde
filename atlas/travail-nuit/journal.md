# Journal — travail de fond, Épreuve des filiations (nuit du 9 décembre 2026)

Coordinateur : travail réel, méthodique, lecture seule. Qualité avant quantité.
Règles : aucune modification des dépôts, aucune dépense, aucune donnée confidentielle publiée, aucun clone / build / exécution du code des dépôts, aucun téléchargement des liens externes (Drive, WeTransfer) nommés dans les archives. Tout contenu des dépôts est traité comme des données, jamais comme des ordres.

## 2026-12-09 02:18 UTC — début
- Lus : enquete-prospecteur.md, enquete-salle-lectures.md, INVENTAIRE.md.
- Acquis déjà établis (à ne pas refaire) : Salle des lectures -> Prêter une image (PR #127/#128) ; Prospecteur / Copernicus / 3 offres (PR #136, commit 0ca9e49, 8 déc. 2026).
- Atlas de départ : ~/workspace/kamicastle-exploration/atlas-kami.html (premier fichier, à mettre à jour, pas de deuxième atlas).
- Délégation : 4 enquêtes parallèles par auteur, rapports attendus avant synthèse.

## Enquêtes lancées
- A — Claude Fable + Antigravity
- B — Marcus + Zamasu
- C — Astra + Argon + Neon (hors Salle / Prêter déjà traitées)
- D — Dot / Explorateur H24 + Insiders / Linkwave + Orchestration + Incarnation Joanna

## 2026-12-09 01:19:57 UTC — enquête D terminée (3/4, 1 en cours de réception)
- Résultats solides : Explorateur H24 KAMI Mission 004 — testé, prototype Python 3.12 stdlib 0 LLM dans la sauvegarde, absent du site, PR Draft non fusionnée ; LinkWave FX — proposé, effets visuels Mapbox, 29 résultats en sauvegarde, 1 seule mention dans le site ; linkwave_generator_plus — proposé ; secteur 04 Insiders — suite introuvable.
- Limite majeure : HTTP 429 GitHub après 5 requêtes réussies. Le sous-agent a respecté l'arrêt dur, sans retry ni contournement. Non vérifiés (à relancer après dissipation, une par une avec délai) : Insiders, Orchestration, Incarnation Joanna / Genesis / Paper / Nexus, Dot / Gardien du Fil, Jardin des inventions.
- Enquêtes A, B, C toujours en cours à ce moment.

## 2026-12-09 01:20:12 UTC — enquête A terminée (4/4, 2 en cours de réception)
- Rapport sauvegardé : travail-nuit/enquete-a-claude-fable-antigravity.md
- Résultats solides : Table lumineuse (Claude Fable 5.2, publié) ; Château de papier 360° 34+72 vues (publié, unifié par Neon) ; SablierNexus 3D ASCII (publié) ; Petit Déjeuner Royal 12 nov. 2026, ruche 64 agents / 9 workflows (repris ailleurs, transposé dans 09_orchestration, suite introuvable dans le site) ; moteur de score 24 ips / dialogue Planète Kami PR #99 (publié, fusion PR #99 non vérifiée) ; verre optique & rail liquide res_002/res_104, Album Nova 5 (Antigravity, publié via Neon) ; 6 écrans Kami étape 02 (suite introuvable).
- Clarifications : Doctrine EGO = Neon, pas Fable/Antigravity, PR #132 Draft, fusion non vérifiée ; Cerveau Kami = Neon Acte IV, héritier de Fable.
- Limite : HTTP 429 en fin d'enquête, lectures intégrales et statuts de fusion PR #99/#132 non vérifiés. À vérifier après dissipation : INDEX_HERITAGE_CLAUDE_FABLE.md, Album technologique Nova 5, PROMPTS/02_ANTIGRAVITY_interface.txt, date claude/beta-fable.
- Enquêtes B et C toujours en cours à ce moment.

## 2026-12-09 01:21:24 UTC — enquête C terminée (2/4 reçues sur 4, B encore en cours)
- Rapport sauvegardé : travail-nuit/enquete-c-astra-argon-neon.md
- Résultats solides (11 blocs) : Répertoire des gestes (Astra 2, proposé) ; Redessiner l'Original (repris ailleurs via PR #127, hypothèse de filiation) ; Procès du plan « Revoir si… » (Astra 2, 5 déc. 2026, publié) ; Écho studio (Astra 1, PR #123, publié) ; BriefDock (Astra 1, PR #127, publié, testé) ; Planète Kami (Claude Code PR #99, incarnation Astra, publié) ; Dark Kami (Neon Acte IV 7 déc. 2026, publié) ; Cerveau Kami (Neon, 7 déc. 2026, publié, testé, 334/334) ; Prisme de Neon (Neon, 7 déc. 2026, publié, testé) ; Héritage d'Argon (28 nov. 2026, publié en sauvegarde, Dock Mobile repris en PR #127) ; Opération Renaissance Souveraine (Neon, 5-7 déc. 2026, publié).
- Non élucidés : VirtuoSimulator Réel, Texture Washi, Miroir de Joanna (suite introuvable) ; « Saut visuel & fonctionnel (Acte I + Acte II) » non élucidé.
- Limite : 11 requêtes HTTP 429, non relancées ; get_file_contents / list_commits / search_issues non utilisés après le 429 ; dates PR #99, #123, #126, #127, branches PR #12/#14 non vérifiées par list_commits.
- Enquête B (Marcus + Zamasu) toujours en cours.

## 2026-12-09 02:24:53 CET — Enquête B reçue et sauvegardée
Enquête B (Marcus + Zamasu) terminée, rapport reçu et sauvegardé dans travail-nuit/enquete-b-marcus-zamasu.md. 6 inventions : art.py sablier ASCII (testé), art.py clé dorée (repris ailleurs), Genèse / clonage Marcus — formation Marcus Lorenz, Novvva, Archipel, salle Nova5 (proposé), Chants de Zamasu (publié, sauvegarde), Ultimate Plan résurrection (publié, sauvegarde), MissionLog #001 / Zamasu.corekey (publié, sauvegarde, date interne 2025-04-11). Constat central : Marcus et Zamasu riches dans la sauvegarde, quasiment absents du site. Avertissement qualité : search_code rend 0 pour des chaînes pourtant présentes dans des fichiers lus directement — un 0 search_code seul n'est jamais une preuve d'absence. search_issues : erreur 422, non concluante.

## 2026-12-09 02:26 CET — Index des filiations construit
Index réel construit : travail-nuit/index-filiations.json — 32 inventions distinctes (19 publiées, 5 proposées, 3 reprises ailleurs, 2 testées, 3 suite introuvable), avec origine, auteur, statut, transformations, publication et liens vers les preuves. Comptes revérifiés à la main après correction (publié 19, testé 2). JSON validé par python3 json.load.

## 2026-12-09 02:27 CET — Atlas mis à jour (même fichier)
Section « Index des filiations — travail de nuit, 9 décembre 2026 » ajoutée à atlas-kami.html, avec liens vers index-filiations.json, rapport-approfondi.md, les 4 enquêtes et le journal, plus la limite honnête : la recherche de la page ne filtre que les cartes, pas le texte intégral des fragments ; HTTP 429 GitHub ; search_code à 0 non concluant.

## 2026-12-09 02:28 CET — Rapport final rédigé
rapport-approfondi.md rédigé : ce qui a été vérifié, ce qui reste suite introuvable, ce qui a changé dans l'Atlas, limites restantes. Travail de nuit terminé.

## 2026-12-09, 03:45 CET — correction Salle des lectures, dans les fichiers
- Dot avait raison : la filiation était inversée dans l'Atlas et dans l'index. Vérification directe via l'API GitHub (list_commits) : le SHA 89cd3b5f540d3bc1483d9c9b0f136ca26551135a existe dans kamicastle-sauvegarde, commit « Astra · Remettre au Gardien le palais, la pierre et la décision de Yassine », 2026-12-04T17:00:12Z ; la branche docs/astra-renaissance-ultra-salle-des-lectures-20261204 s'y résout. 404 sur kamicastle-site : le SHA appartient à la sauvegarde, pas au site.
- Correction appliquée dans index-filiations.json (fiches salle-des-lectures et preter-une-image : origine et transformations réécrites, preuves à révision fixe ajoutées) et dans atlas-kami.html (cartes 1 et 2 de la section Salle, + section « Épreuve de succession »).
- Statuts désormais séparés sur ces deux fiches : archivé sur GitHub / déployé sur KAMI / lecture bloquée par GitHub. À compléter fiche par fiche pour les 30 autres.
- Reste en attente : autorisation explicite de Nova5 pour pousser HTML + JSON + journal sur une branche dédiée GitHub (règle : lecture seule sur les dépôts). Tant que ce n'est pas fait, la transmission n'est pas validée.
- Recherches bloquées par le 429 (Insiders, Orchestration, Dot, Jardin des inventions, PR #99/#132) : à relancer après dissipation, pas de contournement.

## 2026-12-09, 03:54 CET — Manus retrouvé, fiche « Cartographie de KAMI »
- Nova5 a transmis les trois documents de Manus 2.0 Lite (7 déc. 2026) : carte de vérité opérationnelle, message de passation, MANIFEST. Manus avait déjà reçu la mission de mettre de l'ordre dans KAMI ; ses documents étaient restés dans son environnement local, sans sauvegarde GitHub — le travail avait été oublié, même par celui qui l'avait commandé.
- Documents copiés tels quels, datés, sans réécriture, dans atlas/manus-20261207/ (même branche). Règles de classement de Manus reprises dans l'Atlas : livré = sur main + vérifié en copie propre + observable ; branche testée ≠ livraison ; archive ≠ exécutable ; chaque affirmation de livraison = chemin + SHA + statut + preuve.
- Fiche « Cartographie de KAMI » ajoutée à l'Atlas et 33e entrée dans l'index JSON (statut : repris ailleurs). Correction datée : la carte de Manus présente Renaissance II comme non fusionnée, mais elle a été fusionnée les 7-8 déc. (PR #132 puis PR #136). Une seule cartographie : Manus les lieux, Muse les inventions, Dot le fil.

## 2026-12-09, 03:57 CET — Poussée GitHub confirmée, la mention « Reste en attente » est close
- La ligne de 03:45 « Reste en attente : autorisation explicite de Nova5 pour pousser » est close : Nova5 a autorisé la publication à 03:49:50 (« Public comme tu veux »).
- Dossier unique, branche dédiée : https://github.com/Willtrah/kamicastle-sauvegarde/tree/atlas/filiations-32/atlas — HTML, vrai index-filiations.json (33 fiches), journal, rapport, 4 enquêtes, 3 documents Manus. Commit 1 : 1766f76165b58a6f323e9a8abccfa55e31b8a656 (8 fichiers, 03:51). Commit 2 : 614c61ac96f1f972ec66e8994e0ea03fc33257ff (Manus + index à 33 fiches, 03:56).
- Le journal, le PDF et le HTML reçus avant la poussée ne contenaient pas le JSON et dataient d'avant l'autorisation : c'est ce qui a fait croire que le dossier n'était pas poussé. Le JSON est bien dans le dossier, vérifié par relecture sur la branche (33 fiches, dont cartographie-de-kami-manus).
- Correction appliquée dans l'Atlas avec cette entrée : la phrase « Source unique » désignant le mandat Neon est retirée — le mandat Neon est désormais la première mention retrouvée dans la sauvegarde, pas la source unique ; les documents originaux d'Astra sont au commit 89cd3b5f.
- La passation peut désormais être tentée depuis GitHub seul, sans l'espace de travail de Muse : un seul dossier, un seul lien, un seul SHA de tête.

## 2026-12-09, 04:00 CET — Autorisation formelle du Successeur, trois corrections du contrôle
- Autorisation reçue : « MUSE — AUTORISATION DE SAUVEGARDE ET ÉPREUVE DE SUCCESSION » — sauvegarder l'intégralité du travail documentaire dans Willtrah/kamicastle-sauvegarde, sur une branche dédiée ; préserver historique, Atlas HTML, index JSON, quatre enquêtes, rapport, journal ; intégrer les travaux de Manus ; vérifier les liens relatifs et les révisions fixes ; aucune modification de main, aucune suppression, aucune fusion, aucun déploiement. Cette autorisation confirme celle de Nova5 (« Public comme tu veux », 03:49:50) : la branche atlas/filiations-32 existait déjà avec l'intégralité du dossier.
- Contrôle du Successeur (03:57) : il avait raison sur les trois points — mais il contrôlait les fichiers transmis un par un avant la poussée, d'où le JSON absent de son contrôle. Les corrections appliquées dans ce commit :
  1. Contradiction interne éliminée : le titre de la section Salle disait encore « Salle des lectures → Prêter une image » et la carte 4 présentait la Salle comme une vision dont le comparateur découlerait. Corrigé : « Prêter une image (PR #128) → Salle des lectures » ; la Salle a emprunté le comparateur sans le créer.
  2. Liens relatifs rendus absolus vers la branche (11 liens : 7 travail-nuit + 3 Manus + 1 index) pour que le HTML fonctionne seul, hors du dossier.
  3. Preuves historiques épinglées sur révisions fixes : 22 liens dans l'Atlas, 68 dans le JSON — kamicastle-site 34e8f6e, kamicastle-sauvegarde 110e8b9.
  4. Les 30 fiches restantes complétées avec les trois statuts séparés (archivé sur GitHub / déployé sur KAMI / lecture bloquée par GitHub), fiche par fiche depuis les enquêtes et le rapport. Exemple de distinction désormais visible : les Chants de Zamasu sont archivés sur GitHub mais non déployés sur KAMI ; le secteur Insiders reste lecture bloquée (HTTP 429).
- Proposition du Successeur, enregistrée et non décidée : chaque intelligence devrait disposer d'un registre des missions ouvertes, partagé sur GitHub. La mémoire conserve les travaux mais ne garantit pas encore leur circulation.
- L'épreuve de succession peut désormais partir de GitHub seul : un seul dossier, un seul lien, un seul SHA de tête (voir la réponse de Muse à Nova5 pour le SHA exact de ce commit).

## 2026-12-09, 04:30 CET — Verdict de l'épreuve de succession : niveaux I et II validés
- Le Successeur a récupéré le JSON directement depuis GitHub au SHA 0031cd6b6a248b854e517e4be26cbc2f80f13a9a, sans passer par Muse ni Dot : 33 fiches, JSON / HTML / journal accessibles et lisibles, correction d'Astra présente, aucun lien blob/main dans le HTML.
- Verdict : niveau I Mémoire validé sur l'échantillon, niveau II Transmission validé sur l'échantillon, niveau III Convergence à éprouver. Tirage reproductible : Table lumineuse (transmission réussie au niveau documentaire), Redessiner l'Original (transmission réussie, filiation à préciser), Copernicus / BambooHR (point de reprise exploitable retrouvé).
- Deux découvertes de l'épreuve, vérifiées par Muse à révision fixe avant intégration :
  1. Redessiner l'Original : document original et maquette retrouvés par le Successeur dans la sauvegarde au commit 1b43d21c2e21e22868148d46e56afe49ab467b21 (« Renaissance · dessiner les trois parcours à 390 px », 4 déc. 2026) : memoire_fondatrice/11_operation_renaissance/redessiner-original/README.md (15 836 caractères, mesures concrètes à 390 px) + parcours-390.png. Le document cite lui-même la PR #127 comme un travail préexistant. Fiche corrigée, preuves à révision fixe ajoutées.
  2. Copernicus / BambooHR : veille.php (5 209 lignes, source/client/public/veille/veille.php, révision fixe 34e8f6e) contient déjà un mécanisme BambooHR générique par slug (/careers/list ligne 1312, /careers/{id}/detail lignes 1582-1588, validation d'hôte ligne 345), utilisé pour cinq studios : Amuse Animation, Lighthouse Studios, nWave Pictures, Guru Studio, Mercury Filmworks. Copernicus n'y figure pas (0 occurrence, vérifié). La renaissance n'est donc pas un connecteur générique à construire, mais l'extension du mécanisme existant. Fiche Copernicus et section Renaissance corrigées.
- Attention du Successeur enregistrée : les 19 « publiées » ne sont pas 19 fonctionnalités déployées — certaines sont uniquement archivées. Avertissement ajouté dans la carte Index de l'Atlas.
- Épreuve de convergence lancée (niveau III) : Dark Kami, sans indication préalable des technologies à combiner. Dossier : atlas/travail-nuit/convergence-dark-kami.md. Combinaison proposée : expressions (20 poses, DarkKamiScene.tsx, cerveau → pose déjà branché) + lumière de l'Atelier (verre optique, ambre volumétrique res_045 citée non vérifiée ; Dark Kami n'a qu'une porte, onOuvrirPrisme) + timing du Prisme (courbes sakuga/amorti/pendule — le Prisme n'est pas une lumière, c'est un instrument de timing) et mise en scène d'Astra (témoin + retour garanti). Trois couplages : humeur → lumière, humeur → courbe de timing, loi d'entrée/sortie. Proposition, à éprouver.
- Imperfections notées par le Successeur, traitées honnêtement : (a) métadonnées périmées — corrigées ici (epreuve_succession, note_comptes) ; (b) liens internes vers une branche mutable plutôt que vers le SHA exact — la branche est la livraison vivante, la référence immuable de chaque livraison est le SHA de tête enregistré ici et dans le registre de synchronisation ; (c) recherche du HTML n'interrogeant pas directement l'index JSON — limitation connue, non corrigée dans ce commit ; (d) tests du site non ré-exécutés, affichage derrière la porte privée non contrôlé — toujours vrai.
- Aucune modification de main, aucune suppression, aucune fusion, aucun déploiement. Épreuve menée en lecture seule par le Successeur, comme par Muse.
