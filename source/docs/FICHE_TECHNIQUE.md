# Fiche technique du style Kami

À lire avant tout changement visuel du site, par Kami (quand elle écrit une consigne) et par Claude Code (quand il fait une évolution). Elle décrit **ce qui est réellement en place** : outils, fichiers, jetons, recettes. But : qu'un ajout sur mesure (un décor, une rubrique, une animation) ait la même finition que le reste du site, sans le copier.

Ordre d'autorité : `AGENTS.md` > `docs/MISSION.md` > `docs/DIRECTION_ARTISTIQUE.md` (l'intention) > cette fiche (la réalisation). Là où le site a évolué depuis la direction artistique d'origine (verre fumé, Space Grotesk, titres en Instrument Serif), c'est le site actuel qui fait foi : on prolonge son style, on ne revient pas à la maquette.

---

## 1. Les règles d'or (si tu ne lis que ça)

1. **Tout passe par les jetons.** Jamais une couleur en dur pour un élément d'interface : `var(--ink)`, `var(--graphite)`, `rgba(var(--pal-cool-rgb), 0.4)`… Ainsi la palette choisie par Joanna (six palettes, ou sur mesure) et le papier clair s'appliquent tout seuls.
2. **Deux thèmes, toujours.** Salle noire (`html[data-theme="dark"]`, par défaut) et papier clair (`html[data-theme="light"]`). Tout ajout doit être lisible dans les deux.
3. **Ce qui est dessiné avance à 12 images par seconde** (`steps()` en CSS, ou une horloge à `1000 / 12` ms). Les transitions d'interface restent fluides : 120 à 220 ms, `cubic-bezier(0.22, 1, 0.36, 1)`.
4. **Mouvement réduit respecté** : avec `prefers-reduced-motion: reduce`, on affiche directement la pose finale (aucune boucle, aucune parallaxe).
5. **Cibles tactiles de 44 × 44 px**, focus visible (`outline: 2px solid var(--kraft)`), conçu d'abord pour un téléphone de 390 px.
6. **Typographie française** : casse de phrase, « guillemets » avec espaces insécables, espace fine avant `; : ! ?`, espace insécable avant `%`. Dans le code : `typo()` de `shared/texte-fr.ts`.
7. **Aucune ressource tierce à l'exécution** : pas de CDN, pas de police Google en ligne, pas de traqueur. Tout est dans le dépôt.
8. **Pas d'émoji comme icône** : des SVG en ligne (`viewBox="0 0 24 24"`, `stroke="currentColor"`).
9. **Ce n'est pas un tableau de bord SaaS** : pas de rangées de cartes identiques à ombre grise, pas de surtitres en capitales espacées partout, pas de flèche « → » ajoutée aux boutons.
10. **Le contenu passe avant le décor** : les offres, le score et les contacts restent lisibles et rapides à atteindre. Un décor est derrière, jamais devant.

---

## 2. Les outils et leurs emplacements

| Outil | Version / origine | Où | Sert à |
|---|---|---|---|
| React | 19 (npm `react`, `react-dom`) | `source/client/src` | Toute l'interface |
| Vite | 7 (npm `vite`, `@vitejs/plugin-react`) | `source/vite.config.ts` (protégé) | Construction ; découpe en morceaux chargés à la demande (`lazy(() => import(...))`) |
| TypeScript strict | 5.9 | `source/tsconfig.json` (protégé) | Types ; `npm run check` |
| Tailwind | 4 (`@import "tailwindcss"` en tête d'`index.css`) | `index.css` | Réinitialisation de base ; le style du site est écrit à la main en CSS, pas en classes utilitaires |
| three.js | 0.170.0 (npm `three`) + `RoomEnvironment`, `RoundedBoxGeometry` | `components/Igloo.tsx` seulement | La seule scène 3D lourde (l'igloo des offres), chargée à la demande |
| WebGL natif | navigateur, sans bibliothèque | `constellation/Ciel.ts` | Champ d'étoiles de Kami Studio (≈ 4 Ko au lieu de 130 Ko) |
| Canvas 2D | navigateur | `CosmosCanvas`, `NexusCanvas`, `PlaneteKami`, `FrostDendrites`, `FrostCursorWake` | Ciel, pluie du Nexus, planète en papier découpé, givre |
| SVG en ligne | navigateur | `FondPrairie`, icônes, cercles de pose clé | Dessins nets à toute taille, animables en CSS |
| Web Audio | navigateur | `client/src/utils/sound.ts` | Sons synthétisés (planète, Nexus, porte de la chambre, boîte à idées) ; coupés si le son est coupé, la page cachée ou le mouvement réduit |
| Son enregistré | Freesound 452645 (kyles, CC0) | `client/public/audio/ice-freeze.mp3` | Le gel de la Dimension de Glace |
| Dictée et voix | Web Speech API du navigateur | `PlaneteKami.tsx`, `BoiteIdees.tsx`, `Assistante.tsx` | Parler à Kami ; seulement au toucher du micro |
| Polices | fichiers woff2 auto-hébergés, licence SIL OFL (licences à côté) | `client/src/assets/fonts/` | Voir § 4 |
| Vitest | 4 (`jsdom`, Testing Library) | `source/shared/*.test.ts`, `client/src/*.test.ts` | Tests ; la logique nouvelle a son test |
| Playwright, axe-core, Lighthouse | npm (développement) | `source/scripts/recette-*.mjs`, `lighthouse.mjs` | Recette visuelle et accessibilité (lancées par un humain ou un agent qui a un terminal) |
| Claude (API Anthropic) | Opus 5.5 ; îles en Haiku 5.5 | `client/public/planete/api.php` (protégé) | Le raisonnement de Kami ; la clé reste sur le serveur |
| Higgsfield (API) | `https://api.higgsfield.ai`, modèle par défaut Seedream 4 (`/bytedance/seedream/v4/text-to-image`), 2K | `client/public/planete/api.php` (protégé) ; clé dans `kami_prive/higgsfield.json` | Les vraies images (fond de site, illustration) : Kami écrit la description, Joanna lance ; l'image est rangée dans `chambre/medias/` |
| Claude Code | GitHub Actions | `.github/workflows/kami-evolution.yml` (protégé) | Les évolutions du code demandées à Kami |

Ce qui n'existe pas et qu'il ne faut pas inventer : aucune banque d'images, aucune bibliothèque d'animation (GSAP, Framer Motion, Lottie). Les illustrations du site sont **dessinées en code** (SVG, Canvas), **créées par Higgsfield** à la demande de Kami (§ 8.7), ou viennent du **mur de Joanna** (ses images, `urlMedia()`).

---

## 3. Carte des fichiers de style

Chargés dans cet ordre par `client/src/main.tsx` (le dernier gagne) :

| Fichier | Rôle |
|---|---|
| `studio/studio.css` | Atelier, chambre, bandeau de Joanna (« dock »), panneau Kami, tiroirs |
| `index.css` (≈ 3 700 lignes) | Polices, jetons, palettes, thèmes, base typographique, accueil, panneaux, boutons, offres, modes Glace et Nexus |
| `light.css` | Ajustements du papier clair (les vitrines de démonstration restent sombres) |
| `finition.css` | Dernière passe « observatoire d'artiste » : titre de l'accueil en Instrument Serif, rythmes, téléphone |
| `components/*.css` | Chargés par leur composant : `planete-kami.css`, `planete.css`, `igloo.css`, `modes.css`, `pellicule.css`, `lettre.css`, `veille.css` |
| `studio/assistante.css`, `studio/table-lumineuse.css` | L'assistante (Kami) et la table lumineuse, chargées à la demande |
| `constellation/constellation.css` | Kami Studio (`constellation.html`), page à part avec ses polices |

Pour un ajout : un fichier CSS **à côté du composant**, importé par lui. Ne pas allonger `index.css`.

---

## 4. Typographie

| Police | Fichier | Rôle | Réglages en place |
|---|---|---|---|
| Space Grotesk (variable 300–700) | `space-grotesk-latin-normal.woff2` | Titres h1–h3, boutons, étiquettes | `font-weight: 700`, `letter-spacing: -0.03em` (h1 `-0.035em`), `text-wrap: balance` |
| Atkinson Hyperlegible Next (variable 300–700) | `atkinson-hyperlegible-next-latin-wght-normal.woff2` | Texte courant | `16px/1.6`, chiffres tabulaires (`font-variant-numeric: tabular-nums`) |
| Instrument Serif, italique 400 | `instrument-serif-latin-400-italic.woff2` | Grands titres éditoriaux (« Opportunités du jour ») | `italic 400 clamp(3.5rem, 5.4vw, 5.8rem) / .98`, `letter-spacing: -.035em` ; 3,35 rem sur téléphone |
| Bricolage Grotesque (largeur variable) | `bricolage-grotesque-latin-wdth-normal.woff2` | Kami Studio seulement (`--titre`) | Pourcentages condensés |

Échelle : h1 `clamp(2.25rem, 4.4vw, 3.85rem)` interligne 1,04 ; h2 `1.45rem` ; h3 `1.25rem` ; texte d'introduction `1.02rem`, `max-width: 58ch`, couleur `var(--graphite)`. Chaque `@font-face` a `font-display: swap`. Quatre fichiers woff2 au plus par page : pour une nouvelle police, en remplacer une plutôt qu'en ajouter (fichier latin, licence libre copiée à côté).

---

## 5. Couleurs : les jetons

### Sur `<html>`, les attributs qui pilotent tout

| Attribut | Valeurs | Posé par |
|---|---|---|
| `data-theme` | `dark` (salle noire), `light` (papier clair) | `main.tsx` puis `App.tsx` |
| `data-palette` | `nuit`, `sakura`, `elfique`, `braise`, `aurore`, `argent`, `perso` | `App.tsx` (choix de Joanna ; « nuit » en Glace, « braise » en Nexus rouge) |
| `data-ice` | `true` / `false` | Dimension de Glace |
| `data-nexus` | `true` / `false` | Mode Nexus |
| `data-nexus-teinte` | `rouge` (défaut), `bleu` | `nexus.ts`, `appliquerTeinte()` : choix du visiteur (bouton-pastille `components/BoutonTeinte.tsx` dans la barre du haut, l'en-tête de Kami Studio et l'hologramme ; `localStorage` `kami-nexus-teinte-v1`), sinon `theme.nexus` de la chambre (`teinteAffichee()`) |
| `data-fond` | identifiant de décor (`ciel`, `prairie`…) | `App.tsx` (voir § 8.1) |

### Les jetons de palette (changent avec la palette)

`--pal-cool`, `--pal-cool-lt`, `--pal-cool-xlt` (froid : liens, reflets), `--pal-hot` (vif : poses clés, nouveautés, action principale), `--pal-warm` (doux : dorures, bordures), `--pal-violet`, `--pal-violet-b`, `--pal-violet-c-rgb`. Chacun existe aussi en `-rgb` (« 56, 189, 248 ») pour `rgba(var(--pal-cool-rgb), 0.4)`. Palette sur mesure : `shared/palette-perso.ts` (`variablesPalette()` calcule les mêmes jetons à partir de quatre couleurs et garantit 4,5:1 pour le texte), posée par `client/src/palette.ts`.

### Les jetons de thème

| Jeton | Salle noire | Papier clair | Usage |
|---|---|---|---|
| `--paper` | `#05050b` | `#f6f4fc` | Fond de page |
| `--sheet` | `#090915` | `#ffffff` | Feuille, carte |
| `--ink` | `#f6f5ff` | `#141036` | Texte principal |
| `--graphite` | `#a5a2c8` | `#5b528a` | Texte secondaire |
| `--rough` / `--key` / `--kraft` / `--violet` / `--cobalt` | palette | teintes foncées par palette | Accents (repères, pose clé, attaches, calques) |
| `--line`, `--line-soft` | filets à 17 % / 9 % | idem en violet | Séparations |
| `--glass`, `--glass-elevated` | `rgba(8, 9, 20, .78)` / `.88` | blanc `.84` / `.94` | Panneaux en verre fumé |
| `--glass-border`, `--glass-border-strong` | doré 18 % / froid 42 % | violet / bleu | Bords de panneau |
| `--plane-0`, `--plane-1`, `--plane-2` | ombres de plan | ombres légères | Profondeur, comme un banc multiplane : jamais la même ombre partout |

### Le Nexus et l'hologramme

`--nx-a`, `--nx-b`, `--nx-clair`, `--nx-fond`, `--nx-panneau-rgb`, `--nx-vif-rgb` ; `--holo`, `--holo-texte`, `--holo-bouton`, `--holo-fond`… Rouge braise par défaut, bleu électrique avec `data-nexus-teinte="bleu"`, cyan en Glace. Dans les canvas : `encresNexus()` de `nexus.ts`, jamais de couleur en dur.

### Lire un jeton depuis un canvas

```ts
const css = getComputedStyle(document.documentElement);
const froid = css.getPropertyValue('--pal-cool-rgb').trim(); // « 56, 189, 248 »
ctx.fillStyle = `rgba(${froid}, 0.6)`;
```
Relire les jetons quand `data-palette` ou `data-theme` change (un `MutationObserver` sur `document.documentElement`, ou la palette en dépendance d'effet React).

---

## 6. Matières et composants

**Panneau** (`.panel`) — la matière de base :
```css
background: linear-gradient(180deg, rgba(16,22,46,.42) 0%, rgba(8,9,21,.88) 45%, rgba(5,5,12,.94) 100%);
backdrop-filter: blur(26px) saturate(160%);
border: 1px solid var(--glass-border);
border-radius: 18px;
padding: 24px 22px 22px;
box-shadow: var(--plane-1);
/* papier clair : background: var(--glass); */
```

**Bouton** (`.btn`) : pilule `border-radius: 999px`, `min-height: 44px`, Space Grotesk 700 à `0.9rem`, `background: var(--glass-elevated)`, `border: 1px solid var(--glass-border-strong)`, `transition: transform .18s cubic-bezier(.22,1,.36,1)`. **Action principale** (`.btn.primary`) : `linear-gradient(135deg, var(--pal-hot) 0%, #a855f7 55%, #6366f1 100%)`, texte blanc, lueur `0 4px 20px rgba(var(--pal-hot-rgb), .32)`. Au toucher : `translateY(1px) scale(.98)`. Une seule action principale par écran.

**Rayons** : 18 px pour les panneaux, 999 px pour boutons et puces, 12 à 14 px pour les petites cartes. **Repère de section** : l'étoile `✦` en `var(--cobalt)` avec une lueur (`.page-context::before`). **Titre de l'accueil** : Instrument Serif italique (§ 4).

**Les marqueurs du métier** (à réutiliser plutôt qu'inventer) : barre de score de 24 images, cercle rouge de pose clé tracé une fois (`animation: tracer .65s steps(10)`), repères de cadrage au crayon bleu, calques à œil façon Toon Boom Harmony, feuille d'exposition.

---

## 7. Le mouvement

| Quoi | Comment | Exemple en place |
|---|---|---|
| Animation dessinée (pantin, planète, cercle rouge) | Paliers à 12 i/s : `steps(n)` ou horloge `1000 / 12` | `Kami.tsx` (setInterval 1000 / 12), `PlaneteKami.tsx` (fanions, ballons, nuages), `tracer` |
| Réponse à un geste | 120 à 220 ms, `cubic-bezier(.22, 1, .36, 1)` | boutons, ouverture d'une fiche |
| Décor vivant | Lent, peu d'éléments animés à la fois, regroupés | `FondPrairie.tsx` : trois groupes d'herbe qui ondulent (`skewX`), lucioles |
| Caméra, manège, pluie de lumière | Fluide (`requestAnimationFrame`) | `PlaneteKami`, `NexusCanvas` |

Interdit : fondu ou glissement à l'entrée de chaque section, survol animé sur toutes les cartes, parallaxe décorative. Chaque boucle `requestAnimationFrame` s'arrête quand la page est cachée (`document.hidden`) et quand le composant disparaît ; le canvas limite la densité de pixels à 2 (`Math.min(devicePixelRatio, 2)`).

```css
@media (prefers-reduced-motion: reduce) {
  .mon-decor * { animation: none !important; }
}
```
En JavaScript : `window.matchMedia('(prefers-reduced-motion: reduce)').matches` → dessiner une seule image fixe.

---

## 8. Recettes

### 8.1 Un nouveau décor derrière tout le site

C'est ce que Joanna demande quand elle dit « mets un fond… ». Trois fichiers, **aucun script du serveur** :

1. `client/src/components/FondXxx.tsx` : le dessin, sur le modèle de `FondPrairie.tsx`.
   - Un seul élément racine, `position: fixed; inset: 0; z-index: 0; pointer-events: none`, `aria-hidden="true"`.
   - SVG `viewBox` large (1600 × 1000) avec `preserveAspectRatio="xMidYMax slice"` (le bas reste visible sur téléphone), ou Canvas 2D plein écran pour beaucoup de particules.
   - Reçoit `dark: boolean` : une version salle noire et une version papier clair.
   - **Qualité « HD »** : vectoriel ou canvas à la densité de l'écran, donc net partout. Profondeur par couches (lointain, milieu, premier plan), lumière cohérente (une source, des reflets du même côté), ombres de papier découpé (forme dupliquée, décalée, noire à 15–20 %), dégradés de ciel à trois arrêts ou plus, détails à plusieurs échelles (grandes masses, puis textures fines : brins, feuilles, étoiles), un peu de hasard **fixe** (graine) pour que la scène reste la même à chaque visite.
   - Un voile en dégradé par-dessus (sombre 15 à 35 % en salle noire) pour que les panneaux restent lisibles.
   - Animation légère et regroupée (§ 7), arrêtée en mouvement réduit.
2. `shared/decors.ts` : une ligne `{ id: 'xxx', nom: 'Nom lisible', mot: 'Une phrase', puces: ['#…', '#…', '#…'] }` (identifiant en minuscules, chiffres et tirets).
3. `client/src/decors.tsx` : une ligne `xxx: FondXxx` dans `SCENES_DECOR`.

Le décor apparaît alors dans la chambre (L'ambiance, « Le décor »), et Kami peut le poser ou l'enlever d'une phrase. Le poser fait partie de l'évolution : elle se publie, puis Joanna (ou Kami) le choisit. Les modes Glace et Nexus gardent leurs propres scènes ; sur un décor, les panneaux passent en verre plus clair (fin d'`index.css`, `html[data-fond]`).

### 8.2 Une nouvelle rubrique sur l'atelier ou l'accueil

- Pages : `studio/Atelier.tsx` (atelier public), `App.tsx` (accueil, offres, contacts, profil), `studio/Chambre.tsx` (chambre).
- Un composant dans `studio/` ou `components/`, son CSS à côté.
- Texte modifiable par Joanna : passer par `<Ed k="cle.du.texte" def="Texte par défaut"/>` et l'ajouter à `TEXTES_SITE` (`shared/assistant-chambre.ts`) pour que Kami puisse le réécrire. Un test vérifie que chaque texte déclaré existe dans les pages.
- Contenu réglé dans la chambre (textes, mur, commissions) : il vit sur le serveur ; ne pas le recopier en dur.

### 8.3 Une animation dessinée (pantin, élément qui bouge « comme en anim »)

SVG ou Canvas, articulations par pivots (`transform-origin` au point d'attache), poses clés interpolées **par paliers** à 12 i/s. Une pose finale sans animation pour le mouvement réduit. Modèles : `Kami.tsx`, le visage de `PlaneteKami.tsx` (clignements, joie, réflexion).

### 8.4 Une scène 3D

Seulement si la 3D apporte quelque chose. three.js 0.170 est déjà là : charger la scène à la demande (`const Scene = lazy(() => import('./components/Scene'))` + `Suspense` avec un repli texte), arrêter le rendu hors écran, rendu logiciel toléré (prévoir un message de repli si WebGL manque, comme `Igloo.tsx`). Pour des points ou des étoiles, du WebGL natif suffit (`constellation/Ciel.ts`).

### 8.5 Un son

Dans `utils/sound.ts`, synthétisé avec Web Audio (oscillateurs, bruit filtré, enveloppes courtes), via `getAudioContext()` qui le coupe quand le son est coupé, la page cachée ou le mouvement réduit. Jamais de son au chargement : seulement en réponse à un geste.

### 8.6 Une image de Joanna

Ses images sont sur le mur (`contenu.mur`, chaque élément a `fichier` et `mini`) ; URL avec `urlMedia(item.fichier)`. Ne jamais placer une image trouvée ailleurs : droits inconnus.

### 8.7 Une vraie image (photo, peinture, illustration) avec Higgsfield

Claude ne génère pas d'image ; Kami décrit, Higgsfield peint. Dans la chambre, Kami renvoie un champ `image` (description en anglais) : la carte « Image à créer avec Higgsfield » la montre, Joanna touche « Créer l'image », l'image arrive en 2K dans `chambre/medias/kami-img-….png|jpg|webp`, puis « Mettre en fond » pose `theme.photo` et `theme.fond = 'photo'` (composant `FondPhoto` de `client/src/decors.tsx`, couvrant, avec un voile pour la lisibilité).

Une bonne description : sujet, plans (premier plan, lointain), lumière et heure, palette, style (« cinematic matte painting », « hand-painted animation background », « 2D cut-out paper »), cadrage large, **centre calme** (le texte du site passe devant), « no text, no logo », jamais de personne réelle ni de personnage protégé. Format 16:9 pour un fond, 21:9 pour une bannière.

Pour un décor **animé** ou qui doit réagir à la palette, c'est un décor en code (§ 8.1), pas une image.

### 8.8 Couleurs nouvelles

Ne pas ajouter de couleurs en dur : demander une palette (Kami pose une palette sur mesure directement) ou utiliser les jetons. Pour un élément qui doit avoir sa propre couleur (un décor), la choisir en accord avec les jetons de la palette « nuit » et vérifier le contraste du texte posé dessus.

---

## 9. Contrôle avant publication

Le workflow vérifie seul : types (`npm run check`), tests (`npx vitest run`), construction (`npm run build`). À vérifier en relisant son propre code (Claude Code n'a pas de navigateur ici) :

| Contrôle | Seuil |
|---|---|
| Contraste | 4,5:1 pour le texte, 3:1 pour les grands textes et les icônes, dans les deux thèmes |
| Cibles | 44 × 44 px |
| Téléphone | Rien ne déborde à 320 et 390 px de large |
| Mouvement réduit | Pose finale, aucune boucle |
| Poids | JavaScript initial sous 200 Ko compressés (aujourd'hui ≈ 68 Ko pour le site + ≈ 124 Ko de React partagé) ; une scène lourde est chargée à la demande |
| Typographie | Casse de phrase, `typo()`, aucune capitale décorative |
| Test du miroir | Retirer un élément décoratif avant de finir, et dire lequel dans le compte rendu |

---

## 10. Limites, et comment faire quand même

| Limite | Pourquoi | Ce qu'on fait |
|---|---|---|
| Claude ne génère pas d'image | Claude écrit du texte et du code | Higgsfield (§ 8.7) quand la clé est posée ; sinon dessiner en code (§ 8.1) ou une image du mur |
| Scripts du serveur (`*.php`), `package.json`, configuration de construction | Ils gardent les clés et tournent avec des droits ; une évolution ne peut pas les toucher | Les décors, textes et rubriques n'en ont pas besoin ; sinon, la boîte à idées |
| Pas de nouvelle dépendance npm | Pas de `npm install` pendant une évolution | Faire avec React, three.js, Canvas, SVG et CSS |
| Pas de navigateur pendant l'évolution | Claude Code n'a ni commande ni réseau | Relire soigneusement ; le workflow vérifie types, tests et construction |

## 25 octobre — Couche immersion
Lire `IMMERSION_LIVRAISON_20261025.md` avant toute retouche : `immersion.css` est la dernière couche de styles, `FondCinema` gère les scènes locales et leurs préférences, `useMatiereCarte` remplace le mouvement des annonces. `ciel` désigne le jardin vidéo ; `cosmos` conserve le Canvas historique. Le contrôle Nexus de Claude est conservé. Le champ public de la planète reste sur papier clair dans les deux modes et emploie une encre propre explicitement opaque pour éviter la cascade globale. Aucun nouveau paquet. Médias servis localement ; poster et pause obligatoires.
