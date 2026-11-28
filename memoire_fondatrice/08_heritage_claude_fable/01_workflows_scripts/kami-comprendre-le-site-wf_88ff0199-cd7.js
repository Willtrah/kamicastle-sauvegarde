export const meta = {
  name: 'kami-comprendre-le-site',
  description: 'Cartographier tout le site Kami (lecture seule) avant de concevoir la BETA',
  phases: [
    { title: 'Cartographie', detail: 'un lecteur par sous-systeme, cartes detaillees ecrites sur disque' },
    { title: 'Critique', detail: 'zones non couvertes et contradictions' },
  ],
}

const REPO = 'C:\\Users\\SaidiFamily\\Desktop\\kamicastle-site'
const CARTES = 'C:\\Users\\SAIDIF~1\\AppData\\Local\\Temp\\claude\\ab4be128f082d76c\\a2d8cd6a-d634-4f39-8394-e6eb07cd9184\\scratchpad\\cartes'
const CODEX = 'C:\\Users\\SaidiFamily\\Documents\\Codex\\2026-11-10\\notre-objectif-est-de-cr-er'

const MAP = {
  type: 'object',
  properties: {
    scope: { type: 'string' },
    summary: { type: 'string' },
    features: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          files: { type: 'array', items: { type: 'string' } },
          behaviour: { type: 'string' },
          entry_point: { type: 'string' },
          data_and_state: { type: 'string' },
          beta_reuse: { type: 'string' },
        },
        required: ['name', 'files', 'behaviour'],
      },
    },
    key_files: {
      type: 'array',
      items: {
        type: 'object',
        properties: { path: { type: 'string' }, role: { type: 'string' } },
        required: ['path', 'role'],
      },
    },
    rules_and_constraints: { type: 'array', items: { type: 'string' } },
    gotchas: { type: 'array', items: { type: 'string' } },
    answers: {
      type: 'array',
      items: {
        type: 'object',
        properties: { question: { type: 'string' }, answer: { type: 'string' } },
        required: ['question', 'answer'],
      },
    },
    open_questions: { type: 'array', items: { type: 'string' } },
    carte_path: { type: 'string' },
  },
  required: ['scope', 'summary', 'features', 'key_files', 'gotchas', 'answers', 'carte_path'],
}

const COMMON = `
CONTEXTE. Tu cartographies un sous-systeme du site "Kami" (veille emploi + atelier + chambre privee de l'artiste Joanna Albert, 2D cut-out / chara layout / video mapping). Depot local : ${REPO} (branche claude/beta-fable, deja a jour). Le code est dans ${REPO}\\source (React 19 + Vite + TypeScript strict, PHP 8.2 dans source/client/public/*/api.php).
BUT. Une refonte complete appelee BETA va etre construite a cote de l'Original (bascule en un clic, parite fonctionnelle). Ta carte sert a concevoir cette BETA puis a guider les agents qui l'ecriront. Sois exact, concret, cite les chemins de fichiers et les noms de symboles reels (composants, hooks, cles localStorage, classes CSS, routes). N'invente rien : si tu ne trouves pas, dis-le dans open_questions.
REGLES. LECTURE SEULE : ne modifie, ne cree et ne supprime aucun fichier du depot, ne lance ni build, ni tests, ni npm, ni serveur. Tu peux lire (Read), chercher (Grep/Glob) et lancer des commandes git en lecture (git log, git show, git ls-files, git diff). Lis reellement les fichiers importants en entier plutot que d'en deviner le contenu.
LIVRABLE 1 (fichier). Ecris une carte detaillee en Markdown, en francais, dans le dossier ${CARTES} (cree-le s'il n'existe pas), sous le nom indique plus bas. Elle doit etre autonome : quelqu'un qui n'a pas lu le code doit pouvoir s'en servir pour reutiliser ou remplacer chaque fonction. Inclus les signatures utiles (props, types, formes de donnees), les cles de stockage, les classes CSS structurantes et les pieges. Pas de limite de longueur, mais pas de remplissage.
LIVRABLE 2 (retour structure). Renvoie le resume structure demande : summary dense (300 mots max), features (une entree par fonction visible ou service), key_files, rules_and_constraints, gotchas, answers (reponds a CHAQUE question numerotee ci-dessous, dans l'ordre, en reprenant la question), open_questions, et carte_path = chemin absolu du fichier ecrit.
`

const READERS = [
  {
    key: 'coque',
    file: '01-coque-navigation.md',
    prompt: `SOUS-SYSTEME : la coque de l'application et la navigation.
A lire en entier : source/client/src/App.tsx (gros fichier), main.tsx, state.ts, nexus.ts, veille.ts, useVeille.ts, palette.ts, decors.tsx, ordre-publication.ts, source/client/index.html, constellation.html, historique-20261018.html, historique-20261025.html, source/client/public/sw.js, manifest.webmanifest. Regarde aussi le commit ab536af (git show ab536af) : c'est la bascule BETA "Banc-titre" ajoutee par Codex.
QUESTIONS :
1. Comment le routage est-il fait (bibliotheque, hash, etat) ? Liste TOUTES les routes/rubriques/pages atteignables avec leur composant et la facon d'y arriver.
2. Comment marchent les "dimensions"/themes (liste complete avec leurs noms et identifiants), ou est le selecteur, comment le choix est-il memorise ?
3. Comment marche exactement la bascule BETA actuelle (parametre d'URL, cle de stockage, composant, ce qu'elle change dans l'arbre React) ? Qu'a branche Codex dans main.tsx, App.tsx et studio/Chambre.tsx ?
4. Quels fournisseurs/contextes enveloppent l'app (ordre exact) et lesquels doivent rester montes quand on passe de l'Original a la BETA et inversement (brouillons, session PSD, etc.) ?
5. Que contient App.tsx : liste ses composants/sections internes, leur taille approximative et leur degre d'enchevetrement. Quelle est la couture la plus propre pour monter une coque BETA entierement differente (racine chargee a la demande dans source/client/src/beta/) tout en partageant fournisseurs et hooks de donnees ?
6. A quoi servent les fichiers HTML d'entree (index, constellation, historique-*) ? Que met en cache le service worker (sw.js) et quelles consequences pour l'ajout de medias lourds (images, video, modeles 3D .glb) ?
7. Ou les offres sont-elles chargees (useVeille) et quelle est la forme exacte d'une offre utilisee par l'interface (type TypeScript) ?
8. Quels raccourcis clavier, gestion du focus, annonces aria-live et preferences (mouvement reduit, son) sont geres au niveau de la coque ?`,
  },
  {
    key: 'veille',
    file: '02-composants-veille.md',
    prompt: `SOUS-SYSTEME : les composants de l'interface, surtout la veille emploi. Dossier source/client/src/components/ (lis la liste complete puis les fichiers importants en entier).
QUESTIONS :
1. Inventaire de CHAQUE fichier de components/ avec son role en une ligne, regroupe par fonction.
2. La carte d'offre : tous les champs affiches, l'explication du score (points forts, elements manquants, pourquoi X %), les statuts (a regarder / postule a la main / ecartee...), ou sont-ils memorises (cles exactes) ?
3. Recherche, filtres, tri, specialites : etat, synchronisation avec l'URL, composants concernes.
4. Les parcours "Postuler" (commits #83 et #84, "Postuler partout") : que font-ils exactement, quelles confirmations, quel mode demo, quelles regles la BETA doit-elle absolument conserver ?
5. Le compagnon Kami / la planete / les discussions : ou est l'interface, quelle API, quels etats ?
6. Quels composants sont autonomes (props seulement) et lesquels dependent de classes CSS globales, de contextes ou de l'ordre du DOM ? Dis pour chacun des gros composants s'il peut etre re-heberge tel quel dans une autre coque.
7. Motifs d'accessibilite en place a conserver (focus, aria, cibles 44 px, mouvement reduit).
8. Y a-t-il des composants de son/musique, de decor anime, de canvas ou de 3D ici ? Technique et poids.`,
  },
  {
    key: 'atelier',
    file: '03-atelier-chambre.md',
    prompt: `SOUS-SYSTEME : l'atelier et la chambre privee. Dossier source/client/src/studio/ (tout lire), plus source/client/src/beta/ pour ce qui touche la chambre.
QUESTIONS :
1. Inventaire complet : Chambre (verrou, cle, rubriques), Mur (oeuvres publiques ?), TableLumineuse, MonTravail (coaching), RetouchePSD / SessionPSD (Photopea), et tout le reste. Pour chacun : ce que voit l'utilisatrice et ce qu'elle peut faire.
2. Flux d'authentification/verrouillage de la chambre : cote client, appels API, ce qui est stocke, ce qui est detruit au verrouillage.
3. Table lumineuse : capacites exactes (calques, pelure d'oignon, holds, lecture, export WebM/CSV/JSON...), modele de donnees (tableModel), contraintes de performance, raccourcis.
4. Comment arrive-t-on a l'atelier et a la chambre depuis l'application principale (routes, liens, boutons) ? Qu'est-ce qui est public, qu'est-ce qui est prive ?
5. Qu'est-ce qui casserait si ces outils etaient montes dans une autre coque/mise en page (CSS global attendu, SessionPSDProvider, portails, plein ecran, tailles fixes) ?
6. D'ou viennent les oeuvres du Mur (fichier de donnees, API) et ou sont leurs credits et autorisations ? Donne la forme des donnees et la liste des oeuvres trouvees.
7. Le coaching "Mon travail" : flux complet, consentement avant envoi, cout affiche, ce que fait le serveur (coaching.php), ce qui est simule en local.
8. Quelles fonctions d'atelier manquent visiblement ou sont notees comme a faire (commentaires TODO, docs ATELIER_PRO_CADRAGE.md, ARCHITECTURE_COACHING_ATELIER.md, ENQUETE_OUTILS_ATELIER.md) ?`,
  },
  {
    key: 'heritage',
    file: '04-v2-constellation-archives.md',
    prompt: `SOUS-SYSTEME : les dossiers source/client/src/v2/, constellation/, archives/, utils/, assets/.
QUESTIONS :
1. Qu'est-ce que v2/ (29 fichiers) : l'interface active ou une alternative ? Meme question pour constellation/ et archives/ (52 fichiers).
2. Lesquels sont atteignables en production et comment (URL, bouton, fichier HTML d'entree) ?
3. Quels utilitaires reutilisables dans utils/ ? Quelles images dans assets/ (liste, usage) ?
4. Existe-t-il deja des scenes canvas / WebGL / 3D / CSS 3D (igloo en verre, planete nacree, glace, constellation, decors animes) ? Pour chacune : technique exacte (three.js ? canvas 2D ? CSS ?), fichiers, poids, chargement a la demande, comportement en mouvement reduit et sur mobile.
5. Y a-t-il un personnage "Kami" (mascotte, alter ego, compagnon, super Kami) dessine quelque part : SVG, image, animation ? Decris-le precisement (formes, couleurs, fichiers) : la BETA doit rester fidele a son identite.
6. Qu'est-ce qui, dans ces dossiers, est mort ou historique et ne doit PAS etre porte dans la BETA ?`,
  },
  {
    key: 'style',
    file: '05-style-direction-artistique.md',
    prompt: `SOUS-SYSTEME : le style. Fichiers source/client/src/index.css (tres gros), finition.css, immersion.css, light.css, sobriete.css, lecture.css, tableau-prioritaire.css, beta/atelier-beta.css, beta/banc-titre.css, les CSS de studio/, et les documents source/docs/DIRECTION_ARTISTIQUE.md, DESIGN_PLAN.md, IMMERSION_20261025.md, PASSATION_DESIGN_ASTRA.md.
QUESTIONS :
1. Systeme de jetons (proprietes CSS personnalisees) : liste les jetons de couleur, d'espace, de rayon, d'ombre, de typographie avec leurs valeurs par theme. Mecanisme de changement de theme (attributs/classes sur html/body).
2. Polices : familles, mode de chargement, licences, graisses. Approche des icones.
3. Liste des dimensions/themes avec, pour chacune, l'identite visuelle en une phrase et les fichiers concernes.
4. Resume fidele des regles obligatoires de DIRECTION_ARTISTIQUE.md et du tableau "barre de qualite parfait" (reproduis le tableau).
5. Comment le CSS de Banc-titre delimite-t-il ses surcharges (selecteur/attribut qui marque la BETA) ? Qu'a-t-il redessine ?
6. Plus gros risques CSS pour une coque BETA neuve : selecteurs globaux sur html/body/elements nus, !important, guerres de z-index, fonds au niveau du body, gestion du mouvement reduit, regles @media print. Donne les selecteurs precis a neutraliser ou a contourner.
7. Points de rupture et conventions mobile d'abord (iPhone), zones sures (safe-area), cibles tactiles.
8. Poids total du CSS charge au demarrage et ce qui pourrait etre charge a la demande.`,
  },
  {
    key: 'serveur',
    file: '06-serveur-donnees-medias.md',
    prompt: `SOUS-SYSTEME : serveur, donnees et medias. Dossiers source/client/public/ (api.php de chambre/, planete/, veille/, data/, media/, audio/, assets/), source/collector/, source/profil/, source/shared/, source/scripts/, source/tests/*.php, cpanel/.
QUESTIONS :
1. Pour chaque api.php / fichier PHP : actions/points d'entree, authentification, limites, fichiers de stockage, ce que le client attend en retour.
2. Schema de data/offres.json avec un exemple d'offre complet et les volumes (nombre d'offres, sources). Autres fichiers de data/.
3. Inventaire des medias : chaque fichier de public/media, public/chambre, public/veille, public/assets (type, poids, dimensions si lisibles). Lesquels sont des oeuvres de l'artiste, ou sont les metadonnees de credit/autorisation ?
4. Inventaire audio (41 fichiers) : usage (habillage sonore, voix, musique ?), formats, poids, ou sont-ils joues.
5. Le collecteur : quand et comment tourne-t-il (cron, GitHub Action) ? Confirme qu'une BETA d'interface n'a pas a y toucher.
6. source/profil/joanna_profil.yaml : resume exact du profil declare (specialites, logiciels, experiences, langues, mobilite). Seuls ces faits peuvent etre affiches ; ne rien inventer.
7. Que faut-il simuler pour un developpement local sans serveur PHP (lis ${CODEX}\\work\\kami-local.config.mts et ${CODEX}\\work\\kami-private-fixtures.mjs si presents) et quels secrets ne doivent jamais etre touches ?
8. Y a-t-il des contraintes d'hebergement (cPanel, .htaccess, taille des fichiers, types MIME pour .glb/.webm/.mp4/.woff2, cache) a respecter pour ajouter des medias et des modeles 3D ?`,
  },
  {
    key: 'regles',
    file: '07-regles-historique.md',
    prompt: `SOUS-SYSTEME : regles, historique et attentes du proprietaire. Documents : ${REPO}\\MISSION_BETA.md, REPRISE_PC.md, PLAN_PARTAGE.md, CARNET_PROJET.md (a la racine s'ils existent), source/docs/JOURNAL.md (tres long : lis les titres de toutes les entrees puis les 15 dernieres entrees en entier), CARNET_DU_PROPRIETAIRE.md, MISSION.md, A_FAIRE_PLUS_TARD.md, FICHE_TECHNIQUE.md, RECETTE.md, MATRICE_PARITE_BETA.md, PASSATION_BETA_FABLE.md, SKILLS_EXTERNES.md, ANNONCES_ECARTEES.md, source/MANIFEST.md, source/PLAN_DE_MISSION.md, .github/kami/consignes-evolution.md.
QUESTIONS :
1. Regles produit en vigueur aujourd'hui, avec leur date, en signalant celles qui remplacent des regles plus anciennes (notamment "postuler" : que peut faire et ne pas faire le site maintenant ? ; interdiction des dedicaces et du ton affectif ; adresses publiees seulement).
2. Carnet du proprietaire : liste chaque idee ou souhait, au plus pres du texte, avec son etat.
3. Les 15 dernieres entrees du journal resumees (date, agent, modele, ce qui a ete fait, tests) ; le format exact attendu pour une nouvelle entree ; y a-t-il une etape marquee "EN COURS" par un autre agent ?
4. PLAN_PARTAGE.md et CARNET_PROJET.md : etat du plan, ce qui est attribue a Fable, ce qui est attendu comme mise a jour.
5. MATRICE_PARITE_BETA.md : reproduis la liste complete des fonctions qui exigent la parite, avec leur etat.
6. PASSATION_BETA_FABLE.md : ce que Codex transmet, les critiques d'Astra, les pieges signales.
7. MISSION.md, A_FAIRE_PLUS_TARD.md, RECETTE.md : exigences cles et liste de recette.
8. SKILLS_EXTERNES.md : regles pour utiliser du code ou des skills tiers. Une dependance npm comme three.js (MIT) est-elle permise et a quelles conditions (journal, licence, manifeste) ?
9. Quels mots, tournures ou contenus sont interdits dans l'interface (typographie francaise, casse de phrase, pas d'emoji en icone, tutoiement, pas de chiffres inventes) ?`,
  },
  {
    key: 'outillage',
    file: '08-outillage-ci-publication.md',
    prompt: `SOUS-SYSTEME : outillage, tests, CI et publication. Fichiers : source/package.json, package-lock.json (dependances directes seulement), vite.config.ts, vitest.config.ts, playwright.config.ts, tsconfig.json, yaml-plugin.ts, profil-lettres-plugin.ts, deploy_prep.ps1, .gitignore (racine et source), .github/workflows/*.yml (tous), .github/kami/*, cpanel/, source/tests/, et la racine verif/ et verif-essai/ (ne lis pas tout : comprends leur role).
Lis aussi la configuration de recette locale de Codex : ${CODEX}\\work\\kami-local.config.mts, ${CODEX}\\work\\kami-private-fixtures.mjs, ${CODEX}\\work\\beta-dev\\recette-banc-titre.mjs, ${CODEX}\\work\\beta-dev\\check-atelier-app.mjs.
QUESTIONS :
1. Scripts npm et dependances notables : three.js, bibliotheque d'animation, Tailwind, shadcn, etc. sont-ils presents ? Versions de React, Vite, TypeScript, Vitest, Playwright.
2. vite.config.ts : entrees multiples, plugins, proxy de developpement (distant !), base, decoupage des chunks, comment public/ est deploye.
3. CI sur pull request (verifier-pr.yml) : etapes et portes exactes. Role de captures.yml, essai.yml, publier.yml, dependances.yml, kami-evolution.yml. Que se passe-t-il a la fusion dans main (publication, commit "journal de publication", dossier verif/) ?
4. Y a-t-il des budgets ou limites (taille de bundle, poids de fichiers dans le depot, controle de dependances nouvelles, audit de licences) qu'une BETA avec three.js, des images et des videos devrait respecter ?
5. Suites de tests : nombre, emplacement, duree, comment lancer un sous-ensemble cible. Fragilites connues sur un PC a 2 coeurs (workers Vitest qui expirent) et parades (pool, maxWorkers).
6. Explique pas a pas comment lancer MON propre serveur de developpement sur le port 5174 depuis ${REPO}\\source avec les API neutralisees, en reprenant l'approche de kami-local.config.mts (dis ce qu'il faut copier ou adapter), et comment les scripts de recette de Codex lancent un navigateur (quel executable, quelles options).
7. A quoi servent verif/ et verif-essai/ ? Une PR doit-elle y toucher ?
8. Le depot accepte-t-il des binaires lourds (images, .glb, .mp4/.webm) ? Git LFS ? Quelle taille totale actuelle de source/client/public ?`,
  },
  {
    key: 'banctitre',
    file: '09-banc-titre-m06.md',
    prompt: `SOUS-SYSTEME : la premiere BETA de Codex ("Banc-titre"), le lot M06 en attente et les references des Reels.
A lire : source/client/src/beta/BancTitre.tsx, beta/banc-titre.css, beta/atelier-beta.css, le diff du commit ab536af (git show ab536af), source/docs/MATRICE_PARITE_BETA.md, source/docs/PASSATION_BETA_FABLE.md, le dossier passation-pc/ a la racine (role et contenu), puis hors depot : ${CODEX}\\outputs\\kami-m06-candidat.patch, ${CODEX}\\outputs\\selection-reels-passation-fable.md, ${CODEX}\\work\\feature-matrix.md, et les captures ${CODEX}\\outputs\\kami-beta-banc-titre.png et kami-beta-mobile.png (regarde-les : ce sont des images).
QUESTIONS :
1. Que change exactement Banc-titre (fichiers, interface, interaction SVG "24 positions") ? Decris ce que montrent les deux captures. Forces et faiblesses honnetes comme design : est-ce une refonte ou un habillage ?
2. Qu'est-ce qui, dans Banc-titre, merite d'etre garde tel quel (mecanique de bascule, etude SVG, organisation de la chambre) et qu'est-ce qui doit etre remplace ?
3. Lot M06 (patch) : contenu, fichiers touches, est-il deja applique dans cet arbre ? Etapes et risques d'integration (reconciliation des fournisseurs dans main.tsx). Recommandation : integrer maintenant ou plus tard, et pourquoi.
4. Dossier passation-pc/ : qu'est-ce que c'est, doit-il rester dans la branche, risque de confusion avec source/ ?
5. Dans la selection des Reels : quelles techniques concretes sont directement applicables a une BETA ambitieuse (vue eclatee "Anatomy", revue de design en deux passes, regles de mouvement, continuite visuelle, contre-epreuve anti-vibecode) ? Traduis-les en exigences verifiables.
6. feature-matrix.md : reproduis la liste des fonctions et signale celles qui sont le plus a risque dans une refonte.`,
  },
]

phase('Cartographie')
const maps = (await parallel(READERS.filter(r => r.key !== 'banctitre').map(r => () =>
  agent(`${COMMON}\nNOM DU FICHIER DE CARTE : ${r.file}\n\n${r.prompt}`, {
    label: `carte:${r.key}`,
    phase: 'Cartographie',
    schema: MAP,
    effort: 'medium',
  }).then(m => (m ? { key: r.key, ...m } : null))
))).filter(Boolean)

log(`${maps.length}/${READERS.length} cartes ecrites`)

phase('Critique')
const CRITIC = {
  type: 'object',
  properties: {
    uncovered: { type: 'array', items: { type: 'object', properties: { area: { type: 'string' }, why_it_matters: { type: 'string' } }, required: ['area', 'why_it_matters'] } },
    contradictions: { type: 'array', items: { type: 'string' } },
    parity_checklist: { type: 'array', items: { type: 'object', properties: { function: { type: 'string' }, where: { type: 'string' }, risk: { type: 'string' } }, required: ['function', 'where'] } },
    top_risks_for_beta: { type: 'array', items: { type: 'string' } },
    synthesis_path: { type: 'string' },
  },
  required: ['uncovered', 'contradictions', 'parity_checklist', 'top_risks_for_beta', 'synthesis_path'],
}
const critic = await agent(`Tu es le critique d'exhaustivite d'une cartographie du site "Kami" (depot ${REPO}, code dans source/). Neuf lecteurs ont ecrit des cartes Markdown dans ${CARTES} (fichiers 01-... a 09-...). Lis-les TOUTES en entier.
LECTURE SEULE sur le depot (git ls-files, Read, Grep autorises ; aucun build, aucun test, aucune modification du depot).
TRAVAIL :
1. Compare les cartes a l'arbre reel (git -C "${REPO}" ls-files, et parcours source/client/src) : quelles zones, fichiers ou fonctions visibles n'ont ete couverts par personne ? Va lire toi-meme les zones manquantes importantes et comble-les.
2. Releve les contradictions entre cartes (par exemple sur le routage, la bascule BETA, les regles "postuler") et tranche en relisant le code.
3. Dresse la liste de parite complete : toutes les fonctions que l'utilisatrice peut atteindre dans l'Original (une ligne par fonction : nom, ou elle vit, risque si on la re-heberge dans une coque neuve).
4. Donne les 10 plus gros risques pour une BETA entierement redessinee avec une scene 3D temps reel (three.js), des images et des videos generees.
5. Ecris une synthese autonome en francais dans ${CARTES}\\00-synthese.md : architecture en 40 lignes, liste de parite, regles a ne jamais enfreindre, pieges, et un plan d'integration recommande pour une coque BETA chargee a la demande. Renvoie son chemin dans synthesis_path.
Resumes structures deja renvoyes par les lecteurs (pour reference rapide) :\n${JSON.stringify(maps.map(m => ({ key: m.key, summary: m.summary, gotchas: m.gotchas, open_questions: m.open_questions })), null, 1)}`,
  { label: 'critique:exhaustivite', phase: 'Critique', schema: CRITIC, effort: 'medium' })

return { maps, critic }
