# PROMPT POUR GPT ASTRAMAX — « Sublime le site de Joanna »

> À coller tel quel dans GPT, avec le fichier `exports/kami-site-source.zip` (tout le code source, sans mots de passe) en pièce jointe.
> L'utilisateur est un non-technicien : **toutes tes réponses à l'utilisateur doivent être en français simple**, sans jargon. Le code, lui, peut être aussi technique que nécessaire.

---

## 1. Qui, quoi, pourquoi

Je suis le compagnon de **Joanna Albert** (animatrice 2D cut-out sous Toon Boom Harmony, layout posing, vidéo mapping ; cosplayeuse et artiste, Instagram `kamikami_art_cos`). Je lui ai promis **« le plus beau des sites »**. Il est en ligne : **https://kamicastle.art** (alias jaune.lol). C'est mon dernier jour de crédits Claude : tu reprends le chantier avec toute ta puissance.

Tu as carte blanche : **quitte à détruire pour reconstruire**, change ce que tu veux, corrige les détails qui te dérangent. L'objectif final : **sublimer le site au maximum pour nous impressionner**. Chacun apporte ce que l'autre ne peut pas : toi, tu as le recul et le contexte complet ci-dessous. La toute dernière touche doit être magnifique.

Le site s'appelle « Kami — Observatoire créatif / Veille emploi » : un observatoire de vraies offres d'emploi (animation 2D en Europe) présenté comme un ciel étoilé, + un **atelier public** (mur d'œuvres de Joanna) + une **chambre secrète** (son espace privé d'édition).

## 2. Ce qui existe déjà (ne pas refaire, mais tu peux embellir)

- **Accueil « Opportunités du jour »** : astrolabe 3D, **planète orbitale** (WebGL, anneau = secteurs par spécialité, un satellite = une offre, bouton « Détails » qui déroule les noms un par un), **hologramme 999 Hz** à côté d'une mini-planète. Trois modes **tous sur OFF à la première visite**, chacun avec titre + texte OFF/ON : *Mode Nexus* (pluie de code), *Dimension de Glace*, *Papier clair*.
- **Offres** : cartes avec score de concordance avec le CV (moteur `collector/scoring`), bouton principal « Annonce d'origine ↗ », bouton « ✍ Lettre de motivation ».
- **Veille automatique** (`client/public/veille/veille.php`) : lit JobVFX, Ankama (Teamtailor), Superprod (WeRecruit), AFJV, Magelis ; filtre par pertinence (`motifs.json`) ; **vérifie chaque lien** (404, « offre pourvue », redirection vers la liste, date de fin) ; relecture auto si la dernière a plus de 6 h, déclenchée par une visite ; bouton « Actualiser » ; état écrit dans `kami_prive/veille/`. Fallback statique : `client/public/data/offres.json` (régénéré par `npx tsx scripts/fige-veille.ts`).
- **Atelier** (`#atelier`) : mur d'œuvres en polaroïds, filtres par univers, visionneuse, commissions, à propos.
- **Chambre** (`#chambre`, bouton doré « 🗝 Ma chambre » en haut) : porte à clé, puis upload d'œuvres (images/GIF/vidéos, ré-encodées WebP côté serveur, métadonnées EXIF retirées), textes éditables en direct sur le site (composant `<Ed k="…" def="…"/>`), palettes d'ambiance (nuit, sakura, elfique, braise, aurore, argent), commissions, carnet privé, **boîte à idées** avec dictée vocale (Web Speech, fr-FR) et animation de nuages qui s'envolent vers la boîte, changement de clé.
- Tout ce que Joanna pose est stocké **hors du dossier du site** (`/home/jaunbxbm/kami_prive/…` + `public_html/chambre/medias`) : **un déploiement ne doit JAMAIS l'effacer**.

## 2 bis. ACCÈS (à compléter par le propriétaire avant d'envoyer ce prompt)

Ce chantier est collectif : j'ai commencé avec toi (GPT) et je termine avec Claude, je te rends la main. Tu as les accès pour tout faire toi-même :

| Accès | Valeur |
|---|---|
| Site en ligne | https://kamicastle.art (alias jaune.lol) |
| FTP (FTPS explicite, port 21) | hôte `server702.web-hosting.com` — utilisateur `jaunbxbm` — mot de passe : `<À COLLER : celui de la commande de publication>` |
| Dossier du site | `public_html` (chemins FTP relatifs à `/home/jaunbxbm`) |
| Dossier privé (hors web, **ne jamais effacer**) | `kami_prive/` et `kami_prive/veille/` |
| cPanel | `https://server702.web-hosting.com:2083` — utilisateur `jaunbxbm` — jeton API : `<À COLLER : ligne « cPanel API token » de docs/PROMPT_PASSATION_CLAUDE_CHAT.md>` (en-tête `Authorization: cpanel jaunbxbm:<jeton>`). Le module Cron de l'API n'existe pas ici. |
| Clé de la chambre de Joanna | `kawaineko` (modifiable par Joanna ; fichier `kami_prive/cle.json`, généré par `node scripts/chambre-cle.mjs "phrase"`) |
| Jeton pour forcer la veille | `<À COLLER : contenu de kami_prive/veille/jeton.txt>` → `https://kamicastle.art/veille/veille.php?a=forcer&jeton=<jeton>` |

Publication : `npm run build` puis `bash scripts/deploy_ftp.sh "<mot de passe FTP>"`. Fichier isolé : `curl --ftp-ssl --ftp-create-dirs -u "jaunbxbm:<mot de passe>" -T fichier ftp://server702.web-hosting.com/public_html/chemin/fichier`.
Ces accès ne doivent jamais apparaître dans le code public, le site ou les journaux. À la fin, propose à l'utilisateur de les changer.

## 3. Stack et faits techniques indispensables

- React 19 + TypeScript strict (`noUncheckedIndexedAccess`) + Vite 7. Routage par hash : `#today`, `#offres`, `#atelier[/commissions|apropos|table]`, `#chambre`, `#offre/<id>`, `#sources`, `#profil`, `#ajouter`, `#contacts`.
- CSS : `client/src/index.css` (~3600 lignes) + `light.css` + `studio/studio.css` (importés dans `main.tsx`) + CSS par composant (`components/*.css`, importés **avant** index.css dans le bundle → il faut une spécificité plus forte pour les surcharger, ex. `.holo-cadre .hologram-999-stage`).
- Règle globale piégeuse : `svg{width:24px;height:24px;flex:none}` ; pour un SVG décoratif, mettre `height:auto; aspect-ratio:…`.
- Palette : variables `--pal-cool/-lt/-xlt/-hot/-warm/-violet/-violet-b/-violet-c` + triplets `-rgb` (`rgba(var(--pal-cool-rgb), .3)`), pilotées par `html[data-palette]` ; Glace et Nexus forcent la palette « nuit ». Thème clair : `html[data-theme="light"]` + `light.css`.
- Données : `shared/types.ts` (schémas zod : `offreSchema`, `offresFichierSchema`, `sourcesFichierSchema`). Le front accepte un fichier de veille dont quelques offres seulement sont invalides (`client/src/veille.ts`, hook `useVeille.ts`, composant `VeilleLigne`).
- Serveur : PHP 8.2 (LiteSpeed, Namecheap), `public_html/chambre/api.php` (JSON, clé PBKDF2, anti-force-brute, écritures atomiques avec flock, GD pour les images) et `public_html/veille/veille.php`. **Pas de cron via l'API de l'hébergement** (module absent) ; cPanel permet un cron à la main.
- Le dev (`npm run dev`, port 5173) proxifie `/chambre` et `/veille` vers la production ; en dev, le serveur utilise un **bac d'essai** (en-tête `X-Kami-Bac: test` + fichier `kami_prive/bac_test.flag`) : les textes de test (ex. « mve026vv ») n'apparaissent qu'en dev.
- Qualité : `npx tsc --noEmit`, `npx vitest run` (37 tests), Playwright (Chrome) pour les captures et tests fonctionnels (scripts dans `tmp/qa/`, à recréer si besoin). Vérifier **bureau (1440×900) ET téléphone (390×844)** ; zéro débordement horizontal ; `prefers-reduced-motion` respecté.
- **Déploiement** : `npm run build` puis `bash scripts/deploy_ftp.sh "<MOT_DE_PASSE_FTP>"` (FTP explicite vers `public_html`). L'utilisateur te donnera le mot de passe. Toujours **vérifier en ligne** après (comparer le nom du bundle `assets/index-*.js` de la page en ligne et du `dist/` local ; ouvrir le site ; pas d'erreur console). Avant chaque build : `npx tsx scripts/fige-veille.ts`.
- Pièges rencontrés : un déploiement qui part dans le mauvais dossier et laisse l'ancien site en ligne ; des caractères `\\` mal transmis dans certains outils (écrire les fichiers par l'outil d'écriture, pas par heredoc) ; `curl` et l'UTF-8 sous Windows (passer les corps JSON via fichier).

## 4. MISSIONS — par ordre d'amusement puis d'utilité

### A. 🎮 Le jeu interactif (la partie la plus amusante — fais-toi plaisir)
Un jeu **dans le thème** (animation 2D cut-out, étoiles, planète, cadence 24 ips), bien placé, qui apporte de la valeur **sans gâcher** l'expérience de recherche d'emploi. Idées, à choisir ou mélanger (tu peux en proposer une meilleure) :
1. **« Pantin 24 »** (idée favorite) : un personnage cut-out démonté en pièces (tête, torse, bras, avant-bras, mains, jambes, pieds, accessoires) ; le joueur **assemble le pantin** par glisser-déposer (aimantation sur les « pivots » comme dans Harmony), puis le **fait marcher** : poser 3 poses clés sur une frise de 24 images, le jeu interpole (courbes d'accélération) et joue le cycle de marche. Score de « fluidité ». Débloque des « poses » (cadeau visuel). Ça apprend les bases du cut-out de façon ludique. Emplacement : un onglet « Jeu » dans l'Atelier + clin d'œil sur le mur vide.
2. **« Clap 24 »** (rythme) : des étoiles tombent, il faut appuyer à la bonne image (timing sur 24 ips) ; thème musical doux ; combos.
3. **« Constellation »** : relier des étoiles-offres en dessinant une constellation ; chaque figure débloque une offre mise en avant.
4. **« Chasse aux poses clés »** : repérer, dans un décor étoilé, les vraies poses clés d'un mouvement parmi des intermédiaires.
5. **« Rigging puzzle »** : relier des pivots dans le bon ordre pour que le personnage se plie sans casser.
Exigences : Canvas 2D ou SVG, 60 fps, tactile (téléphone) + souris + clavier, accessible (alternative clavier, `aria`), sons optionnels (réutiliser `client/src/utils/sound.ts`), score sauvegardé en `localStorage` (try/catch), respecte `prefers-reduced-motion`, chargé en `lazy` pour ne pas alourdir le site.

### B. 🕯️ La table lumineuse (espace de création animée)
`client/src/studio/TableLumineuse.tsx` n'est qu'un espace réservé (onglet caché par `TABLE_PRETE=false` dans `Atelier.tsx`). À construire : **onion skin** (images précédente/suivante en transparence rouge/bleue), dessin vectoriel au trait (pointer events, pression, lissage), **bande d'images** (X-sheet) avec copier/coller/dupliquer, lecture à 24 ips réglable, boucle, **export GIF/WebM** (MediaRecorder ou encodeur GIF dans un worker), et **bouton « Épingler sur le mur »** qui envoie le résultat à `public_html/chambre/api.php` (action `televerser`, voir `studio/api.ts`). Positionner la table dans l'Atelier (visiteurs : lecture/jeu ; Joanna connectée : sauvegarde).

### C. ✍️ Lettres de motivation vraiment sur mesure (priorité haute, retour utilisateur)
Retour de l'utilisateur : la lettre générée (`client/src/components/Lettre.tsx`) est **beaucoup trop standard**, et l'édition dans la zone de texte est mal pensée (espaces, mise en forme). À refaire :
- Extraire de la description de l'offre : missions, logiciels, ton de l'entreprise, nom de la série/production, durée, lieu, et **répondre point par point** avec les compétences **réelles** de Joanna (`profil/joanna_profil.yaml` — **n'invente rien**, ne cite que le CV ; les champs `A_REMPLIR` restent à demander à Joanna).
- Plusieurs **tons** au choix (sobre, chaleureux, créatif), plusieurs **structures** pour que deux lettres ne se ressemblent pas ; phrases d'accroche variables liées à l'offre ; zéro formule creuse.
- Un petit **formulaire « ce que je veux mettre en avant »** (cases : projet préféré, disponibilité, pretention, télétravail…) qui reconfigure la lettre en direct.
- Éditeur agréable : vrai bloc de texte aéré (interlignes, paragraphes), aperçu « papier », compteur de mots, annuler/rétablir, boutons Copier / Télécharger PDF (impression CSS) / Ouvrir dans la messagerie, **brouillon sauvegardé par offre** (`localStorage`).
- Option : appel à un modèle de langage si l'utilisateur fournit une clé (jamais côté public sans proxy) — sinon moteur à règles riche.

### D. 🔭 Veille : aller plus loin
- Ajouter des sources : studios Teamtailor/WeRecruit supplémentaires (une ligne dans `TEAMTAILOR` / `WERECRUIT` en haut de `veille.php`), France Travail et Adzuna (clés API gratuites à demander à l'utilisateur), Jobotropo (page JS → chercher son API publique), ProfilCulture (vidéo mapping/régie).
- Notifications « nouvelles annonces » (badge, petite animation de comète) ; tri par pays ; carte d'Europe des offres ; courbe d'historique.
- **Tâche planifiée** : indiquer à l'utilisateur la ligne à coller dans cPanel → Tâches Cron, toutes les 6 h : `/usr/local/bin/php -q /home/jaunbxbm/public_html/veille/veille.php`.
- Fiche d'offre : la page d'analyse détaillée n'est plus liée depuis les cartes (l'utilisateur la juge inutile) — décide de la supprimer proprement ou de la transformer en vrai « dossier de candidature » utile.

### E. 🧹 Dette et finitions
- Supprimer `client/src/components/Observatoire.tsx` (inutilisé) et `.claude/launch.json`.
- Nettoyer le serveur : `kami_prive/bac_test.flag`, fichiers `*_test*`, dossier `public_html/chambre/medias_test/`.
- Contrôler en détail l'Atelier et la Chambre sur téléphone ; l'entrée « 🗝 Ma chambre » en haut doit rester élégante sur petit écran.
- Canvas du fond étoilé et « Kami » sensibles à la palette d'ambiance (aujourd'hui seules certaines parties le sont).
- Performance : `npm run build` produit un chunk `ErrorBoundary` de ~395 ko (probablement three/WebGL) → découpage, `lazy`, `Lighthouse` (`npm run qa:lighthouse`).
- Accessibilité : contrastes dans les 6 palettes et en thème clair, focus visibles, lecteurs d'écran.
- Documenter : mettre à jour `docs/A_FAIRE_PLUS_TARD.md` et `docs/JOURNAL.md`.

### F. ✨ SUBLIMER (la mission qui compte le plus)
Une fois le reste fait, **fais une passe de maître** sur tout le site. Regarde-le comme un directeur artistique qui veut épater : cohérence typographique (Instrument Serif italique + Space Grotesk), rythme des espacements, micro-interactions (survol, apparition en cascade, transitions de page), sons doux, transitions entre modes, états vides poétiques, pages d'erreur, chargements, favicon, partage (aperçus Open Graph), animations d'intro légère (une seule, élégante, désactivable). Inspire-toi de l'univers de Joanna : cosplay, médiéval-fantasy, elfique, sakura, étoiles, papier découpé, cadence 24 ips. Corrige tout détail qui te gêne. **La dernière touche doit être magnifique** ; si une idée meilleure que celles listées ici te vient, fais-la.

## 5. Règles à respecter
1. Rien de fictif : **jamais de fausses offres** (une offre sans lien vérifié ne s'affiche pas). Jamais de mot de passe, clé ou jeton dans le code, les journaux ou les réponses.
2. Ne rien effacer de ce que Joanna a déposé (dossier `kami_prive`, `chambre/medias`). Ne pas écraser `.htaccess` du serveur.
3. Après **chaque** modification : build + déploiement + vérification en ligne (bureau et téléphone). Dis-moi « publié » avec une phrase simple.
4. Pas de jargon avec moi ; commente le code en français.
5. Le site doit rester rapide (images WebP, `lazy`, pas de dépendance lourde gratuite).

## 6. LIVRAISON FINALE (obligatoire)
- Termine en me donnant **un accès à tout ce qui a été fait** pour que je l'importe dans mon Drive : une **archive ZIP complète du code source à jour** (sans `node_modules`, sans mots de passe), les nouveaux fichiers de documentation, et si possible un lien de téléchargement ou un partage Drive. Ajoute la liste simple de ce qui a changé.
- Termine par un court message en français à envoyer à Joanna qui présente les nouveautés (jeu, table lumineuse, lettres, etc.) et comment accéder à sa chambre (bouton doré « 🗝 Ma chambre » en haut du site).

Commence par lire le code (`client/src`, `client/public/veille/veille.php`, `client/public/chambre/api.php`, `shared/`, `collector/scoring/`, `profil/joanna_profil.yaml`, `docs/`), liste ton plan en quelques lignes, puis exécute.
