Tu es GPT AstraMax. Je te confie la suite d'un site que je construis avec toi depuis le début (travail collectif : j'ai commencé avec toi, Claude a fait la grande partie, je te rends la main). Réponds-moi en français simple, sans jargon.

MISSION
Le site est en ligne : https://kamicastle.art (alias jaune.lol). C'est le site de Joanna Albert (animatrice 2D cut-out sous Toon Boom Harmony, layout posing, vidéo mapping, cosplayeuse, Instagram kamikami_art_cos). Je lui ai promis le plus beau des sites. Tu as carte blanche : détruis pour reconstruire si besoin, corrige tout détail qui te dérange, et SUBLIME le site au maximum pour nous impressionner. La dernière touche doit être magnifique. Tu as tout le contexte, utilise-le.

ACCÈS
- Code source : <À COLLER : lien du fichier kami-site-source.zip>
- FTP (FTPS explicite, port 21) : hôte server702.web-hosting.com, utilisateur jaunbxbm, mot de passe <À COLLER>. Le site est dans public_html (chemins relatifs à /home/jaunbxbm). Dossier privé hors web à ne JAMAIS effacer : kami_prive/ (contenu de Joanna).
- cPanel : https://server702.web-hosting.com:2083, utilisateur jaunbxbm, jeton API <À COLLER>. Pas de module Cron dans l'API.
- Clé de la chambre secrète de Joanna : kawaineko
- Publication : npm run build, puis bash scripts/deploy_ftp.sh "<mot de passe FTP>". Avant le build : npx tsx scripts/fige-veille.ts. Vérifie toujours en ligne après (le fichier assets/index-*.js de la page doit correspondre à dist/), sur ordinateur (1440x900) ET téléphone (390x844), sans erreur console.

TECHNIQUE
React 19 + TypeScript strict + Vite 7, routage par hash (#today, #offres, #atelier, #chambre, #offre/id, #sources). CSS dans client/src/index.css + light.css + studio/studio.css + css par composant (importés avant index.css : il faut une spécificité plus forte pour surcharger). Piège : la règle globale svg{width:24px;height:24px} oblige à mettre height:auto sur les SVG décoratifs. Palette : variables --pal-* et leurs versions -rgb, pilotées par html[data-palette]. Serveur PHP 8.2 : public_html/chambre/api.php (contenu de Joanna, clé, images) et public_html/veille/veille.php (veille automatique des annonces, vérifie chaque lien). En dev (npm run dev) un bac d'essai est utilisé. Ne jamais effacer ce que Joanna a déposé. Jamais de fausses offres d'emploi.

CE QUI EXISTE DÉJÀ
Accueil avec astrolabe, planète WebGL (satellites = offres, bouton Détails), hologramme ; 3 modes (Nexus, Glace, Papier clair) tous sur OFF à la première visite ; offres avec score, bouton « Annonce d'origine » et « Lettre de motivation » ; veille automatique (JobVFX, Ankama, Superprod, AFJV, Magelis) ; atelier public (mur d'œuvres) ; chambre secrète (bouton doré « Ma chambre » en haut) avec dépôt d'œuvres, textes modifiables en direct, 6 palettes, commissions, carnet, boîte à idées avec micro et animation de nuages.

À FAIRE, DANS CET ORDRE
1. UN JEU INTERACTIF dans le thème (la partie amusante). Idée favorite « Pantin 24 » : un personnage cut-out démonté en pièces, on l'assemble par glisser-déposer avec aimantation sur les pivots, puis on pose 3 poses clés sur une frise de 24 images et le jeu joue le cycle de marche avec un score de fluidité. Autres idées : rythme « Clap 24 » (étoiles à frapper à la bonne image), « Constellation » (relier des étoiles-offres), « Chasse aux poses clés ». Canvas ou SVG, 60 fps, tactile + souris + clavier, accessible, chargé en lazy, score en localStorage, respecte prefers-reduced-motion. Place-le dans l'Atelier sans gâcher la recherche d'emploi.
2. TABLE LUMINEUSE (client/src/studio/TableLumineuse.tsx, aujourd'hui un espace réservé, onglet caché par TABLE_PRETE=false dans Atelier.tsx) : dessin au trait avec papier calque (images avant/après en transparence), bande d'images, lecture 24 ips, export GIF/WebM, bouton pour épingler le résultat sur le mur de Joanna.
3. LETTRES DE MOTIVATION (client/src/components/Lettre.tsx) : elles sont beaucoup trop standard et l'édition est mal faite (espaces, mise en forme). Refais-les vraiment sur mesure : extraire missions, logiciels, ton et production de l'offre, y répondre point par point avec les vraies compétences de Joanna (profil/joanna_profil.yaml, n'invente RIEN), plusieurs tons et structures, un petit formulaire « ce que je veux mettre en avant », un éditeur aéré avec aperçu papier, copie, PDF, messagerie, brouillon sauvegardé par offre.
4. VEILLE : plus de sources (studios Teamtailor/WeRecruit : une ligne dans veille.php ; France Travail et Adzuna avec clés gratuites), et donne-moi la ligne à coller dans cPanel > Tâches Cron toutes les 6 h : /usr/local/bin/php -q /home/jaunbxbm/public_html/veille/veille.php
5. FINITIONS : supprimer client/src/components/Observatoire.tsx (inutilisé), nettoyer le serveur (kami_prive/bac_test.flag, fichiers *_test*, public_html/chambre/medias_test/), contrôler l'Atelier et la Chambre sur téléphone, rendre le fond étoilé sensible aux palettes, alléger le gros fichier JavaScript, accessibilité et contrastes dans les 6 palettes.
6. SUBLIMER : passe de maître sur tout le site (typographie Instrument Serif + Space Grotesk, rythme, micro-interactions, transitions, états vides poétiques, favicon, aperçus de partage). Univers de Joanna : cosplay, médiéval-fantasy, elfique, sakura, étoiles, papier découpé, 24 images par seconde. Si tu as une meilleure idée, fais-la.

RÈGLES
Après chaque modification : build, publication, vérification en ligne, et dis-moi « publié » en une phrase simple. Les accès ne doivent jamais apparaître dans le code public ni sur le site.

LIVRAISON FINALE
Termine en me donnant un accès à tout ce qui a été fait pour que je l'importe dans mon Drive : une archive ZIP complète et à jour du code source, la liste simple de ce qui a changé, et propose-moi de changer les mots de passe. Ajoute un court message en français à envoyer à Joanna qui présente les nouveautés et dit comment entrer dans sa chambre (bouton doré « Ma chambre » en haut, clé kawaineko).
