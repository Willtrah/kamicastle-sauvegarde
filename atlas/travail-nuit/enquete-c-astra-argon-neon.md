# Enquête C — ASTRA + ARGON + NEON
Reçue 2026-12-09 01:21:24 UTC. Lecture seule, recherche plein-texte GitHub uniquement, main, HEAD 34e8f6e (8 déc. 2026). Salle des lectures -> Prêter une image non refaite.

Repères d'identité : Astra = GPT-6 Astra (passation design 24 oct. 2026, rédigée par Claude Opus 5.5) ; Astra 1 = design/Écho studio/BriefDock, Astra 2 = « Procès du plan » ; Argon = « Sentinel / Multi-Agents » ; Neon = Gemini 4 Neon, « Audio-Visuel / VFX » (rôles dans FEUILLE_DE_ROUTE_ASTRA.md).

## 1. Répertoire des gestes — Astra 2 — proposé
- Origine : plan d'architecture d'Opération Renaissance, PR #14 (origin/docs/astra-renaissance-repertoire-des-gestes, commit 4e768bf). Définition : détacher un choix de métier précis d'un plan collectif retiré de la démo (ex. flexion du genou) pour le rejouer et le transposer dans une étude indépendante signée.
- Transformations : Salle des lectures (Astra 1, 89cd3b5, 4 déc. 2026) comme cadre d'épreuve ; PR #14 formalise le geste détaché ; cité comme carte à consulter dans le prompt Neon du 5 déc. 2026 ; aucun fichier d'implémentation localisé au HEAD du site.
- Publication : aucune, PR/branch de documentation uniquement.
- Hypothèses : date estimée entre 4 et 5 déc. 2026 d'après le contexte, non établie ; dépôt des PR #12/#14 non établi avec certitude (source les liste sous un intitulé renvoyant à kamicastle-sauvegarde) ; reprise par Neon non établie.

## 2. Redessiner l'Original — auteur non précisé (Opération Renaissance) — repris ailleurs
- Origine : PR #12 (origin/docs/renaissance-redessiner-original, commit 1b43d21) : continuité Offres ↔ Atelier, mobile 390 px, « 0 perte du trait en 06 ».
- Transformations : contrat d'atelier Codex (codex/renaissance-ii-contrat-atelier-20261202, ab043ca) ; PR #126 socle Codex/Dot du Fil de carrière (contrat v1 du brief, 264c4c89) ; PR #127 raccord Antigravity fiche -> Atelier (EchoStudioPanneau.tsx, BriefDock.tsx, 19772c0) ; MANIFEST décrit ce raccord comme « reprise après rechargement, dessin intact, retour fiche ou #offres », recouvrant mot pour mot la garantie de PR #12 ; suppression des détours mobile (titre à 390 px au lieu de 902 px).
- Publication : pas de fusion propre de PR #12 identifiée ; exigence matérialisée dans le site via PR #127.
- Hypothèse : filiation PR #12 -> PR #127 inférée de la correspondance exacte des garanties, non citée explicitement ; dépôt de PR #12 incertain.

## 3. Procès du plan — moteur « Revoir si… » — Astra 2 — 5 déc. 2026 — publié
- Origine : branches origin/docs/astra2-proces-plan-original-20261205 (ead8b62) et origin/docs/dot-defi-refonte-original-astra2-20261205 (c4c6b65) : « Le Procès du plan — "Revoir si…" (4 lieux, la décision laissée en suspens) ».
- Transformations : débat Astra 2 / Dot ; JOURNAL attribue à Astra 2 le moteur « Revoir si… » de décision en suspens sans alerte ; implémentation client/src/renaissance/RevoirSiPanneau.tsx au HEAD ; couverture par neon-refonte.test.tsx ; intégration dans la refonte Neon Acte IV (7 déc. 2026).
- Publication : fichiers au HEAD 34e8f6e ; recette Playwright Acte IV ok: true.

## 4. Écho studio — Astra 1 — publié
- Origine : PR #123 (feat/renaissance-kami-original, 143cdf4c633a3e290ffff1f08450339f46422c1b), « Phase 1 Renaissance : Écho Studio, VirtuoSimulator Réel, Texture Washi et Miroir de Joanna ».
- Transformations : PR #123 pose Écho Studio ; socle PR #126 Codex/Dot, contrat v1 du brief (264c4c89) ; raccord PR #127 Antigravity, EchoStudioPanneau.tsx sur les fiches (19772c0) ; identité studio sourcée par alias (studio-sources.ts, source publique vs hypothèse pédagogique) ; tiroir dépliable sur chaque carte d'offre et dans #offre/<id>, boutons conservés à l'identique.
- Publication : PR #123 puis PR #127 ; fichiers au HEAD 34e8f6e (EchoStudioPanneau.tsx, FicheOffre.tsx) ; tests shared/studios-adn.test.ts, shared/renaissance/brief-offre.test.ts et recette visuelle Playwright sur fixtures fictives.
- Hypothèse : date de PR #123 estimée fin nov. / début déc. 2026 (antérieure à PR #126), non établie.

## 5. BriefDock — Astra 1 (raccord Antigravity sur socle Codex/Dot) — publié, testé
- Origine : PR #127 (feat/renaissance-ii-fil-carriere-parcours, 19772c0a16eb8c94cfbe245a50fe1dcbb8e92c93).
- Transformations : socle PR #126 Codex/Dot, contrat de session R0 kami-fil-carriere-v1:<id> (264c4c89) ; PR #127 ajoute BriefDock.tsx (+ CSS) et EchoStudioPanneau.tsx ; bandeau de brief pliable au-dessus de Table lumineuse et Pose clé (#atelier/table?session=<id>, #atelier/pose-cle?session=<id>), progression persistée au rechargement, erreurs R0 gérées (ecriture-impossible, revision-obsolete), retour via lienOffre(brief) ou #offres ; spec Dock Mobile 390 px (Washi indigo, Liquid Glass, trait doré, capsule + Annonce, 0 recouvrement du brief) issue de l'archive Compte 2 / héritage Argon ; JOURNAL attribue explicitement BriefDock à Astra 1.
- Publication : fichiers au HEAD 34e8f6e (BriefDock.tsx, BriefDock.test.tsx) ; recette visuelle Playwright.

## 6. Planète Kami — Claude Code (PR #99) ; incarnation vocale par Astra — publié
- Origine : PR #99 (feat/planete-kami-voix-vivante-phase1, c381f48bd2f62bc06e519cb5e1361804e93e49ce) : dialogue contextuel, recherche d'offres par Kami, critères lisibles, carnet de préférences (PLANETE_KAMI_PHASE1.md).
- Transformations : shared/dialogue-planete.ts (Claude / Claude Fable 5.2) ; skill Astra kami_astra_voix_emotions (voix, émotions, mémoire locale) ; workflow Astra WF-13 Incarnation Duale Planète Kami & Dark Kami, source PR_119_source/porte/chambre-emeraude.html ; shared/parole-kami.ts (40 répliques MP3 fixes + réponses dynamiques) ; Neon Acte IV : Cerveau Kami remplace les réponses figées.
- Publication : PR #99 ; fichiers au HEAD 34e8f6e (PlaneteKami.tsx, parole-kami.ts).

## 7. Dark Kami — Neon (Acte IV, 7 déc. 2026) ; antécédents Astra et Claude Code — publié
- Origine : figure ancienne — FEUILLE_DE_ROUTE_ASTRA.md vise déjà « KAMI BÊTA et Dark Kami » à 60 FPS ; canon DARK_KAMI_BIBLE.md + CARNET_DU_PROPRIETAIRE.md.
- Transformations : workflow Astra WF-13 Incarnation Duale, source PR_119_source/porte/chambre-emeraude.html ; skill Astra kami_astra_voix_emotions ; mandat Nova 5 du 7 déc. 2026 : intégrer Dark Kami comme 6e dimension et alter ego autonome fidèle à la Bible et au Carnet ; scène autonome DarkKamiScene.tsx + dark-kami.css (obsidienne #090714, or d'éclipse, cobalt #38BDF8 ; Porte Interdite, Casse-Planètes, Crayon CV, Auto Defense 3 voies, Chakra, Rose Intégral) ; portail des dimensions (PortailDimensions.tsx) et bascule Super Kami ↔ Dark Kami dans Assistante.tsx.
- Publication : fichiers au HEAD 34e8f6e ; recette Playwright Acte IV ok: true (dkCount: 1, dimensionShortcutCount: 6).
- Hypothèse : date de création originelle de Dark Kami (avant Acte IV) non établie.

## 8. Cerveau Kami (« Cerveau Zéro-Pavé ») — Neon — 7 déc. 2026 — publié, testé
- Origine : Opération Renaissance Souveraine, Acte IV, mandat Nova 5 : éradiquer le comportement « même pavé » de l'IA Kami.
- Transformations : moteur conversationnel local non répétitif shared/renaissance/cerveau-kami.ts, mémoire des réponses récentes ; partagé par Planète Kami, Dark Kami, « Demander à Kami » (RechercheKamiBarre.tsx) et Super Kami ; ancrage offres réelles, salaires publiés (salaires.ts), ADN studios sourcés (studio-sources.ts), CV réel de Joanna (profil-joanna.ts), conseils Harmony du CARNET_DU_PROPRIETAIRE.md ; branchement Assistante.tsx (suppression captures regex parasites, bascule Super Kami ↔ Dark Kami) ; remplace les réponses figées.
- Publication : fichier au HEAD 34e8f6e ; npm run check 0 erreur, vitest 41 fichiers, 334/334 tests ; recette Playwright ok: true, pageErrors: [].

## 9. Prisme de Neon (« Le Prisme d'Atelier ») — Neon — 7 déc. 2026 — publié, testé
- Origine : Signature de Neon, mandat Nova 5 du 7 déc. 2026 (Acte IV) ; carte blanche à Gemini 4 Neon du 5 déc. 2026.
- Transformations : Acte III « 180p → 8K » (neon-refonte.css, souveraineté 8K, 5 dimensions + papier Washi clair, doctrine EGO TOP 1) ; Acte IV : signature « Le Prisme de Neon · Banc-Titre 24 ips & Calque Lumineux (I19) » ; implémentation PrismeNeonSignature.tsx + prisme-neon.css (Calque Lumineux, Chrono 24 ips, Radar Carrière Live cliquable, 6 dimensions) ; ouverture depuis App.tsx (tiroir prisme, #prisme-neon) ; dimension Dark Kami / Éclipse d'Obsidienne canonique (#05050C / #38BDF8 / #F2D59B) dans neon-refonte.css.
- Publication : fichiers au HEAD 34e8f6e ; tests neon-refonte.test.tsx ; recette Playwright ok: true.
- Hypothèse : date de l'Acte III non établie.

## 10. Héritage d'Argon (Secteur 11) — Argon — 28 nov. 2026 — publié (sauvegarde ; partiellement repris ailleurs)
- Origine : mission « ARGON — LE DERNIER HÉRITAGE » : extraction massive de savoir-faire des 623 Reels (secteur 07) et des 105 vidéos originales (« Mon univers. »). Directive du propriétaire à Argon (28 nov. 2026) : « Ton héritage ne doit pas être une collection de souvenirs, mais une collection de compétences vivantes. »
- Transformations : Coffre des 105 vidéos télémétré (814 Mo ; TELEMETRIE_MULTIMODALE_105_VIDEOS.json, 7 planches temporelles, 105 strips) ; Bibliothèque des 623 Reels consolidée (BASE_623_REELS_PEPITES_ET_OUTILS.json, synthèse 753 lignes : 193 pépites, 150 moments visuels, 128 ressources réservées, 255 outils en 12 lots) ; scripts VM sauvegardés (gen_corpus_623.py, extract_telemetry_105.py) et fiche 2lazzzy/jujutsukaisen (particules GPU 360k + MediaPipe local, code MIT) ; spec Dock Mobile 390 px validée et reprise dans PR #127 ; plan de suite du 5 déc. 2026 : traitement vidéo massif mis en pause le temps de la refonte Neon, reprise tracée pour Carbon, Neon, Argon ou Hydrogen — prompt Neon carte blanche construit sur ce patrimoine (72 agents & 13 workflows secteur 09, Charte Avatar Joanna 4 Dimensions secteur 10).
- Publication : memoire_fondatrice/11_heritage_argon/ dans kamicastle-sauvegarde (main, commits aea3711, 941e27e cités) ; REPRISE_ARGON_COMPTE_2.md et HISTORIQUE_MISSION_ARGON.md ; spec Dock Mobile reprise dans kamicastle-site PR #127.
- Constat sourcé : arborescence 00_INDEX…10_PASSATION_UNIVERSELLE partiellement remplie (seuls 00 et 01 contiennent des fichiers, plus scripts/).

## 11. Opération Renaissance Souveraine (Neon) — Neon (Gemini 4 Neon) — 5 déc. 2026 -> 7 déc. 2026 — publié
- Origine : mandat du propriétaire du 5 déc. 2026 — analyse exhaustive des cartes GitHub, définition documentée de l'EGO, prompt de transmission donnant « carte blanche totale » à Gemini 4 Neon (PROMPT_NEON_REFONTE_CARTE_BLANCHE_EGO.md).
- Transformations : synthèse du patrimoine GitHub en secteurs 01-12 ; Acte III « 180p → 8K » ; Acte IV « Dark Kami, Cerveau Zéro-Pavé, Fluidité Redmi Note 11 & Le Prisme de Neon » (7 déc. 2026) ; absorption des archives fondatrices et fluidité Redmi Note 11 (Snapdragon 680 / Adreno 610) ; portail château Neon.
- Publication : neon-refonte.css, prisme-neon.css, dark-kami.css, PortailChateauNeon.tsx, DarkKamiScene.tsx, PrismeNeonSignature.tsx, cerveau-kami.ts au HEAD 34e8f6e ; check 0 erreur, vitest 334/334, recette Playwright ok: true, captures docs/captures/neon-refonte/.
- Hypothèse : date de l'Acte III non établie.

## Mentions non élucidées
- VirtuoSimulator Réel, Texture Washi, Miroir de Joanna : connus uniquement par une seule ligne du tableau PR du prompt Neon (« PR #123 : Phase 1 Renaissance : Écho Studio, VirtuoSimulator Réel, Texture Washi et Miroir de Joanna »). Aucun fichier localisé. Statut : suite introuvable.
- « Saut visuel & fonctionnel (Acte I + Acte II) » : titre de section du JOURNAL sans contenu récupéré dans les fragments ; non élucidé.
- Astra (passation design, 24 oct. 2026) : PASSATION_DESIGN_ASTRA.md (Claude Opus 5.5, « refaire et parfaire le design de Kami, en immersion, vidéo Higgsfield ») et PASSATION_COMPTES_ASTRA.md sont des documents de mission, pas des inventions publiées.

## Recherches effectuées
Astra site 37 (30 affichés), sauvegarde 144 (30 affichés) ; Répertoire des gestes site 0, sauvegarde 1 ; Redessiner l'Original site 0, sauvegarde 1 ; Argon site 2, sauvegarde 23 ; Neon site 13, sauvegarde 34 (30 affichés) ; Dark Kami site 64 (30 affichés), sauvegarde en erreur 429 ; BriefDock site 5, sauvegarde 2 ; Cerveau Kami, Planète Kami, Prisme, Renaissance, Écho studio : requêtes en erreur 429 dans les deux dépôts. Limite : 11 requêtes échouées HTTP 429, non relancées. Inventions correspondantes documentées à partir des fragments obtenus via requêtes ayant abouti, lacunes marquées. get_file_contents, list_commits, search_issues non utilisés (arrêt après 429). Dates PR #99, #123, #126, #127 et branches PR #12/#14 non vérifiées par list_commits : null dans les JSON, sauf 5 déc. 2026 (branches datées) et 7 déc. 2026 (JOURNAL/MANIFEST).
