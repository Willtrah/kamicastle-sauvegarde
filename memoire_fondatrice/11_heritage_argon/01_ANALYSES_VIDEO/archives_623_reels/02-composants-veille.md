# Carte 02 — Composants de l'interface et veille emploi

Dépôt : `C:\Users\SaidiFamily\Desktop\kamicastle-site`, branche `claude/beta-fable`.
Racine du code : `source/`. Tous les chemins ci-dessous sont relatifs à `source/` sauf mention contraire.
Dossier cartographié : `client/src/components/` (54 fichiers suivis par git, 14 153 lignes, environ 719 Ko de sources).

Niveau de lecture, pour savoir à quoi se fier :
- Lus en entier : `Offre.tsx`, `BoutonPostuler.tsx`, `Candidature.tsx`, `Lettre.tsx`, `Salaires.tsx`, `VeilleLigne.tsx`, `Pellicule.tsx`, `Observatoire.tsx`, `Modes.tsx`, `BoutonTeinte.tsx`, `useMatiereCarte.ts`, `PresentationSite.tsx`, `GlypheAtelier.tsx`, `ErrorBoundary.tsx`, `SignatureKami.tsx`, `voix/VoixIrisee.tsx`, `bouton-postuler.css`, `candidature.css`, et hors dossier `state.ts`, `useVeille.ts`, `ordre-publication.ts`, `studio/CandidaturesGroupe.tsx`, `utils/consultees.ts`.
- Lus par extraits ciblés (en-têtes, props, états, appels réseau, stockage) : `Kami.tsx`, `KamiBaladeuse.tsx`, `PlaneteKami.tsx`, `Planete.tsx`, `Igloo.tsx`, `SanctuaireKami.tsx`, `Hologramme999.tsx`, `CosmosCanvas.tsx`, `EdenSakuraCanvas.tsx`, `NexusCanvas.tsx`, `FondCinema.tsx`, `FondPrairie.tsx`, `FrostCursorWake.tsx`, `FrostDendrites.tsx`, `planete-avancee.ts`, `App.tsx` (lignes très longues, lu par zones), `shared/types.ts`, `shared/offres.ts`.
- Non lus : les fichiers `.test.tsx`, le détail des CSS autres que les deux cités, le JSX complet de `PlaneteKami.tsx`.

---

## 1. Inventaire de `client/src/components/`

### 1.1 Veille emploi (cœur fonctionnel)

| Fichier | Rôle |
|---|---|
| `Offre.tsx` (215 l.) | `OffreCarte` (carte d'offre des présentations « lecture » et « studio »), `Score` (bloc de score 24 images), `dateLisible`. |
| `BoutonPostuler.tsx` (77 l.) + `bouton-postuler.css` | Bouton « Postuler » à aura, menu de possibilités immédiates. Le CSS porte aussi `.postuler-partout`. |
| `Candidature.tsx` (61 l.) + `candidature.css` | `ActionsCandidature` (bandeau de la fiche détaillée) et `EnvoiCandidature` (envoi réel d'une candidature par e-mail, dans la lettre). |
| `Lettre.tsx` (461 l.) + `lettre.css` | `LettreDialogue` : feuille modale de lettre de motivation (brouillon local, tons, annuler/rétablir, Super Kami via Anthropic, copie, fichier texte, impression). Exporte aussi `genererLettre`, `raisonFournisseur`. |
| `Salaires.tsx` (257 l.) + `salaires.css` | Page « Les salaires publiés » (`Salaires`) et `RepereOffre` (repère de minimum officiel sur la fiche détaillée). |
| `VeilleLigne.tsx` (46 l.) + `veille.css` | Ligne d'état de la veille automatique (« N annonces vérifiées, relue il y a X »), bouton Actualiser, `depuis()`. |
| `Pellicule.tsx` (130 l.) + `pellicule.css` | « Les dernières trouvailles » : bande horizontale des 14 annonces les plus récemment collectées, sans score. Exporte `ordreRecent`. |
| `useMatiereCarte.ts` (72 l.) | Hook d'inclinaison 3D et de reflet de la carte au survol (pointeur fin seulement). |

### 1.2 Kami : compagnon, planètes et discussions

| Fichier | Rôle |
|---|---|
| `KamiBaladeuse.tsx` (1224 l.) + `kami-baladeuse.css` (725 l.) | La petite planète qui se promène sur tout le site, avec fenêtre de discussion (texte, dictée, voix), commandes locales (dimensions, palettes, filtres). |
| `PlaneteKami.tsx` (1317 l.) + `planete-kami.css` | Scène « Planète Kami » du mode Nexus : manège d'îles-offres en canvas 2D, discussion avec moteur local et mode avancé (Claude via `planete/api.php`). Export par défaut protégé par un garde d'erreur, repli `PlaneteRepli`. |
| `planete-avancee.ts` (126 l.) | Client du mode avancé : `modeAvanceDisponible`, `demanderAvance`, `commenterAvance`, `compacter`, `resumeProfil`, `commentairesEnSession`. |
| `voix/VoixIrisee.tsx` (55 l.) + `voix/voix-irisee.css` | Kit vocal partagé : `MicroIrise`, `SceneEcoute`, `useEnergieVoix`, `styleVoix`, `IconeEnvoyer`, `IconeVoix`. |
| `Kami.tsx` (961 l.) | `Kami` (astrolabe céleste animé en canvas 2D, signature du jour) et `KamiStatique` (logo SVG). |
| `SignatureKami.tsx` (93 l.) + `signature-kami.css` | Logo « Kami » en papier articulé (SVG animé par CSS), dans la barre du haut. |
| `SanctuaireKami.tsx` (708 l.) | Scène de la dimension Sakura : cerisier et lanternes-offres, canvas 2D. Réutilise `planete-kami.css`. |

### 1.3 Scènes de données (héros de l'accueil)

| Fichier | Rôle |
|---|---|
| `Planete.tsx` (279 l.) + `planete.css`, `planete-shader.ts`, `planete-geometrie.ts` | Planète orbitale WebGL (shader plein écran) avec satellites-offres en SVG ; filtre par spécialité. |
| `Hologramme999.tsx` (455 l.) | Poste de pilotage du Nexus : cubes-offres en canvas 2D, intensité « fusion » sans plafond, interrupteur Nexus, choix de teinte. |
| `Igloo.tsx` (928 l.) + `igloo.css` | Igloo 3D (three.js) de la dimension Glace : chaque offre est un cube de glace. Export par défaut protégé, repli `IglooRepli`. |
| `Observatoire.tsx` (138 l.) | Ancienne sphère WebGL à anneau proportionnel aux spécialités, plus `SigneKami`. **Non monté** : aucun import trouvé hors `archives/`. |

### 1.4 Décors plein écran (aucune donnée métier, sauf mention)

| Fichier | Rôle |
|---|---|
| `CosmosCanvas.tsx` (1698 l.) | Ciel étoilé et aurores, canvas 2D plein écran. |
| `EdenSakuraCanvas.tsx` (851 l.) | Décor Sakura (collines, koï, pétales, lucioles), une ou deux toiles 2D. |
| `NexusCanvas.tsx` (414 l.) | Décor Nexus (pluie matricielle, vortex, cubes) ; reçoit en `etiquettes` les noms de studios des dernières annonces. |
| `FondCinema.tsx` (137 l.) + `fond-cinema.css` | Vidéo de fond (`media/kami-jardin.mp4`, `media/kami-glace.mp4`) avec poster ; porte aussi la préférence de pause d'ambiance. |
| `FondPrairie.tsx` (109 l.) | Décor prairie en SVG pur (mémoïsé). |
| `FrostCursorWake.tsx` (108 l.) | Sillage de givre derrière le curseur (canvas 2D, pointeur fin). |
| `FrostDendrites.tsx` (178 l.) | Givre qui gagne l'écran à l'activation de la Glace (canvas 2D). |

Tous sont montés par `client/src/v2/vivant/CouchesVivantes.tsx` (et non par `App.tsx` directement), sauf `FondPrairie` dont le point de montage n'a pas été vérifié (cité dans `decors.tsx`).

### 1.5 Petits contrôles et utilitaires

| Fichier | Rôle |
|---|---|
| `Modes.tsx` + `modes.css` | `InterrupteurMode` : interrupteur `role="switch"` avec état lisible ON/OFF. |
| `BoutonTeinte.tsx` + `bouton-teinte.css` | Pastille de teinte du Nexus (rouge/bleu). |
| `PresentationSite.tsx` | `lirePresentation()` et type `Presentation`. Le composant `PresentationSite` (sélecteur) n'est importé nulle part hors archives ; seuls `lirePresentation` et le type servent. |
| `GlypheAtelier.tsx` | Six pictogrammes SVG décoratifs de l'atelier. |
| `ErrorBoundary.tsx` | `ErreurApplication` : garde d'erreur global, monté dans `main.tsx`. |

### 1.6 Tests (non lus)

`BoutonPostuler.test.tsx`, `Candidature.test.tsx`, `KamiBaladeuse.test.tsx`, `Lettre.test.tsx`, `Salaires.test.tsx`, `immersion.test.tsx`.

---

## 2. La carte d'offre

### 2.1 Deux cartes, pas une

Piège majeur : selon la présentation, `App.tsx` (fonction locale `carteOffre`, ligne 313) rend
- `FicheOffre` (`client/src/v2/fiche/FicheOffre.tsx`, hors dossier) quand `presentation === 'immersif'` (valeur par défaut) ;
- `OffreCarte` (`components/Offre.tsx`) pour `lecture` et `studio`.

Les deux reçoivent les mêmes props, sauf `vedette` (seulement `OffreCarte`). La BETA doit choisir laquelle sert de référence ; les deux utilisent `BoutonPostuler` et `LettreDialogue`.

### 2.2 Signature de `OffreCarte`

```ts
OffreCarte(props: {
  offre: OffreAnalysee;
  statut: Statut;
  nouveau: boolean;
  vedette?: boolean;          // défaut false ; première carte de l'accueil
  afficherScore?: boolean;    // défaut true ; App passe tri === 'score'
  salaireEnAvant?: boolean;   // App passe tri === 'salaire'
  rang?: number;              // rang du salaire (ex aequo compris)
  onStatut?: (s: Statut) => void;
})
Score(props: { offre: OffreAnalysee })
dateLisible(s: string | null): string   // 'Non précisée' si null, sinon fr-FR jour/mois court/année
```

### 2.3 Champs affichés (dans l'ordre du DOM)

1. Décor, tous `aria-hidden` : `span.blue-signature-streak`, `div.tilt-glare`, `svg.card-botanical-watermark`, `span.layout-reperes`.
2. `.card-top` : spécialité principale (`LIBELLE_SPECIALITE[spec]`, sinon « Studio & Pipeline ») avec `i.swatch.<spec>` ; badge, par priorité : « Pose clé » (si `afficherScore && poseCle`) → « Ajout Studio » (`origine === 'import_manuel'`) → « Nouvelle » (`nouveau`) → libellé du contrat.
3. `.offer-body` :
   - en tri salaire et si un salaire existe : `.carte-salaire` (rang, montant `formaterSalaire`, « soit … » si devise ≠ EUR ou période ≠ an) ;
   - `.offer-ident` : titre en lien `#offre/<id encodé>` (préfixe `[EXEMPLE]` retiré), entreprise (« (fictif) » retiré), `.metadata` : lieu (`ville, pays`, sinon « France & Europe »), `contrat · télétravail`, « Salaire publié : … » hors tri salaire ;
   - puis soit `Score`, soit « Publiée le / Repérée le <date> » quand le score est masqué.
4. `dl.fit` : « Points forts CV » = `analyse.pointsForts.slice(0,3)` joints par ` · ` (repli : « Expérience studio vérifiée. ») ; « Focus & Prérequis » = `analyse.manques.slice(0,2).map(m => m.message)` (repli : « Concordance complète avec les productions du CV. »).
5. `.offer-footer` : `BoutonPostuler`, puis « Annonce d'origine ↗ » (si offre réelle avec `urlOrigine`) ou « Voir la fiche », bouton étoile `.btn-bookmark-inline` (`aria-pressed`), et `span.status-small` avec `LIBELLE_STATUT[statut]`.

Classes de la racine : `article.panel.offer-panel.<spec|hors>` plus `key` (pose clé visible) et `featured` (vedette).

### 2.4 Explication du score

Type (dans `shared/types.ts`) :

```ts
interface Analyse {
  score: number; poseCle: boolean; framesSur24: number;
  specialites: Specialite[]; specialitePrincipale: Specialite | null;
  criteres: ScoreDetail[];      // 5 critères : specialite, logiciels, lieu, contrat_niveau, langues
  pointsForts: string[];
  manques: Manque[];            // { terme, categorie, message }
  plafond: string | null;       // raison d'un plafonnement du score
}
interface ScoreDetail { cle: CritereCle; nom: string; demande: string; possede: string; points: number; max: number; notes: string[] }
```

- Le calcul vit dans `collector/scoring/score.ts` (`analyserOffre(offre, profil)`), appelé côté client dans `App.tsx` via `analyseMemo` (cache par id et empreinte du contenu). Le seuil de pose clé est `profil.score.seuil_pose_cle`.
- Sur la carte : `Score` montre `a.score` %, le libellé « Pose clé » ou « Correspondance », la mention « Cadence 24 ips », 24 cases `.frames i` dont `framesSur24` allumées (`.on`), et un anneau `svg.score-ring` si pose clé.
- Sur la fiche détaillée (dans `App.tsx`, page `detail`, pas un composant séparé) : section « Pourquoi ce score ? » : pour chaque critère, nom, `points / max`, 12 cellules, « L'annonce demande » / « Le CV indique », puis les `notes` (phrases de calcul) ; `analyse.plafond` en `p.error` ; colonne latérale « Points d'attention avant candidature » listant tous les `manques`.

### 2.5 Statuts

```ts
type Statut = 'nouvelle' | 'a_regarder' | 'postule' | 'reponse' | 'ecartee';
LIBELLE_STATUT = { nouvelle: 'Nouvelle', a_regarder: 'À regarder', postule: 'Postulé à la main', reponse: 'Réponse reçue', ecartee: 'Écartée' };
```

- Sur la carte : seul le basculement `nouvelle` ↔ `a_regarder` est possible (étoile « Garder » / « Sélectionnée », ou « Garder pour plus tard » dans le menu Postuler).
- Sur la fiche détaillée : un `<select>` « Statut de l'offre » offre les cinq valeurs.
- La rafale des formulaires (chambre) pose `postule` par l'événement `window` `kami:statut` (`detail: { id, statut: 'postule' }`), écouté par `App.tsx` ; seul `postule` est accepté par ce canal.
- À chaque changement : message « Statut enregistré dans ce navigateur. Aucune candidature envoyée. »

### 2.6 Où c'est mémorisé

| Clé | Stockage | Contenu | Propriétaire |
|---|---|---|---|
| `kami-local-v1` | localStorage | `{ version: 1, imports: Offre[], statuts: Record<id, Statut>, derniereVisite: string \| null }`, validé par zod | `client/src/state.ts` (`STORAGE_KEY`, `lireEtat`, `ecrireEtat`, `avecStatut`, `avecImport`) |
| `kami-lettre-v1:<id encodé>` | localStorage | brouillon de lettre par offre (texte, ton, consignes) | `shared/lettres-brouillons.ts` (`cleBrouillon`) |
| `kami-consultees-v1` | localStorage | 6 dernières offres ouvertes `{ id, le }` ; événement `kami-consultees` | `client/src/utils/consultees.ts` |
| `kami-chambre-cle` | localStorage ou sessionStorage | clé de la chambre privée | `client/src/studio/api.ts` (`cleMemorisee`) |
| `kami-presentation-v2` | localStorage | `lecture` \| `studio` (absent = `immersif`) | `PresentationSite.tsx` + `App.tsx` |
| `kami-signature-jour` | localStorage | jour de la dernière animation de signature | `Kami.tsx` |
| `kami-ambiance-pause-v2` | localStorage | `'true'` si décor en pause ; `kami-ambiance-pause-v1` est effacée au chargement | `FondCinema.tsx` |
| `kami-planete-fil-v1` | sessionStorage | fil de discussion de la Planète Kami (80 bulles au plus) | `PlaneteKami.tsx` |
| `kami-planete-commentaires-v1` | sessionStorage | commentaires de Claude par lot d'annonces | `planete-avancee.ts` |
| `kami-sound-v1` | localStorage | `'off'` si son coupé | `client/src/utils/sound.ts` |
| `kami-fluidite-v1` | localStorage | niveau graphique mesuré, 15 jours | `client/src/utils/sobriete.ts` |
| `kami-cosmos-v5`, `kami-ice-v1`, `kami-nexus-v1`, `kami-eden-v1`, `kami-bureau-v1`, `kami-contenu-v1` | localStorage | thème, dimensions, contenu ; relèvent de la coque (`App.tsx`, `nexus.ts`) | hors périmètre |

Règles de `state.ts` à conserver : lecture illisible → état vide **en mémoire** plus message, et `App.enregistrer` refuse alors toute écriture (« Enregistrement bloqué pour préserver les données locales ») ; un import dont `origine !== 'import_manuel'` invalide la lecture. La dernière visite est réécrite à chaque chargement ; l'ancienne valeur (`visitePrecedente`) sert à calculer « nouveau ».

---

## 3. Recherche, filtres, tri, spécialités

### 3.1 État (tout dans `App.tsx`, `useState` local, rien dans un contexte)

```ts
const [f, setF] = useState<Filtres>(filtresInitiaux);
const [tri, setTri] = useState<'score' | 'recent' | 'salaire'>('recent');
const [salaireCroissant, setSalaireCroissant] = useState(false);
const [selection, setSelection] = useState(false);      // « Ma sélection » : statut a_regarder seulement
const [filtersOpen, setFiltersOpen] = useState(false);  // panneau « Affiner la sélection »
```

```ts
// shared/offres.ts
interface Filtres {
  recherche: string; specialites: Specialite[]; scoreMin: number; lieu: string;
  contrat: string; teletravail: string; source: string; statut: string; origine: string; depuis: string;
  salaire: string;   // '' | 'publie' | seuil annuel en euros
}
filtresInitiaux = tous vides, scoreMin 0
filtrer(offres, f, statuts): OffreAnalysee[]   // filtre puis trie par score, rang de lieu, date de collecte, id
```

- Recherche : texte normalisé, tous les mots doivent figurer dans `titre + entreprise + description`.
- Spécialités : OU entre spécialités cochées, sur `analyse.specialites`.
- Lieu : sous-chaîne normalisée de `ville + pays`.
- Tri : `recent` → `ordrePublication` (date de publication, sinon de collecte) ; `salaire` → `trierParSalaire(l, ordrePublication, salaireCroissant)` ; `score` → ordre de `filtrer`.
- Choisir un filtre de salaire force `setTri('salaire')`.
- En tri salaire, la liste est scindée en deux grilles `.offers` séparées par `h3.tri-salaire-separateur` « Salaires non indiqués ».
- Accueil immersif : seules les 5 premières (4 en ambiance bureau) sont montrées.

### 3.2 Synchronisation avec l'URL

**Aucune pour les filtres, le tri ou la recherche.** Seule la route est dans l'URL, par le fragment :
- `route = location.hash.slice(1) || 'today'`, mis à jour sur `hashchange` (avec `window.scrollTo(0,0)` et focus sur le `h1`).
- Routes : `today`, `offres`, `contacts`, `salaires`, `profil`, `ajouter`, `sources`, `atelier[/sous-route]`, `chambre`, `offre/<id>`.
- Conséquence : un rechargement remet filtres et tri à zéro ; un lien ne peut pas porter une recherche. Seule exception hors périmètre : `?fluidite=riche|fluide|sobre` (niveau graphique).

### 3.3 Composants et points d'entrée qui modifient les filtres

| Source | Effet |
|---|---|
| `input.recherche-rapide` et champ « Rechercher » du panneau | `filtre('recherche', …)` (deux champs liés à la même valeur) |
| `.layer-list button.layer` (« Calques ») | ajoute/retire une spécialité ; icône œil ; compteur |
| Sélecteurs « Score minimum » (0, 40, 60, 70, 80, 90), « Salaire », et dans `details.advanced` : lieu, contrat, télétravail, statut, source, « Publiée depuis » | `filtre(k, v)` |
| Boutons de villes (`VILLES_PRIORITAIRES` sans Roubaix) | bascule `f.lieu` |
| `.tri-bascule` : « Meilleur score », « Plus récentes », « Salaire » | `setTri` |
| `.selection-filter-pill` « Ma sélection » | `setSelection` |
| `Planete` / `Hologramme999` (`onSelect`) | spécialité unique, bascule |
| `Hologramme999.onPosesCles` | `scoreMin = seuil` |
| `KamiBaladeuse` (`onSelectSpecialite`, `onFilterMot`) | spécialité unique ou `f.lieu` |
| `Pellicule.onToutVoir` | tri `recent`, filtres remis à zéro, `location.hash = '#offres'` |
| « Tout afficher », « Réinitialiser », « Effacer les filtres » | `setF(filtresInitiaux); setSelection(false)` |

`f.origine` existe dans le type et dans `filtrer` mais aucun contrôle ne le règle dans les zones lues.

### 3.4 Données en entrée

`toutes` = offres de la veille (`useVeille`, sinon `data/offres.json` si `origine === 'reelle'`) + `local.imports`, dédoublonnées (`dedoublonner`) puis analysées. `archives` = `data/historique_initial.json` + historique serveur, moins les offres actuelles, préparées au repos (`requestIdleCallback`) sauf sur `offre/…` et `salaires`. `VeilleLigne` reçoit `{ vue: VeilleVue; actualiser }` de `useVeille` ; endpoints : `veille/veille.php?a=etat` et `?a=rafraichir[&force=1]`.

---

## 4. Les parcours « Postuler »

### 4.1 Bouton « Postuler » d'une offre (#79) — `BoutonPostuler`

```ts
BoutonPostuler(props: { offre: OffreAnalysee; garde?: boolean; onGarder?: () => void; onLettre: () => void; classe?: string })
```

Un appui ouvre un menu (`div.postuler-choix`, `role="group"`) au-dessus du bouton, fermé par Échap ou clic extérieur :
1. « Avec ma lettre » → `onLettre()` (ouvre `LettreDialogue`). Toujours présent.
2. « Candidature officielle ↗ » : contact `lien_candidature`, sinon `urlOrigine` ; seulement si `origine === 'reelle'` et lien `http(s)`. Mention « (non contrôlée par la veille) » pour LinkedIn, Indeed, Glassdoor.
3. « Écrire au contact publié » : `mailto:` avec objet `Candidature — <titre>` ; seulement si un contact `email` valide est publié.
4. « Copier le lien » (retour « Lien copié » 1,8 s, annoncé en `role="status"`).
5. « Garder pour plus tard » si `onGarder` et pas déjà gardée.

Rien n'est envoyé par ce bouton.

### 4.2 Une candidature par e-mail — `LettreDialogue` + `EnvoiCandidature`

- `LettreDialogue({ offre, onFermer })` : portail dans `document.body`, `role="dialog" aria-modal="true"`, monté avec `key={offre.id}`.
- Brouillon enregistré de façon synchrone à chaque geste (`kami-lettre-v1:<id>`), historique annuler/rétablir de 60 pas (Ctrl+Z, Ctrl+Y, Ctrl+Maj+Z), trois tons (`TONS_LETTRE`), confirmation avant de remplacer le texte par une proposition.
- Super Kami (seulement si `admin`) : `POST chambre/api.php?a=lettre-proposer`, en-tête `X-Kami-Cle`, corps `{ offreId, consigne, texteActuel (6000 car. max), ton, consentement: true }`, abandon à 95 s. La proposition arrive en **aperçu** ; elle ne remplace le texte qu'après « Garder cette proposition ». Mention de confidentialité affichée (transmission à Anthropic).
- `EnvoiCandidature({ offre, texte })` (dans un `<details>` « Postuler avec cette lettre ») :
  - sans e-mail publié : aucun envoi, seulement « Ouvrir la candidature officielle ↗ » ;
  - avec e-mail : destinataire choisi parmi les adresses publiées, CV PDF facultatif (5 Mo max), clé de la chambre, case à cocher « J'ai relu le message, le destinataire et la pièce jointe… », bouton « Envoyer ma candidature » ;
  - `POST /chambre/api.php?a=candidature` en `FormData` : `offre`, `email`, `texte`, `id` (UUID figé par montage, sert d'idempotence), `confirme: 'oui'`, `cv` ;
  - la case se décoche dès que le texte, le destinataire ou le CV changent ;
  - erreurs traduites : `cle`, `patience` (ou 429), `destinataire`, `doublon`, `verification_requise`, `cv` ;
  - message de succès prudent : le serveur a accepté, la réception n'est pas garantie.
- `ActionsCandidature({ offre })` : bandeau de la fiche détaillée, deux boutons qui ouvrent la même feuille.

### 4.3 « Postuler partout » (#83) — `studio/CandidaturesGroupe.tsx`

Hors dossier `components/`, mais c'est le parcours demandé.

```ts
CandidaturesGroupe(props: { offres: readonly OffreAnalysee[]; preparerAuMontage?: boolean; postulerPartout?: boolean })
emailsCandidature(offre): string[]      // [] si origine !== 'reelle'
objetCandidature(titre): string         // « Candidature — <titre, 180 car. max> »
estimerDureeFile(nombre): string        // (n-1) × 90 s
```

Entrées :
- `App.tsx` : si `admin && nbPartout > 0`, bloc `.postuler-partout` au-dessus de la liste, bouton « Postuler partout (N) » → `ouvrirPostulerPartout()` (`studio/Chambre.tsx`) : pose un drapeau, met `location.hash = 'chambre'` et émet `kami:tiroir` avec `'candidatures'`. La chambre monte alors `CandidaturesGroupe` avec `postulerPartout`.
- Dans la chambre : même bouton en tête (`.cg-express`).

Déroulé :
1. `eligibles` = offres réelles avec au moins un e-mail publié ; `partout` = éligibles sans dossier déjà sorti de l'état `brouillon`.
2. Feuille `feuille === 'confirmer'` : nombre, six premiers studios, CV joint (ou « aucun », avec sélecteur), durée estimée. Trois actions : « Envoyer les N candidatures », « Relire avant d'envoyer » (retour au parcours détaillé), « Annuler ».
3. `envoyerPartout()` : construit une lettre par offre (`construireLettre(offre, profil, tonGlobal, consignes)`), enregistre (`operation: 'sauver'`), puis `operation: 'lancer'` avec `{ revision, confirme: 'oui', express: 'oui' }`.
4. Le serveur trace le consentement (`portee: 'postuler_partout'`, empreinte SHA-256 des dossiers) et envoie un message à la fois : 90 s d'intervalle (`CANDIDATURE_INTERVALLE`), au plus trois départs par passage de cron de 5 minutes.
5. Suivi : « X / N envoyée(s) », barre, et phrase différente selon `cronActif` (si le cron n'est pas installé, la file n'avance que chambre ouverte : appel `avancer` toutes les 15 s, jamais si `document.hidden`).
6. Commandes : `pause`, `reprendre`, `annuler`, `etat`. Texte assumé : un message déjà transmis ne peut pas être rappelé.

API : `POST /chambre/api.php?a=candidatures_file`, `FormData` `{ operation, donnees (JSON), cv }`, en-tête `X-Kami-Cle`. Réponse `{ ok, err?, file }` avec
`FileServeur = { id, revision, etat: 'brouillon'|'active'|'pause'|'annulee'|'terminee', dossiers, cv, prochainEnvoi, restants, estimationSecondes, cronActif? }`.
États d'un dossier : `brouillon | attente | envoi | accepte | incertain | refuse | doublon | annule`.

Parcours détaillé (toujours disponible) : Préparer → Relire (case « J'ai relu » par lettre, ou « Valider les N lettres sélectionnées comme relues ») → récapitulatif → case « J'autorise l'envoi réel des N candidatures… » → « Confirmer et envoyer ». Sans `express`, le serveur refuse (`relecture`) toute lettre non relue.

### 4.4 Mode démo

`feuille === 'demo'`, bouton « Voir la démo » : titre « Démo : rien n'est envoyé », liste des studios et de leur adresse, chaque ligne passe de « En attente » à « Partie (démo) » par minuterie (700 ms puis 450 ms), barre de progression, exemple de lettre, « Rejouer », « Fermer la démo ». **Aucun appel serveur** : uniquement `setTimeout` et état React.

### 4.5 Rafale des formulaires (#84)

- Côté serveur (`client/public/veille/veille.php`) : `chercher_adresses_publiees()` lit la page complète des annonces sans adresse (60 par passage, mémoire de 7 jours) et `adresses_dans_page()` garde au plus deux adresses écrites par l'employeur pour candidater. LinkedIn, Indeed, Glassdoor ne sont jamais lus.
- Côté interface : « Enchaîner les formulaires (N) » pour les offres réelles **sans** e-mail et pas encore `postule`/`ecartee`. Une offre à la fois : « Copier la lettre et ouvrir le formulaire » (`navigator.clipboard` puis `window.open(lien, '_blank', 'noopener,noreferrer')`), « C'est envoyé, suivante » (émet `kami:statut` → statut `postule`), « Passer », « Arrêter ». Fin : « Rafale terminée », nombre marqué « Postulé à la main ».
- Le site ne remplit aucun formulaire externe.

### 4.6 Règles que la BETA doit conserver

1. Aucune adresse devinée : seuls les contacts publiés dans l'annonce (`contacts[].type === 'email'`, regex `^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$`) et seulement pour `origine === 'reelle'`.
2. Aucun envoi sans un appui explicite de Joanna : case de confirmation (unitaire et parcours détaillé) ou bouton « Envoyer les N candidatures » (express). Aucun envoi à l'ouverture, ni depuis un message de l'assistante.
3. Toute modification du texte, du destinataire ou du CV annule la confirmation et le statut « relu ».
4. Envoi réservé à la chambre ouverte (`admin`, clé `X-Kami-Cle`) ; le serveur recontrôle l'offre et le destinataire.
5. Idempotence : identifiant UUID par dossier, figé avant le premier POST ; un nouvel essai garde texte, destinataire, identifiant et pièce. Verrou anti double clic (`verrou.current`).
6. Cadence serveur : un départ toutes les 90 s, non contournable par le client ; pas de plafond de sélection.
7. La démo n'appelle jamais le serveur.
8. Les formulaires externes ne sont jamais remplis ni soumis par le site ; les plateformes sont signalées « non contrôlées par la veille ».
9. Messages honnêtes : acceptation par le transport ≠ réception ; un envoi commencé ne se rappelle pas ; mention du cron.
10. Le changement de statut local dit toujours « Aucune candidature envoyée ».
11. Expéditeur affiché : `Joanna Albert · joanna@kamicastle.art` ; objet `Candidature — <titre>`.
12. La version de test (`err: 'bac'`) ne peut pas envoyer ; en développement `Lettre.tsx` ajoute l'en-tête `X-Kami-Bac: test`.

---

## 5. Compagnon Kami, planète, discussions

### 5.1 `KamiBaladeuse` — compagnon présent partout

Monté par `App.tsx` (ligne 532). Props :

```ts
interface KamiBaladeuseProps {
  pause?: boolean; nexus: boolean; ice: boolean; eden?: boolean; dark: boolean;
  teinte?: TeinteNexus; hz?: number; offresCount?: number; offres?: OffreAnalysee[];
  onToggleNexus(actif: boolean): void; onToggleIce(actif: boolean): void;
  onToggleEden?(actif: boolean): void; onToggleDark(dark: boolean): void;
  onChangeTeinte?(t: TeinteNexus): void; onResetHz?(): void; onBoostHz?(delta: number): void;
  onSelectSpecialite?(s: Specialite | null): void; onFilterMot?(mot: string): void;
}
```

- **Aucune API réseau** : les réponses viennent d'un moteur de mots-clés local (`q.includes(...)`) qui appelle les rappels reçus en props et pose des variables CSS sur `<html>` (`--kami-custom-accent`, `--kami-custom-glow`).
- États : `ouvert` (fenêtre), `anime`, `voixActive`, `enParole`, `enEcoute`, `entendu`, `energie`, `baladeActive`, `superSkin`, `humeur`, `cligne`, `regard`, `inclinaison`, `chatouilleBurst`, `saisie`, `bulleBalade`, `pos`, `trail`, `enGlisse`, `messages` (non persistés).
- Dictée : `SpeechRecognition` / `webkitSpeechRecognition` du navigateur. Voix : `utils/voix-kami.ts` (`parlerVoixKami`, `jouerCarillonKawaii`).
- Passerelles : `ouvrirTiroirChambre(...)` ; si `admin`, événement `kami:demande` (texte brut) confié au panneau de la chambre ; écoute `kami-nexus` et `storage`.
- Structure : `div.kami-baladeuse-layer[data-anime]` → `.kami-roaming-actor` (`is-roaming` / `is-docked` / `is-dragging` / `is-super-kami`) → bouton `.kami-roaming-btn` ; fenêtre `aside.kami-chat-dialog[role="dialog"]` avec `.kami-chat-header`, `.kami-chat-messages`, `.kami-quick-chips` (10 commandes rapides), `form.kami-chat-input-bar` (`.kami-mic-btn`, `.kami-chat-input`, `.kami-send-btn`).
- Dépendance au DOM : au survol, cherche `e.target.closest('article.offer-card, .kami-carte')` puis `h3, b` pour commenter la carte regardée. `OffreCarte` porte `offer-panel`, pas `offer-card` ; la classe de `FicheOffre` n'a pas été vérifiée.

### 5.2 `PlaneteKami` — scène et discussion du mode Nexus

```ts
export default function PlaneteKami(props: { offres: OffreAnalysee[]; depuisVisite: string | null })
```

Chargé en `lazy` par `App.tsx` quand `sceneMode === 'kami'` (repli Suspense `div.kami-planete.kami-repli`).

- Scène : canvas 2D, au plus 10 îles sur l'anneau (`MAX_ILES_ANNEAU`), type de bâtisse selon la spécialité, ballon-cœur pour les offres neuves. Glisser tourne ; toucher une île l'amène devant ; toucher celle de devant ouvre la fiche.
- Discussion, deux moteurs :
  - local : `shared/dialogue-planete.ts` (`comprendre`, `chercher`, `reponse`, `lexiqueOffres`, `typo`), `shared/commentaires-planete.ts`, `shared/assistant-chambre.ts` ;
  - avancé (`planete-avancee.ts`), base `planete/api.php` résolue sur `document.baseURI` :
    - `GET ?a=etat` → `{ ok, avance }` ;
    - `POST ?a=demander` corps `{ question, historique: Echange[], offres: compacter(...), profil: string }`, en-tête `X-Kami-Cle` facultatif → `{ ok, sujet: 'annonces'|'autre'|'site', reponse, exact, annonces: [{ id, raison }], retenu }` ;
    - `POST ?a=commenter` → textes de commentaire par offre, gardés en session.
  - Toute erreur renvoie `null` et la planète retombe sur le moteur local. La clé Anthropic reste sur le serveur ; le client n'envoie ni e-mail ni lien.
- États : `repli`, `courant` (île de devant), `astuce`, `recherche`, `parole`, `saisie`, `pense`, `ecoute`, `idees`, `avance` (serveur prêt), `parAvance` (réponse venue de Claude), `aConfier` (demande de changement du site, bouton « Le faire avec Kami » → `kami:demande`), `raisons`, `fil` (persisté en session), `filOuvert`.
- Voix : `MicroIrise`, `SceneEcoute`, `useEnergieVoix` ; parole par `utils/voix-kami.ts`, sons par `utils/sound.ts`.
- Contexte : `useStudio()` (`admin`, `avecCle`, `contenu`).

### 5.3 Autres

- `Kami({ poseCle, offres? })` : astrolabe en canvas 2D (30 images/s au plus via `cadenceToile`), signature une fois par jour (`kami-signature-jour`). `KamiStatique({ poseCle, className? })` : SVG `role="img" aria-label="Kami"`, utilisé dans l'état vide de la liste.
- `SanctuaireKami({ offres })` : canvas 2D, voix et carillon ; chargé en `lazy` quand `sceneMode === 'sanctuaire'`.
- La discussion de la chambre (assistante, Super Kami) est dans `studio/Assistante.tsx` et `studio/Chambre.tsx`, hors de ce dossier.

Choix de scène dans `App.tsx` : `sceneMode: 'astrolabe' | 'planete' | 'hologramme' | 'igloo' | 'kami' | 'sanctuaire'` ; `kami` exige le Nexus, `sanctuaire` exige Eden, `igloo` exige la Glace, sinon retour à `planete`.

---

## 6. Autonomie et ré-hébergement

Légende : **A** = props seules ; **G** = dépend de classes CSS globales (`index.css`, `finition.css`, `immersion.css`, `lecture.css`, `light.css`, `sobriete.css`) ; **C** = dépend d'un contexte ou d'un module à état ; **D** = dépend du DOM global ou d'événements `window`.

| Composant | Type | Ré-hébergeable tel quel ? |
|---|---|---|
| `OffreCarte`, `Score` | G | Non sans CSS. Aucune feuille propre : `.panel`, `.offer-panel`, `.card-top`, `.score-block`, `.frames`, `.fit`, `.offer-footer`, `.btn`, `.btn-bookmark-inline`, `.tilt-glare`, `.sr-only` sont définies dans les feuilles globales (surtout `index.css` et `finition.css`). Contient `LettreDialogue`, donc dépend aussi de `useStudio`. |
| `BoutonPostuler` | A, presque | Oui. Feuille propre ; lit seulement `--fiche-fond`, `--fiche-encre` (avec repli), `html[data-theme]`, `html[data-sobre]`, et `.sr-only`. Le menu est en `position:absolute` vers le haut : attention aux parents `overflow:hidden`. |
| `LettreDialogue` | C | Oui si la coque fournit le fournisseur de `useStudio` (`admin`, `avecCle`). Portail dans `body`, feuille propre, verrouille `body.style.overflow`. Dépend de `studio/BoiteIdees` (`useDictee`, `IconeMicro`) et `studio/SuperKamiAvatar`. |
| `EnvoiCandidature`, `ActionsCandidature` | G léger + module | Oui : feuille propre, plus `.panel`, `.btn`, `.btn.primary`. Lit `cleMemorisee()` (pas le contexte). URL absolue `/chambre/api.php`. |
| `Salaires`, `RepereOffre` | G léger | Oui : props seules, feuille propre, plus `.panel`, `.intro`, `.btn`, `.text-btn`, `.text-link`, `.tri-bascule`. Liens vers `#offre/<id>` et `#salaires`. |
| `VeilleLigne` | A | Oui. Feuille propre ; lien `#sources`. |
| `Pellicule` | A | Oui. Feuille propre ; liens `#offre/<id>` (id non encodé ici). |
| `InterrupteurMode`, `BoutonTeinte` | A / G | `InterrupteurMode` oui. `BoutonTeinte` emprunte des classes d'habit externes (`studio-sound`, `mode`, `holo-teinte-choix`). |
| `SignatureKami`, `KamiStatique`, `GlypheAtelier`, `FondPrairie` | A | Oui. |
| `voix/VoixIrisee` | A | Oui ; `SceneEcoute` exige un parent `.vi-champ` en position relative. |
| `Planete` | A + G | Oui en principe : props seules, feuille propre, WebGL ; utilise `InterrupteurMode`. |
| `Hologramme999` | C + D | Avec précaution : lit et écrit la fusion du Nexus (`nexus.ts`), pilote des variables CSS globales. |
| `Igloo` | D léger | Oui : props seules, feuille propre, three.js ; lit `kami-consultees-v1`, écoute `kami-consultees`, ouvre les fiches par le fragment. |
| `PlaneteKami` | C + D | Oui si `useStudio` est fourni et si `planete/api.php` est joignable depuis `document.baseURI`. Émet `kami:demande`. |
| `SanctuaireKami` | A + CSS partagé | Oui, avec `planete-kami.css`. |
| `Kami` | A | Oui (lit `kami-signature-jour`). |
| `KamiBaladeuse` | C + D fort | Non tel quel : `useStudio`, `studio/Chambre` (`ouvrirTiroirChambre`), `nexus.ts`, écriture de variables CSS sur `<html>`, sélecteur de cartes dans le DOM, calque fixe plein écran. À réécrire ou envelopper. |
| `CosmosCanvas`, `EdenSakuraCanvas`, `NexusCanvas`, `FrostDendrites`, `FrostCursorWake`, `FondCinema` | A + D | Props seules, mais pensés comme calques fixes plein écran empilés par `CouchesVivantes` ; l'ordre d'empilement et les `z-index` viennent de la coque. `NexusCanvas` lit `--nexus-fusion`. `FondCinema` écoute `kami-ambiance-change`. |
| `ErreurApplication` | G | Oui (utilise `.shell`, `.btn`). |
| `Observatoire` | A + G | Non monté ; dépend de classes globales (`.observatory-planet-stage`, `.orbit-offer`…). |

Dépendances transverses à prévoir dans toute coque BETA :
- `html[data-theme]`, `html[data-presentation]`, `html[data-fluidite]`, `html[data-sobre]` ;
- navigation par fragment (`#offre/<id>`, `#offres`, `#salaires`, `#sources`, `#chambre`) ;
- événements `window` : `kami:statut`, `kami:tiroir`, `kami:demande`, `kami-nexus`, `kami-consultees`, `kami-ambiance-change`, `kami-studio-sound-change` ;
- `useStudio()` de `studio/Studio.tsx` ;
- `import.meta.env.BASE_URL` et `document.baseURI` pour les URL d'API (mélange avec des URL absolues `/chambre/api.php`).

---

## 7. Accessibilité à conserver

Focus
- `LettreDialogue` : `role="dialog" aria-modal="true"`, `aria-labelledby`/`aria-describedby`, focus initial sur la consigne ou le texte, piège de tabulation maison, Échap en phase de capture (ferme la lettre avant la fiche dessous), restitution du focus à l'élément d'origine, fermeture par clic sur le fond.
- Changement de route : focus sur le `h1` (`tabIndex={-1}`), lien d'évitement `#contenu`.
- `KamiBaladeuse` : à la fermeture, le focus revient au bouton planète.
- `:focus-visible` explicite dans `bouton-postuler.css` (contour blanc 3 px), `lettre.css`, `pellicule.css`, `planete.css`, `planete-kami.css`, `kami-baladeuse.css`, `igloo.css`, `modes.css`, `bouton-teinte.css`, `salaires.css`, `voix-irisee.css`.

ARIA
- Bascule : `aria-pressed` (étoile, tris, spécialités, tons, micro, voix, balade, teinte).
- Dépliage : `aria-expanded` + `aria-controls` (`BoutonPostuler` avec `useId`, « Affiner la sélection », « Parler à Kami »).
- `role="switch"` + `aria-checked` + libellé visible ON/OFF (`InterrupteurMode`).
- Annonces : `role="status"`/`aria-live="polite"` (veille, copie, envoi, sauvegarde, file, écoute de Kami) ; `role="alert"` pour les erreurs de dictée et le garde d'erreur.
- Décor systématiquement `aria-hidden="true"` ; canvas décoratifs masqués ; SVG de marque `role="img" aria-label="Kami"`.
- Compléments `.sr-only` : titre de l'offre dans « Postuler » et « Annonce d'origine (nouvel onglet) », « Rang », « offre(s) », description de l'orbite.
- `Pellicule` : rail `role="list"` focalisable (`tabIndex={0}`), flèches désactivées aux bords avec libellés.
- Groupes nommés : `role="group" aria-label` (tons, historique, périmètre, zone, ordre).
- Citations de salaire avec `lang` détectée ; zone de lettre `lang="fr" spellCheck`.

Cibles 44 px
- `.postuler-bouton` 44 px (52 px pour « Postuler partout »), entrées de `.postuler-choix` 44 px, `summary`/`input`/`select` de `.candidature-envoi` 44 px ; `min-height` aussi présent dans `salaires.css`, `planete.css`, `planete-kami.css`, `igloo.css`, `kami-baladeuse.css`, `voix-irisee.css`, `bouton-teinte.css` (valeurs exactes non relevées une à une).

Mouvement réduit
- JS : `useMatiereCarte` (aucune inclinaison ; rien non plus au tactile), `SignatureKami`, `Kami`, `Pellicule` (défilement `auto`), `Planete`, `Observatoire` (image figée), `PlaneteKami`, `Igloo`, `Hologramme999`, `NexusCanvas` (ne démarre pas), `CosmosCanvas`, `EdenSakuraCanvas`, `FrostDendrites`, `FrostCursorWake`, `FondCinema` (poster seul, aussi en économie de données `saveData`), `KamiBaladeuse` (`data-anime`).
- CSS : `@media (prefers-reduced-motion: reduce)` dans presque toutes les feuilles ; `html[data-sobre="true"]` coupe aussi l'aura.
- Pause : bouton pause/lecture dans `Observatoire` ; pause d'ambiance globale (`kami-ambiance-pause-v2`).
- Toutes les scènes s'arrêtent hors écran (`IntersectionObserver`) et onglet caché (`visibilitychange`).

Divers
- Impression : `.lettre-impression` dédiée, `.candidature-envoi` masqué à l'impression.
- Liens externes : `target="_blank" rel="noopener noreferrer"` et flèche ↗.
- Presse-papiers refusé : repli par sélection du texte.

---

## 8. Son, décor animé, canvas, 3D

Aucun composant de musique dans ce dossier. Le son est dans `client/src/utils/sound.ts` (Web Audio, `AudioContext` partagé, préférence `kami-sound-v1`, événement `kami-studio-sound-change`) et `client/src/utils/voix-kami.ts` (canal de parole unique, carillon par oscillateurs) ; un dossier `client/public/audio/` existe (contenu non inspecté). Les composants ne font qu'appeler ces fonctions.

| Composant | Technique | Poids source | Notes |
|---|---|---|---|
| `Igloo.tsx` | **three.js 0.170** (`RoomEnvironment`, `RoundedBoxGeometry`), textures en canvas 2D | 50 Ko + three | Seul usage de three dans le dossier ; chargé en `lazy` ; 60 cartes au plus ; `dprScene(1.5 à 1.75)` ; repli sans WebGL. |
| `Planete.tsx` | WebGL 1 brut, shader plein quad (`planete-shader.ts`), satellites en SVG | 17 Ko + 8 Ko | `powerPreference: 'low-power'`, sans antialias, `dprScene(1.75)`, 16 satellites au plus. |
| `Observatoire.tsx` | WebGL 1 brut, shader en ligne | 12 Ko | Non monté. Gère la perte de contexte. |
| `PlaneteKami.tsx` | Canvas 2D | 77 Ko | Le plus gros fichier ; `lazy` ; `dprScene(2)`. |
| `CosmosCanvas.tsx` | Canvas 2D plein écran, toiles hors écran | 62 Ko | Monté deux fois dans `CouchesVivantes`. |
| `KamiBaladeuse.tsx` | SVG + CSS, position animée en JS | 53 Ko + 24 Ko CSS | Toujours monté. |
| `Kami.tsx` | Canvas 2D (`cadenceToile` 30 i/s) + SVG | 35 Ko | |
| `EdenSakuraCanvas.tsx` | Canvas 2D, deux toiles (fond et premier plan) | 32 Ko | |
| `SanctuaireKami.tsx` | Canvas 2D | 26 Ko | `lazy`. |
| `Hologramme999.tsx` | Canvas 2D | 25 Ko | |
| `NexusCanvas.tsx` | Canvas 2D | 22 Ko | |
| `FrostDendrites.tsx`, `FrostCursorWake.tsx` | Canvas 2D avec atlas pré-dessiné | 14 Ko, 9 Ko | |
| `FondCinema.tsx` | `<video>` + poster | 6 Ko | Médias : `kami-jardin.mp4` 821 Ko, `kami-glace.mp4` 492 Ko, posters WebP 39 et 42 Ko. |
| `FondPrairie.tsx`, `SignatureKami.tsx`, `GlypheAtelier.tsx` | SVG + CSS | 7 Ko et moins | |

Garde-fous communs (`utils/sobriete.ts`, `utils/cadence-toile.ts`) : niveaux `riche | fluide | sobre`, `dprDecor`/`dprScene`, `ipsDecor`/`ipsScene`, `partDecor` (moins de figurants), `enDefilement` (décor figé pendant le défilement), mesure réelle de fluidité à l'ouverture. Ces fonctions sont importées par presque toutes les scènes : une BETA qui réutilise une scène doit appeler `demarrerSobriete()` avant le premier rendu.

---

## 9. Pièges

1. Deux cartes d'offre coexistent (`OffreCarte` et `v2/fiche/FicheOffre`) ; la présentation par défaut utilise `FicheOffre`.
2. `OffreCarte` n'a pas de feuille de style propre : son apparence est répartie dans cinq feuilles globales.
3. Filtres, tri et recherche ne sont ni dans l'URL ni persistés.
4. Le score est caché par défaut (`tri` initial `recent`, `afficherScore = tri === 'score'`).
5. `filtrer()` trie toujours par score d'abord ; les autres tris re-trient par-dessus.
6. Le sélecteur `article.offer-card, .kami-carte` de `KamiBaladeuse` ne correspond pas à `OffreCarte` (`offer-panel`).
7. `reelle` n'a pas le même sens partout : `OffreCarte` teste `origine !== 'exemple' && urlOrigine` (les imports manuels comptent), `BoutonPostuler` et `EnvoiCandidature` exigent `origine === 'reelle'`.
8. `nbPartout` dans `App.tsx` compte tout contact de type `email` sans la regex de validité de `emailsCandidature` : le nombre du bouton peut dépasser celui de la feuille.
9. URL d'API hétérogènes : `/chambre/api.php` en absolu (`Candidature.tsx`, `CandidaturesGroupe.tsx`), `new URL('chambre/api.php…', document.baseURI)` (`Lettre.tsx`), `planete/api.php` relatif, `${BASE_URL}veille/veille.php`. Un hébergement en sous-dossier casse les formes absolues.
10. `Pellicule` écrit `#offre/${o.id}` sans `encodeURIComponent`, contrairement à `OffreCarte` et `Salaires`.
11. `EnvoiCandidature` contient une URL de messagerie en dur (`https://server702.web-hosting.com:2096/`) et l'adresse d'expédition en dur.
12. `ouvrirPostulerPartout` repose sur un drapeau de module (`partoutDemande`) et sur l'événement `kami:tiroir` : couplage implicite entre la liste et la chambre.
13. Le statut `postule` posé par la rafale passe par un événement `window` ; si l'écouteur de `App.tsx` n'est pas monté, le statut est perdu (seul l'état local de `CandidaturesGroupe` le retient pour la session).
14. `LettreDialogue` est rendu **à l'intérieur** de chaque carte (état `lettre` local) : démonter la carte (changement de filtre) ferme la feuille ; le brouillon survit grâce à l'écriture synchrone.
15. `Observatoire.tsx` et le composant `PresentationSite` sont du code mort côté application courante ; `client/src/archives/` contient des copies datées avec leurs propres clés `kami-archive-*`.
16. `App.tsx` a des lignes de plusieurs milliers de caractères : toute lecture par numéro de ligne doit être découpée.
17. `SanctuaireKami` déclare `depuisVisite` dans ses props mais ne le destructure pas.
