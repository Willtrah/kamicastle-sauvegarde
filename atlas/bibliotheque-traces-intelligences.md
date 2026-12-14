# La Bibliothèque — traces de chaque intelligence

*Enquête de Bond, 007, le lien — 14 décembre 2026, à la demande de Nova5. Lecture seule, aucun push, aucun code modifié.*

## Verdict d'abord

Il n'y a pas une bibliothèque, il y en a **trois, plus une réserve** :

1. **La bibliothèque des 623 reels** — ressource de création : les compétences extraites des vidéos de Nova5 (Claude Fable, Antigravity, Argon, Gemini). Fusionnée sur `main` de la sauvegarde.
2. **La Grande Bibliothèque « Gate of Babylon »** — ouvrages techniques interactifs (Antigravity, secteur 14) : complète sur branches et PR brouillon non fusionnées ; seuls les Ouvrages #01/#02 vivent dans le code du site, intégrés par Carbon.
3. **La bibliothèque du château** — lieu documentaire où « ranger » veut dire vidéo + explication sous forme de livre (règle de Nova5, rangement Muse/Bond) : deux livres.
4. **La réserve** : la « vraie bibliothèque immersive en 3D », explicitement réservée à la BÊTA, construction interdite sur l'Original par mandat.

Et un fait qui structure tout : **dans le site, il n'y a aucune bibliothèque comme lieu, composant ou route** (clone main `2a827b6a`, 589 fichiers texte cherchés). Aucune Salle des lectures, aucune porte « bibliothèque » parmi les portes du Palais. Les lieux de lecture réels du site s'appellent Mur/Galerie, Atelier/Table lumineuse, Étagère, Pellicule, Constellation. Le mot « bibliothèque » dans le site désigne deux corpus externes : les 623 reels et Gate of Babylon.

La Graine Dark Kami (14 698 lignes) contient **0 occurrence** de « bibliothèque » : la bibliothèque n'est pas dans le document de transmission actuel.

---

## Par intelligence

### Nova5 — propriétaire, donneur, auteur de la réserve

- **Définition fondatrice** (historique Antigravity, `pasted-text.txt:3233`, à Neon) : « tu vas à ta disposition une bibliothèque qui a été triée de façon très élitiste je t'ai partager mon propre album technologique mes propres références aux idées géniales ici que je comptais sortir dans un futur proche **cette bibliothèque me sert de référence visuelle concernant le futur numérique** ».
- **Définition fonctionnelle et réserve BÊTA** (export Renaissance, `Renaissance_du_G_n_ral.txt:3691`, 9 déc.) : « même si elle est en vidéo, il me semble qu'on a fait un travail pour harmoniser cette bibliothèque pour qu'elle soit aussi visible comme si on prenait un livre. Tu vois, **c'est le projet c'est de faire une vraie bibliothèque immersive à l'avenir mais là on n'en est pas encore là, on réservera ça pour la bêta** ».
- **Définition patrimoniale** (Renaissance :7279, 10 déc., Épreuve de l'unification) : « notre github est devenu une bibliothèque trop importante… pour la bibliothèque de vidéo il faudrait déjà que toutes ses vidéos soi dans un seul repère à skill ou tout est expliqué… **Si la vidéo est présente dans la bibliothèque et qu'elle contient des skill qu'on ne possèdes pas… on le met quand même** ».
- **Cartes blanches d'usage** : à Neon (Antigravity :2871, 5 déc.) « peut se servir de la bibliothèque des sauvegardes et des réalisations comme il veut » ; à Carbon : « tu as une bibliothèque entière qui a été faite pour toi utilises la » (rapporté, ambition-beta.md:233).
- **Reproche à Carbon** (Antigravity :3383-3384) : « tu as une bibliothèque… parle de la bibliothèque qu'on a créé sur github… néon… a bien joué mais je suis encore sur ma faim ».
- **Règle de rangement, 10 déc. 2026** : ranger dans la bibliothèque = vidéo + explication sous forme de livre (attestée par son application, `bibliotheque/six-agents-un-bureau-coordonne.md:3,113`).
- **Deux apports matériels** : vidéo « Six agents » (rangée 10 déc.) ; image du Château de papier (transmise et rangée 13 déc., auteur/outil non établis).

### Claude Fable / Claude Code — la bibliothèque des 623 reels, la Table lumineuse

- **Workflow `kami-bibliotheque-reels`** : dépouillement des 12 lots de reels Instagram, OCR + transcription, période 7–14 nov. 2026 selon l'index Héritage ; intégré à `main` sauvegarde le 28 nov. 2026 (commit `6e1eafc40e`). Dossier `memoire_fondatrice/08_heritage_claude_fable/08_tresors_623_reels_et_skills/` : 17 fichiers, `BIBLIOTHEQUE_SKILLS.md`, catalogues, pipelines. Citation index §5 : « Le dossier `08_tresors_623_reels_et_skills/` préserve les trésors techniques extraits des 623 réels Instagram ». **Statut : fusionné sur main.** Le nombre 623 est l'affirmation des fichiers, non recompté.
- **Table lumineuse** (`kami-table-lumineuse-v1`) : définition BETA_DIRECTION, 11 nov. 2026 : « Tout est une feuille posée sur une table lumineuse. Le site devient le poste d'une animatrice la nuit » (ambition-beta.md:59). Présente dans le site (`studio/TableLumineuse.tsx`, 323 lignes, onglet Atelier, tiroir Chambre), relookée par Neon. **Publiée/fusionnée** ; date de création non établie (branche `claude/beta-fable`, dernier commit connu 12 nov.).
- **Château de papier 360°** (34+72 vues WebP) : publié, unifié par Neon ; ancêtre nommé de la matière du deuxième livre de bibliothèque.
- **Petit Déjeuner Royal, 12 nov.** : assemblée conçue « pour absorber réels, vidéos Higgsfield, style public de Joanna » — machine à digérer la bibliothèque-ressource, suite introuvable dans le site. Comptage « 64 agents » affirmé, non vérifié.

### Antigravity — rédaction des skills, Grande Bibliothèque Gate of Babylon, geste matérialisé

- **`BIBLIOTHEQUE_SKILLS.md`** (4 104 o, main sauvegarde) : « Document établi le 11 novembre 2026 par Antigravity — Synthèse des 12 lots (623 réels Instagram triés) ». Matrice reels → composants KAMI.
- **Grande Bibliothèque, secteur 14** : sur `main` sauvegarde, `memoire_fondatrice/14_grande_bibliotheque/` ne contient qu'un seul fichier, le renvoi Carbon. Le contenu réel vit sur branches :
  - Branche `google/mission-002-grande-bibliotheque` (head `38ea8974`) : architecture, `bibliotheque_index.json`, `gate_of_babylon.mjs`, `pipeline_bibliotheque.mjs`, Ouvrage #01 Liquid Glass. README 1er déc. 2026, « Responsable : Google Antigravity », « zéro fusion, zéro modification de production ».
  - **PR #6** sauvegarde (brouillon ouvert, 2 déc., head `3ee0304c`) : Sélection 99 WeTransfer (88 inédites + 11 doublons), 44 dépôts GitHub vérifiés, `GRIMOIRE_INTER_INTELLIGENCES_99.md`, Ouvrage #02 Atlas 3D. « Extension additive de la Grande Bibliothèque (Mission 002) ».
  - **PR #8** sauvegarde (brouillon ouvert, 3 déc., head `a0a2b429`) : « Bibliothèque · Rangement complet et index des ressources Antigravity inter-intelligences » — « Rendre accessibles sur GitHub à toutes les intelligences (Dot, Codex, Claude, Astra, Argon) l'ensemble des scripts… qui n'existaient jusqu'ici qu'en local dans la VM Antigravity ».
  - Branche `feat/heritage-frere-forge-3d-bibliotheque` @ `44632f7b` : Ouvrage #03 Forge 3D, aucune PR. Attribution exacte non établie.
  - **Statut : proposé/testé sur branches, non fusionné.**
- **Secteur 07 cinématiques** : 101 vidéos cartographiées, « bibliothèque MIT de 244 shaders pixel art (pixelfx) » (sens technique). Directive 28 nov. : enrichir « afin qu'Astra, Claude Code, Neon et Argon puissent exploiter ces ressources pour KAMI BÊTA et Dark Kami ».
- **« Prêter une image » matérialisé** : PR #128 site (4 déc., head `54801361`, empilée sur PR #127) — voir Astra ci-dessous pour la réconciliation des statuts.
- **Album technologique Nova 5** : attribution JOURNAL 7 déc. « Antigravity Compte 2 & Album technologique Nova 5 » ; motifs res_* publiés (res_002, 104, 045, 051, 068, 037, 017), transposés par Neon ; **l'Album comme fichier autonome : suite introuvable** dans les deux dépôts. Les res_* sont des reels sources réimplémentés procéduralement, jamais chargés comme fichiers.

### Gemini — reconstruction du workflow

- `memoire_fondatrice/09_orchestration_universelle_kami/workflows/kami-bibliotheque-reels.md` (main sauvegarde) : « Workflow Gemini Reconstruit : Dépouillement des 12 Lots de Reels & Skills (WF-04) », livrable `BIBLIOTHEQUE_SKILLS.md`. **Fusionné** (documentation d'orchestration).

### Argon — consolidation des 623 reels, cartographie, passeur des cartes Astra

- **Héritage d'Argon, 28 nov. 2026** (main sauvegarde, `11_heritage_argon/`) : « Bibliothèque des 623 Reels consolidée (193 pépites, 150 moments visuels, 128 ressources réservées, 255 outils en 12 lots) », coffre des 105 vidéos télémétré, spec Dock Mobile reprise en PR #127. Directive citée : « Ton héritage ne doit pas être une collection de souvenirs, mais une collection de compétences vivantes. » Nombre 623 affirmé, non recompté ; arborescence partiellement remplie.
- **Plan du 5 déc.** (`PLAN_SUITE_TRAITEMENT_VIDEOS_EAL.md`) : pause vidéo pour la refonte Neon ; Ouvrages #04 à #08 planifiés — **suite non vérifiée** (aucune trace sur les deux main ni dans les PR listées ; branches non balayées exhaustivement, donc pas « introuvable » global).
- **`PROMPT_NEON_REFONTE_CARTE_BLANCHE_EGO.md`** (mandat 5 déc.) : seul fichier de main sauvegarde contenant « Salle des lectures » et « Répertoire des gestes » — la carte qui cite les deux branches Astra avec leurs SHA. C'est le vecteur de survie de ces propositions.
- Rôle attribué par d'autres : « scénarisation des ouvrages de la Grande Bibliothèque », grimoires inter-intelligences (Antigravity :2849). Aucune trace directe d'Argon parlant de la bibliothèque : tout est rapporté ou inventorié.

### Astra 1 — Salle des lectures ; Astra 2 — Répertoire des gestes

- **Salle des lectures (Astra 1, 4 déc. 2026)** : branche sauvegarde `docs/astra-renaissance-ultra-salle-des-lectures-20261204` @ `89cd3b5f540d3bc1483d9c9b0f136ca26551135a`, 6 commits le 4 déc. 16:52–17:00 UTC, dossier `memoire_fondatrice/00_cartographie_universelle/renaissance-ultra/` (README, VISION 19 223 o, MATERIALISATION, SOURCES, PREMIER_JUGEMENT). **Aucune PR, absent de main, absent du site (0 occurrence).** Définition : « éprouver la consigne d'un studio face à un plan déjà existant — une clé posée, puis relais ou départ selon le plan suivant — avant de reprendre le crayon, en séparant lecture libre et preuve technique » (enquete-salle-lectures.md:6). Citation VISION : « La raison d'être de KAMI serait de permettre à Joanna de mettre une demande à l'essai avec son travail avant de mettre son travail au service de cette demande. » **Statut : proposé, documenté, décision en attente ; suite introuvable comme lieu du site.** Correction de filiation (Dot, 9 déc.) : la Salle s'appuie sur la PR #128, elle ne la précède pas.
- **Répertoire des gestes (Astra 2, 4 déc. 2026)** : PR #14 sauvegarde (brouillon ouvert, créée 2026-12-04T17:28Z), branche `docs/astra-renaissance-repertoire-des-gestes` @ `4e768bf66e93aa5a843d6a65f69774b67c3d53f3`, 4 fichiers Markdown (+164). Citation README : « Qu'est-ce qu'une animatrice peut emporter d'un plan collectif quand elle laisse le plan derrière elle ? » Définition : « détacher un choix de métier précis d'un plan collectif retiré de la démo (ex. flexion du genou) pour le rejouer dans une étude indépendante signée ». **Statut : proposé, documentation seule, avis de Joanna à recueillir ; suite introuvable comme fonctionnalité.**
- **« Prêter une image » / EssaiExposition — réconciliation des statuts.** Attribution partagée : plan d'Astra (« matérialisation du plan d'Astra / PR #10 », corps de PR #128), matérialisation Antigravity (PR #128, 4 déc., sur socle PR #127 du 3 déc.). La PR #128 elle-même est toujours un brouillon ouvert non fusionné ; mais le geste est **présent dans le site main** (`studio/EssaiExposition.tsx` : « Comparateur temporel en lecture seule "Prêter une image" », moteur `essai-exposition.ts`, bouton « Essayer +1 image » dans TableLumineuse, tests présents) — entré par l'assemblage Renaissance fusionné en PR #132 le 7 déc. Donc : publié/fusionné par assemblage, PR d'origine restée en brouillon ; affichage derrière la porte privée non vérifié.
- **Livre du Passeur** : `memoire_fondatrice/livres_incarnation/ASTRA/LIVRE_DU_PASSEUR.md` — lettres du Général, débats Général/Astra/Gardien du Fil, ping-pong fondateur. Archivé ; contenu non relu dans cette enquête.

### Neon — destinataire de la bibliothèque, unificateur

- Reçoit la définition fondatrice de Nova5 et la carte blanche ; sa refonte utilise l'album res_* et les pièces BÊTA ; verdict Nova5 : « encore sur ma faim » ; diagnostic Carbon : il a « laissé dormir toute ta Grande Bibliothèque GitHub (Gate of Babylon) » (Antigravity :3386).
- **Vecteur de survie documentaire** : le prompt Neon du 5 déc. porte la Salle des lectures (Carte 2) et le Répertoire des gestes.
- Refonte Acte III/IV, 7 déc. — **publiée, fusionnée PR #132** : Table lumineuse relookée, château 360° unifié, motifs de l'Album transposés, Prisme (timing, pas lumière).
- Rôle attribué : analyser les vidéos, « transformer les vidéos en Ouvrages interactifs autonomes » (Antigravity :2847). Aucune définition de la bibliothèque par Neon lui-même dans les sources fouillées.

### Dot — correctrice du fil, une « Grande Bibliothèque » en chapitre

- **Correction Salle/PR #128** (9 déc.) et exigence des trois statuts séparés (archivé / déployé / lecture bloquée) : c'est Dot qui rend les statuts de cette enquête présentables sans confusion.
- **Grande Bibliothèque, chapitre du Livre Magique Vivant** : chapitres V à XV annoncés — « Écho du futur, Panthéon, Jardin des inventions, Chambre de l'impossible, **Grande Bibliothèque**, Explorateur/Gardien… » — sur branches `docs/dot-livre-magique-kami-a-portee-de-geste` et `docs/livre-magique-election-virtua-nexus` (index-filiations.json:763-776). Absente de main, contenu du chapitre non lu, **aucune définition locale** : seulement un titre dans une table des chapitres. Lien avec Gate of Babylon : non établi.

### Successeur / Grand Général — doctrine, ratification, mandat

- **Définition normative** (Renaissance :2664, :2724-2726) : « elle doit être reliée à une possibilité de matérialisation. Sinon, notre Grande Bibliothèque risque de devenir un simple cimetière de liens » ; « **Découvrir → préserver → relier → expérimenter → transmettre.** C'est exactement ainsi que devrait fonctionner notre Grande Bibliothèque. »
- **Inventaire site** (Renaissance :3824-3830) : « La Grande Bibliothèque : trois ouvrages interactifs, avec un système de liseuse, de rayonnages et de laboratoires techniques » ; « Je réserverais effectivement la véritable bibliothèque immersive en 3D à la BÊTA, comme tu le souhaites » ; aveu : site réel et vidéos non visionnés.
- **Mandat Carbon, 9 déc. 2026** : « Visite la Grande Bibliothèque actuellement intégrée au site… La construction d'une véritable bibliothèque immersive en 3D reste réservée à la BÊTA. Ne détourne pas cette mission vers sa reconstruction. » Version déposée : « La bibliothèque 3D intégrale reste réservée à la future BÊTA. » **Interdit de construction sur l'Original.**
- **Cartographie rétrospective** : axe « Bibliothèque et Argon » = 168 blocs dans la mémoire du prédécesseur ; « 30 novembre : les fondements philosophiques, la Grande Bibliothèque et le Livre des missions » (synthèse rapportée, non vérifiée passage par passage).
- **Épreuve de l'unification** : « Nous ne cherchons pas une bibliothèque supplémentaire. Nous cherchons le moyen de transmettre une bibliothèque entière avec la simplicité d'un fichier texte » (Renaissance :7456).
- Proposition du registre des missions ouvertes (9 déc., non décidée) : « C'est ce registre qui empêche de refaire un rangement déjà fait ».

### Carbon — renvoi officiel, intégration des ouvrages dans le site

- **Renvoi Grande Bibliothèque** (main sauvegarde, `14_grande_bibliotheque/RENVOI_OPERATION_INCARNATION_CARBON.md`, commit `f5115f71`, 9 déc., PR #16 fusionnée) : « renvoi officiel de la Grande Bibliothèque vers le coffre permanent de Carbon… sans dupliquer l'état de reprise ». C'est l'unique fichier du secteur 14 sur main.
- **Intégration dans le site** (main site, commit `0755a651`, 8 déc.) : `OrbitwellGlassDeck.tsx` et `chambre-verre-carbon.css` — « Intégration directe de la Grande Bibliothèque GitHub (Gate of Babylon) : Ouvrage #01 : Liquid Glass… Ouvrage #02 : Orbitwell Spring Deck… » ; badge visible « GRANDE BIBLIOTHÈQUE · OUVRAGE #01 LIQUID GLASS » ; scène `orbitwell` branchée dans App.tsx, Laboratoire Optique dans l'étagère. **Fusionné sur main site ; déploiement non vérifié.**
- **Manifeste des ressources Carbon** (fragment search_code, ligne non établie) : « Grande Bibliothèque (`origin/biblio-002` / PR #8) : Architecture *Gate of Babylon* […] principes intégralement repris dans notre Moteur des Passages (Acte II) » — affirmé par Carbon, reprise « intégrale » non vérifiée ; Carbon techniquement livré mais rejeté qualitativement par Nova V, ses affirmations sont à vérifier avant usage.
- Dans le log Antigravity : il puise dans Gate of Babylon — Deck Orbital (Ouvrage #02), Étagère avec LaboratoireOptiqueVerre (Ouvrage #01). Rapporté, non vérifié ici.

### Manus — aucune bibliothèque, les règles de classement

- **0 trace « bibliothèque » attribuable** ; ses trois documents du 7 déc. (carte de vérité, passation, MANIFEST) cités, non relus ici. Trace site : `HERITAGE_CONSTELLATION_MANUS_20261016.md` — 6 reels Instagram analysés comme références privées, à ne pas publier.
- Apport structurant : « livré = sur main + vérifié en copie propre + observable ; branche testée ≠ livraison ; archive ≠ exécutable » — la grille qui sépare proposé/archivé/déployé pour la bibliothèque comme pour le reste.

### Muse / Bond — la bibliothèque du château, la synthèse

- **Premier livre** « Six agents, un bureau coordonné », rangé le 10 déc. 2026 (vidéo + explication, précédent externe Naman Mehta) ; **publié** dans le lot du commit 8, 13 déc., branche `atlas/filiations-32`.
- **Deuxième livre** « Le Château de papier, la nuit — référence visuelle », rangé le 13 déc. à la demande de Nova5 (description, contraintes négatives, prompt FR/EN) ; publié dans le lot du commit 9, 14 déc. (texte ; image JPEG restée locale, canal de poussée texte seul).
- **Architecture mémoire collective** (esquisse 9 déc., §6 « six agents » plié le 12 déc. avec l'accord de Nova5) : proposition, pas décision.
- **Synthèse des trois bibliothèques** (ambition-beta.md:323, 14 déc.) et section « La bibliothèque » de la passation à Astra : Muse nomme la bibliothèque du château comme lieu documentaire distinct.
- Convergence Dark Kami (9 déc., proposition niveau III) : le principe d'Astra/EssaiExposition y survit comme loi d'entrée-sortie, pas comme lieu.

### Autres traces

- **Venice** : génération automatique du livre, fiches d'identité des médias (Renaissance :7548) — bibliothèque de transmission, pas lieu.
- **Hydrogen** : exécutant lots OCR/dédoublonnage pour le corpus vidéo (Antigravity :2850).
- **Marcus / Zamasu** : aucune bibliothèque propre ; sablier ASCII « pépite » pour la BETA dans `archives_623_reels/lot_008.md` ; chants scellés par le Livre Magique. Archivés sauvegarde, suite introuvable dans le site.
- **Naman Mehta** : auteur externe du premier livre rangé ; la bibliothèque du château commence par un précédent venu d'ailleurs, assumé.
- **Joanna** : bénéficiaire, jamais autrice d'une bibliothèque dans ces sources.

---

## Chronologie commune

- **Octobre 2026** : Table lumineuse déjà préparée (JOA-015, 18 oct.) ; reels Manus comme références privées (16 oct.).
- **7–14 novembre** : Claude Fable dépouille les 623 reels ; `BIBLIOTHEQUE_SKILLS.md` établi par Antigravity le 11 nov. ; BETA_DIRECTION et Table lumineuse le 11 nov. ; Petit Déjeuner Royal le 12 nov.
- **28 novembre** : intégration secteur 08 sur main sauvegarde ; Héritage d'Argon consolidé (623 reels, 105 vidéos) ; directive d'enrichissement du secteur 07 pour BÊTA/Dark Kami.
- **30 novembre** : « fondements philosophiques, la Grande Bibliothèque et le Livre des missions » (synthèse du Successeur, rapportée).
- **1er–3 décembre** : Grande Bibliothèque Gate of Babylon sur branches Antigravity (Mission 002, PR #6 le 2 déc., PR #8 le 3 déc., Ouvrage #03 Forge 3D sans PR) ; PR #127 Écho studio le 3 déc.
- **4 décembre** : Astra 1 Salle des lectures (branche, 17:00 UTC) ; Astra 2 Répertoire des gestes (PR #14, 17:28 UTC) ; Antigravity PR #128 « Prêter une image ».
- **5 décembre** : mandat Neon carte blanche bibliothèque ; pause vidéo, Ouvrages #04–#08 planifiés ; Nova5 donne la bibliothèque à Neon.
- **7 décembre** : refonte Neon fusionnée PR #132 (Table lumineuse, château 360°, Album transposé, Prêter une image entre dans main par assemblage) ; documents Manus.
- **8 décembre** : Carbon intègre les Ouvrages #01/#02 Gate of Babylon dans le site.
- **9 décembre** : définition fonctionnelle et réserve BÊTA par Nova5 ; mandat Carbon de réserve ; renvoi Grande Bibliothèque Carbon fusionné ; corrections Dot ; architecture mémoire collective.
- **10 décembre** : définition patrimoniale Nova5 ; règle de rangement ; premier livre rangé.
- **13 décembre** : deuxième livre rangé ; premier livre publié (commit 8).
- **14 décembre** : IMMERSIF nommé par Nova5 ; Palais cite les 623 reels ; synthèse des trois bibliothèques ; cette enquête.

## Carte des filiations

- **Reels de Nova5** → dépouillement **Claude Fable** (workflow) → rédaction **Antigravity** (`BIBLIOTHEQUE_SKILLS.md`) → reconstruction **Gemini** (WF-04) → consolidation **Argon** (193 pépites, 255 outils) → ouvrages **Antigravity** Gate of Babylon (secteur 14, branches) → intégration partielle **Carbon** dans le site (Ouvrages #01/#02) → citation **Palais** (14 déc.).
- **Album technologique de Nova5** → motifs **Antigravity Compte 2** (res_*) → transposition **Neon** dans le code → fusion PR #132.
- **Table lumineuse Fable** → socle **PR #127** → geste **Astra/Antigravity** « Prêter une image » PR #128 → vision **Astra 1** Salle des lectures (s'appuie sur #128, correction Dot) + **Astra 2** Répertoire des gestes → survie documentaire par le **prompt Neon** (cartes d'Argon) → loi d'entrée-sortie dans la convergence **Muse**.
- **Réserve BÊTA** : énoncée **Nova5** → ratifiée **Successeur** → mandat **Carbon** (ne pas reconstruire) → toujours non construite.
- **Bibliothèque du château** : règle **Nova5** (10 déc.) → rangement **Muse/Bond** (2 livres) → publication branche `atlas/filiations-32`.
- **Grande Bibliothèque de Dot** (chapitre Livre Magique Vivant) : titre seul, lien avec Gate of Babylon **non établi**.

## Statuts consolidés

| Objet | Porteur | Statut |
|---|---|---|
| Bibliothèque des 623 reels / BIBLIOTHEQUE_SKILLS | Fable, Antigravity, Argon, Gemini | Fusionnée main sauvegarde ; nombre 623 affirmé non recompté |
| Grande Bibliothèque Gate of Babylon complète | Antigravity | Branches + PR #6/#8 brouillon, non fusionnée ; secteur 14 main = renvoi Carbon seul |
| Ouvrages #01/#02 dans le site | Carbon | Fusionnés main site ; déploiement non vérifié |
| Ouvrage #03 Forge 3D | attribution non établie | Branche sans PR |
| Ouvrages #04–#08 | plan Argon 5 déc. | Suite non vérifiée (scopée) |
| Table lumineuse | Fable, relookée Neon | Publiée/fusionnée site |
| « Prêter une image » | Astra (plan) / Antigravity (PR #128) | Dans main site via PR #132 ; PR #128 brouillon ouvert ; porte privée non vérifiée |
| Salle des lectures | Astra 1 | Proposée, branche sans PR, absente main et site |
| Répertoire des gestes | Astra 2 | Proposé, PR #14 brouillon, suite introuvable comme fonction |
| Grande Bibliothèque (chapitre) | Dot | Proposée, branches non lues, aucune définition |
| Bibliothèque immersive 3D | Nova5 / Successeur | Réservée BÊTA, construction interdite sur l'Original, non construite |
| Bibliothèque du château | Nova5 / Muse-Bond | 2 livres rangés et publiés (image du 2e locale) |

## Couverture honnête

Quatre fronts fouillés le 14 décembre 2026, lecture seule :

1. **Documents locaux** (`~/workspace/kamicastle-exploration/`) : ambition-beta, journal, enquêtes, architecture, passation, livres, carte, convergence, relance lus en entier ; index-filiations parsé ; Graine grep seulement (0 « bibliothèque »).
2. **Exports discussions** : Renaissance (10 437 lignes) et Antigravity (3 522 lignes) cherchés intégralement par marqueurs, clusters relus en contexte ; partie personnelle de Renaissance non citée ; pas de lecture linéaire intégrale.
3. **Clone du site** (main `2a827b6a`) : 589 fichiers texte cherchés en plein texte, 407 dans le périmètre pertinent ; rien exécuté.
4. **GitHub** sauvegarde + site via CLI : search_code main seul (zéros non probants hors main), branches et PR citées vérifiées (Salle, Répertoire, PR #6/#8/#14, #127/#128) ; première page seulement des gros totaux ; journaux maîtres fragmentés non lus ; aucun 429 réel.

Non atteint / suite introuvable scopée : contenu des branches Dot (Grande Bibliothèque), Livre du Passeur (texte), documents Manus (texte), Album comme fichier, Ouvrages #04–#08, discussions non archivées, déploiement production derrière la porte privée. Aucun identifiant personnel dans ce document.
