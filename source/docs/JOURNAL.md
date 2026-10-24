# JOURNAL DE PASSATION

## 2026-10-17 — Codex — JOA-012 / RELAIS 1 terminé
- Commit fonctionnel : `cf9b776` — dopesheet 24 i/s, compteurs analogiques et ouverture de feuille.
- Fichiers : `Constellation.tsx` (CompteurStudio, horloge finie 900 ms, valeurs accessibles stables, focus modal/Échap/restitution, indices des 24 cases) ; `constellation.css` (24 délais de 41,667 ms, impulsions 166,667 ms en steps, voile et feuille 220 ms, reduced-motion).
- Contrôles : TypeScript 0 erreur ; Vitest 37/37 ; build double entrée réussi. Constellation JS 5,80 Ko gzip ; CSS 3,37 Ko gzip, hors chunk partagé.
- Recette `scripts/recette-motion-studio.mjs` : 4 scénarios Chrome (390×844 / 1440×900 × normal / réduit), 8 captures ; départ zéro, paliers et cibles exactes ; 24 délais distincts ; aucune animation permanente ; focus/Échap/restitution validés ; zéro erreur JS. Preuves : `SITE_JOANNA/06_CONTROLES/JOA_012_RELAIS_1`.
- Test du miroir : rotation, rebond et halo supplémentaire écartés ; score statique préservé sous le passage blanc de la réglette.
- La demande RELAIS 1 autorise explicitement la micro-animation des cartes, exception au guide historique. Dashboard sombre hérité conservé ; aucun thème clair ajouté.
- Limites héritées : avatar tiers ui-avatars.com bloqué pendant la recette ; polices partiellement en repli système ; petits textes et contrastes Studio à auditer. JOA-009 portait sur l’ancienne version astrale. Lighthouse, contraste global, CLS et Safari non remesurés.
- Astra : voir journal commun et BANQUE_CHARGE_ELITE ; réserver la suite avant écriture. Aucun fichier V3, scoring ou donnée modifié.

Chaque agent ajoute une entrée **à la fin** de ce fichier, sans effacer les précédentes.

Modèle :
```
## Étape 0X — <titre> — <date heure>
- Agent / modèle : Codex GPT-6 Astra High | Antigravity Claude Opus 5.5 …
- Statut : EN COURS | TERMINÉ | BLOQUÉ
- Fait :
- Fichiers principaux :
- Tests lancés + résultat :
- Reste à faire / risques :
- Commit :
```

## Étape 00 — Kit initial — 5 octobre 2026
- Agent / modèle : Manus (conseil)
- Statut : TERMINÉ
- Fait : règles communes (AGENTS.md), spécification (docs/MISSION.md), sources (docs/SOURCES.md), modèle de profil, prompts numérotés (PROMPTS/), copie en lecture seule du site Sofiene Job (reference/sofiene-job).
- Reste à faire : remplir profil/joanna_profil.yaml avec le vrai CV de Joanna ; lancer PROMPTS/01.

## Étape 00 bis — Direction artistique « Kami » — 7 octobre 2026
- Agent / modèle : Manus (conseil, design)
- Statut : TERMINÉ
- Fait : direction artistique complète (docs/DIRECTION_ARTISTIQUE.md) ; planche de style interactive (design/planche-kami.html) avec la signature en papier découpé à 12 i/s, les calques, les panneaux de layout, le cercle rouge des poses clés et la Salle noire ; captures (design/captures/planche/) ; compétence de projet kami-direction-artistique et compétence officielle frontend-design dans .agents/skills/ ; registre docs/SKILLS_EXTERNES.md ; profil pré-rempli depuis le CV ; prompts 01, 02 et 04 révisés ; nouveau prompt 02b pour les compétences Instagram ; MANIFEST.md.
- Contrôles réalisés sur la planche : aucun débordement à 390 px ; toutes les cibles tactiles ≥ 44 px ; contrastes AA dans les deux thèmes (texte 14 à 15:1, gris secondaire ≥ 6,1:1, rouge clé ≥ 5,5:1) ; mouvement réduit = état final.
- Reste à faire : faire confirmer par Joanna le nom « Kami » et la phrase de pied de page ; lancer PROMPTS/01 (Codex).
- Commit : aucun (Git sera initialisé par Codex à l’étape 01).

## Étape 00 ter — Recadrage produit — 7 octobre 2026
- Agent / modèle : Manus (conseil)
- Statut : TERMINÉ
- Fait : retrait de la dédicace « Pensé pour Joanna par Sofiene » et de la tonalité personnelle ; priorité explicite aux offres, aux filtres, aux contacts publiés et au score expliqué. Maquette conservée mais compactée sur mobile, avec accès direct aux offres et données de démonstration signalées.
- Fichiers principaux : AGENTS.md, docs/DIRECTION_ARTISTIQUE.md, PLAN_DE_MISSION.md, PROMPTS/02_ANTIGRAVITY_interface.txt, design/planche-kami.html, MANIFEST.md.
- Reste à faire : Codex commence l’étape 01 ; la maquette ne représente pas encore le site fonctionnel.

## Étape 00 quater — Conservation des deux versions et passation — 7 octobre 2026
- Agent / modèle : Manus (conseil)
- Statut : TERMINÉ
- Fait : V1 sauvegardée sous design/versions/v1-originale/ avec captures et kit ZIP historique dans archives/ ; V2 emploi figée sous design/versions/v2-emploi/, la maquette active reste design/planche-kami.html. Règles et prompt Antigravity mis à jour pour interdire de reprendre les anciennes dédicaces. Messages exacts, ordre et modes des agents consignés dans docs/PASSATION_CODEX_ANTIGRAVITY.md.
- Fichiers principaux : AGENTS.md, PLAN_DE_MISSION.md, PROMPTS/02_ANTIGRAVITY_interface.txt, MANIFEST.md, design/versions/, archives/, docs/PASSATION_CODEX_ANTIGRAVITY.md.
- Reste à faire : lancer Codex étape 01 avec GPT-6 Astra High dans le dossier unique du projet. Antigravity ne démarre qu’après le journal, les tests et le commit de cette étape.

## Étape 00 quinquies — Référence Sofiene Job — 7 octobre 2026
- Agent / modèle : Manus (conseil)
- Statut : TERMINÉ
- Fait : cartographie vérifiée du projet Sofiene Job public, de sa copie Windows en lecture seule et du moteur local privé ; nouveau contexte PROMPTS/00b_REFERENCE_SOFIENE_JOB_CHEMINS.txt. Il ne remplace pas les étapes 01/02 et interdit les envois, l’import de données personnelles et la modification du projet Sofiene.
- Fichiers principaux : PROMPTS/00b_REFERENCE_SOFIENE_JOB_CHEMINS.txt, docs/PASSATION_CODEX_ANTIGRAVITY.md, MANIFEST.md.
- Reste à faire : Codex étape 01 puis Antigravity étape 02, un agent à la fois.

## Étape 00 sexies — Parcours Claude seul — 7 octobre 2026
- Agent / modèle : Manus (conseil)
- Statut : PRÊT À LANCER
- Fait : l'utilisateur choisit Claude dans Antigravity, pas un modèle OpenAI ; le parcours Claude seul est documenté dans PROMPTS/00_CLAUDE_OPUS_ANTIGRAVITY_SITE_COMPLET.txt et autorisé par AGENTS.md et PLAN_DE_MISSION.md. Codex étape 01 n'est plus un prérequis de ce parcours.
- Reste à faire : ouvrir le dossier Joanna dans Antigravity, choisir Claude Opus 5.5 (Thinking) si disponible et donner le prompt ; ne pas lancer Codex en parallèle.

## Parcours Claude seul — Phase 0 — 7 octobre 2026, 03 h 19
- Agent / modèle : Antigravity, Claude Opus 5.5 (High)
- Statut : TERMINÉ (le parcours complet est EN COURS : aucun autre agent ne doit écrire dans ce dossier)
- Fait : diagnostic. Aucune étape « EN COURS » d'un autre agent ; aucun processus n'édite le dossier (seuls des serveurs chrome-devtools-mcp tournent) ; Git absent, donc `git init -b main` ; `.gitignore` complété (`*.tsbuildinfo`, `coverage/`, `.vite/`) ; commit de référence du kit tel quel. Rien n'a été supprimé ni réinitialisé. Aucune vidéo de compétence jointe : démarrage sans elles, comme prévu.
- Inventaire : règles, docs, profil pré-rempli, CV PDF 2 pages, maquettes V1/V2 et captures, archive ZIP V1, prompts, copie `reference/sofiene-job/` (non modifiée). Aucun code applicatif existant.
- Commit : `fe88af8 etape-00: kit initial (reference avant construction, parcours Claude seul)`

## Reprise Codex — 7 octobre 2026
- Agent : Codex, seul auteur actif dans le workspace, sur instruction explicite de reprise de l'utilisateur.
- Statut : EN COURS ; le parcours Claude est interrompu et transmis à Codex. Ne lancer aucun autre agent en écriture.
- État réel : commit fe88af8, fondations non commitées conservées. Diagnostic dans docs/AUDIT_REPRISE.md. Sauvegarde tmp/reprise-claude/.
- Contrôle initial : TypeScript réussi ; PDF original ouvert et visualisé (2 pages). Aucun serveur applicatif détecté.

## Phase 1 — Fondations reprises et complétées — 7 octobre 2026
- Agent : Codex, séquentiel.
- Statut : TERMINÉ.
- Fait : audit des fondations Claude, comparaison visuelle des deux pages du CV, retrait des hypothèses non attestées. Types HTTP(S), 12 offres EXEMPLE sans contacts, moteur cinq critères conservé et corrigé, identité et déduplication, filtres testables, point d'entrée React minimal.
- Tests : `npm run check` réussi ; `npm run test` **24/24** ; `npm run build` réussi (JS gzip 106,32 Ko, 2 polices). Un test de collision a révélé une fusion incorrecte avec un exemple : corrigé puis suite relancée avec succès.
- Reste : interface V2 et recette visuelle (phase 2) ; connecteurs et CLI (phase 3). Le collecteur n'est pas encore exécutable.
- Commit : `etape-01: completer les fondations Claude et fiabiliser le profil et le score`.

## Phase 2 — Interface V2 et recette — 7 octobre 2026
- Agent : Codex, seul agent en écriture sur demande de reprise de l'utilisateur (interface normalement attribuée à Antigravity dans le plan historique).
- Statut : TERMINÉ.
- Fait : accueil utile, offres et filtres cumulables, feuille d'exposition et manques, contacts publiés, profil du CV, sources, import de texte avec aperçu et refus de doublon, statuts locaux persistants. 12 exemples clairement marqués, sans annonce/contact réel ni lien actif. Thèmes et signature SVG à 12 i/s, 2 secondes, une fois par jour, réduite/interrompable. Aucun envoi.
- Corrections de recette : nom accessible du bouton Ajouter mobile, cible checkbox 44 px, lien d'évitement clavier, accueil compact, collision CSS ring/Tailwind supprimée, StrictMode ne laisse plus la signature bloquée. Vitest 4.1.11 remplace la version vulnérable reçue : npm audit = 0 vulnérabilité.
- Tests : fondations + stockage **27/27** ; parcours Playwright **10/10**, mobile tactile émulé et ordinateur ; TypeScript et build réussis. Préparation des connecteurs testée séparément en phase 3.
- Barre de qualité mesurée : Lighthouse accueil/offres, clair/sombre **100 performance / 100 accessibilité / 100 bonnes pratiques**. CLS accueil **0,01704**, offres **0,000335**. JS initial gzip **119,46 Ko**, **2** WOFF2. Axe **0 violation** sur **28** combinaisons ; **0** débordement horizontal, erreur JS, ressource externe ou cible interactive <44×44 mesurée. Contraste minimum du texte utilisé **5,25:1 clair / 5,51:1 sombre** ; détails dans docs/RECETTE.md. Focus et reduced-motion vérifiés. Navigation et badges/système compacts comme V2, corps et champs 16 px.
- Captures : **32** dans design/captures/application/ (390×844 et 1440×900, clair/sombre, sept écrans et quatre listes défilées). Accueil et offres inspectés visuellement, scores défilés inclus. Pas de contrôle sur iPhone physique ni mesure d'un hébergement distant.
- Test du miroir : perforations décoratives abandonnées, repères de cadrage conservés.
- Reste : finir et documenter la préparation CLI/collecteurs, sans connecter réellement les sources (phase 3). Aucun déploiement.
- Commit : `etape-02: construire l'interface Kami V2 et verifier les parcours mobile et ordinateur`.

## Phase 3 — Collecteurs préparés et clôture de la reprise — 7 octobre 2026
- Agent : Codex, seul auteur actif ; aucune délégation.
- Statut : TERMINÉ pour la préparation demandée. La réservation EN COURS de la reprise est clôturée ; aucune exécution d'agent ne reste active dans ce workspace.
- Fait : contrats de connecteurs, normalisation de contenu public, adaptateurs France Travail/Adzuna/Lever/Greenhouse, liste de studios volontairement vide, qualification et fusion multi-source, CLI en diagnostic local par défaut. Réponses inconnues en erreur plutôt qu'en succès vide, compteurs dédoublonnés. Écritures avec verrou, sauvegarde et renommage par fichier ; secrets chargés seulement dans une future commande --live. Limites et passation dans docs/COLLECTE.md ; démarrage dans README.md.
- Tests : `npm run check` réussi, `npm run test` **37/37** (27 fondations/stockage et 10 tests de connecteurs exclusivement sur fixtures), `npm run build` réussi. `npm run collect -- --dry-run` réussi, **0 offre réelle / 0 studio configuré**, sans réseau ni écriture. `npm run collect -- --write-status` réussi sans réseau ni lecture de .env, sauvegarde créée, fichier offres inchangé (SHA-256 4A9B03E5C6358831DD05EF109F58C9F209D00F9543F6AE2230A55CAA8D479588).
- Recette finale : **10/10** parcours navigateur, **32** captures ; 28 combinaisons Axe/dimensions sans anomalie. Lighthouse build final accueil/offres deux thèmes **100/100/100**, CLS **0,01704 / 0,000335** ; JS gzip **119,46 Ko**. `npm audit` **0 vulnérabilité**. Résultats sous design/captures/application/ et docs/RECETTE.md.
- Intégrité : SHA-256 du CV identique à l'arrivée ; aucun changement de reference/, 00_sources/, design/versions/ ni archives/ par rapport à fe88af8. Aucun accès au moteur privé Sofiene, aucune candidature, aucun e-mail ni formulaire transmis. Aucun déploiement ou planification.
- Bloqué volontairement : accès API réels et contrat/scopes FT à vérifier, studios officiels à renseigner, Jobotropo/ProfilCulture après validation robots/CGU, alertes Gmail V2 et hébergement privé. Mobilité, contrats, niveaux de langues et disponibilité de Joanna à préciser. Rien de cela n'empêche les exemples ou l'import manuel.
- Commits précédents : **b05a4db** (phase 1), **f3bf5c9** (phase 2).
- Commit courant : `etape-03: preparer les connecteurs autorises et documenter la collecte non active`.
- Serveurs locaux de recette arrêtés en fin de session ; pour consulter : suivre README.md (`npm run dev`). Aucun service permanent créé.

## Publication privée Sites — 7 octobre 2026
- Agent : Codex, sur demande explicite d’accès distant depuis l’iPhone de l’utilisateur.
- Statut : EN COURS au moment de cette entrée ; publication persistante du build statique déjà validé, sans activer la collecte ni aucun envoi.
- Site : `joanna-albert-veille`, accès privé propriétaire. Identité persistée dans `.openai/hosting.json` ; aucune clé ni aucun secret enregistré dans le dépôt.
- Motif : les tunnels LocalTunnel et Cloudflare Quick Tunnel ont été abandonnés après coupures constatées sur iPhone. Ils ne constituent pas l’hébergement final.

## Phase 4 — Interface V3 « Immersion » — 14 octobre 2026
- Agent / modèle : Manus (Manus 2.0 Max, mode Ultra immersion), seul agent en écriture. Travail préparé dans une copie sandbox, puis appliqué ici après vérification.
- Contrôle préalable : arbre Git propre sur `main` (d75d0e8). Empreintes SHA-256 des fichiers touchés identiques à la V2 de référence : aucune modification concurrente. L’entrée « Publication privée Sites » ci-dessus reste marquée EN COURS depuis le 7 octobre, mais son commit d75d0e8 existe et l’arbre était propre ; cette étape ne touche ni à l’hébergement ni à `.openai/hosting.json`. Sauvegarde des fichiers V2 remplacés : `tmp/sauvegarde-v2-avant-v3-20261014/` (ignorée par Git).
- Statut : TERMINÉ pour l’interface ; aucun déploiement.
- Fait : banc-titre avec la signature Kami en pièces découpées et attaches parisiennes, réglette de 24 images, pose finale liée aux données ; tableau du jour calculé (dernière collecte affichée seulement si une source a réellement collecté, sinon « Non connectée ») ; offre vedette et 4 suivantes à l’accueil ; filtres en calques façon Harmony (sticky sur ordinateur, liste jointe sur mobile) ; panneaux de layout avec repères, onglet de calque et score cerclé au crayon rouge ; détail en feuille d’exposition avec notes de marge ; générique de fin des productions du CV dans le profil ; grain papier, ombres sur trois plans, faisceau de projection en Salle noire. Thème posé avant le premier rendu dans `main.tsx`.
- Corrections après inspection et mesure : faisceau recadré, perforations retirées des cartes, cercle rouge animé seulement sur la vedette et le détail, `text-wrap:pretty` limité aux accroches. Surcoût de rendu ramené de +45 % à +16 % par rapport à la V2 (banc CPU ×4, médiane de 5).
- Tests (Windows, Chrome) : `npm run check` réussi ; `npm run test` **37/37** ; `npm run build` réussi ; parcours Playwright **10/10** (contrat `tests/parcours.spec.ts` inchangé) ; `npm run qa:visual` **32 captures, 28 combinaisons, 0 problème**.
- Barre de qualité mesurée : Lighthouse mobile, passage final : accueil **99 / 98**, offres **98 / 96** (clair / sombre) ; passage précédent : 95 / 98 et 94 / 99. La performance varie avec le TBT : une mesure sur 8 est sous 95. Accessibilité **100** et bonnes pratiques **100** sur les 8 audits. CLS ≤ **0,0125**. JS initial gzip **120,60 Ko**, CSS **7,66 Ko**, **2** WOFF2. Axe **0 violation** ; **0** débordement, erreur JS, ressource externe ou cible < 44 × 44 px. Contrastes inchangés : minimum **5,25:1** clair / **5,51:1** sombre. Reduced-motion et clavier vérifiés en E2E. Détails : `docs/RECETTE.md`.
- Test du miroir : perforations retirées des 12 cartes d’offres (conservées sur une feuille par page) ; animation du cercle rouge retirée des cartes.
- Non vérifié : iPhone physique, site hébergé. Collecte toujours non connectée ; aucune candidature, aucun e-mail ni formulaire envoyé.
- Fichiers principaux : `client/src/App.tsx`, `client/src/main.tsx`, `client/src/index.css`, `client/src/components/Kami.tsx`, `client/src/components/Offre.tsx`, captures et rapports sous `design/captures/application/`, `docs/RECETTE.md`, `docs/DESIGN_PLAN.md`, `MANIFEST.md`.
- Commit : `etape-04: interface Kami V3 immersion, recette et mesures`.

## Étape 05 — Structure Constellation en seconde entrée — 16 octobre 2026, 15 h 32
- Agent / modèle : Codex, tâche partagée JOA-008, seul agent en écriture.
- Statut : TERMINÉ pour la pose de la structure ; revue visuelle approfondie à réserver séparément.
- Fait : intégration ciblée de la maquette Manus comme seconde entrée Vite `client/constellation.html`. Module autonome sous `client/src/constellation/`, ciel WebGL 1 natif léger, nébuleuses WebP, polices Instrument Serif locales et licence. `vite.config.ts` déclare explicitement les entrées `index` et `constellation` ; aucune redirection et aucun remplacement de Kami V3.
- Méthode 3D : conservation du moteur WebGL natif de Manus, cohérent avec les principes JAUNE (état séparé, ressources locales, DPR plafonné, arrêt hors visibilité, mouvement réduit, repli sans WebGL). Aucun ajout de Three.js ni de dépendance npm.
- Provenance : fichiers source issus du snapshot privé `SITE_JOANNA/08_HERITAGE_MANUS/20261016_1425/sources_snapshot`. Méthode comparée à `09_HERITAGE_CODEX_JAUNE/20261016_1447` ; identité et contenu JAUNE non importés.
- Fichiers principaux : `client/constellation.html`, `client/src/constellation/**`, trois fichiers Instrument Serif sous `client/src/assets/fonts/`, `vite.config.ts`, `docs/HERITAGE_CONSTELLATION_MANUS_20261016.md`, `MANIFEST.md`.
- Tests : `npm run check` réussi ; `npm run test` **37/37** ; `npm run build` réussi avec `dist/index.html` et `dist/constellation.html`. Bundle Constellation : JS **38,62 Ko** brut / **12,84 Ko gzip**, CSS **33,30 Ko** brut / **8,09 Ko gzip** ; chunk de score partagé **355,24 Ko** brut / **110,14 Ko gzip**.
- Intégrité : l’entrée V3 et ses sources n’ont pas été modifiées. Sauvegarde locale du seul `vite.config.ts` antérieur sous `tmp/sauvegarde-avant-constellation-20261016-1502/` (ignorée par Git).
- Limites : pas encore de recette navigateur dédiée, de contrôle Safari/iPhone physique ni de Lighthouse Constellation dans cette étape. Les offres restent les 12 exemples et aucune candidature n’est envoyée.
- Commit : `etape-05: ajouter Constellation comme seconde entree Vite`.

## Étape 06 — Recette Constellation JOA-009 — 16 octobre 2026, 16 h 18
- Agent / modèle : Codex, seul agent en écriture après validation technique d’Antigravity.
- Statut : TERMINÉ.
- Fait : recette reproductible de `/constellation.html` à 390×844 et 1440×900 ; captures du héros et des offres ; contrôle Axe WCAG A/AA, débordement, cibles, erreurs, réseau, mouvement réduit, clavier et repli WebGL.
- Résultat visuel : compositions mobile et desktop inspectées à taille réelle. Le héros, les plaques et la navigation restent lisibles ; aucune collision ou coupure anormale observée. Les premières captures « offres » prises pendant le défilement fluide ont été rejetées, puis le script a été corrigé pour capturer l’état final stabilisé.
- Contraste « Exemple » : couleur rendue `rgb(156, 150, 189)`, 11,2 px / graisse 600 ; aucune violation `color-contrast` Axe. Rapport conservateur sur les fonds déclarés : 5,12:1 à 7,04:1, supérieur au seuil AA 4,5:1.
- Mouvement réduit : media query active, animation d’astre `none`, transition nébuleuse `0s`, compteur RAF stable à 2 pendant 500 ms ; capture dédiée conforme.
- Clavier : premier Tab sur « Aller directement aux offres », activation vers `#offres`, ouverture d’une fiche au clavier, focus placé sur « Fermer la fiche », Échap ferme et restitue le focus au titre d’offre.
- WebGL indisponible : contexte simulé à `null`, zéro erreur, 12 plaques présentes et fond nébuleuse local visible ; capture dédiée conforme.
- Mesures globales : 0 violation Axe, 0 débordement horizontal, 0 cible visible sous 44×44, 0 erreur JavaScript, 0 ressource externe dans les deux formats.
- Fichiers : `scripts/recette-constellation.mjs`; preuves sous `SITE_JOANNA/06_CONTROLES/JOA_009_CONSTELLATION/`.
- Limites : Chrome Windows headless ; aucun Safari ni iPhone physique et aucun audit Lighthouse dans JOA-009.
- Commit : `etape-06: recetter Constellation sur mobile et desktop`.

## 2026-10-17 — Codex — JOA-012 / RELAIS 2 terminé
- Commits fonctionnels : `7a42f20` (éclairage et build sans warning), `1707c07` (sémantique accessible des KPIs). Aucun développement en suspens.
- `Constellation.tsx` : hook `useEclairageStudio`, un seul RAF à la demande, friction 0,10 normalisée à 60 Hz, coordonnées bornées 0–100 %, géométrie en cache, invalidation scroll/resize/ResizeObserver. Nettoyage StrictMode, arrêt au repos/leave/cancel/blur/onglet masqué/modal. Listener pointermove passif uniquement avec pointeur fin + hover + mouvement autorisé. Role group ajouté au compteur après diagnostic Axe.
- `constellation.css` : halo composite violet 10 % / rose 6 %, taille 860×640 px, déplacement transform translate3d. Reflet 280×180 px découpé dans un contour de 1 px ; aucun mélange avec les glyphes. Will-change présent seulement pendant la poursuite, pas de shader ni dépendance. Filet et dopesheet du RELAIS 1 préservés.
- `vite.config.ts` : correction locale des citations littérales `@__PURE__` de deux commentaires Zod avant Rollup ; vraies annotations et diagnostics préservés. Aucune édition de node_modules ni de lockfile.
- Contrôles : npm run check 0 erreur ; tests 37/37 ; build sans avertissement (2,61 s lors du dernier passage). Constellation JS 6,88 Ko gzip ; CSS 3,82 Ko gzip ; chunk partagé 110,92 Ko gzip. Aucun fichier source V3 modifié.
- Recette du build : 4 scénarios Chrome 155 Windows (desktop, reduced, tactile 390×844, tactile reduced), 9 captures. Coordonnées gauche/droite, cache de géométrie, repos/leave, modal, changement reduced à chaud, visibilité, scroll/resize : assertions réussies. RELAIS 1 rejoué séparément : 4 scénarios et 8 captures réussis, preuves historiques conservées.
- Cadence indicative : 4 parcours de 149 intervalles chacun, alternance calques masqués/visibles ; médiane 16,7 ms, p95 16,8–16,9 ms, zéro intervalle >25 ms. Mesure RAF headless, pas une garantie de présentation GPU ou 60 fps sur tout appareil. Mobile : lumière désactivée, aucune boucle propre à l’éclairage.
- Axe : aucune nouvelle violation avec l’éclairage ; aria-prohibited-attr des compteurs corrigée. Contraste préexistant blanc sur rose #FF5C86 = 2,94:1 sur les boutons .send, toujours à corriger par Opus. Pas de certification AA globale, Lighthouse/CLS/Safari physique non remesurés. Avatar distant bloqué dans la recette ; dette avatar/fontes conservée.
- Preuves : SITE_JOANNA/06_CONTROLES/JOA_012_RELAIS_2 ; script scripts/recette-eclairage-studio.mjs (preview 5182). Les calques décoratifs ne modifient ni les textes ni le score.
- Transmission Opus : journal commun et banque de charge. Harmoniser matières/typo et traiter contraste/notes factuelles avant de renforcer la lumière ; préserver les hooks, les limites de mouvement, le contour masqué et la séparation des deux entrées.

## 18 octobre 2026 — Codex — JOA-014, Dimension de Glace
- Snapshot public hérité : **b5ea47c**. Il conserve les travaux non commités des partenaires avant cette passe ; aucune attribution de leur code à Codex. Les fichiers privés et déploiements sont exclus.
- Frostdendrites : 20 germes, 1260 branches sur six générations, masses fuselées, halo/volume/arête, nœuds à six bras, plaquettes, dépôt mat et flash de scellement. Atlas de 24 poses, géométrie hors RAF, canvas toujours monté, veille sans dessin et retrait en 650 ms.
- Sillage : polygones convexes facettés 5–8 sommets, smear, brume à trois lobes, gerbes, pool de 96, physique corrigée par delta temps et arrêt sans particules.
- Audio : quatre taps 80/180/340/560 ms avec panoramique, chorus 996/1002 → 999 Hz, export de survol à gain 0,04. Déclenchement unique par entrée de carte, son hors updater React et timer de gel annulable.
- Correctifs nécessaires : trois preserve-3d aplatis ; CosmosCanvas ne génère plus NaN en fin de vie et observe mouvement réduit/visibilité. Paysage et composition préservés.
- Check **0 erreur**, tests **37/37**, build **0 warning / 4,49 s**. Recette Chrome desktop 1440×900 et mobile tactile 390×844 sur build : **16 captures, 0 erreur JS**. Surface givre alpha >16/255 : **70,53 % / 77,52 %**. Pause/reduced/fin de pool, taps, chorus et hover vérifiés.
- Rapport détaillé : **docs/RECETTE_GLACE_JOA014.md**. Sources avant/après, empreintes et preuves : **C:\Users\jawad\Documents\Playground\SITE_JOANNA\06_CONTROLES\JOA_014_GLACE**.
- Limites : pas de Safari/iPhone physique, d'écoute utilisateur ou de promesse universelle 60 fps ; audits antérieurs non transposables. Ancienne suite E2E liée à un autre design : sélecteurs à remettre en phase ; ne pas la déclarer verte.
- Mode glace dans l'entrée **/** (App.tsx). La vue /constellation.html reste distincte. Ne pas recopier les anciens fichiers de .work/kami-observatoire.
- Aucun sous-agent, aucune installation, aucun déploiement. Fichiers de cette passe libérés après commit applicatif ; réservation requise pour la suite.

## 23 octobre 2026 — Claude (claude.ai, à distance) — accès, vraies offres, igloo des offres
- Accès sans PC : dépôt GitHub privé `Willtrah/kamicastle-site`. Publication par GitHub Actions (`publier.yml`) : `npm ci`, build, tests, types, garde-fou « aucune offre fictive », puis mise en ligne FTP avec un mot de passe temporaire posé par cPanel à chaque passage. Jeton cPanel en secret GitHub. Copie du build dans `verif/dist` après chaque publication.
- Branche d'essai (`essai.yml`) : construit, teste et range le résultat dans `verif-essai/` sans rien publier. On vérifie là, puis on passe sur `main`.
- Vraies offres seulement : exemples retirés de l'entrée `/` et de la Constellation. Le fichier de secours `data/offres.json` est refait à chaque publication depuis le dernier relevé de la veille du serveur.
- Veille du serveur (`client/public/veille/veille.php`, v1.3, relance quotidienne à 6 h 17) : studios en direct (Lever, Greenhouse, Ashby, BambooHR, SmartRecruiters, Workable), flux à distance (Dribbble, We Work Remotely), Europe stricte ; France, outre-mer et Belgique d'abord ; villes prioritaires + Avignon, Valence, Rennes.
- Lecteur d'alertes e-mail : boîte `alertes@kamicastle.art`, mémoire privée `kami_prive/veille/alertes.json` (jamais publiée). **LinkedIn, Indeed et Glassdoor ne sont jamais visités** (ni fiche, ni lien de suivi, ni revérification) : l'annonce est faite avec le texte de l'alerte (règle AGENTS.md). Essai de bout en bout sur une boîte de test : aucune adresse de ces trois sites demandée.
- Interface : pellicule « Les dernières trouvailles », tri « Plus récentes », et dans la Dimension de Glace « L'igloo des offres » (three.js 0.170). Chaque vraie offre est une carte (studio, poste, ville ; bord rose si nouvelle) prise dans un cube de glace. « Faire léviter les offres » : les cubes-offres tournent en manège autour du cœur de cristal. Ordinateur : survol = la carte sort de la glace et se décrit, clic = fiche. Téléphone : toucher = la carte vient devant soi, second toucher = fiche, glisser = tourner. Si la 3D plante : message de repli, le reste du site continue.
- Contrôles : types 0 erreur, tests 51/51, build réussi. Recette Chromium (rendu logiciel, 1 à 2 images/s) en 1440×900 et 390×844 tactile : 0 erreur JavaScript ; survol, lévitation et toucher vérifiés sur captures.
- Limites : pas d'iPhone ni d'Android physique, fluidité réelle non mesurée. En attente de l'utilisateur : transfert Gmail vers alertes@kamicastle.art, alertes à créer sur chaque site, clés France Travail / Adzuna / Jooble.
- À reprendre : `serveur/` (copie du serveur dans le dépôt) contient des fichiers privés de `kami_prive` ; garder le dépôt privé, puis ne plus les copier dans Git et renouveler les accès partagés.

## 23 octobre 2026 (soir) — Claude (claude.ai, à distance) — Planète Kami, la scène du mode Nexus
- Demande : comme la Dimension de Glace ouvre l'igloo, le mode Nexus doit ouvrir sa propre scène ; une planète plus belle, immersive, même moins en 3D, au style kawaii.
- `components/PlaneteKami.tsx` + `planete-kami.css` (chargés seulement en mode Nexus) : dessin 2D façon papier découpé sur canvas. Planète à visage (yeux qui suivent le pointeur ou l'île de devant, clignements, joie quand une offre nouvelle passe devant ou quand on la touche), nœud, voiles de nuages ; manège d'îles-nuages autour d'elle, sans fin (une île qui passe derrière revient avec l'offre suivante). Chaque île porte une vraie offre : maisonnette et cerisier (cut-out 2D), tour (layout), dôme à projecteurs (vidéo mapping), maison-champignon (autre) ; ballon étoile rose pour les nouvelles. Carte de l'offre de devant (studio, poste, lieu, contrat, « Voir l'annonce »), flèches précédente/suivante, tournée automatique quand personne ne touche.
- Gestes : glisser fait tourner (le défilement vertical de la page reste libre), toucher une île l'amène devant, toucher celle de devant ou la carte plonge vers l'île puis ouvre la fiche. Clavier : flèches et Entrée sur la scène ; liste de liens pour les lecteurs d'écran.
- Mode Nexus : l'activer affiche la Planète Kami ; le quitter ramène la planète orbitale. Bouton « Planète Kami » dans le sélecteur de scène en mode Nexus. Son discret au choix d'une offre (`playPlaneteBulleSound`, coupé si le son est coupé ou si le mouvement est réduit).
- Direction artistique : ce qui est dessiné (fanions, ballons, nuages, scintillements, respiration) avance par paliers à 12 images/s ; le manège et la pluie de lumière restent fluides. Texte en casse de phrase, aucune formule affective, pas d'émoji dans la scène, focus au bleu rough.
- Barre de qualité (mesures de cette passe) : contrastes AA mesurés — texte de carte 14,6:1, « Offre vérifiée » 6,6:1, « Nouvelle offre » 5,4:1, bouton « Voir l'annonce » 4,7 à 5,9:1, légende 14,5:1, étiquettes des studios 12,9:1 ; cibles tactiles 44 × 44 px (flèches) ; mouvement réduit : pas de tournée automatique, ni pluie, ni parallaxe, ni clignement, manège sans ressort ; clavier vérifié. Lighthouse et CLS non mesurés (pas de Chrome réel ici).
- Test du miroir : retiré les petits cœurs qui montaient du bas de la scène (décor sans fonction) ; ballons des offres nouvelles en étoile plutôt qu'en cœur.
- Recette Chromium sans écran sur le build de la branche `essai-planete` : 390 × 844 tactile (glisser du doigt, toucher d'une île, ouverture de la fiche) et 1440 × 900 (survol, clic sur une île, chatouille de la planète, flèches, glisser à la souris), aller-retour Nexus allumé/éteint : 0 erreur JavaScript de la scène. Types 0 erreur, tests 51/51, build réussi.

## 23 octobre 2026 (nuit) — Claude (claude.ai, à distance) — Parler à la Planète Kami
- Demande : pouvoir dire à la planète ce qu'on cherche (« quelque chose comme ceci ou cela ») et qu'elle amène l'annonce ou les annonces qui correspondent le plus.
- `shared/dialogue-planete.ts` (+ `dialogue-planete.test.ts`, 17 tests) : compréhension locale et déterministe d'une phrase en français ou en anglais, avec le vocabulaire du moteur de score (spécialités, logiciels, compétences, villes, pays, langues, niveaux) et des mots du quotidien (contrats, télétravail, secteurs, « les plus récentes », « pour mon profil »). Négations (« pas de 3D », « sans », « hors »), alternatives (« Roubaix ou Lille », « storyboard ou layout »), suite de conversation (« et en CDI », « plutôt à Lyon », « parmi celles-ci… »), mots introuvables signalés. Classement : part pondérée des critères satisfaits, puis score du profil, puis date ; « complets » (tout coche) sinon les 3 plus proches. Une offre en télétravail complet est dite « Paris : à distance », jamais « Paris ». « UV mapping » et « Storyboard Pro » ne sont pas pris pour des métiers. Aucune requête réseau, aucune IA distante.
- Planète : champ « Je cherche… » sous la carte, idées de demandes en touchant le champ, réponse dans une bulle reliée à la planète (courte et factuelle), manège réduit aux résultats (deux ou trois résultats : tous visibles en arc devant la planète), carte avec ✓ ce qui correspond et ✗ ce qui manque, « Tout voir » pour revenir à toutes les offres. Visage : réfléchit (yeux en l'air, bouche en « o »), content quand il y a des résultats, inquiet quand rien ne correspond. Flèches dans l'en-tête de la carte ; étiquettes de studio qui ne se chevauchent plus.
- Micro (si le navigateur propose la dictée : Chrome, Safari) : seulement au toucher du bouton ; la réponse est alors dite à voix haute en français si le son du site est activé. Sans micro, tout marche à l'écrit.
- Contrôles : types 0 erreur, tests 68/68, build réussi. Recette Chromium sans écran (390 × 844 tactile, 1440 × 900) sur le build `essai-dialogue` avec les vraies offres : « du layout à Paris », « et en télétravail », « Tout voir », « cut-out en France », mot inconnu, « storyboard ou animation 2D, pas de 3D », « qu'est-ce qui me correspond le mieux ? », idée « En télétravail », ouverture de l'annonce : 0 erreur JavaScript. Cibles tactiles 44 px (flèches, micro, envoyer, idées, « Tout voir »), focus au bleu rough, mouvement réduit respecté.
- Limites : la dictée et la voix dépendent du navigateur et ne sont pas testables ici (pas de micro) ; la compréhension est à base de vocabulaire, pas une IA : les tournures très libres peuvent être mal comprises (elle le dit et propose des mots).

## 24 octobre 2026 — Claude (claude.ai, à distance) — Raisonnement de la Planète Kami
- Demande : un mode de raisonnement plus avancé ; la planète sert d'abord à filtrer les annonces (« chevalier » doit amener une annonce en rapport), même quand on lui parle d'autre chose. Capture de l'utilisateur : « lilles » restait introuvable.
- Raisonnement local, sans réseau (`shared/dialogue-planete.ts`, nouveau `shared/themes-planete.ts`) :
  - fautes de frappe et pluriels : distance d'édition avec inversion de lettres (une faute jusqu'à 7 lettres, deux au-delà ; un mot de 4 lettres n'est complété que d'une lettre oubliée), même initiale ; jamais pour un mot écrit tel quel dans les annonces. Un nom de studio mal tapé retrouve celui de l'annonce. « lilles » → Lille, « storybord » → storyboard, « barcelonne » → Barcelone, « harmonie » → Harmony ;
  - 18 thèmes (médiéval et fantasy, manga, jeunesse, humour, adulte, horreur, science-fiction, nature, musique, histoire et patrimoine, éducatif, jeux mobiles, sport, poésie, mignon, aventure, immersif, styles dessinés) : mots qu'on peut taper et indices pondérés lus dans les annonces. Sur les vraies offres, « chevalier » → Zynga (Game of Thrones, trône, dragons), Historically (armes, histoire, guerre), Clever Trickster (magie, forge, vampires). La carte montre les indices trouvés ; la bulle dit de quel côté elle a cherché ;
  - petites phrases (bonjour, ça va, merci, qui es-tu, aide, au revoir) : réponse courte, retour aux annonces, recherche en cours inchangée ; « merci pour tout » n'affiche plus tout ;
  - lieu sans offre sur place dit franchement (« Rien sur place pour « Lille ». 2 annonces en télétravail complet… ») ; Île-de-France comprise ; espaces insécables dans les réponses.
- Raisonnement avancé (Claude), en option :
  - `client/public/planete/api.php` : la page envoie la question, les quatre derniers échanges, un résumé des annonces affichées (titre, studio, lieu, contrat, date, score, points forts, manques, début de la description) et le profil du CV sans coordonnées. Le serveur demande à `claude-haiku-5-5` (sortie JSON structurée, effort réglable, « équilibré » par défaut) les annonces qui répondent le mieux, avec une raison chacune. Seuls des identifiants de la liste reviennent ; textes nettoyés et coupés ;
  - clé Anthropic hors du site (`kami_prive/planete.json`, droits 600) : jamais dans Git, jamais renvoyée au navigateur (seulement ses quatre derniers caractères). Elle se pose dans la chambre, tiroir « La clé », avec la clé de la chambre (même règle et même compteur d'essais que `chambre/api.php`), après vérification auprès d'Anthropic ;
  - garde-fous : 30 questions par heure et par adresse, 150 par jour, origine du site exigée, question de 300 caractères au plus, 120 annonces au plus. Coût du jour et dernier souci visibles dans la chambre. Tarif Haiku 5.5 : 0,10 $ par million de jetons en entrée, 0,50 $ en sortie, soit environ 0,2 centime par question ;
  - toute erreur (réseau, quota, refus, format) fait répondre le moteur local : la planète répond toujours. Étiquette « Raisonnement avancé » sous les réponses de Claude ; une raison d'une ligne sur la carte.
- Contrôles : types 0 erreur, tests 76/76 (dialogue 25, dont 8 nouveaux), build réussi. Serveur PHP local sur le build `essai-planete-raisonnement`, avec un faux serveur Anthropic : réglages (clé de chambre absente, fausse, bonne ; clé API mal formée, refusée, acceptée ; effort ; retrait) et questions (normale, bonjour, surcharge 529, réponse illisible, refus, question vide, autre origine) ; identifiants inventés et doublons écartés ; plafond du jour et limite par adresse atteints. Recette Chromium 390 × 844 tactile et 1440 × 900 : 0 erreur JavaScript. L'appel réel à Anthropic n'a pas pu être fait d'ici (réseau fermé, pas de clé) : forme de la requête vérifiée contre la documentation (en-têtes, `output_config.format` et `effort`, cache des annonces).
- Barre de qualité (mesures) : raison sur la carte 11,3:1, « Raisonnement avancé » 11,5:1, texte de bulle 17,2:1 ; idées et flèches 44 px ; aucune nouvelle animation ; JavaScript initial 65,0 Ko compressé (+1,3 Ko pour le réglage dans la chambre) ; la planète reste chargée à la demande (29,1 Ko compressé, +9,9 Ko pour les thèmes et la correction).
- Test du miroir : en mode avancé, la raison remplace les pastilles ✓/✗ au lieu de s'y ajouter.
- Limites : qualité réelle des réponses de Claude à juger avec une vraie clé ; les thèmes locaux ne connaissent que leurs mots.
- À faire par l'utilisateur : créer une clé API sur console.anthropic.com (crédit prépayé, plafond de dépense conseillé), puis la coller dans la chambre, tiroir « La clé ».

## 24 octobre 2026 (nuit, suite) — Claude (claude.ai, à distance) — Kami Studio, Nexus piloté, planète bavarde, assistante de la chambre
- Demandes : corriger l'atelier (captures : « 61 % » coupé, boutons en capitales, métadonnées à points médians, « Focus CV : animation 3D », fenêtre « CUT-OUT 2D · 63 % DE CORRESPONDANCE ») et en faire une salle « cool » ; relier l'hologramme au vrai Nexus du site ; historique de la discussion avec la planète et bouton bien visible pour repartir de zéro ; un commentaire de la planète à chaque tour d'île ; une assistante dans la chambre qui aide Joanna à changer son site, et les liens GitHub des modes avancés avec Claude.
- Kami Studio (`constellation.html`) réécrit en « table lumineuse » : un disque rétroéclairé qu'on fait tourner (glisser, flèches, clavier) avec les 12 meilleures feuilles, puis « la pile » de feuilles de layout (repères bleus, perforations, score en grand chiffre avec espace insécable, 24 images, cercle rouge des poses clés tracé à 12 images/s). Calques par spécialité (œil), vues (toutes, poses clés, à regarder), recherche, tri, export tableur réel (CSV, séparateur « ; »). Fiche : « Feuille d'exposition » (critère par critère, ce que l'annonce demande et ce que le CV indique, corrections dans la marge) et « Préparer ma candidature » (liste à cocher qui n'invente rien : une compétence absente du CV est dite absente ; les autres écarts deviennent « À vérifier : … » ; contacts publiés seulement ; « Marquer comme postulé » reste dans le navigateur). Casse de phrase partout, plus de points médians dans les métadonnées, plus d'émoji ni de bouton factice. Modes Glace et Nexus partagés avec le site.
- Nexus : un seul état pour tout le site (`client/src/nexus.ts` : allumé ou éteint, intensité, synchronisé entre pages et onglets). L'hologramme le pilote vraiment : interrupteur « Nexus du site », intensité (un appui = 10 %, un appui long accélère), un cube par vraie annonce (teinte par spécialité, taille par score, nouvelles en rose ; survol ou premier toucher = lecture, clic = fiche), console « Aller vers » (offres, poses clés, contacts, profil, sources, Planète Kami, Kami Studio, chambre) et spécialités en orbite. Le fond plein écran affiche les vrais studios.
- Planète Kami : historique de la session (sessionStorage, 80 bulles), panneau « Historique », « Nouvelle discussion » (« Recommencer » sur téléphone), « Revoir les annonces » d'une ancienne réponse. À chaque tour du manège (flèche, glisser, toucher d'une île), un commentaire sur l'annonce de devant (`shared/commentaires-planete.ts` : univers repéré dans le texte, lieu, contrat, score, point à vérifier ; rien d'inventé). En mode avancé, un seul appel (`planete/api.php?a=commenter`, effort bas) écrit un commentaire par annonce, gardé pour la session. Pas de commentaire avant le premier tour.
- Chambre : nouveau tiroir « Assistante », ouvert en premier. La Planète Kami (petite planète qui écoute, réfléchit, sourit) comprend « passe en sakura », « ouvre mes commissions », « mon accroche : … », « remplace « Observatoire Studio » par … », « je suis disponible à partir de janvier », « ajoute une formule Portrait à 40 € », « mon insta : @… », « annule »… (`shared/assistant-chambre.ts`, moteur local : fautes de frappe, pluriels, textes cités ou après « : », « en », « par »). Chaque changement s'affiche en avant / après : palette, affichage et commissions sont posés tout de suite ; les textes attendent « Appliquer » (avec « Retoucher » et « Aperçu sur la page » pour la palette). Tout s'annule (« Annuler ce changement » ou « annule »). Ce que le site ne sait pas faire part dans la boîte à idées. Dictée, historique de session, « Nouvelle discussion ».
- Raisonnement avancé de l'assistante : `planete/api.php?a=chambre`, seulement avec la clé de la chambre. Claude reçoit la demande, les quatre derniers échanges, le contenu public actuel et le profil du CV, et répond en JSON structuré (réponse, sujet, tiroir, idée, opérations). Chaque opération est vérifiée deux fois (serveur, puis `nettoyerOperations` dans la page) : champ connu, palette existante, texte du site connu, adresse web ou e-mail valide, longueurs de `chambre/api.php`. Consignes : n'utiliser que des faits de la demande, du site ou du CV ; ni dédicace, ni ton affectif, ni émoji. L'enregistrement passe toujours par `chambre/api.php` (sauvegardes gardées).
- GitHub, modes avancés avec Claude : `.github/workflows/claude.yml` (écrire « @claude » dans une issue ou un commentaire : Claude Code prépare une branche et une pull request ; rien n'est publié sans fusion), `idees-kami.yml` (toutes les six heures, chaque nouvelle idée de la boîte à idées devient une issue « idée de Kami », jamais deux fois), `verifier-pr.yml` (types, tests et construction de chaque pull request), `CLAUDE.md` (règles du projet pour Claude Code). À activer par l'utilisateur : application GitHub « Claude » et secret `ANTHROPIC_API_KEY`.
- Petits correctifs : boutons de scène sans émoji (« ◌ Planète orbitale », « ⬡ Hologramme du Nexus », « ❅ Igloo des offres »), lien du pied de page « Ouvrir Kami Studio », chiffres du jour en casse de phrase (ils se chevauchaient quand la scène est large), astuce de la planète sans émoji, spécialité du score écrite « cut-out 2D ».
- Contrôles : types 0 erreur, tests 87/87 (11 nouveaux pour l'assistante, dont un qui vérifie que les textes réécrivables existent bien dans les pages), build réussi à chaque étape. Serveur PHP local sur le build `essai-studio-nexus` avec un faux serveur Anthropic qui vérifie la forme des requêtes (schémas stricts) : assistante (demande normale, opérations piégées écartées, mauvaise clé 401), commentaires. Recette Chromium 390 × 844 tactile et 1440 × 900 : assistante (palette posée, accroche retouchée puis appliquée et enregistrée sur le serveur, rechargement, « annule », demande libre, idée déposée, changement direct proposé par Claude, aller au mur et retour, nouvelle discussion), planète (historique, revoir, commentaires à chaque tour, rechargement, recommencer), hologramme (intensité 87 → 117 %, interrupteur, « Ouvrir le Nexus »), Kami Studio (fiche, onglets, Échap) : 0 erreur JavaScript.
- Barre de qualité (mesures) : contrastes de l'assistante (fonds composés, dégradés ignorés) — sombre : texte 18,4:1, nom du champ 14,0:1, avant barré 8,2:1, liens 12,0:1, « Nouvelle discussion » 14,8:1 ; clair : texte 17,2:1, nom du champ 5,9:1, avant barré 6,4:1, liens 6,2:1, étiquette « Raisonnement avancé » 6,3:1 (liens et étiquette repris en plus foncé après une première mesure à 4,1:1). Cibles tactiles : 0 élément sous 44 px dans l'assistante et dans Kami Studio (les segments de Kami Studio sont passés de 40 à 44 px). Mouvement réduit : animations de la planète et des points coupées (vérifié). Clavier : Entrée envoie, Maj + Entrée va à la ligne, Échap arrête la dictée, contour de focus sur la barre de saisie. Poids : l'assistante est chargée à la demande (16,6 Ko compressés de JavaScript, 2,6 Ko de CSS) ; JavaScript initial 62,6 Ko compressés. Lighthouse non mesuré (pas de Chrome réel ici).
- Test du miroir : retiré les émojis des boutons de scène et de l'astuce de la planète ; sur téléphone, la conversation de l'assistante défile avec la page (plus de deuxième zone qui défile) et la saisie reste collée au-dessus de la barre d'onglets. La recette a aussi trouvé et corrigé une hauteur maximale restée sur téléphone qui faisait déborder les dernières bulles sur le pied de page.
- Limites : qualité réelle des réponses de Claude à juger avec une vraie clé ; dictée non testable ici ; le transfert Gmail n'est toujours pas confirmé (aucun message de confirmation dans alertes@kamicastle.art au relevé de 02 h 09 UTC).
- À reprendre : `cpanel/sortie/journal.txt` recopiait des lignes `::add-mask::` (jeton de la veille, mot de passe FTP temporaire) dans le dépôt : lignes retirées de `cpanel/commande.sh` ; garder le dépôt privé et changer le jeton de la veille à la prochaine passe sur le serveur.

