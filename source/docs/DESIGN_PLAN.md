# Kami — V3 « Immersion »
Références : `docs/DIRECTION_ARTISTIQUE.md` (obligatoire), planche V2 `design/versions/v2-emploi/`. Objectif de la V3 : donner à l’outil la matière d’un atelier d’animation (papier de layout, rough bleu, rouge de pose clé, pièces découpées, calques Harmony, salle de projection) sans retarder l’accès aux offres. Tout est dérivé des données ; aucun élément ne promet une collecte connectée.

## Parcours
- **Accueil.** Titre « Opportunités du jour » ; à côté, le banc-titre : la signature Kami en pièces de papier tenues par des attaches parisiennes, posée sur un plateau, avec la réglette de 24 images. Le **tableau du jour** donne quatre valeurs calculées : offres, score ≥ 70 %, meilleur score, dernière collecte. Cette dernière n’affiche une date que si une source a réellement collecté ; sinon « Non connectée ». La section **À l’affiche** montre en grand l’offre au meilleur score, puis les 4 suivantes (« Les 5 meilleurs scores sur 12 », lien « Toutes les offres »).
- **Calques.** Les filtres prennent la forme d’un panneau de calques façon Harmony : œil ouvert ou fermé, pastille de spécialité, nombre d’offres. Le panneau reste visible au défilement sur ordinateur et s’affiche en liste jointe pleine largeur sur mobile. Recherche, score minimum et autres filtres en dessous.
- **Panneaux d’offre.** Feuille de layout avec repères de cadrage, onglet coloré du calque, score entouré au crayon rouge de pose clé et réglette de 24 cases. Le score ne reçoit aucune décoration supplémentaire qui gênerait sa lecture.
- **Détail.** Feuille d’exposition : critère, ce que l’annonce demande, ce que le CV indique, points et cellules par critère. En marge, la note « À vérifier avant de candidater » liste les manques. Perforations de barre à tenons sur la feuille principale.
- **Profil.** « Ce que le CV atteste » par spécialité, **générique de fin** (productions citées dans le CV, typographie seule, aucune image protégée), informations à préciser, manques rencontrés, formations.
- Contacts, import et sources conservent les règles V2 : contacts publiés uniquement, import sans visiter le lien, états de source réels. Navigation latérale sur ordinateur, onglets en bas sur téléphone.

## Système graphique
Palette V2 inchangée : papier #F3F6FA / feuille #FCFDFE, Salle noire #15133A / #1C1A49, encre #1F1D4D / #EDEFF7, graphite #565B73 / #A9AEC4, clé #C8174F / #FF5C86, bleu interactif #3267AE / #8DB4F0 (rapports dans `docs/RECETTE.md`). Couleurs de calque décoratives, texte toujours en encre. Grain papier SVG intégré dans la feuille de style, sans requête. Ombres courtes réparties sur trois plans (`--plane-0/1/2`), comme sur un banc multiplane, sans parallaxe. Faisceau de projection discret derrière le banc-titre en Salle noire. Deux polices locales. Corps et formulaires 16 px minimum.

## Mouvement
Signature : 24 paliers à 12 images par seconde (2 s), une fois par jour, interrompue au toucher. Sa pose finale suit les données : s’il existe au moins une offre pertinente, le K lève le bras. Le cercle rouge se trace en 12 paliers sur l’offre vedette et la feuille de détail uniquement. Avec `prefers-reduced-motion`, tout s’affiche directement dans l’état final. Aucun fondu d’entrée de section, aucun survol animé généralisé.

## Arbitrages de performance (mesurés)
Thème appliqué avant le premier rendu ; `text-wrap:pretty` réservé aux accroches ; cercle statique sur les cartes. Le surcoût de rendu passe de +45 % à +16 % par rapport à la V2. Le grain et le faisceau sont conservés pour leur rôle d’identité. Chiffres dans `docs/RECETTE.md`.

## Test du miroir V3
La V2 avait supprimé toutes les perforations. La V3 les réintroduit sur une seule feuille par page (détail, profil, import) pour rappeler la barre à tenons. Retirées des 12 cartes d’offres après inspection : elles doublaient les repères de cadrage et l’onglet de calque, et alourdissaient la grille. Également retirée : l’animation du cercle rouge sur chaque carte.

## Écarts justifiés
Aucune promesse de passage du collecteur ; collecte non connectée affichée comme telle. Aucun CV servi publiquement ; l’original reste intact sous `00_sources/`. Exemples marqués EXEMPLE, studios fictifs, liens désactivés. La recherche Europe ne vaut pas déclaration de mobilité. Aucune dédicace, signature personnelle ou tonalité affective. Aucun déploiement dans cette étape.

## JOA-015 — Passe finale du 18 octobre 2026
Instruction directe : sublimer l'univers actuel, son de gel naturel, lettres courtes et humaines. Préserver l'héritage Nexus/planète/Atelier/Chambre. Mise en œuvre : titre serif éditorial, matières lilas/nacrées, contrastes des actions sombres sur pastel, parcours mobile raccourci (filtres repliables, univers en rail), offre lisible avec score compact. Modes Glace/Nexus exclusifs ; sons coupables et ressource CC0 locale. Table lumineuse et lettres préparées séparément, intégration séquentielle. Écart assumé à l'ancienne DA papier : l'univers astral est explicitement demandé et validé par l'utilisateur. Miroir : retrait du second balayage des cartes et de l'interrupteur Glace doublonné. Aucun changement de données privées ni publication à ce stade.
