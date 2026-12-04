# Passation à GPT Astra — refaire et parfaire le design de Kami, en immersion (vidéo Higgsfield)

Écrit par Claude (Opus 5.5) le 24 octobre 2026, à 99 % de sa limite. Tu reprends **le design seulement** : l'apparence, les gabarits, l'immersion. Les fonctions (veille, score, chambre, Kami, évolutions) restent telles quelles.

À lire d'abord : `AGENTS.md`, `docs/FICHE_TECHNIQUE.md` (comment le site est réellement construit : jetons, polices, matières, mouvement, recettes), `docs/DIRECTION_ARTISTIQUE.md` (l'intention), `docs/JOURNAL.md`.

## 1. La mission

1. **Appliquer mes idées** (section 3), que je n'ai pas eu le temps de faire.
2. **Puis appliquer ta propre vision** : le site à son sommet, tel que toi tu le vois, visuellement parlant. L'utilisateur le demande expressément : mes idées + ton originalité = le meilleur site. Ose.
3. **Utiliser la vidéo générée** (Higgsfield, connecté à l'abonnement de l'utilisateur par le connecteur de ton côté) pour l'immersion : fonds vivants, transitions, scènes.

## 2. Ce qu'est le site (à ne jamais perdre)

- Veille emploi privée de Joanna Albert, nom d'artiste **Kami** (« papier » en japonais) : animatrice **2D cut-out** (Wakfu), **layout / posing**, **vidéo mapping**. Le site trouve, note et présente les offres ; il ne postule jamais.
- **Priorité absolue** : les offres, leur score expliqué, les contacts publiés restent lisibles et rapides. L'immersion est derrière, jamais devant.
- Vocabulaire visuel : papier découpé, attaches parisiennes, crayon bleu des roughs, crayon rouge des poses clés, calques Harmony, salle noire du vidéo mapping. Mouvement dessiné à **12 images/s**.
- Pages : Aujourd'hui (accueil), Offres, Atelier (vitrine publique), Contacts, Profil, la chambre (privée, avec Kami), Kami Studio (`constellation.html`). Modes : salle noire / papier clair, Dimension de Glace, Nexus (rouge par défaut). Six palettes + palette sur mesure : **tout passe par les jetons** (`--pal-*`, `--ink`…).

## 3. Mes idées, par ordre d'impact

1. **Fond vidéo vivant par mode** : une boucle Higgsfield discrète par ambiance (ciel de nuit en papier découpé pour la salle noire ; atelier baigné de lumière pour le papier clair ; glace pour la Glace ; braise pour le Nexus). Plein écran, sous un voile sombre, `muted autoplay loop playsinline`, image fixe (`poster`) sinon, **coupée en mouvement réduit** et quand l'onglet est caché, WebM + MP4 courts (8–12 s, 1080p, < 3 Mo). Recette : décor `FondVideo` dans `client/src/decors.tsx` + `shared/decors.ts` (voir § 8.1 de la fiche) ; Kami pourra alors le poser elle-même.
2. **Le moment signature jamais fait** : le mot **Kami** qui arrive en pièces de papier découpé tenues par des attaches, qui pivotent à 12 i/s puis se mettent en pose (une fois par jour, 2 s, interruptible). Une vidéo Higgsfield peut servir de référence de mouvement ; le rendu final en SVG pour rester net et léger.
3. **Carte d'offre = panneau de layout** : repères de cadrage au crayon bleu aux quatre coins, barre de score de 24 images, cercle rouge tracé une fois sur les poses clés. Aujourd'hui c'est encore trop « carte en verre » générique.
4. **Accueil plus cinématographique** : le titre « Opportunités du jour » en Instrument Serif posé sur une scène vidéo (lumière de projecteur qui balaie lentement, poussière dans le faisceau = vidéo mapping), les chiffres du jour en grands chiffres découpés.
5. **Transitions entre pages comme un changement de plan** : fondu au noir court ou « volet » de papier (200–300 ms), jamais sur chaque section.
6. **Atelier (vitrine publique)** : mur d'œuvres en vraie table lumineuse, œuvres posées comme des cellos, survol = la feuille se soulève (ombre de multiplane). Showreel en tête si Joanna en dépose un.
7. **La chambre comme une vraie pièce** : guirlande, bureau, tiroirs qui s'ouvrent ; une courte vidéo d'ambiance (lampe, fenêtre de nuit) derrière.
8. **Kami (la planète)** plus vivante : quelques poses animées (écoute, réfléchit, contente) en sprites ou courtes vidéos à fond transparent (WebM alpha) au lieu du dessin canvas actuel, en gardant le canvas en repli.
9. **Papier clair** à retravailler : texture de papier fine (une image tuilée légère), ombres de papier nettes ; aujourd'hui il est trop « blanc tableau de bord ».
10. **Mobile d'abord** : barre du bas, dock de Joanna et panneau Kami se chevauchent encore par endroits à 390 px ; harmoniser les hauteurs et les espacements.

## 4. Règles pour la vidéo (sinon le site s'effondre)

- Fichiers dans `source/client/public/media/` (pas de lien vers Higgsfield : leurs URL expirent) ; poids total chargé à l'accueil < 4 Mo ; `preload="metadata"`, chargement après le premier affichage des offres.
- Toujours une image `poster` ; `prefers-reduced-motion` → image fixe ; `document.hidden` → pause ; pas de son.
- Voile de lisibilité au-dessus (contraste du texte ≥ 4,5:1 mesuré dans les deux thèmes).
- Pas de personne réelle, pas de personnage protégé (Wakfu, Ghibli…), pas de texte ni logo dans les vidéos ; style inspiré, jamais copié.
- La vidéo reste un décor : retirer la vidéo ne doit rien casser.

## 5. Garde-fous et contrôle

- Ne touche pas aux scripts PHP (`*.php`), ni aux fonctions de la chambre, de Kami, de la veille. Design seulement.
- Casse de phrase, typographie française (`typo()`), pas d'émoji en icône, cibles 44 px, focus visible, mouvement réduit respecté.
- Branche `essai-…` → `essai.yml` vérifie types, tests, construction ; regarde les captures 390 × 844 et 1440 × 900 dans les deux thèmes avant de publier sur `main` (`publier.yml`).
- Entrée datée dans `docs/JOURNAL.md`, lignes dans `MANIFEST.md`, et mets à jour `docs/FICHE_TECHNIQUE.md` avec tes nouvelles recettes (vidéo) : Kami et Claude Code s'en servent pour leurs propres évolutions.

Bon travail. Fais-en le site le plus beau qu'ils aient vu.
