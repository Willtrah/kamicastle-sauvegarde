# Carte 01 — Coque de l'application et navigation (Kami)

Dépôt : `C:\Users\SaidiFamily\Desktop\kamicastle-site`, branche `claude/beta-fable`. Code : `source/` (React 19.3, Vite 7, TypeScript strict, zod 4, three 0.170). Racine Vite = `source/client`, `base: "./"`, sortie `source/dist`. Carte établie par lecture seule (aucun build ni test lancé).

Chemins ci-dessous relatifs à `source/client/` sauf mention.

---

## 1. Points d'entrée HTML et build

`source/vite.config.ts` déclare quatre entrées Rollup :

| Entrée | Fichier HTML | Script | Racine DOM | Rôle |
|---|---|---|---|---|
| `index` | `index.html` | `/src/main.tsx` | `#root` | Site actuel (Original + bascule BETA). Seule page avec `manifest.webmanifest`, `apple-touch-icon`, et enregistrement du service worker. `<html lang="fr" data-theme="dark">`, `theme-color #100a1d`, `robots noindex,nofollow`. |
| `constellation` | `constellation.html` | `/src/constellation/main.tsx` | `#racine` | « Kami Studio / Constellation » : seconde interface autonome (`Constellation.tsx`), enveloppée seulement par `ErreurApplication`. Pas de `StudioProvider`. Lit le même `kami-local-v1` et `kami-ice-v1`. Retour par `href="./"`. |
| `historique18` | `historique-20261018.html` | `/src/archives/20261018/client/src/main.tsx` | `#root` | Archive datée (interface du 18 octobre). |
| `historique25` | `historique-20261025.html` | `/src/archives/20261025/client/src/main.tsx` | `#root` | Archive datée (25 octobre). Clés localStorage isolées par préfixe `kami-archive-20261025-…`. Lien de retour injecté `href="/"`. |

Les archives (`src/archives/README.md`) : graphes de modules repris de Git, qui réutilisent les modules courants `shared/`, `collector/`, `studio/`. Consigne écrite : ne pas leur appliquer les correctifs visuels du site courant sans décision explicite.

Accès aux autres entrées depuis le site : pied de page (`<a href="constellation.html">✦ Ouvrir Kami Studio</a>`), et liste `ARCHIVES` + lien « Constellation » dans `TiroirAmbiance` (`src/v2/ambiance/TiroirAmbiance.tsx`). Ce sont des navigations pleines (rechargement), pas des routes.

Plugins Vite notables : `yamlPlugin`, `profilLettresPlugin`, `@tailwindcss/vite`, et `liste-hors-ligne` (build seulement) qui émet `hors-ligne.json` = `['./','./index.html', …tous les fichiers du bundle en .js .css .woff .woff2 .svg .png .webp .jpg]`. `manualChunks` : `node_modules/three` → chunk `three-igloo`. Alias : `@` → `client/src`, `@shared`, `@collector`, `@profil` (le code lu utilise des chemins relatifs `../../shared/...`). Serveur dev : port 5173, proxy `/chambre` et `/veille` vers `https://kamicastle.art` (pas de PHP local).

`public/manifest.webmanifest` : `name "Kami — Observatoire créatif"`, `short_name "Kami"`, `start_url "./"`, `scope "./"`, `display standalone`, `background_color #07061A`, `theme_color #100a1d`, icônes `icone-192.png`, `icone-512.png` (any maskable).

---

## 2. `main.tsx` — amorçage et fournisseurs

Ordre d'exécution (30 lignes) :

1. Imports CSS globaux, dans cet ordre : `studio/studio.css`, `index.css` (109 Ko), `light.css`, `finition.css`, `immersion.css`, `lecture.css`, `sobriete.css`, `tableau-prioritaire.css`, puis (ajout Codex) `beta/banc-titre.css`, `beta/atelier-beta.css`. Tous sont chargés statiquement dans l'entrée `index`, quelle que soit la version.
2. `document.documentElement.dataset.presentation = lirePresentation()`.
3. `appliquerVersionKami(lireVersionKami())` → `data-kami-version` sur `<html>` (ajout Codex).
4. `demarrerSobriete()` (`utils/sobriete.ts`) → `data-fluidite` + mesure de fluidité.
5. `data-theme` posé avant le premier rendu depuis `localStorage['kami-cosmos-v5']` (`'light'` sinon `'dark'`).
6. Rendu :

```tsx
<React.StrictMode>
  <ErreurApplication>          // components/ErrorBoundary.tsx
    <StudioProvider>           // studio/Studio.tsx
      <SessionPSDProvider>     // studio/SessionPSD.tsx (appelle useStudio → doit rester SOUS StudioProvider)
        <App/>
      </SessionPSDProvider>
    </StudioProvider>
  </ErreurApplication>
</React.StrictMode>
```

7. En production seulement : `navigator.serviceWorker.register('./sw.js')` au `load`.

### Fournisseurs

- `ErreurApplication` : classe error boundary. En erreur : `<main className="shell"><h1>Données incompatibles</h1><p role="alert">…` + bouton « Réessayer le chargement » (`location.reload()`). N'écrase pas le stockage.
- `StudioProvider` / `useStudio()` : contexte `StudioCtx` = `{ contenu, charge, indisponible, admin, edition, setEdition, carnet, idees, etat, derniereSauvegarde, ouvrir, fermer, patcher, texte, ecrireTexte, ajouterOeuvre, modifierOeuvres, retirerOeuvre, enregistrerCarnet, envoyerIdee, changerEtatIdee, nouvelleCle, planete, assistante, avecCle }`.
  - `contenu: Contenu` (type dans `studio/api.ts`) ; `contenu.theme = { palette, mode: ''|'dark'|'light', nexus: TeinteNexus, perso: PalettePerso|null, fond: string, photo: string }` ; aussi `contenu.site` (nom, accroche, bio, dispo, liens…), `contenu.textes` (Record clé → texte), `contenu.mur`, `contenu.commissions`.
  - Cache anti-flash : `localStorage['kami-contenu-v1']` (œuvres privées exclues).
  - Clé de la chambre gardée dans un `useRef` interne ; mémorisée sous `kami-chambre-cle` (localStorage si « durable », sinon sessionStorage). Reconnexion silencieuse au montage.
  - File de patchs en `useRef` + envoi différé 700 ms ; vidée à `visibilitychange`/`pagehide`. Un démontage du fournisseur perdrait la clé en mémoire, la file en attente, `admin`, `edition`, `carnet`, `idees`.
  - `Ed({k, def, as?, className?})` : texte éditable en place (contentEditable quand `edition`), Entrée valide, Échap annule, `data-ed={k}`.
- `SessionPSDProvider` / `useSessionPSD()` → `{ ouvrir(), ouverte }`. Rend, après `children`, l'iframe Photopea (`.session-psd-fenetre`, `role="dialog" aria-modal="false"`) et le bouton `.session-psd-reprendre`. Commentaire du code : « Monté au-dessus des routes : réduire ou changer de rubrique ne détruit jamais l'iframe ». Pose un `beforeunload` tant qu'une session est ouverte. Fermé automatiquement si `admin` devient faux.

**Conséquence BETA** : la bascule doit se faire SOUS ces trois enveloppes (dans ou à la place de `<App/>`), jamais en remontant l'arbre ni par navigation pleine page, sinon l'iframe Photopea et la session de chambre sont perdues.

---

## 3. Routage

Aucune bibliothèque. Routage par **hash** géré à la main dans `App.tsx` :

```ts
const [route,setRoute]=useState(()=>location.hash.slice(1)||'today');
// hashchange → setRoute(location.hash.slice(1)||'today'); window.scrollTo(0,0)
const detailId = route.startsWith('offre/') ? route.slice(6) : null;
const [routeBase='',sousRoute=''] = route.split('/');
const page = detailId ? 'detail'
  : routeBase==='atelier'||routeBase==='chambre' ? routeBase
  : navigation.some(([id])=>id===route)||route==='sources' ? route : 'inconnue';
```

`navigation` (constante module) : `[['today','Aujourd’hui'],['offres','Offres'],['salaires','Salaires'],['ajouter','Ajouter'],['atelier','Atelier'],['contacts','Contacts'],['profil','Profil']]`.

`<main id="contenu" data-page={page} data-dock={admin?'true':'false'} className="shell …">` : les CSS ciblent `data-page`.

### Toutes les routes

| Hash | `page` | Rendu | Comment y arriver |
|---|---|---|---|
| (vide) / `#today` | `today` | Accueil : `.astral-deck-unified` (hero, tableau de bord, scène 3D, médaillons) + `Pellicule` + `.board` (filtres + 5 fiches, 4 en Bureau) | Marque `.nav-brand`, onglet « Aujourd'hui », défaut |
| `#offres` | `offres` | `.page-heading` + `VeilleLigne` + `.board` complet | Onglet, CTA hero, « Toutes les offres », `Pellicule.onToutVoir` |
| `#offre/<id>` | `detail` | Fiche détaillée en ligne dans App (`ActionsCandidature`, `.detail-grid`, `Score`, `RepereOffre`, `ContactsPublies`) ; cherche dans `[...toutes, ...archives]` | Cartes d'offres, historique, salaires du moment, après import manuel |
| `#salaires` | `salaires` | `<Salaires offres={toutes} archives={archives}/>` (`components/Salaires.tsx`) | Onglet (classe `nav-secondary`), liens hero et résultats |
| `#ajouter` | `ajouter` | Formulaire d'import manuel en ligne dans App (`preparerImport`, aperçu, `importer`) | Onglet (classe `add`), états vides |
| `#atelier` | `atelier` | `<Atelier sous="" headingRef>` : onglet « Le mur » | Onglet, hero, chambre |
| `#atelier/table` | `atelier` | `TableLumineuse` (lazy) | Onglets internes de l'atelier, hero, `BancTitre` |
| `#atelier/pose-cle` | `atelier` | `PoseCle` (lazy) ; `#atelier/pantin` y est redirigé (ancienne adresse) | idem |
| `#atelier/commissions` | `atelier` | `Commissions` | onglets atelier |
| `#atelier/apropos` | `atelier` | `Apropos` | onglets atelier |
| `#contacts` | `contacts` | Liste des contacts publiés, en ligne dans App | Onglet (`nav-secondary`) |
| `#profil` | `profil` | Profil/CV depuis `shared/profil-joanna`, en ligne dans App | Onglet |
| `#sources` | `sources` | État des connecteurs (`sources.sources`), en ligne | Uniquement le bouton « Voir l'état des sources » du profil ; l'onglet Profil reste `aria-current` |
| `#chambre` | `chambre` | `<Chambre headingRef offres={toutes} beta={beta}/>` : `Porte` (saisie de la clé) si non admin, sinon `Piece` | `.chambre-entree` « Ma chambre » (topbar), `.etoile-secrete` (pied de page), 5 clics en moins de 1,5 s sur `.nav-brand` (`sceauKami`), `Dock`, `ouvrirTiroirChambre()` |
| autre | `inconnue` | Titre « Page introuvable » + bouton retour | — |

Sous-navigation de la chambre : **pas dans l'URL**. État interne `tiroir` de `Piece` (`studio/Chambre.tsx`). Tiroirs : principaux `assistante, courrier, candidatures, ambiance` ; atelier `mur, mots, dessin, psd, travail, idees, commissions, comptes, carnet, cle`. Ouverture programmée : `ouvrirTiroirChambre(t)` (variable module `tiroirDemande` + `location.hash='chambre'` + évènement `kami:tiroir`), `ouvrirPostulerPartout()`.

Hors routes, toujours montés par App : `<Dock/>` (si `page!=='chambre'`, visible seulement si `admin`), `KamiBaladeuse` (si `immersif && nexus && !enBureau && page!=='chambre'`).

Titres : table `titres` dans App (`today: 'Opportunités du jour'`, `offres: 'Toutes les offres'`, etc.). Le `<title>` du document n'est jamais mis à jour.

---

## 4. Dimensions, thèmes, présentations

Trois axes indépendants, plus des réglages serveur.

### 4.1 Présentation (`components/PresentationSite.tsx`)

`type Presentation = 'lecture' | 'studio' | 'immersif'`. Clé `kami-presentation-v2`. `lirePresentation()` renvoie `studio`/`lecture` si stocké, sinon `immersif`. Posée sur `<html data-presentation>`. `immersif = presentation==='immersif'` conditionne décors, scènes 3D, dimensions, `FicheOffre` (sinon `OffreCarte`), limitation à 5 fiches sur l'accueil. `Pellicule` masquée en `lecture`. Le composant `PresentationSite` (un `<select>`) existe mais n'est pas rendu par App ; le choix se fait dans `TiroirAmbiance`.

### 4.2 Dimensions (ambiances) — `type AmbianceDecor = 'nuit'|'nexus'|'glace'|'sakura'|'bureau'` (`v2/decor/DecorPeint.tsx`)

Ordre : `ORDRE_DIMENSIONS = ['nuit','nexus','glace','sakura','bureau']` (`v2/ambiance/PortailDimensions.tsx`).

| Id | Nom affiché (`PLAQUES[id].nom`) | État App | Clé localStorage | Attribut `<html>` | Scène 3D propre |
|---|---|---|---|---|---|
| `nuit` | Étoiles filantes | aucun booléen actif | (toutes les autres à `false`) | — | Astrolabe / Planète orbitale / Hologramme |
| `nexus` | Nexus | `nexus` | `kami-nexus-v1` (`CLE_NEXUS`) | `data-nexus` | Planète Kami (`sceneMode 'kami'`) |
| `glace` | Glace | `ice` | `kami-ice-v1` | `data-ice` | Igloo des offres (`'igloo'`, three.js lazy) |
| `sakura` | Sakura | `eden` | `kami-eden-v1` | `data-eden` | Arbre de Kami (`'sanctuaire'`) |
| `bureau` | Bureau | `bureau` | `kami-bureau-v1` | aucun | aucune (photo fixe, `IndicateursBureau`, 4 fiches) |

- Valeurs stockées : chaînes `'true'`/`'false'`. Priorité de lecture : glace > nexus > eden > bureau.
- Dérivé : `ambianceV2 = ice?'glace':eden?'sakura':nexus?'nexus':bureau?'bureau':'nuit'` ; `enBureau = immersif && ambianceV2==='bureau'`.
- Changement : `choisirAmbiance(a)` → délègue à `basculerNexus(garderScene?, silencieux?)`, `basculerGlace()`, `basculerEden()`, `setBureau`. Chaque bascule éteint les autres, joue son son (`playNexusActivationSound`, `playFreezeShockwaveSound`, `jouerCarillonKawaii(6)` + `parlerVoixKami('eden-bienvenue')`), arme des transitions (`nexusActivating` 1600 ms, `freezing` 1900 ms → classe `is-shaking` sur `.shell`) et change `sceneMode`.
- `sceneMode : 'astrolabe'|'planete'|'hologramme'|'igloo'|'kami'|'sanctuaire'` — non mémorisé, déduit des clés au démarrage ; un effet ramène à `'planete'` quand la dimension propriétaire est quittée.
- Nexus partagé entre pages/onglets : `nexus.ts` (`lireNexus`, `ecrireNexus`, `ecouterNexus` via évènement `kami-nexus` + `storage`). Intensité « fusion » : `kami-nexus-fusion-v1` (`CLE_FUSION`, défaut 87), `appliquerFusion` pose `--nexus-fusion`, `--nexus-overdrive`, `data-fusion-level`. Bandeau `.nexus-reset-zero-banner` si fusion > 150.
- Teinte du Nexus : `TeinteNexus = 'rouge'|'bleu'` ; choix visiteur `kami-nexus-teinte-v1` (évènement `kami-nexus-teinte`), sinon `contenu.theme.nexus` ; `data-nexus-teinte` ; palettes canvas `ENCRES`.
- Hors présentation immersive : un effet force `nexus/ice/eden/bureau` à `false`.

**Sélecteurs** (tous dans `.topbar-actions`, `App.tsx`) :
1. `RaccourcisDimensions` (`v2/ambiance/RaccourcisDimensions.tsx`, `.rd`, boutons `.rd-b.rd-<id>` `data-ambiance`) : un bouton par dimension, immersif seulement.
2. `TiroirAmbiance` (`.ambiance-declencheur` « Ambiance ») : en immersif, ouvre `PortailDimensions` plein écran (cinq châssis, aperçu puis bouton d'entrée, animation `DUREE_ENTREE = 760` ms) avec la rangée de réglages ; sinon un tiroir simple (Papier clair, Sons, Présentation, archives).
3. Dans les scènes : `.stage-mode-switch` (choix de scène), `Hologramme999` (`onNexus`, `onTeinte`), `KamiBaladeuse` (`onToggleNexus/Ice/Eden/Dark`).

Images des dimensions : `public/media/v2/<id>.webp` et `<id>-avant.webp`, chargées avec `?v=20261029b`.

### 4.3 Clair / sombre

`dark` ↔ `data-theme='dark'|'light'`, clé `kami-cosmos-v5` (`'dark'|'light'`), écrite seulement sur choix explicite (`choisirTheme`). Sans choix : `contenu.theme.mode` du serveur, sinon sombre.

### 4.4 Réglages venus de la chambre (serveur, `contenu.theme`)

- `data-palette` = `sakura` (eden) / `nuit` (glace) / `nuit` ou `braise` (nexus bleu/rouge) / sinon `contenu.theme.palette`.
- `appliquerPalettePerso(p|null, clair)` (`palette.ts`) : pose/retire les variables `VARIABLES_PERSO` (`shared/palette-perso`) quand `palette==='perso'` hors dimensions.
- `data-fond = contenu.theme.fond` ; si `fond==='photo'` et `theme.photo`, `FondPhoto` (`decors.tsx`, `.fond-photo` + `.fond-photo-voile.est-sombre|est-clair`) remplace `DecorPeint` hors dimensions.
- `decors.tsx` exporte aussi `SCENES_DECOR` (`ciel`/`cinema` → `FondCinema`, `cosmos` → `CosmosCanvas`, `prairie` → `FondPrairie`) : non importé par App.tsx (usage ailleurs non vérifié).

### 4.5 Autres préférences

| Préférence | Clé | Module |
|---|---|---|
| Décor en pause | `kami-ambiance-pause-v2` (l'ancienne `-v1` est effacée) ; évènement `kami-ambiance-change` | `components/FondCinema.tsx` : `ambianceEnPause()`, `reglerPauseAmbiance(b)`, `EVENEMENT_AMBIANCE` |
| Sons | `kami-sound-v1` (`'on'|'off'`, actif par défaut) ; évènement `kami-studio-sound-change` | `utils/sound.ts` : `isStudioSoundEnabled`, `setStudioSoundEnabled` |
| Niveau graphique | `kami-fluidite-v1` (`niveau|manuel` ou `niveau|horodatage`, 15 jours) ; `?fluidite=riche|fluide|sobre` ; `data-fluidite` ; évènement `kami-fluidite` | `utils/sobriete.ts` : `niveauGraphique`, `dprDecor`, `dprScene`, `ipsDecor`, `ipsScene`, `partDecor`, `enDefilement` |
| Offres consultées | `kami-consultees-v1` (6 max) | `utils/consultees.ts` |
| État local des offres | `kami-local-v1` | `state.ts` |

Autres clés repérées (hors coque) : `kami-table-lumineuse-v1`, `kami-signature-jour`, sessionStorage `kami-planete-fil-v1`, `kami-planete-commentaires-v1`, `kami-chambre-assistante-v1`.

---

## 5. Bascule BETA actuelle (« Banc-titre », commit `ab536af`, auteur Codex)

Fichiers ajoutés : `src/beta/BancTitre.tsx` (97 lignes), `src/beta/banc-titre.css` (511 lignes, 57 sélecteurs `[data-kami-version]`), `src/beta/atelier-beta.css` (374 lignes, 87 sélecteurs). Docs associées : `source/docs/MATRICE_PARITE_BETA.md`, `PASSATION_BETA_FABLE.md` ; `source/docs/BETA_DIRECTION.md` est présent mais non suivi par git.

### API de `beta/BancTitre.tsx`

```ts
export type VersionKami = 'originale' | 'beta';
export function lireVersionKami(): VersionKami      // new URLSearchParams(location.search).get('version')==='beta'
export function appliquerVersionKami(v): void       // document.documentElement.dataset.kamiVersion = v
export function ecrireVersionKami(v): void          // history.replaceState : ajoute/retire ?version=beta
export function BasculerVersion({beta,onClick})     // <button class="kami-version"> « Essayer la BÊTA » / « Version originale »
export function CadreScene({beta,children})         // beta : <details class="beta-scene"> ; enfants montés seulement après 1re ouverture
export function BancTitre()                         // <details class="beta-banc"> : étude de pivot SVG + curseur #beta-image 1..24, lien #atelier/table
```

- **Paramètre d'URL** : `?version=beta` (dans `location.search`, avant le hash).
- **Clé de stockage** : aucune. La version n'est mémorisée ni en localStorage ni en sessionStorage. Elle survit à la navigation par hash et au rechargement tant que l'URL garde le paramètre ; elle est perdue via `./`, `/`, `constellation.html`, `historique-*.html`, ou le `start_url` de la PWA.
- **Effet** : attribut `data-kami-version="beta|originale"` sur `<html>` + état React `version` dans `App`.

### Ce qui a été branché

- `main.tsx` : import des deux CSS bêta (toujours chargées) ; `appliquerVersionKami(lireVersionKami())` avant le rendu.
- `App.tsx` :
  - `const [version,setVersion]=useState(lireVersionKami); const beta=version==='beta'; basculerVersion()` (écrit l'URL, pose l'attribut, change l'état).
  - `<BasculerVersion>` en premier dans `.topbar-actions`.
  - Accueil : `<p className="beta-ardoise"><strong>Banc-titre</strong><span>Veille et atelier</span></p>` avant le `h1` ; libellé `Score ≥ N %` au lieu de `Correspondances ≥ N %` ; `MotKami` masqué ; CTA primaire supplémentaire « Voir les correspondances » (pose `scoreMin = max(seuil, f.scoreMin)`), « Explorer les offres » rétrogradé en `.hero-atelier` ; `<BancTitre/>` inséré avant la scène ; la scène `.stage` enveloppée dans `<CadreScene beta>` (repliée, montée paresseusement).
  - `<Chambre … beta={beta}/>`.
- `studio/Chambre.tsx` : prop `beta` sur `Chambre` (défaut `false`) et `Piece`. En bêta : tiroirs directs = `travail, dessin, psd` + les quatre principaux ; les sept autres en « Outils de l'atelier » ; tiroir initial `travail` (au lieu de `assistante`) ; kicker « Banc-titre · Espace de travail privé » et texte d'intro modifiés ; bouton « Verrouiller la chambre » (`fermer`) dans l'en-tête.

**Nature** : c'est un re-habillage CSS du même arbre React plus quelques branches conditionnelles. Aucun composant n'est démonté à la bascule hormis la scène 3D (changement de parent `CadreScene` → remontage) et `MotKami`. Ce n'est pas une coque distincte et rien n'est chargé à la demande.

---

## 6. Anatomie de `App.tsx` (534 lignes, 68,8 Ko ; lignes très longues)

Un seul composant `App` (lignes 110-534) sans découpage ; tout l'état vit dans sa portée.

| Lignes | Bloc | Enchevêtrement |
|---|---|---|
| 1-54 | Imports (≈45 modules), `ANALYSES` + `analyseMemo(o)` (cache module d'analyse par offre), lazy `Igloo`, `PlaneteKami`, `SanctuaireKami` | faible |
| 56-108 | Aides module, non exportées : `Icon`, `NexusIcon`, `IceIcon`, `SakuraIcon` (les trois dernières inutilisées dans le JSX lu), `navigation`, `minuscule`, `ContactsPublies({offre,copier})`, `pluriel`, `Oeil`, `Perforations` | faible, extractibles |
| 111-118 | Version BETA | faible |
| 119-190 | Présentation, route, état local (`lireEtat`), ~25 `useState`, thème/palette/teinte, `sceauKami`, persistance des dimensions | fort : effets DOM globaux sur `<html>` |
| 192-237 | Nexus partagé, `basculerNexus/Glace/Eden`, minuteurs, voix | fort (états croisés, sons) |
| 238-258 | Chargement des données : `historique_initial.json`, `offres.json`, `sources_status.json`, `useVeille` | moyen, extractible en hook |
| 259-294 | `enregistrer`, `statut`, écoute `kami:statut`, `copier`, mémos `toutes`, `nbPartout`, `archives` (différé), `visibles`, `rangsSalaire`, `salairesDuMoment`, compteurs, `filtre`, `detail`, `page`, `titres`, import manuel (`analyser`, `importer`, `saisir`), `meilleur`, `parCalque`, `seuil`, `collecteReelle` | moyen : logique pure mêlée à l'état |
| 295-313 | `ambianceV2`, `enBureau`, `nbAccueil`, `choisirAmbiance`, `isFloreActive`, `sonGivre`, `carteOffre` | moyen |
| 316-330 | Couches de fond : `FondPhoto` / `DecorPeint`, `CouchesVivantes`, `.pause-pastille`, bandeau Nexus | lié aux dimensions |
| 331-336 | Lien d'évitement `.skip`, `nav.tabs` | faible |
| 337-354 | `main.shell`, `.changement-plan`, `header.topbar`, erreurs, `.notice` | moyen |
| 355-449 | Accueil : hero, `hero-dashboard`, recherche, villes, scène 3D (une expression ternaire géante), médaillons `.kami-stories-bar`, `Pellicule` | très fort |
| 450-452 | `.page-heading`, `Atelier`, `Chambre` | faible (composants autonomes) |
| 453-496 | `.board` : filtres, historique, salaires du moment, tri, sélection, « Postuler partout », liste | fort |
| 497-516 | Détail d'offre | moyen (dépend de `detail`, `archives`, `statut`, `copier`) |
| 517-528 | `Salaires`, contacts, profil, ajouter, sources, inconnue | faible à moyen |
| 529-533 | Pied de page, `Dock`, `KamiBaladeuse` | faible |

Rien n'est exporté d'App.tsx à part `default App`. Les règles métier (dédoublonnage, filtres, tri, salaires, score) sont déjà dans `shared/` et `collector/` ; ce qui est piégé dans App, c'est l'orchestration : chargement, fusion veille/historique/imports, état local, dimensions.

### Couture recommandée pour une coque BETA

Constat : `App` mélange (a) données et état métier, (b) effets globaux sur `<html>` (thème, dimensions, palette), (c) rendu Original. Une BETA « entièrement différente » ne peut pas réutiliser (a) sans extraction.

Couture la plus propre, sans toucher à `main.tsx` au-delà du nécessaire :

1. **Garder `main.tsx` tel quel** (`ErreurApplication > StudioProvider > SessionPSDProvider`). L'aiguillage se fait dans le composant rendu à la place d'`<App/>`.
2. **Extraire un hook de données partagé** depuis App lignes 123-129 et 238-294, par exemple `src/donnees/useOffresKami.ts`, renvoyant : `{ toutes, archives, visibles, f, setF, filtre, tri, setTri, selection, setSelection, salaireCroissant, local, statut, enregistrer, veille, actualiserVeille, sources, dataError, storageError, notice, setNotice, visitePrecedente, nouvelles, pertinentes, sauvees, meilleur, seuil, collecteReelle, rangsSalaire, salairesDuMoment, import manuel }`. Il doit rester **monté une seule fois au-dessus de la bascule** : `useVeille` lance une relecture réseau au montage, l'effet de montage écrit `derniereVisite` dans `kami-local-v1` (un remontage ferait disparaître les badges « nouveau »), et les filtres/tri/sélection sont de l'état React non persisté.
3. **Extraire un hook de route** (`useRouteHash()` → `{route, page, sousRoute, detailId}`) et, si la BETA garde les dimensions, un hook `useDimensions()` (lignes 133-237, 297-309).
4. **Aiguillage** : un composant racine mince (dans App ou un nouveau `Racine`) appelle les hooks partagés puis rend soit l'arbre Original, soit `const CoqueBeta = lazy(() => import('./beta/CoqueBeta'))` sous `<Suspense>`, en lui passant les données par props ou par un contexte (`DonneesKamiContext`). `Dock` et `SessionPSDProvider` restent communs.
5. **CSS** : importer les feuilles de la BETA depuis le module lazy (elles partiront dans son chunk) et les préfixer par `:root[data-kami-version="beta"]`. Les CSS Original restent chargées et globales : la coque BETA doit éviter les classes `.shell`, `.topbar`, `.tabs`, `.hero`, `.panel`, `.btn`… ou assumer leur héritage.
6. **Réutilisables tels quels** : `Atelier({sous, headingRef})`, `Chambre({headingRef, offres, beta})`, `Dock()`, `Salaires({offres, archives})`, `VeilleLigne({vue, actualiser})`, `FicheOffre`/`OffreCarte`, `ActionsCandidature({offre})`, `TiroirAmbiance(ReglagesAmbiance)`, `Ed`.
7. **Contrat à respecter par la BETA** : un `h1 tabIndex={-1}` recevant le `headingRef` partagé ; racine dans `#root` (le portail d'ambiance rend `#root` inerte) ; conserver les écouteurs `kami:statut`, `kami:demande`, `kami:tiroir`.

---

## 7. Données : chargement et forme d'une offre

### Sources (toutes dans `App.tsx`)

1. `fetch(BASE_URL + 'data/historique_initial.json')` → `offresFichierSchema.safeParse` → `historique`.
2. `Promise.allSettled` de `data/offres.json` et `data/sources_status.json` (`cache:'no-store'`, `parse` strict) → `donnees`, `sources`, `demo`, `dataError`.
3. `useVeille(onEtat)` (`useVeille.ts`) → serveur `veille/veille.php` :
   - `chargerVeille(signal)` (`veille.ts`) : `GET veille/veille.php?a=etat` → `EtatVeille | null`.
   - `demanderRafraichissement(force, signal)` : `GET …?a=rafraichir[&force=1]` → `'demarre'|'frais'|'en_cours'|'indisponible'`.
   - Au montage : charge l'état ; si `ageSec > intervalle` (défaut 21600 s) ou rien, demande une relecture puis sonde à 6, 9, 14, 20, 30, 45, 60 s.
   - Retour : `{ vue: VeilleVue, actualiser() }`.

```ts
interface EtatVeille { offres: OffresFichier; sources: SourcesFichier|null; historique?: OffresFichier; maj: string; ageSec: number; intervalle: number; enCours: boolean }
interface VeilleVue  { disponible: boolean; maj: string|null; enCours: boolean; nbOffres: number; evenement: string|null }
```

`lireOffres` tolère un fichier partiellement invalide (garde les offres valides d'origine `reelle`). Dans App, le rappel fait : `setOffresVeille(e.offres.offres)` ; fusion de `e.historique` ; `setDonnees(prev=>prev??e.offres)` ; `setDemo(false)` ; `setDataError('')` ; `setSources`.

### Composition

```ts
toutes   = dedoublonner([...(offresVeille ?? offres.json réelles).filter(reelle), ...local.imports]).map(o=>({...o, analyse: analyseMemo(o)}))
archives = dedoublonner(historique).filter(o=>!indexOffres(toutes)(o)).map(analyse).sort(ordrePublication)   // différé : requestIdleCallback (4 s max) ou 2,5 s, immédiat sur #offre/… et #salaires
visibles = filtrer(toutes, f, local.statuts) [+ sélection a_regarder] puis tri : 'recent' → ordrePublication ; 'salaire' → trierParSalaire ; 'score' → ordre de filtrer()
```

`ordrePublication(a,b)` (`ordre-publication.ts`) : date de publication décroissante, repli sur `dateCollecte`, puis `id`.

### Type utilisé par l'interface (`source/shared/types.ts`)

```ts
type Offre = {
  id: string;
  origine: 'reelle' | 'exemple' | 'import_manuel';
  titre: string; entreprise: string;
  lieu: { ville: string|null; pays: string|null; codePays: string|null /* 2 lettres */ };
  teletravail: 'sur_site'|'hybride'|'total'|'inconnu';
  contrat: 'CDI'|'CDD'|'CDDU'|'Freelance'|'Stage'|'Alternance'|'Inconnu';
  dureeLibelle: string|null; experienceLibelle: string|null;
  datePublication: string|null;   // ISO date ou datetime avec décalage
  dateCollecte: string;
  description: string;
  urlOrigine: string;             // http(s) sans identifiants
  sources: { sourceId: string; nom: string; url: string; vuLe: string }[];   // au moins 1
  contacts: { type: 'email'|'telephone'|'nom'|'lien_candidature'; valeur: string; libelle?: string }[];
  contactsNote: string|null;
  salairePublie?: unknown;        // vérifié par shared/salaires.ts
};
interface OffreAnalysee extends Offre { analyse: Analyse }
interface Analyse { score: number; poseCle: boolean; framesSur24: number; specialites: Specialite[]; specialitePrincipale: Specialite|null;
  criteres: ScoreDetail[]; pointsForts: string[]; manques: Manque[]; plafond: string|null }
interface ScoreDetail { cle: 'specialite'|'logiciels'|'lieu'|'contrat_niveau'|'langues'; nom; demande; possede; points; max; notes: string[] }
interface Manque { terme: string; categorie: 'logiciel'|'competence'|'langue'|'experience'|'lieu'|'contrat'; message: string }
type Specialite = 'cut_out_2d' | 'layout_posing' | 'video_mapping';
type Statut = 'nouvelle'|'a_regarder'|'postule'|'reponse'|'ecartee';
type OffresFichier = { version: 1; origine: 'reelle'|'exemple'; genereLe: string; offres: Offre[] };
type SourcesFichier = { version: 1; origine; genereLe; sources: SourceEtat[] };
```

Libellés : `LIBELLE_SPECIALITE`, `LIBELLE_STATUT`, `LIBELLE_CONTRAT`, `LIBELLE_TELETRAVAIL`. L'analyse est calculée côté client par `analyserOffre(offre, profil)` (`source/collector/scoring/score.ts`, profil `source/shared/profil-joanna`).

### Filtres (`source/shared/offres.ts`)

```ts
interface Filtres { recherche: string; specialites: Specialite[]; scoreMin: number; lieu: string; contrat: string; teletravail: string; source: string; statut: string; origine: string; depuis: string; salaire: string }
```
`filtresInitiaux`, `filtrer`, `dedoublonner`, `indexOffres`, `memeOffre`, `VILLES_PRIORITAIRES`, `rangLieu`. État React seulement, jamais persisté ni mis dans l'URL.

### État local (`state.ts`)

```ts
STORAGE_KEY = 'kami-local-v1'
type EtatLocal = { version: 1; imports: Offre[]; statuts: Record<string, Statut>; derniereVisite: string|null }
etatVide(); lireEtat(storage) → {etat, erreur}; ecrireEtat(storage, etat); avecStatut(etat,id,statut); avecImport(etat,offre)
```
Lecture illisible → état vide + erreur, et App bloque alors toute écriture (les données existantes ne sont jamais écrasées). `derniereVisite` est réécrite à chaque montage ; la valeur précédente reste dans `visitePrecedente` (ref).

---

## 8. Service worker (`public/sw.js`, cache unique `kami-v1`)

- **install** : `fetch('./hors-ligne.json', no-store)` puis `cache.addAll(liste)` (atomique, erreur avalée) ; `skipWaiting()`.
- **activate** : supprime les caches d'un autre nom ; `clients.claim()`.
- **fetch** (GET même origine seulement) :
  - chemin contenant `/chambre/` ou `/planete/` : jamais intercepté ;
  - `mode==='navigate'` : réseau d'abord ; la réponse est copiée sous la clé `./index.html` ; hors ligne → `./index.html` du cache ;
  - `/veille/` : réseau d'abord, copie en cache si `ok`, repli cache avec `ignoreSearch` ;
  - tout le reste : cache d'abord, rafraîchi en arrière-plan (les réponses `ok` sont mises en cache).

### Conséquences pour des médias lourds

1. Pré-cache à l'installation = tout le bundle en `.js .css .woff(2) .svg .png .webp .jpg`, y compris les chunks des archives, de Constellation, `three-igloo` et tout futur chunk BETA. Toute image importée par le code (`import x from './x.webp'`) est téléchargée à l'installation par chaque visiteur.
2. `.glb`, `.mp4`, `.webm`, `.hdr`, `.ktx2`, `.avif`, `.gif` ne sont pas dans la liste : non pré-cachés, donc absents hors ligne avant une première utilisation.
3. Les fichiers de `public/` (noms non hachés) sont servis cache d'abord : une version remplacée sous le même nom reste périmée une visite. Le code contourne déjà cela avec `?v=20261029b` (la clé de cache inclut la requête, chaque `?v` ajoute une entrée).
4. Le cache n'est jamais purgé (nom fixe, aucune limite) : anciens chunks hachés et médias s'accumulent.
5. Vidéo : les requêtes `Range` renvoient 206 ; `rep.ok` est vrai mais `cache.put` rejette une réponse partielle (rejet non rattrapé, sans effet sur la lecture). Les vidéos ne sont donc pas mises en cache en pratique.
6. Total actuel : `public/media` 1,9 Mo, `public/audio` 1,8 Mo, `public/data` 560 Ko.
7. Recommandation pour `.glb` et vidéo : les placer dans `public/media/…` avec nom versionné, chargement à la demande, hors pré-cache ; prévoir un repli (poster) hors ligne. Élargir `liste-hors-ligne` ou exclure certains chemins du SW exige de modifier `vite.config.ts` / `sw.js`.

---

## 9. Clavier, focus, annonces, préférences (niveau coque)

- **Lien d'évitement** : `<a className="skip" href="#contenu">` → `heading.current?.focus()` (le hash n'est pas modifié).
- **Focus au changement de route** : `heading.current?.focus()` quand `route` change (pas au premier rendu). Un seul `ref` `heading` : sur le `h1` du hero, de `.page-heading`, ou passé à `Atelier`/`Chambre` (`headingRef`). `hashchange` fait aussi `window.scrollTo(0,0)`.
- **Raccourcis globaux** : aucun raccourci clavier global dans la coque. Seuls gestes « cachés » : 5 clics sur `.nav-brand`, étoile `.etoile-secrete`.
- **Clavier local** :
  - `TiroirAmbiance` : dialogue modal (`role="dialog" aria-modal="true"`), `inert` posé sur `#root`, focus initial sur la dimension active, piège de tabulation sur les éléments visibles, Échap ferme, focus rendu au déclencheur ; rendu par `createPortal(document.body)`.
  - `PortailDimensions` : flèches gauche/droite/haut/bas entre châssis, `aria-expanded`/`aria-controls`, bouton « Réglages » au téléphone.
  - `Dock` : Échap ferme le panneau Kami et rend le focus au bouton.
  - `Ed` (édition) : Entrée valide, Échap annule, propagation stoppée.
- **Annonces** : `.notice` (`role="status" aria-live="polite"`, messages de statut/copie/import) ; `dataError` et `storageError` en `role="alert"` ; `.pause-pastille` `role="status"` ; `VeilleLigne` `role="status" aria-live="polite"` (`vue.evenement`, effacé après 14 s) ; `.archive-avertissement` `role="status"` ; `ErreurApplication` `role="alert"`.
- **ARIA de navigation** : `nav.tabs aria-label="Navigation principale"`, `aria-current="page"` (Offres aussi actif sur le détail, Profil sur Sources) ; groupes `aria-pressed` pour tri, sélection, villes, calques, scènes ; `.changement-plan` (`key={route}`, `aria-hidden`) rejoue une transition à chaque route.
- **Mouvement réduit** : App coupe le son de glace si `prefers-reduced-motion` ou onglet caché ; `PortailDimensions` saute l'animation d'entrée ; `DecorPeint.useMouvementReduit` suit la préférence en direct ; `demarrerSobriete` ne mesure pas ; `utils/sound.ts` refuse de créer le contexte audio en mouvement réduit ; la plupart des canvas testent la media query eux-mêmes.
- **Pause du décor** : bouton `.studio-sound.decor-pause` (`aria-pressed`) dans la topbar, bascule dans le portail, pastille « Décor en pause / Reprendre ». `portailOuvert` suspend `CouchesVivantes` et `KamiBaladeuse` sans toucher à la préférence.
- **Son** : bascule « Sons du studio » dans `TiroirAmbiance` ; jamais activé par un changement de décor.

Évènements `window` personnalisés : `kami-nexus`, `kami-nexus-teinte`, `kami-ambiance-change`, `kami-studio-sound-change`, `kami-fluidite`, `kami-consultees`, `kami:statut` (`detail {id, statut:'postule'}`, émis par `CandidaturesGroupe`, écouté par App), `kami:demande` (texte confié à Kami, écouté par `Dock`), `kami:tiroir` (id de tiroir, écouté par `Piece`).

Attributs posés sur `<html>` : `data-theme`, `data-presentation`, `data-kami-version`, `data-fluidite`, `data-palette`, `data-fond`, `data-ice`, `data-nexus`, `data-eden`, `data-nexus-teinte`, `data-fusion-level` ; variables `--nexus-fusion`, `--nexus-overdrive`, `--decor-lumiere`, `--decor-accent`, `--decor-ombre`, variables de palette sur mesure.

Classes CSS structurantes : `.skip`, `.tabs` (`.nav-brand`, `.add`, `.nav-secondary`, `.nav-note`), `.shell` (`.is-shaking`, `.est-edition`), `.changement-plan`, `.topbar` (`.topbar-identite`, `.topbar-actions`), `.kami-version`, `.rd`, `.ambiance-declencheur`, `.chambre-entree`, `.astral-deck-unified`, `.hero` (`.hero-large`, `.hero-text`, `.hero-dashboard`, `.day-sheet`, `.hero-search-hub`, `.villes-rapides`, `.hero-paths`), `.stage` (`.stage-mode-switch`, `.plane`, `.peg-bar`), `.kami-stories-bar`, `.page-heading`, `.board` (`.filters`, `.results`, `.offers`), `.panel`, `.detail-grid`, `.btn` / `.btn.primary`, `.text-link`, `.dock`, `.beta-ardoise`, `.beta-banc`, `.beta-scene`.

---

## 10. Pièges

1. La version BETA n'est pas mémorisée : uniquement `?version=beta`. Toute navigation pleine page la perd.
2. Les CSS bêta sont chargées pour tout le monde et surchargent l'Original via `:root[data-kami-version="beta"]` (certaines règles en `!important`).
3. `App` est un monolithe : démonter `App` pour monter une autre coque relance `useVeille`, réécrit `derniereVisite` (plus de « nouveau »), et perd filtres, tri, sélection, saisie d'import, notice.
4. Passer en présentation `studio` ou `lecture` remet les quatre dimensions à `false` et les effets de persistance écrivent `'false'` : le choix de dimension est perdu au retour en immersif.
5. `SessionPSDProvider` doit rester sous `StudioProvider` et au-dessus de toute bascule ; `fermer()` (verrouiller) ferme la session PSD.
6. `TiroirAmbiance` rend `#root` inerte et se rend dans `document.body` : tout portail BETA rendu dans `#root` serait inerte pendant l'ouverture.
7. SW : en navigation, toute page (y compris `constellation.html` et `historique-*.html`) est copiée sous la clé `./index.html` ; hors ligne, l'accueil peut alors servir la dernière page visitée.
8. SW : pré-cache de tout le bundle image/JS/CSS à l'installation ; cache jamais purgé ; fichiers `public/` périmés sans `?v=`.
9. `#offre/<id>` : l'id est lu brut (`route.slice(6)`) alors qu'un lien l'encode (`encodeURIComponent`) ; sans effet avec les ids actuels `offre-<hex>`.
10. `#sources` et les tiroirs de la chambre n'ont pas d'entrée de navigation propre.
11. `StrictMode` : effets doublés en dev ; le code prend soin de jouer les sons hors des updaters.
12. `analyseMemo` est un cache module (clé `titre|longueur description|60 premiers caractères|contrat|ville|télétravail`), partagé tant que le module est chargé.
13. `CadreScene` en bêta change le parent de `.stage` : la scène 3D est démontée/remontée à chaque bascule de version.
14. `lecture.erreur` (stockage illisible) bloque `enregistrer` pour toute la session.
15. Le dev local proxifie `/chambre` et `/veille` vers la production.
