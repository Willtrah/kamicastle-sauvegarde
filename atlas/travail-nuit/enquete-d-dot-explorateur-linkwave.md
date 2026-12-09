# Enquête D — DOT / Explorateur H24 + Insiders / Linkwave + Orchestration + Incarnation Joanna
Reçue 2026-12-09 01:19:57 UTC. Lecture seule, dépôts Willtrah/kamicastle-site et Willtrah/kamicastle-sauvegarde, main, HEAD site 34e8f6e (8 déc. 2026).

## Limite majeure
Après 5 requêtes search_code réussies, GitHub MCP a renvoyé HTTP 429 pour les 3 suivantes. Le sous-agent n'a pas réessayé, pas contourné, pas délégué — arrêt dur respecté. Les requêtes « Insiders », « Orchestration », « Incarnation Joanna », « Joanna Genesis », « Joanna Paper », « Joanna Nexus », « Jardin des inventions », « Dot », « Gardien du Fil » n'ont donc pas pu être effectuées : non vérifiées, pas des 0 résultat. À relancer après dissipation de la limite, une par une avec délai.

## 1. Explorateur H24 KAMI — Mission 004 — statut : testé
- Absent de kamicastle-site (0 résultat), présent uniquement en prototype dans kamicastle-sauvegarde.
- Origine : Chapitre XII du Livre Magique, Secteur 12 (Archéologie du Nexus). Principe : addition de capacités (APIs existantes + Explorateur autonome H24), jamais substitution.
- Prototype : 100 % Python 3.12 stdlib, 0 appel LLM, 0 token payant, cycle ~72-102 s, 23,37 Mo tracemalloc, ~61,5 Mo RSS OS. Découverte autonome sans LLM sur 14 hubs européens et 12 familles ATS + scoring déterministe profil Joanna sur 100 pts (0 PII, 0 token).
- Filiation : branche de revue google/mission-004-explorateur-h24, issue de feat/genesis-x-bureau-nexus, PR en mode Draft, zéro fusion ni déploiement automatique, zéro modification de kamicastle-site/main ni du catalogue 833. Tableau cité : commit 839442d803e64d02da106487e627f8962c3b0cc9 et « PR #4 google/mission-004-explorateur-h24 » — dépôt de cette PR non précisé dans le fragment, donc non affirmé au-delà du fichier qui le cite.
- Tests : tests unitaires hors-ligne (tests/test_explorateur.py).
- Auteur / date : non indiqués dans les fragments consultés.
- Preuves : kamicastle-sauvegarde, memoire_fondatrice/15_explorateur_h24_kami/README.md, explorateur.py, agent_h24.py, tests/test_explorateur.py, ops/explorateur-h24.yml ; mention dans 11_heritage_argon/PROMPT_NEON_REFONTE_CARTE_BLANCHE_EGO.md.
- Hypothèses : successeur / automatisation amont du Prospecteur manuel — aucune source ne l'affirme explicitement, à vérifier ; PR #4 appartiendrait à kamicastle-sauvegarde — non confirmé.

## 2. LinkWave FX — Divine Singularity / Hover — statut : proposé
- Pas un collecteur d'offres dans les sources consultées : pages HTML d'effets visuels (carte Mapbox, étoiles, Divine Singularity, Galaxy Mode, Hover FX), plusieurs versions.
- Origine : dossier d'inspiration visuelle cité dans kamicastle-site, source/docs/CLAUDE_SONNET_HANDOFF.md mentionne LinkWave_Singularity_DARKFIX.html parmi fichiers d'inspiration, chemins locaux C:\Users\jawad\... — seule occurrence de « Linkwave » dans le site (1 résultat).
- Filiations (sauvegarde, 29 résultats) : LinkWave_Singularity.html, V1.3, V∞ , DARKFIX, linkwave-hover.html, DARK linkwave-hover.html, linkwave_3d_style_base.json (LinkWave 3D Style, Mapbox, mapbox://mapbox.mapbox-streets-v8).
- Statut : proposé — fichiers conservés dans memoire_fondatrice/04_the_insiders_et_linkwave/ ; aucune preuve consultée d'intégration / publication dans kamicastle-site au-delà de la mention dans le handoff.
- Auteur / date : non indiqués.

## 3. linkwave_generator_plus — statut : proposé
- Script Python avec minuteur de 5 minutes et prompts de génération d'images (« Incantations LinkWave »), plus lanceur .bat.txt. Même dossier de sauvegarde.
- Aucune preuve consultée d'exécution, de publication ou d'intégration au site.
- Hypothèse : outil d'aide à la génération d'images de personnages pour l'univers LinkWave / Insiders — lien avec « The Insiders » établi seulement par le nom du dossier parent, pas par le contenu du script.

## 4. The Insiders et Linkwave — secteur 04 — statut : suite introuvable
- Dossier memoire_fondatrice/04_the_insiders_et_linkwave/ existe en sauvegarde ; INDEX_INTELLIGENCES.md le décrit : « §4. 04_the_insiders_et_linkwave — La Cité Dorée et les Réseaux. L'univers cyber-financier, interfaces néons et architecture des flux. »
- Recherche « Insiders » bloquée par le 429 avant résultat : contenu propre aux « Insiders » non vérifié.

## 5. Prospecteur — rappel, non refait
- prospecteur_lot_revue.json existe bien dans kamicastle-site au HEAD 34e8f6e (3 fichiers pour « Prospecteur », dont App.tsx « Lot Prospecteur du Nexus · 3 offres publiées »). Détail PR #136 repris tel que fourni, non re-vérifié ici au-delà de l'existence du fichier.

## 6. Non vérifiés
- Orchestration, Incarnation Joanna / Joanna Genesis / Paper / Nexus / 4 dimensions, Dot / Gardien du Fil, Jardin des inventions : recherches non effectuées (429). Aucun bloc JSON honnête possible. Dot n'est ni confirmé ni infirmé comme auteur de code.

## Recherches effectuées
1. "Explorateur H24" repo:Willtrah/kamicastle-site — 0 résultat
2. "Explorateur H24" repo:Willtrah/kamicastle-sauvegarde — 6 fichiers (README, agent_h24.py, explorateur.py, ops/explorateur-h24.yml, tests/test_explorateur.py, + mention dans PROMPT_NEON_REFONTE_CARTE_BLANCHE_EGO.md) ; ref 110e8b96de158603424de190704dfa281038c83f
3. "Prospecteur" repo:Willtrah/kamicastle-site — 3 fichiers (prospecteur_lot_revue.json, App.tsx, chambre-verre-carbon.css) ; ref 34e8f6e66b8485ce1d3475be474fb1aa47f0b794
4. "Linkwave" repo:Willtrah/kamicastle-site — 1 fichier (CLAUDE_SONNET_HANDOFF.md)
5. "Linkwave" repo:Willtrah/kamicastle-sauvegarde — 29 résultats, dossier 04_the_insiders_et_linkwave/ + INDEX_INTELLIGENCES.md
6. "Insiders" repo:Willtrah/kamicastle-site — bloquée HTTP 429
7. "Orchestration" repo:Willtrah/kamicastle-site — bloquée HTTP 429
8. "Incarnation Joanna" repo:Willtrah/kamicastle-site — bloquée HTTP 429
9-13. "Joanna Genesis", "Joanna Paper", "Joanna Nexus", "Jardin des inventions", "Dot", "Gardien du Fil" — non effectuées (arrêt après 429, sans retry ni contournement)
