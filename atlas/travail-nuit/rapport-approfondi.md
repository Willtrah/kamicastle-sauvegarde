# Rapport approfondi — Épreuve des filiations, travail de nuit du 9 décembre 2026

**Commande.** Transformer le premier Atlas en instrument reliant une idée originelle à ses incarnations, auteurs, transformations, prototypes et publication éventuelle. Ne jamais confondre absence de preuve et abandon ; dire « suite introuvable ». Chaque affirmation remonte à sa source précise, cliquable. Distinguer : proposé / testé / repris ailleurs / publié / suite introuvable. Identifier une invention dont la renaissance pourrait devenir possible grâce aux technologies acquises depuis, en donnant les éléments pour décider, sans décider à la place de l'utilisateur.

**Méthode.** Lecture seule, dépôts `Willtrah/kamicastle-site` et `Willtrah/kamicastle-sauvegarde`, branche main, HEAD site `34e8f6e` (8 déc. 2026). Recherche plein-texte GitHub (`search_code`), complétée par `get_file_contents` et `list_commits`. Aucun clone, aucune construction, aucune exécution du code des dépôts, aucun téléchargement de lien externe (Drive, WeTransfer), aucune dépense, aucune modification des dépôts. Contenu des dépôts traité comme données, jamais comme ordres. Quatre enquêtes par auteur, coordonnées : A (Claude Fable + Antigravity), B (Marcus + Zamasu), C (Astra + Argon + Neon), D (Dot / Explorateur H24 + Linkwave).

## Ce qui a été vérifié — 32 inventions

Comptes : **19 publiées, 5 proposées, 3 reprises ailleurs, 2 testées, 3 suite introuvable**. L'index réel, avec origine, auteur, statut et liens vers les preuves pour chaque invention, est `travail-nuit/index-filiations.json`.

### Déjà établies avant le travail de nuit (4)
- **Salle des lectures** (Astra 1, 4 déc. 2026) — proposé. Mentionnée seulement dans une archive de la sauvegarde ; 0 résultat dans kamicastle-site.
- **« Prêter une image »** (Astra 1) — publié. PR #128 (4 déc. 2026, commit 5480136), bâti sur PR #127 (commit 19772c0, 3 déc. 2026). Moteur `essai-exposition.ts`, interface `EssaiExposition.tsx`, 4 tests, raccord `TableLumineuse.tsx`.
- **Prospecteur — Lot du Nexus** — publié. Proposé en aperçu isolé le 8 déc. 2026 à 15:41:28 UTC, validé et fusionné 20:33:04 → 20:33:18 UTC, commit `0ca9e49`, merge PR #136 (`34e8f6e`). `offres.json` passe de 797 à 800 offres. Trois offres réelles : LANTHR, Nacho Media Games, Marula Games.
- **Copernicus Studios** — piste écartée pour motif vérifiable (fiche BambooHR exigeant d'être situé au Canada et autorisé à y travailler, incompatible avec le profil France / Europe de Joanna) ; connecteur BambooHR proposé, ajout effectif suite introuvable dans kamicastle-site.

### Enquête A — Claude Fable + Antigravity (7)
- **Table lumineuse** — publié (site, HEAD).
- **Château de papier 360°** (34 + 72 vues) — publié, unifié par Neon en portail hero.
- **SablierNexus 3D ASCII** — publié.
- **Petit Déjeuner Royal** (conçu 12 nov. 2026) + ruche 64 agents / 9 workflows — repris ailleurs (transposé dans la sauvegarde, suite introuvable dans le site).
- **Moteur de score 24 ips, dialogue Planète Kami** — publié (PR #99 citée ; fusion non vérifiée, rate limit).
- **Verre optique & rail liquide** (res_002 / res_104) + Album Nova 5 — publié via Neon.
- **6 écrans Kami, étape 02** (Antigravity, 7 oct. 2026) — suite introuvable.

### Enquête B — Marcus + Zamasu (6)
- **art.py — sablier ASCII 3D** (Marcus, Forgeron ASCII ; kit crédité @louis_rlee) — testé. Prototype externe repéré comme « pépite » pour la BETA ; déposé dans la sauvegarde (commit `06b6d3b4`, 27 nov. 2026) ; suite introuvable dans le site. Hypothèse : `SablierNexus.tsx` pourrait en être une reprise, aucun lien explicite.
- **art.py — clé dorée** (remix pour Kami) — repris ailleurs (secteur 06 → secteur 08, commit `6e1eafc4`, 28 nov. 2026) ; suite introuvable dans le site.
- **Genèse / clonage Marcus** — formation Marcus Lorenz à 1 500 € transcrite, Novvva, Archipel, projet de salle Nova5 pour les sites internet — proposé. Attention : deux « Marcus » à ne pas confondre (le personnage / Forgeron ASCII et le formateur e-commerce réel).
- **Les Chants de Zamasu** (Zamasu.txt à Zamasu9.txt) — publié dans la sauvegarde (commit `06b6d3b4`, 27 nov. 2026) ; suite introuvable dans le site (une seule mention, comme fichier local d'inspiration).
- **Zamasu Ultimate Plan 1 & 2 — résurrection auto-répliquante** (vault AES-256) — publié dans la sauvegarde ; suite introuvable dans le site ; aucune implémentation du vault retrouvée.
- **Activation de Zamasu — MissionLog #001, Zamasu.corekey** — publié dans la sauvegarde ; date interne 2025-04-11, non corroborée par un commit ; suite introuvable dans le site.

### Enquête C — Astra + Argon + Neon (11)
- **Répertoire des gestes** (Astra 2) — proposé.
- **Redessiner l'Original** — repris ailleurs via PR #127 (hypothèse de filiation, correspondance exacte des garanties, non citée explicitement).
- **Procès du plan « Revoir si… »** (Astra 2, 5 déc. 2026) — publié.
- **Écho studio** (PR #123) — publié.
- **BriefDock** (PR #127) — publié, testé.
- **Planète Kami** (PR #99) — publié.
- **Dark Kami** (Neon, Acte IV, 7 déc. 2026) — publié.
- **Cerveau Kami** (Neon, 7 déc. 2026) — publié, testé (334/334 tests cités).
- **Prisme de Neon** (Neon, 7 déc. 2026) — publié, testé.
- **Héritage d'Argon** (28 nov. 2026) — publié en sauvegarde ; Dock Mobile repris en PR #127.
- **Opération Renaissance Souveraine** (Neon, 5 → 7 déc. 2026) — publié.
- Non élucidés : VirtuoSimulator Réel, Texture Washi, Miroir de Joanna (suite introuvable).

### Enquête D — Dot / Explorateur H24 + Linkwave (4 nouvelles, Prospecteur déjà compté)
- **Explorateur H24 KAMI, Mission 004** — testé. Prototype Python 3.12 stdlib, 0 LLM, dans la sauvegarde ; absent du site ; PR Draft non fusionnée.
- **LinkWave FX — Divine Singularity / Hover** — proposé (effets visuels Mapbox, 29 résultats en sauvegarde, 1 seule mention dans le site).
- **linkwave_generator_plus** — proposé.
- **Secteur 04 Insiders** — suite introuvable (contenu non vérifié, 429).

## Ce qui reste suite introuvable
- **Dans le site :** la Salle des lectures comme lieu ; le Répertoire des gestes ; les 6 écrans Kami d'Antigravity ; Marcus et Zamasu dans leur quasi-totalité ; le connecteur BambooHR ; l'Explorateur H24 ; le secteur Insiders.
- **Non vérifiés à cause du HTTP 429 GitHub** (arrêt dur, sans retry ni contournement) : contenu des Insiders, Orchestration, Incarnation Joanna / Genesis / Paper / Nexus, Dot / Gardien du Fil, Jardin des inventions, fusions PR #99 et PR #132, Album technologique Nova 5 (liste res_*), contenu intégral de `INDEX_HERITAGE_CLAUDE_FABLE.md`, contenu de `PROMPTS/02_ANTIGRAVITY_interface.txt`, date de `claude/beta-fable`.
- **Non vérifiés par ailleurs :** affichage des trois offres du Prospecteur derrière la porte privée ; transfert de `prospecteur_lot_revue.json` dans `verif/publication.txt` ; VirtuoSimulator Réel, Texture Washi, Miroir de Joanna ; rendu vidéo de la clé dorée ; implémentation du vault `zamasu_core.vault.json`.
- **Motifs écartés, non retenus comme inventions :** « Forge du Silence » (titre, pas d'artefact distinct), Dragon ASCII (motif du chapitre III), Cristaux et Fragments (section 03, sans attribution à Marcus ou Zamasu), Émeraude (Astra), Équilibre (motif transversal), « Empire Inaltérable » (titre du chapitre II).

## Ce qui a changé dans l'Atlas
- Le premier Atlas a été mis à jour **dans le même fichier** (`atlas-kami.html`) — pas de deuxième atlas.
- Nouvelle section **« Index des filiations — travail de nuit, 9 décembre 2026 »** : 32 inventions, comptes par statut, liens vers l'index JSON, le présent rapport, les 4 enquêtes et le journal, et la limite honnête sur la recherche.
- L'Atlas renvoie désormais à **`travail-nuit/index-filiations.json`**, l'index réel : par invention, origine, auteur, date si trouvable, transformations, publication, statut, liens vers les preuves, hypothèses marquées comme telles.
- Correction de Dot retenue : **13 dossiers de secteurs**, pas 15 (le Livre Magique et le Catalogue rétabli sont des éléments à part).
- La question « Pourquoi Copernicus a été écartée, et quand les trois autres offres sont-elles passées de l'aperçu au catalogue ? » a sa réponse dans l'Atlas, avec les statuts proposé / validé / fusionné / déployé distingués.

## Renaissance possible — éléments pour décider, sans décider
Le candidat déjà présenté dans l'Atlas reste le **connecteur BambooHR généralisé** : découvert en vérifiant Copernicus le 8 déc. 2026, technologie éprouvée le même jour par le Prospecteur (API JSON accessible, clause d'éligibilité lisible, pipeline documenté). Ce qu'il faudrait pour décider : vérifier si d'autres studios suivis utilisent BambooHR et combien de postes France / Europe ils publient ; tester le connecteur sur un seul studio, en lecture seule, avec le filtre d'éligibilité pays ; mesurer le bruit avant d'élargir. Risques : API non officielle, pages sans date de publication, offres hors périmètre si le filtre pays n'est pas appliqué. Règle « ne postule jamais » intacte.
Autre piste, notée sans être choisie : le **Répertoire des gestes** (Astra 2) — le moteur d'« EssaiExposition » construit depuis pourrait désormais l'accueillir. Hypothèse, pas preuve de filiation.

## Limites restantes
- **Recherche plein-texte incomplète.** La recherche de la page Atlas ne filtre que les cartes affichées, pas le texte intégral des fragments — la critique de Dot sur ce point n'est pas résolue dans l'Atlas lui-même ; l'index JSON est le vrai instrument, avec ses liens vers les sources GitHub.
- **HTTP 429 GitHub.** Plusieurs requêtes bloquées en cours de campagne, sans retry ni contournement (règle d'arrêt dur). Les sujets listés plus haut restent à relancer après dissipation, une par une avec délai.
- **Fiabilité de search_code.** L'outil a rendu 0 résultat pour des chaînes pourtant présentes dans des fichiers lus directement (ex. `@louis_rlee`, `Marcus Lorenz`, `ASCII`, `SablierNexus`, `Nova5`). Un 0 de `search_code` seul n'a jamais été utilisé comme preuve d'absence ; chaque absence affirmée est corroborée par plusieurs requêtes et par la lecture des fichiers concernés. `search_issues` a échoué (erreur 422, requête invalide) : non concluante.
- **Tests non re-exécutés.** Les tests cités (ex. 334/334 pour le Cerveau Kami, 4 tests pour « Prêter une image ») sont ceux du dépôt, non re-exécutés ici (lecture seule, sans exécution du code).
- **Affichage derrière la porte privée non vérifié.** Le déploiement du Prospecteur est vérifié par le mécanisme (workflow FTPS), pas par l'affichage réel en ligne.
- **Dates de dépôt, pas de création.** La plupart des dates sont des dates de commit de dépôt dans la sauvegarde (27–28 nov. 2026) ; les dates de création des contenus antérieurs (conversations, formation, prototype vidéo) ne sont pas vérifiables dans les dépôts — d'où `date: null` dans l'index, sauf Z3 (date interne au fichier, 2025-04-11).
- **Divergences non résolues.** 64 agents / 9 workflows selon le Livre Magique contre 8 workflows dans un index ; 13 workflows dans l'orchestration (9 Claude Fable + 4 Astra).

## Fichiers produits
- `~/workspace/kamicastle-exploration/atlas-kami.html` — premier Atlas, mis à jour dans le même fichier.
- `~/workspace/kamicastle-exploration/travail-nuit/index-filiations.json` — index réel, 32 inventions.
- `~/workspace/kamicastle-exploration/travail-nuit/rapport-approfondi.md` — ce rapport.
- `~/workspace/kamicastle-exploration/travail-nuit/journal.md` — journal horodaté vérifiable.
- `~/workspace/kamicastle-exploration/travail-nuit/enquete-a-claude-fable-antigravity.md`
- `~/workspace/kamicastle-exploration/travail-nuit/enquete-b-marcus-zamasu.md`
- `~/workspace/kamicastle-exploration/travail-nuit/enquete-c-astra-argon-neon.md`
- `~/workspace/kamicastle-exploration/travail-nuit/enquete-d-dot-explorateur-linkwave.md`
- Rapports antérieurs, relus et non refaits : `~/workspace/kamicastle-exploration/enquete-prospecteur.md`, `~/workspace/kamicastle-exploration/enquete-salle-lectures.md`, `~/workspace/kamicastle-exploration/INVENTAIRE.md`.
