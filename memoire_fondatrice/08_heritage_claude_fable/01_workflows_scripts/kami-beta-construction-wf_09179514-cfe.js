export const meta = {
  name: 'kami-beta-construction',
  description: 'Construire la BETA Chateau de papier : coque et feuilles, scene 3D, puis relecture et recette',
  phases: [
    { title: 'Coque et feuilles', detail: 'accueil BETA, habillage papier, garde de l Original', model: 'opus' },
    { title: 'Scene 3D', detail: 'chateau pop-up three.js, portes, pantin, gelatines, glyphes', model: 'opus' },
    { title: 'Relecture et recette', detail: 'chasse aux ecarts, corrections, tests complets, captures', model: 'opus' },
  ],
}

const REPO = 'C:/Users/SaidiFamily/Desktop/kamicastle-site'
const SRC = REPO + '/source'
const SCRATCH = 'C:/Users/SAIDIF~1/AppData/Local/Temp/claude/ab4be128f082d76c/a2d8cd6a-d634-4f39-8394-e6eb07cd9184/scratchpad'
const NODE = 'C:/Users/SaidiFamily/AppData/Local/Programs/node22/node-v22.23.4-win-x64'

const OUT = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    files: { type: 'array', items: { type: 'string' } },
    captures: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, shows: { type: 'string' } }, required: ['path', 'shows'] } },
    checks: { type: 'string' },
    issues: { type: 'array', items: { type: 'string' } },
  },
  required: ['summary', 'files', 'captures', 'checks', 'issues'],
}

const COMMUN = `Tu construis la BETA "Chateau de papier" du site Kami (veille emploi + atelier d'une animatrice 2D cut-out). Depot : ${REPO}, branche claude/beta-fable, code dans ${SRC} (React 19, Vite, TypeScript strict, three 0.170 deja present). COMMENCE par lire en entier ${SRC}/docs/BETA_DIRECTION.md : c'est la direction artistique et elle fait loi (parti, motifs, palette exacte, portes, regles). Deux cartes du code existent, lis celle qui te sert au lieu de relire les gros fichiers : ${SCRATCH}/cartes/01-coque-navigation.md (coque, routage, bascule BETA, dimensions) et ${SCRATCH}/cartes/02-composants-veille.md (offres, score, statuts, postuler).
REGLES NON NEGOCIABLES
- L'Original reste intact. Sans "?version=beta" dans l'URL : meme DOM, memes styles, meme poids au chargement. Toute retouche d'un fichier partage (App.tsx, Atelier.tsx, main.tsx...) est conditionnee a la version BETA ; le code et le CSS de la BETA se chargent a la demande (import dynamique), pas dans le lot initial.
- Aucune nouvelle dependance. Aucune commande git qui ecrit (pas de add, commit, push, checkout, stash, reset, restore). Ne supprime pas le travail d'un autre sans raison ecrite dans ton compte rendu.
- Interface en francais, tutoiement, casse de phrase (pas de Majuscules A Chaque Mot), typographie francaise (espace insecable avant : ; ? ! et entre un nombre et son unite), pas d'emoji en guise d'icone, cibles tactiles de 44 px, focus visible, prefers-reduced-motion respecte. Aucun chiffre invente, aucune competence inventee, rien n'est envoye au nom de l'utilisatrice. Aucune dedicace ni ton affectif.
OUTILS ET SOBRIETE
- Node : prefixe tes commandes PowerShell par  $env:Path="${NODE};$env:Path"  puis travaille depuis ${SRC}.
- PC modeste (2 coeurs, environ 1 Go de memoire libre) : un seul outil lourd a la fois ; "npx tsc --noEmit" quatre fois au plus ; tests cibles seulement ("npx vitest run chemin/du/fichier") ; ne lance PAS la suite complete sauf consigne contraire.
- Serveur de recette deja lance (API de production neutralisees) : http://127.0.0.1:5174/ pour l'Original et http://127.0.0.1:5174/?version=beta pour la BETA. S'il ne repond pas, relance-le en arriere-plan : node node_modules/vite/bin/vite.js --config vite.recette.config.ts
- Captures plein format avec le Chrome du PC : node ${SCRATCH}/outils/capture.mjs <spec.json> (le format du fichier de specification est decrit en tete de ce script ; ecris tes specifications et tes images dans ${SCRATCH}/captures/). Ouvre tes captures avec Read et juge-les en directeur artistique exigeant : hierarchie, lisibilite, charme, coherence avec la direction. Corrige puis recapture.
- Ton budget de jetons est limite : lis seulement ce qui te sert (Grep et lectures partielles pour App.tsx et index.css, enormes), ne recopie pas de code dans tes messages, compte rendu final court.`

phase('Coque et feuilles')
const coque = await agent(`${COMMUN}

TA MISSION : LA COQUE DE LA BETA ET SES FEUILLES DE PAPIER.
Etat de depart a examiner d'abord (git show --stat 21a93c4 puis les fichiers) : un autre agent a ajoute cette nuit source/client/src/beta/ChateauPapier.tsx (chateau dessine en SVG avec cinq portes), SablierNexus.tsx (sablier en glyphes) et a retouche App.tsx et studio/Atelier.tsx. La bascule existe deja : beta/BancTitre.tsx (lireVersionKami, ecrireVersionKami, appliquerVersionKami, BasculerVersion) pose data-kami-version="beta" sur <html>. Les fichiers beta/banc-titre.css et beta/atelier-beta.css habillent une premiere piste ("Banc-titre") que le Chateau de papier remplace.
A LIVRER
1. Contrat de la scene 3D, pour l'agent suivant : cree source/client/src/beta/chateau3d/types.ts avec
   export type PorteId = 'vigie' | 'atelier' | 'mur' | 'observatoire' | 'chambre' | 'pont';
   export interface Porte { id: PorteId; nom: string; detail: string }
   export type Gelatine = 'nuit' | 'glace' | 'sakura' | 'nexus' | 'bureau';
   export interface Chateau3DProps { portes: Porte[]; gelatine: Gelatine; pause: boolean; active: PorteId | null; onActive(id: PorteId | null): void; onOuvrir(id: PorteId): void; onIndisponible(): void }
   et un composant provisoire beta/chateau3d/Chateau3D.tsx (export par defaut) qui appelle onIndisponible() au montage et ne rend rien : l'agent suivant le remplacera par la vraie scene. Les cinq gelatines sont les cinq dimensions existantes du site (nuit, glace, sakura, nexus, bureau) : corrige le tableau des gelatines de BETA_DIRECTION.md, qui ecrit "Nacre" a la place de "Bureau" (Bureau = calme, aucune particule, aucun mouvement de fond).
2. L'accueil de la BETA : beta/AccueilChateau.tsx et son CSS, montes par App.tsx a la place du bloc d'accueil actuel quand la version est BETA (chargement a la demande). Composition :
   - Une "feuille du jour" claire (papier ivoire, trois perforations en tete) qui donne TOUT DE SUITE les actions : titre, les chiffres reels deja calcules par App (offres, correspondances au seuil, meilleur score, derniere veille), la recherche et les villes rapides existantes, puis "A regarder en premier" : les cinq meilleures offres du moment en lignes de feuille d'exposition (numero de ligne, poste, studio, lieu, score) avec lien vers la fiche, et deux boutons ("Voir les correspondances", "Toutes les offres").
   - La scene du chateau a cote (dessous sur telephone) : fond d'atelier sombre, halo de table ; composant Chateau3D charge a la demande dans un Suspense ; tant qu'il charge, s'il signale onIndisponible, ou en mouvement reduit, c'est le chateau SVG existant (ChateauPapier, a remettre aux regles : tutoiement, casse de phrase, couleurs de la palette, pas de styles en ligne) qui s'affiche.
   - Sous la scene, la reglette des six portes : de vrais boutons HTML (nom + une ligne de detail), relies a la scene par active/onActive. Destinations : vigie -> #offres ; atelier -> #atelier/table ; mur -> #atelier (le mur d'oeuvres est l'onglet par defaut) ; observatoire -> deplie et fait defiler jusqu'aux scenes interactives existantes (astrolabe, planete, hologramme et la scene de la dimension), qui restent toutes accessibles dans une section repliable ; chambre -> #chambre ; pont -> retour a la version originale (la bascule existante).
   - Rien de l'accueil original ne disparait en BETA : filtres par univers ("stories"), pellicule des dernieres trouvailles, salaires du moment, liste "A l'affiche" restent dessous, habilles.
   - Telephone d'abord : a 390 px de large la feuille du jour tient avant la scene, aucune barre de defilement horizontale, la navigation basse existante reste utilisable.
3. L'habillage "feuilles" : beta/feuilles.css, charge seulement en BETA, sous :root[data-kami-version="beta"]. Atelier sombre (--b-nuit) autour, contenus sur papier clair (--b-papier, encre --b-encre) : panneaux, fiches d'offres, page d'une offre (l'explication du score devient lisible comme une feuille d'exposition ; "a verifier" au crayon rouge, aides au crayon bleu), filtres, salaires, contacts, profil, formulaire d'ajout, atelier, chambre. Declare tous les jetons --b-* du document. Barre du haut et navigation = reglette sombre. Verifie les contrastes (texte courant au moins 4,5:1). Les regles de banc-titre.css entrent en conflit : la piste Banc-titre est remplacee, donc retire son habillage et son etiquette de l'accueil BETA sans casser la bascule (garde les fonctions de version ; deplace-les si c'est plus propre) ; garde de atelier-beta.css ce qui reste utile a la chambre et accorde-le a la palette.
4. Garde de l'Original : l'onglet "Sablier de seance" ajoute dans studio/Atelier.tsx ne doit apparaitre qu'en BETA. Verifie avec "git diff 119c531 -- source/client/src" que chaque changement d'un fichier partage est inerte hors BETA.
5. Tests legers pour les nouveaux composants (rendu, portes, repli SVG quand la 3D est indisponible), tests cibles et tsc verts. Ajoute au package.json le script "recette": "vite --config vite.recette.config.ts".
6. Captures (bureau 1440x900 et telephone) : accueil BETA, #offres en BETA, une fiche d'offre en BETA, #atelier en BETA, et l'accueil Original (qui doit etre inchange). Corrige ce qui ne va pas avant de rendre.
Compte rendu : fichiers touches, ce qui a ete retire et pourquoi, chemins des captures finales, verifications lancees et leur resultat, limites connues.`,
  { label: 'coque-et-feuilles', phase: 'Coque et feuilles', schema: OUT, model: 'opus', effort: 'high' })

if (!coque) return { stopped: 'La premiere etape a echoue : rien d autre n a ete lance.' }
log('Coque et feuilles : ' + coque.summary)

phase('Scene 3D')
const scene = await agent(`${COMMUN}

TA MISSION : LA VRAIE SCENE 3D DU CHATEAU, EN TEMPS REEL, AVEC three.js.
Un agent vient de poser la coque : lis source/client/src/beta/chateau3d/types.ts (le contrat Chateau3DProps, a respecter tel quel), beta/AccueilChateau.tsx (ou la scene est montee) et remplace le composant provisoire beta/chateau3d/Chateau3D.tsx. Son compte rendu : ${JSON.stringify(coque.summary)}
PRINCIPE. Pas de modele importe : le chateau est construit par le code, comme un livre anime en papier decoupe. Chaque piece est une plaque plate (THREE.Shape puis ExtrudeGeometry, epaisseur 0.03, sans biseau), debout sur un disque lumineux. Materiaux sans eclairage (MeshBasicMaterial, vertexColors) : assombris legerement le bas de chaque piece par les couleurs de sommet (lumiere de la table qui monte, faux ombrage), et pose derriere chaque plan une silhouette sombre transparente decalee pour l'ombre portee. Chaque piece a une teinte unie un peu differente de sa voisine. Palette de BETA_DIRECTION.md.
COMPOSITION (X a droite, Y en haut, Z vers la camera ; disque de rayon 3 centre a l'origine) :
- Table : disque couleur halo (#FFE9A8, plus sombre au bord), reglette a tenons a l'avant (barre fine, un tenon rond, deux rectangulaires), petites graduations. Feuille ivoire de rayon 2.75 posee dessus.
- Plan du fond (z = -1.1) : donjon large (x de -1.3 a 1.3, hauteur 1.9, creneaux), deux hautes tours en x = -1.55 et 1.55 (largeur 0.62, hauteur 2.5) a toits coniques separes (rouge a gauche, bleu nuit a droite), petits drapeaux or, fenetres en arche.
- Grande facade lisse ivoire servant d'ecran (x de -0.95 a -0.05, hauteur 1.45, z = -0.68) avec un rectangle de lumiere projetee et un petit projecteur sur trepied devant : porte "mur" (0.46 x 0.62, or) a sa base.
- Plan du milieu (z = -0.25) : muraille a creneaux (x de -2.1 a 2.1, hauteur 1.05), grande porte en arche au centre (0.62 x 0.82) : porte "pont" (kraft, clous or) ; a gauche en x = -1.45 la tour de guet (largeur 0.56, hauteur 1.9, lanterne eclairee, petit toit rouge) : porte "vigie" (0.46 x 0.7, rouge) ; a droite en x = 1.3 l'aile de l'atelier (maison de 1.15 de large, 1.25 de haut, toit bleu, grande verriere eclairee a croisillons) : porte "atelier" (0.46 x 0.7, bleu #2F6FB5).
- Plan de devant (z = 0.75) : muret bas, collines et buissons (vert #1F7A68, bleu nuit) ; a droite en (1.75, 0.9) petite coupole d'observatoire sur un socle, planete a anneau sur une tige : porte "observatoire" (0.42 x 0.5) ; a gauche en (-1.8, 0.95) tourelle a toit pointu : porte "chambre" (0.42 x 0.6, kraft, trou de serrure or). Chemin de papier de la grande porte au bord du disque.
- Decor de theatre sur fines tiges : lune pale, cinq etoiles, deux nuages, trois arbres. Laisse voir tiges et languettes : on doit sentir le livre anime.
- Chaque porte est un objet a part, articule sur son bord gauche (rotation autour de Y), avec derriere elle une plaque couleur halo. Les six portes doivent etre visibles et bien separees depuis la camera de depart (trois quarts, legere plongee, champ etroit) et mesurer au moins 44 px a l'ecran sur telephone.
LE PANTIN DE KAMI. Le site possede deja le personnage en pieces detachees (source/client/public/media/pose-cle/*.webp) et son squelette (source/client/src/studio/pose-cle/rig.ts : PIECES, OS, ORDRE, pivots, angles de repos). Construis le pantin 3D avec ces images plaquees sur des plans transparents, hierarchie et pivots repris de rig.ts, hauteur 0.85 environ, pose pres de l'avant du chemin. Au repos il respire a peine. Quand une porte est choisie il MARCHE jusqu'a elle : cycle de marche de 8 poses, anime "sur deux" (12 images par seconde, sans interpolation entre les poses : c'est du cut-out).
MOUVEMENT
- Entree : le chateau se deplie (chaque plaque se releve autour de sa base, en cascade, pas discrets a 12 images par seconde, 2.4 secondes au total), passable d'un clic ou d'une touche, jouee une seule fois par session (sessionStorage).
- Survol ou focus d'une porte (prop active) : elle s'entrouvre et son halo s'allume. Clic ou toucher sur une porte, ou activation depuis la reglette HTML : le pantin marche, la porte s'ouvre en grand, la lumiere envahit l'ouverture, la camera avance un peu, puis onOuvrir(id). Duree totale 1.2 seconde au plus : l'utilisatrice vient travailler.
- Tourner autour : glisser horizontal (inertie, azimut limite a plus ou moins 35 degres), fleches du clavier quand le canevas a le focus. touch-action: pan-y : un glissement vertical fait defiler la page.
- Mouvement reduit : pas de depliage, pas de particules, pas de marche ; la porte choisie appelle onOuvrir tout de suite.
GELATINES (prop gelatine ; le fond de page est gere par le site, donc canevas transparent) : nuit = teinte ambre, etoile filante rare ; glace = teinte bleu froid, neige ; sakura = teinte rose, petales ; bureau = neutre, aucune particule, aucun mouvement de fond ; nexus = LE CHATEAU EN GLYPHES : les plaques sont cachees et remplacees par environ 7 000 points echantillonnes sur leurs surfaces (MeshSurfaceSampler de three/examples/jsm), chaque point dessine un caractere pris dans un atlas genere a l'execution sur un canvas (police a chasse fixe du systeme, rampe " .:-=+*#%@"), choisi dans le shader selon l'eclairage de la normale ; les glyphes apparaissent par ordre de hauteur a l'entree. Les portes restent cliquables.
SOBRIETE DU RENDU : rendu a la demande (rien ne tourne quand rien ne bouge) ; arret complet si pause est vrai, si le canevas sort de l'ecran (IntersectionObserver) ou si l'onglet est cache ; densite de pixels plafonnee a 1.75 ; ecoute webglcontextlost et l'absence de WebGL et appelle onIndisponible ; libere geometries, materiaux et textures au demontage. Le canevas est aria-hidden : la reglette HTML est la commande accessible.
ORGANISATION : scene.ts (construction pure three.js, sans React), pantin.ts, glyphes.ts, Chateau3D.tsx, chateau3d.css. Ajoute une page de laboratoire reservee au developpement, source/client/beta-labo.html avec src/beta/chateau3d/labo.tsx (la scene seule sur fond sombre, choix de la gelatine, pause, boutons de portes) : elle n'est pas dans les entrees du build. Tests legers sur la logique pure (cycle de marche, geometrie des portes).
QUALITE VISUELLE : c'est LA piece maitresse du site, elle doit donner envie d'y revenir. Capture le laboratoire et l'accueil BETA (bureau 1440x900 et telephone), dans les cinq gelatines, porte fermee et porte ouverte. Regarde, critique, corrige, au moins trois tours : silhouette lisible en une seconde, trois plans bien detaches, six portes identifiables, charme de papier decoupe, pantin bien pose, aucune face qui scintille. Chrome sans interface utilise un rendu logiciel : les images par seconde mesurees ici ne valent pas mesure, ne les annonce pas.
Compte rendu : fichiers, captures finales (chemins), verifications, poids du code de la scene, limites connues.`,
  { label: 'scene-3d', phase: 'Scene 3D', schema: OUT, model: 'opus', effort: 'high' })

log('Scene 3D : ' + (scene ? scene.summary : 'echec, la BETA garde le chateau SVG'))

phase('Relecture et recette')
const recette = await agent(`${COMMUN}

TA MISSION : RELIRE EN ADVERSAIRE, CORRIGER, PUIS FAIRE LA RECETTE COMPLETE. Deux agents viennent de construire la coque de la BETA et sa scene 3D. Leurs comptes rendus : coque = ${JSON.stringify({ summary: coque.summary, issues: coque.issues })} ; scene = ${JSON.stringify(scene ? { summary: scene.summary, issues: scene.issues } : { echec: true })}
1. Relis tout le changement depuis le commit 119c531 (git diff 119c531 --stat puis les fichiers). Cherche activement les fautes, en supposant qu'il y en a :
   a) l'Original modifie : compare http://127.0.0.1:5174/ a la capture de reference ${SCRATCH}/captures/orig-bureau.jpg et ${SCRATCH}/captures/orig-mobile.jpg ; tout changement visible ou de comportement hors BETA est une faute ; verifie aussi que le code et le CSS de la BETA ne sont pas dans le lot initial (npm run build, compare aux poids d'avant : index js 280.17 kB, index css 279.47 kB) ;
   b) une fonction de l'Original inaccessible en BETA (recherche, filtres, villes, tri, fiche d'offre et explication du score, statuts, postuler, salaires, contacts, profil, ajouter, sources, atelier et ses onglets, chambre, dimensions, pause, son, scenes interactives) ;
   c) le retour a la version originale : visible sur chaque page de la BETA, un clic, route et filtres conserves ;
   d) regles de langue (vouvoiement, majuscules a chaque mot, typographie), emoji en icone, cibles de moins de 44 px, contrastes sous 4,5:1 sur papier, focus invisible, piege a clavier ;
   e) mouvement reduit, pause, onglet cache, absence de WebGL : rien ne doit tourner ni casser ; le repli SVG doit s'afficher ;
   f) telephone 390 px et 320 px : aucun debordement horizontal, feuille du jour avant la scene ;
   g) erreurs de console sur l'accueil, #offres, une fiche, #atelier, #chambre, en Original et en BETA.
2. Corrige toi-meme tout ce que tu trouves (meme regles que les autres agents). Ne retire pas une fonction pour faire passer un controle.
3. Recette complete, une commande a la fois : npm run check ; npx vitest run (suite entiere, environ deux minutes, une seule fois apres tes corrections) ; npm run build. Donne les nombres exacts (fichiers et tests reussis, poids des lots).
4. Captures finales dans ${SCRATCH}/captures/ sous les noms final-original-bureau.jpg, final-original-mobile.jpg, final-beta-accueil-bureau.jpg, final-beta-accueil-mobile.jpg, final-beta-offres-bureau.jpg, final-beta-fiche-bureau.jpg, final-beta-atelier-bureau.jpg, final-beta-nexus-bureau.jpg (gelatine nexus), final-beta-porte-ouverte.jpg. Regarde-les toutes.
5. Documents : ajoute en fin de ${SRC}/docs/JOURNAL.md une entree datee du 11 novembre 2026 au format des entrees precedentes (agents : Claude Fable 5.2 pour la direction, agents Claude Opus 5.5 pour la construction ; un autre agent avait ajoute ChateauPapier et SablierNexus dans la nuit ; ce qui est fait, les verifications reellement lancees et leurs resultats, ce qui reste). Dis vrai : Blender et Higgsfield sont branches mais n'ont PAS encore servi a cette BETA, la scene est construite par le code. Ajoute les lignes utiles a ${SRC}/MANIFEST.md et un point de reprise court en tete de ${REPO}/PLAN_PARTAGE.md.
Dans issues, liste ce qui reste faux ou non verifie, sans l'adoucir.`,
  { label: 'relecture-recette', phase: 'Relecture et recette', schema: OUT, model: 'opus', effort: 'high' })

return { coque, scene, recette }
