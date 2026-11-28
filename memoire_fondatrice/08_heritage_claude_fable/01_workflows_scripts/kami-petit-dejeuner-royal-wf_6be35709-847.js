export const meta = {
  name: 'kami-petit-dejeuner-royal',
  description: 'Lire tous les reels, revoir les videos Higgsfield, explorer le style de Kami et le web, puis faire naitre, juger et rediger les idees de la BETA',
  phases: [
    { title: 'Grande lecture', detail: 'reels et legendes, mosaiques, videos Higgsfield, Instagram de Kami, souhaits du proprietaire, recherche web', model: 'sonnet' },
    { title: 'Condensé', detail: 'un seul dossier de synthese pour les createurs' },
    { title: 'Idées', detail: 'cinq regards differents, idees jamais vues' },
    { title: 'Jugement', detail: 'trois juges, chacun son critere' },
    { title: 'Carnet', detail: 'carnet d inspiration de la BETA, puis contre-epreuve' },
  ],
}

const REPO = 'C:/Users/SaidiFamily/Desktop/kamicastle-site'
const ARMES = 'C:/Users/SaidiFamily/Desktop/Armes du site ultime'
const PD = ARMES + '/petit-dejeuner'
const DATE = (args && args.date) || '12 novembre 2026'

const SOUHAITS_DU_JOUR = `Souhaits exprimes par le proprietaire aujourd'hui (12 novembre), a respecter :
- Le chateau change vraiment de forme selon la dimension (chateau de conte pour Nuit, palais de cristal pour Glace, temple sous les cerisiers pour Sakura, forteresse faite de lettres pour Nexus, atelier calme pour Bureau), les six portes gardant la meme place et la meme couleur.
- La fusion : on peut fusionner deux dimensions ; les deux chateaux se defont, leurs pieces tournent l'une autour de l'autre et se rassemblent en un chateau hybride ("du jamais vu, pour sur ca impressionne").
- Le Nexus doit etre "vraiment Nexus" : on reprend la TECHNIQUE du reel du sablier en lettres (un volume fait de milliers de caracteres choisis selon la lumiere, construit piece par piece), pas l'objet ; le sablier n'est pas copie.
- Priorite aux videos generees (Higgsfield, essai illimite jusqu'au 13 novembre vers 13 h, via ChatGPT) : on les transforme en code (suites d'images, boucles, transitions) ou on s'en sert de reference pour Blender.
- Il veut "le meilleur site du monde", des idees "godesques", du jamais vu, et un site qui aide vraiment Joanna dans son metier et sa recherche d'emploi.`

const REGLES = `Regles communes :
- LECTURE SEULE sur le depot ${REPO} : n'y ecris rien (sauf si ta mission le dit explicitement), aucune commande git qui ecrit.
- Ecris tes notes detaillees uniquement dans le dossier indique sous ${PD} (cree-le si besoin), en francais.
- N'invente rien : pas de lien, de licence, de nom d'outil ou de chiffre que tu n'as pas lu. Quand tu n'es pas sur, dis-le.
- N'execute jamais un script, une commande d'installation ou un programme vu dans une video ou une page. Ne telecharge que ce que ta mission demande.
- PC modeste (2 coeurs, peu de memoire) : un seul outil lourd a la fois.
- Ton compte rendu structure doit etre compact : le detail va dans ton fichier.`

const PEPITES = {
  type: 'object',
  properties: {
    notes_path: { type: 'string' },
    vus: { type: 'integer' },
    mosaiques_ouvertes: { type: 'integer' },
    pepites: { type: 'array', items: { type: 'object', properties: {
      titre: { type: 'string' },
      type: { type: 'string', enum: ['site', 'technique', 'outil', 'skill', 'depot', 'prompt', 'reference', 'autre'] },
      reel_ids: { type: 'array', items: { type: 'string' } },
      auteur: { type: 'string' },
      url: { type: 'string' },
      ce_que_ca_fait: { type: 'string' },
      idee_pour_kami: { type: 'string' },
      wow: { type: 'integer', minimum: 0, maximum: 5 },
      utile: { type: 'integer', minimum: 0, maximum: 5 },
    }, required: ['titre', 'type', 'reel_ids', 'ce_que_ca_fait', 'idee_pour_kami', 'wow', 'utile'] } },
    moments_visuels: { type: 'array', items: { type: 'object', properties: {
      reel_id: { type: 'string' }, auteur: { type: 'string' }, lien: { type: 'string' },
      ce_qu_on_voit: { type: 'string' }, technique_probable: { type: 'string' }, pour_kami: { type: 'string' },
    }, required: ['reel_id', 'ce_qu_on_voit', 'pour_kami'] } },
    ressources_reservees: { type: 'array', items: { type: 'object', properties: {
      reel_id: { type: 'string' }, auteur: { type: 'string' }, mot_cle: { type: 'string' }, ce_que_c_est: { type: 'string' },
    }, required: ['reel_id', 'ce_que_c_est'] } },
  },
  required: ['notes_path', 'vus', 'pepites', 'moments_visuels', 'ressources_reservees'],
}

const RAPPORT = {
  type: 'object',
  properties: {
    notes_path: { type: 'string' },
    resume: { type: 'string' },
    points_forts: { type: 'array', items: { type: 'string' } },
    limites: { type: 'array', items: { type: 'string' } },
  },
  required: ['notes_path', 'resume', 'points_forts', 'limites'],
}

const CONTEXTE = `CONTEXTE. Le site "Kami" est celui de Joanna Albert, animatrice 2D cut-out, chara layout / posing et technicienne en video mapping : veille emploi (offres notees et expliquees, salaires, contacts publies), mur d'oeuvres et atelier (table lumineuse, jeu Pose cle avec un pantin articule), chambre privee, et cinq "dimensions" d'ambiance (Nuit, Glace, Sakura, Nexus, Bureau). Une version BETA entierement nouvelle est en construction : "le Chateau de papier" (direction : ${REPO}/source/docs/BETA_DIRECTION.md). Le site est un atelier d'animation la nuit : un chateau de papier decoupe pose sur le disque lumineux d'une table d'animation, six portes qui ouvrent les rubriques, le pantin de Kami qui marche vers la porte choisie, des feuilles claires pour lire et travailler. Outils disponibles : React 19, Vite, TypeScript, three.js 0.170 deja installe, Blender 5.3 sans interface (rendu Cycles sur processeur), ffmpeg, des videos generees par Higgsfield (Seedance 2.0), un PC modeste et des telephones a contenter.`

// ---------- Phase 1 : grande lecture ----------
const LOTS = ['001', '002', '003', '004', '005', '006', '007', '008', '009', '010', '011', '012']

const lotPrompt = n => `${CONTEXTE}
${REGLES}
TA MISSION : LIRE ET REGARDER LE LOT ${n} DES REELS INSTAGRAM ENREGISTRES PAR LE PROPRIETAIRE. Il a enregistre ces reels parce qu'ils montrent, selon lui, "les plus beaux parmi les sites les mieux animes", des outils d'IA, de la 3D et des techniques. Ton but : en tirer TOUT ce qui peut rendre la BETA spectaculaire et utile.
SOURCES (lis les deux fichiers en entier) :
- ${ARMES}/lecture/lots/lot_${n}.md : pour chaque video, le texte lu a l'ecran (OCR, souvent bruite) et parfois la parole transcrite.
- ${PD}/legendes/lot_${n}_legendes.md : pour chaque video, l'auteur, le lien Instagram, la LEGENDE ecrite par l'auteur (souvent la cle : nom de l'outil, du site, du prompt) et le chemin de sa MOSAIQUE (une image de 9 vues extraites de la video).
REGARDER : ouvre avec Read la mosaique de chaque video qui montre ou semble montrer un site web, une animation, de la 3D, du motion design, une transition, un rendu d'image ou de video genere, une interface remarquable ou un travail d'artiste. Ignore les videos de pure discussion face camera, d'actualite, de finance, de blagues. Au plus 35 mosaiques pour ce lot ; choisis les plus prometteuses. Pour chaque mosaique ouverte, decris precisement ce qu'on voit (composition, matiere, mouvement probable, effet "wow") et la technique probable.
ECRIS dans ${PD}/lecture/lot_${n}.md (cree le dossier) des notes detaillees : toutes les pepites, tous les moments visuels, les ressources reservees (donnees seulement apres un commentaire ou un message : note le mot-cle demande), avec identifiants et liens.
RENDS : notes_path, vus (nombre de videos du lot), mosaiques_ouvertes, pepites (les meilleures, au plus 20, celles qui ont au moins 3 en wow ou en utile), moments_visuels (les plus beaux, au plus 15), ressources_reservees (au plus 10, les plus utiles).`

const nonTelechargesPrompt = i => `${CONTEXTE}
${REGLES}
TA MISSION : LIRE LES LEGENDES DES ENREGISTREMENTS INSTAGRAM JAMAIS TELECHARGES (partie ${i} sur 2). Le proprietaire a enregistre ces reels et publications (carrousels de photos compris) parce qu'ils montrent de beaux sites animes, des outils d'IA, de la 3D et des techniques ; seule la legende de l'auteur est disponible.
SOURCE : ${PD}/legendes/non_telecharges_${i}.md (lis-le en entier).
Pour chaque entree utile, releve : le nom de l'outil, du site, du depot, de la technique ou du prompt ; ce que ca fait ; l'interet pour la BETA. Releve aussi les ressources reservees (donnees apres un commentaire ou un message) et leur mot-cle.
ECRIS tes notes detaillees dans ${PD}/lecture/non_telecharges_${i}.md. RENDS notes_path, vus, mosaiques_ouvertes = 0, pepites (au plus 25), moments_visuels (vide si rien), ressources_reservees (au plus 15).`

const higgsfieldPrompt = `${CONTEXTE}
${REGLES}
TA MISSION : REVOIR TOUTES LES VIDEOS ET IMAGES DEJA GENEREES AVEC HIGGSFIELD POUR LA BETA, ET DIRE LESQUELLES SERVENT ET COMMENT.
INTERDIT ABSOLU : ne lance AUCUNE generation et n'utilise aucun outil Higgsfield qui cree, modifie, televerse ou achete quelque chose (generate_*, media_upload, upscale, remove_background, etc.). Le compte a 10 credits payants a ne jamais entamer, et l'illimite ne marche pas depuis ici.
1. Charge avec ToolSearch l'outil mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__show_generations et liste l'historique : type "video" puis type "image" (only_completed true). Garde pour chaque element : identifiant, prompt, duree, resolution, lien rawUrl (ou l'URL de l'image).
2. Telecharge chaque video et chaque image avec curl.exe (options --retry 6 -C - -L, la connexion du PC coupe parfois les gros fichiers ; recommence jusqu'a obtenir un fichier complet) dans ${ARMES}/Higgsfield/generations/ (hors depot), nomme <date>_<identifiant>.mp4 ou .png.
3. Pour chaque video, fabrique avec ffmpeg une planche de 12 images reparties sur toute la duree (4 x 3, 320 px de large par image) et une image "premiere | derniere" cote a cote (pour juger le raccord des boucles), dans ${PD}/higgsfield/planches/. Ouvre-les avec Read.
4. Juge chaque media en directeur artistique exigeant : fidelite au papier decoupe et a la palette, stabilite du chateau et des pieces, raccord de boucle, artefacts, texte ou lettres parasites, mouvements de camera indesirables, lisibilite des portes. Verdict : garder, garder avec recadrage, a refaire, ecarter.
5. Pour chaque media garde, propose son usage precis dans la BETA : suite d'images pilotee au defilement ou au glisser (combien d'images, quelle taille), boucle de fond d'une dimension, transition de porte, reference de modelisation Blender (formes a relever), image fixe de secours.
6. Liste ce qui manque encore et propose les prochaines generations a demander (prompt en anglais, pret a coller, meme style que les precedents).
ECRIS tout dans ${PD}/higgsfield/REVUE.md (tableau par media, puis manques et prochaines generations).
RENDS notes_path, resume (verdicts en quelques lignes), points_forts (les medias les plus forts et leur usage), limites (ce qui n'a pas pu etre telecharge ou juge).`

const kamiPrompt = `${CONTEXTE}
${REGLES}
TA MISSION : COMPRENDRE LE STYLE ARTISTIQUE DE KAMI (JOANNA) A PARTIR DE SON INSTAGRAM PUBLIC, pour que la BETA lui ressemble sans copier ses oeuvres. Le proprietaire du site a autorise cette consultation.
Outils : le navigateur integre de l'application. Charge ses outils avec ToolSearch (requete "mcp__Claude_Browser__", jusqu'a 40 resultats). Ouvre un NOUVEL onglet (tabs_create puis navigate, ou preview_start avec une url) sur https://www.instagram.com/kamikami_art_cos/ : la session du proprietaire y est deja connectee. Ferme ton onglet a la fin (tabs_close).
INTERDIT : aimer, commenter, suivre, envoyer un message, enregistrer ou telecharger quoi que ce soit, ouvrir les messages prives du compte connecte. Lecture seule. Si une connexion est demandee ou si les outils du navigateur sont indisponibles, arrete-toi et dis-le dans limites.
Regarde : la biographie, les titres des stories a la une, et chaque publication (ouvre-les une par une, fais defiler les carrousels, lis la legende). Prends des captures pour toi seulement (ne les enregistre pas dans le depot).
Ecris dans ${PD}/kami/STYLE_KAMI.md, en restant strictement sur l'identite artistique publique (pas de details personnels, pas de noms de proches ou d'abonnes) : ses univers et sujets, sa palette, son trait, ses personnages et leurs proportions, ses matieres (porte-cles, badges, impressions, cosplay), ce qu'elle aime (medieval, fleurs, etoiles, chibi...), ce qui revient d'une oeuvre a l'autre, et 10 traductions concretes pour la BETA (formes, couleurs, details, ton) qui lui ressemblent sans reprendre ses images.
RENDS notes_path, resume, points_forts (ses 8 signatures les plus nettes), limites.`

const souhaitsPrompt = `${CONTEXTE}
${REGLES}
TA MISSION : RASSEMBLER TOUT CE QUE LE PROPRIETAIRE VEUT, REVE ET INTERDIT, avec ses propres mots quand c'est possible.
SOURCES : les exports de conversations dans ${ARMES}/Reels/Version txt/ (surtout discussion_codex_1_Notre_objectif_est_de_cr*.md, discussion_codex_thread_*.md et discussion_claude_code_a2d8cd6a_*.md ; les fichiers "agent-a*_Workflow_harness" sont des consignes d'agents, survole-les seulement) ; dans le depot : MISSION_BETA.md, REPRISE_PC.md, CARNET_PROJET.md et PLAN_PARTAGE.md a la racine, source/docs/CARNET_DU_PROPRIETAIRE.md, source/docs/BETA_DIRECTION.md, source/docs/PASSATION_OPUS_CHATEAU.md, source/docs/PASSATION_FABLE_NEXUS_BLENDER_2026-11-11.md, source/docs/MATRICE_PARITE_BETA.md ; et ${ARMES}/Reels/HIGGSFIELD_MESSAGE_POUR_CLAUDE_CHAT.md.
${SOUHAITS_DU_JOUR}
ECRIS dans ${PD}/proprietaire/SOUHAITS.md : 1) le mandat et l'intention (citations courtes) ; 2) chaque souhait et idee du proprietaire, avec sa source et son etat (fait, en cours, pas commence, abandonne) ; 3) les reves non encore realises (alter ego de Kami, igloo leger, atelier professionnel avec IA, etc.) ; 4) les interdits et regles ; 5) ce qui l'a decu ou agace chez les agents precedents, pour ne pas le refaire ; 6) les fonctions du site a ne jamais perdre (liste de parite).
RENDS notes_path, resume, points_forts (les 10 souhaits les plus importants), limites.`

const RECHERCHES = [
  { key: 'sites-primes', prompt: `TA MISSION : TROUVER LES SITES WEB LES PLUS IMPRESSIONNANTS AU MONDE QUI PEUVENT INSPIRER LA BETA. Cherche en ligne (charge WebSearch et WebFetch avec ToolSearch) : sites de l'annee et sites du jour des Awwwards, de la FWA et des CSS Design Awards de 2023 a 2026, studios de reference (Active Theory, Lusion, Resn, Immersive Garden, 14islands, Bruno Simon et autres), en priorite : mondes 3D explorables, livres animes ou papier, univers de conte, portails et changements de monde, chateaux, personnages qui guident, sites d'artistes et de studios d'animation, portfolios d'animateurs. Pour chacun : nom, URL verifiee, annee et prix, le moment precis qui coupe le souffle, la technique (si elle est documentee : article, conference, code source), et ce que la BETA peut en tirer sans copier. Au moins 20 sites, classes par pertinence. Ecris dans ${PD}/recherche/sites-primes.md.` },
  { key: 'techniques-3d', prompt: `TA MISSION : TROUVER LES TECHNIQUES ET OUTILS POUR REALISER LA BETA DANS LE NAVIGATEUR, AVEC three.js 0.170. Cherche en ligne (WebSearch et WebFetch via ToolSearch) des sources serieuses (documentation three.js, articles techniques, depots GitHub avec licence, conferences) sur : 1) construire et deconstruire un objet piece par piece puis le rebatir sous une autre forme (morphing entre deux modeles, animation de pieces, ordre de construction) ; 2) simuler un livre anime qui se deplie (charnieres, plis en V, plaques qui se levent) ; 3) rendu "papier" sans eclairage temps reel (couleurs de sommet, occlusion cuite, grain, ombres de contact) ; 4) animation saccadee "sur deux" (12 images par seconde) ; 5) rendu en caracteres (ASCII, atlas de glyphes, nuage de points instancie, shaders), et l'equivalent web du principe du reel du sablier en lettres ; 6) fusion de deux objets en un troisieme (particules ou pieces qui tournent puis se rassemblent) ; 7) transformer une video en suite d'images pilotee au defilement ou au glisser, ou en texture video ; 8) performance sur telephones modestes, repli sans WebGL, mouvement reduit ; 9) exporter depuis Blender en .glb leger et l'animer. Pour chaque technique : source et lien verifies, licence, poids, compatibilite three.js 0.170, piege principal. Le projet evite les nouvelles dependances : dis quand une bibliotheque vaut vraiment son poids. Ecris dans ${PD}/recherche/techniques-3d.md.` },
  { key: 'metier-papier', prompt: `TA MISSION : NOURRIR LA BETA DE LA CULTURE DU METIER ET DE L'ART DU PAPIER. Cherche en ligne (WebSearch et WebFetch via ToolSearch) et reunis des references precises et verifiees : maitres du livre anime (Robert Sabuda, Matthew Reinhart et autres) et leurs mecanismes ; kamishibai (theatre de papier japonais) et theatre de papier europeen ; kirigami ; Lotte Reiniger et le cinema de silhouettes ; Michel Ocelot ; l'animation cut-out moderne (rigs Toon Boom Harmony, series et studios francais qui la pratiquent) ; le layout et le posing ; la table lumineuse, la reglette a tenons, la feuille d'exposition, la charte de timing ; le video mapping (Moment Factory, teamLab, artistes et festivals francais) ; les jeux en papier (Tearaway, Paper Mario, et d'autres). Pour chaque reference : ce qui la rend unique, une image mentale precise, et UNE interaction concrete qu'elle inspire pour la BETA (par exemple : une porte qui s'ouvre comme une tirette de livre anime). Au moins 25 references. Ecris dans ${PD}/recherche/metier-papier.md.` },
  { key: 'transformations', prompt: `TA MISSION : ETUDIER LES PLUS BELLES TRANSFORMATIONS ET FUSIONS DE MONDES, pour reussir le changement de chateau d'une dimension a l'autre et la fusion de deux chateaux. Cherche en ligne (WebSearch et WebFetch via ToolSearch) des precedents verifies dans le jeu video (Monument Valley, Tearaway, Gris, Fez, Paper Mario, The Legend of Zelda, et d'autres), le cinema d'animation, les livres animes, le spectacle vivant et le web. Pour chacun : ce qui se transforme, la choregraphie (anticipation, ordre des pieces, rythme, pause, eclat final), le son, et ce que le spectateur ressent. Puis deduis des principes de choregraphie applicables (les 12 principes de l'animation appliques a un decor qui se transforme, duree ideale, comment garder les reperes de navigation pendant la transformation, comment rendre une fusion lisible et reversible). Termine par trois choregraphies detaillees, image par image a 12 images par seconde : passage Nuit vers Glace, entree dans le Nexus en lettres, fusion Sakura plus Glace. Ecris dans ${PD}/recherche/transformations.md.` },
  { key: 'recruteurs', prompt: `TA MISSION : COMPRENDRE CE QUI FAIT GAGNER UN POSTE A UNE ANIMATRICE 2D, pour que la BETA serve vraiment la carriere de Joanna. Cherche en ligne (WebSearch et WebFetch via ToolSearch) des sources serieuses (studios d'animation francais et europeens, ecoles comme les Gobelins, l'AFCA, Annecy et son MIFA, articles de recruteurs, conseils publics de directeurs d'animation) : ce que regardent les recruteurs dans une bande demo d'animation cut-out, de layout et de posing, et de video mapping (duree, ordre, ce qu'il faut montrer, erreurs) ; comment presenter un portfolio en ligne (ArtStation, site personnel, Vimeo) ; les calendriers d'embauche des series et des festivals ; les salaires de reference en France (grilles de la convention collective de la production de films d'animation si disponibles). Puis propose 10 fonctions concretes pour la BETA qui aideraient Joanna a etre remarquee et embauchee, sans jamais rien envoyer a sa place ni inventer de competence. Ecris dans ${PD}/recherche/recruteurs.md.` },
]

phase('Grande lecture')
const lecture = await parallel([
  ...LOTS.map(n => () => agent(lotPrompt(n), { label: `lot:${n}`, phase: 'Grande lecture', schema: PEPITES, model: 'sonnet', effort: 'medium' }).then(r => r && { source: `lot ${n}`, ...r })),
  ...[1, 2].map(i => () => agent(nonTelechargesPrompt(i), { label: `legendes:${i}`, phase: 'Grande lecture', schema: PEPITES, model: 'sonnet', effort: 'medium' }).then(r => r && { source: `non telecharges ${i}`, ...r })),
  () => agent(higgsfieldPrompt, { label: 'higgsfield:revue', phase: 'Grande lecture', schema: RAPPORT, effort: 'high' }).then(r => r && { source: 'higgsfield', ...r }),
  () => agent(kamiPrompt, { label: 'kami:style', phase: 'Grande lecture', schema: RAPPORT, model: 'sonnet', effort: 'medium' }).then(r => r && { source: 'style de Kami', ...r }),
  () => agent(souhaitsPrompt, { label: 'proprietaire:souhaits', phase: 'Grande lecture', schema: RAPPORT, model: 'sonnet', effort: 'medium' }).then(r => r && { source: 'souhaits du proprietaire', ...r }),
  ...RECHERCHES.map(r => () => agent(`${CONTEXTE}\n${REGLES}\n${r.prompt}\nRENDS notes_path, resume, points_forts (les 10 meilleures trouvailles avec leur lien), limites.`, { label: `recherche:${r.key}`, phase: 'Grande lecture', schema: RAPPORT, effort: 'medium' }).then(x => x && { source: `recherche ${r.key}`, ...x })),
])
const lus = lecture.filter(Boolean)
const manquants = 7 + LOTS.length + 2 - lus.length
log(`Grande lecture : ${lus.length} rapports sur ${7 + LOTS.length + 2}${manquants ? ` (${manquants} manquants)` : ''}`)

// ---------- Phase 2 : condense ----------
phase('Condensé')
const DIGEST = {
  type: 'object',
  properties: { digest_path: { type: 'string' }, resume: { type: 'string' }, top_references: { type: 'array', items: { type: 'string' } } },
  required: ['digest_path', 'resume', 'top_references'],
}
const condense = await agent(`${CONTEXTE}
${REGLES}
TA MISSION : CONDENSER TOUTE LA GRANDE LECTURE EN UN DOSSIER QUE DES CREATEURS PEUVENT LIRE EN DIX MINUTES.
Les rapports compacts de chaque lecteur sont ci-dessous ; leurs notes detaillees sont dans les fichiers indiques (notes_path) : lis au moins les fichiers de recherche, la revue Higgsfield, le style de Kami et les souhaits du proprietaire en entier, et les notes des lots pour verifier les pepites les plus fortes.
${SOUHAITS_DU_JOUR}
ECRIS ${PD}/CONDENSE.md (3 000 mots au plus, plus des tableaux) : 1) ce que veut le proprietaire (10 lignes) ; 2) ce qu'est Kami comme artiste (signatures a honorer) ; 3) les 25 references visuelles et sites les plus forts (lien, le moment fort, ce qu'on en tire) ; 4) les techniques et outils retenus (lien, licence, verdict) ; 5) les medias Higgsfield disponibles et leur meilleur usage ; 6) les reels a regarder absolument (lien, pourquoi) ; 7) les ressources reservees qui valent un commentaire (pour decision du proprietaire) ; 8) les contraintes (regles du site, PC, telephones, quota) ; 9) les questions ouvertes.
RAPPORTS :\n${JSON.stringify(lus)}`,
  { label: 'condense', phase: 'Condensé', schema: DIGEST, effort: 'high' })
if (!condense) return { stopped: 'Le condense a echoue', lus }

// ---------- Phase 3 : idees ----------
phase('Idées')
const IDEES = {
  type: 'object',
  properties: { idees: { type: 'array', items: { type: 'object', properties: {
    titre: { type: 'string' },
    pitch: { type: 'string' },
    ce_qu_on_voit: { type: 'string' },
    ce_que_ca_apporte: { type: 'string' },
    comment_le_construire: { type: 'string' },
    medias_et_modeles: { type: 'string' },
    references: { type: 'array', items: { type: 'string' } },
    effort: { type: 'string', enum: ['S', 'M', 'L', 'XL'] },
    risques: { type: 'string' },
  }, required: ['titre', 'pitch', 'ce_qu_on_voit', 'ce_que_ca_apporte', 'comment_le_construire', 'effort', 'risques'] } } },
  required: ['idees'],
}
const REGARDS = [
  { key: 'animatrice', regard: "l'animatrice : tu connais le cut-out, le layout, le posing et le video mapping de l'interieur. Tes idees rendent le site vrai pour une professionnelle et lui font gagner du temps et du talent dans son travail (atelier, outils, coaching, references), avec la magie du metier rendue visible." },
  { key: 'magicien', regard: "le magicien : tu cherches le moment qui coupe le souffle, le jamais vu, l'effet dont on parle. Chateaux qui se transforment, fusion, Nexus en lettres, portes, pantin, lumiere : pousse chaque idee au maximum, puis rends-la lisible et maitrisee." },
  { key: 'alliee', regard: "l'alliee de carriere : tu veux que Joanna soit remarquee et embauchee. Tes idees transforment la veille, les offres, le score, le portfolio et le mur d'oeuvres en armes pour sa carriere, sans jamais rien envoyer a sa place ni inventer quoi que ce soit." },
  { key: 'ingenieur', regard: "l'ingenieur du possible : tu cherches le plus grand effet pour le plus petit cout, sur ce PC modeste et sur un telephone ordinaire, avec three.js 0.170, Blender sans interface, ffmpeg et les videos Higgsfield. Tes idees sont des astuces brillantes et realisables cette semaine." },
  { key: 'poete', regard: "le poete du monde de Kami : tu donnes au site une ame et une continuite (rituels, heure du jour, saisons, sons, memoire des visites, l'alter ego de Kami encore a definir, petites surprises), sans dedicace ni ton affectif, et toujours au service du travail." },
]
const idees = (await parallel(REGARDS.map(g => () =>
  agent(`${CONTEXTE}
Tu es ${g.regard}
Lis d'abord ${PD}/CONDENSE.md et ${REPO}/source/docs/BETA_DIRECTION.md (lecture seule).
${SOUHAITS_DU_JOUR}
Propose 8 idees fortes et differentes pour la BETA, dont au moins deux que personne n'a jamais vues sur un site web. Chaque idee doit pouvoir etre construite (dis comment, avec quels medias Higgsfield, modeles Blender ou techniques du condense), respecter les regles du site (rien d'envoye au nom de Joanna, rien d'invente, accessibilite, mouvement reduit, Original intact) et servir quelque chose. Cite tes references (liens ou identifiants de reels du condense). Ne reprends pas une idee deja decidee telle quelle (chateaux par dimension, fusion, Nexus en lettres) : tu peux en proposer la realisation la plus forte.`,
    { label: `idees:${g.key}`, phase: 'Idées', schema: IDEES, effort: 'high' }).then(r => r && r.idees.map(i => ({ ...i, regard: g.key })))
))).filter(Boolean).flat()
const numerotees = idees.map((i, n) => ({ id: `I${String(n + 1).padStart(2, '0')}`, ...i }))
log(`${numerotees.length} idees proposees`)
if (!numerotees.length) return { stopped: 'Aucune idee', condense }

// ---------- Phase 4 : jugement ----------
phase('Jugement')
const NOTES = {
  type: 'object',
  properties: { notes: { type: 'array', items: { type: 'object', properties: {
    id: { type: 'string' }, note: { type: 'number', minimum: 0, maximum: 10 }, raison: { type: 'string' }, fusionner_avec: { type: 'string' },
  }, required: ['id', 'note', 'raison'] } } },
  required: ['notes'],
}
const JUGES = [
  { key: 'eblouissement', critere: "l'eblouissement : originalite, jamais vu, beaute, emotion, le moment dont on se souviendra. Une idee banale ou deja vue partout vaut peu, meme bien faite." },
  { key: 'utilite', critere: "l'utilite et la fidelite : sert-elle vraiment Joanna (son metier, sa recherche d'emploi, son plaisir de revenir) et les souhaits du proprietaire ? respecte-t-elle les regles du site et la direction artistique ? Lis aussi " + PD + "/proprietaire/SOUHAITS.md." },
  { key: 'faisabilite', critere: "la faisabilite : realisable cette semaine sur ce PC modeste, fluide sur un telephone ordinaire, accessible (clavier, lecteur d'ecran, mouvement reduit), sans dependance lourde, avec les medias reellement disponibles (lis " + PD + "/higgsfield/REVUE.md)." },
]
const jugements = (await parallel(JUGES.map(j => () =>
  agent(`${CONTEXTE}
Tu es juge. Ton seul critere : ${j.critere}
Lis ${PD}/CONDENSE.md pour le contexte. Note chaque idee de 0 a 10 selon TON critere uniquement, avec une raison d'une phrase, et indique si elle devrait etre fusionnee avec une autre (id). Sois severe : la moyenne ne doit pas depasser 6.
IDEES :\n${JSON.stringify(numerotees.map(i => ({ id: i.id, titre: i.titre, pitch: i.pitch, ce_qu_on_voit: i.ce_qu_on_voit, ce_que_ca_apporte: i.ce_que_ca_apporte, comment_le_construire: i.comment_le_construire, effort: i.effort, risques: i.risques })))}`,
    { label: `juge:${j.key}`, phase: 'Jugement', schema: NOTES, effort: 'high' }).then(r => r && { juge: j.key, notes: r.notes })
))).filter(Boolean)
const classement = numerotees.map(i => {
  const parJuge = Object.fromEntries(jugements.map(j => [j.juge, j.notes.find(n => n.id === i.id) || null]))
  const valeurs = Object.values(parJuge).filter(Boolean).map(n => n.note)
  const moyenne = valeurs.length ? valeurs.reduce((a, b) => a + b, 0) / valeurs.length : 0
  return { ...i, moyenne: Math.round(moyenne * 10) / 10, juges: parJuge }
}).sort((a, b) => b.moyenne - a.moyenne)
log(`Podium : ${classement.slice(0, 3).map(i => `${i.titre} (${i.moyenne})`).join(' ; ')}`)

// ---------- Phase 5 : carnet et contre-epreuve ----------
phase('Carnet')
const CARNET = {
  type: 'object',
  properties: { path: { type: 'string' }, resume: { type: 'string' }, top: { type: 'array', items: { type: 'string' } } },
  required: ['path', 'resume', 'top'],
}
const carnet = await agent(`${CONTEXTE}
TA MISSION : ECRIRE LE CARNET D'INSPIRATION DE LA BETA, le document que liront le proprietaire et les agents qui vont construire les chateaux. Fichier a creer : ${REPO}/source/docs/BETA_INSPIRATION.md (c'est le seul fichier du depot que tu peux ecrire ; aucune commande git). Francais, tutoiement si tu t'adresses a quelqu'un, casse de phrase, typographie francaise, pas d'emoji. Date : ${DATE}. Lis ${PD}/CONDENSE.md, ${PD}/higgsfield/REVUE.md, ${PD}/kami/STYLE_KAMI.md, ${PD}/proprietaire/SOUHAITS.md et ${REPO}/source/docs/BETA_DIRECTION.md.
${SOUHAITS_DU_JOUR}
CONTENU :
1. La vision en une page : ce que sera la BETA quand on y entre, ce qu'on y fait, ce qu'on en retient.
2. Les cinq chateaux, un par dimension, decrits precisement (architecture, matiere, couleur, ce qui flotte, son, ce qui rappelle Kami) avec la place fixe des six portes ; la choregraphie de passage d'une dimension a l'autre ; la fusion (choregraphie, les dix chateaux hybrides en une ligne chacun, comment on fusionne et comment on separe).
3. Le classement des idees : les 12 meilleures en detail (ce qu'on voit, ce que ca apporte, comment le construire, medias, effort, notes des trois juges et leurs raisons), puis les autres en une ligne chacune.
4. L'usage des videos Higgsfield deja generees (tableau) et les prochaines generations a demander.
5. Les references a regarder (sites, reels, oeuvres), avec liens verifies.
6. Les techniques et outils retenus, avec liens, licences et verdicts.
7. Les ressources reservees qui demanderaient un commentaire du proprietaire (liste pour sa decision ; rien n'a ete commente).
8. L'ordre de construction recommande, par etapes livrables.
N'ecris aucun lien, licence ou chiffre absent de tes sources.
CLASSEMENT DES IDEES :\n${JSON.stringify(classement)}`,
  { label: 'carnet', phase: 'Carnet', schema: CARNET, effort: 'high' })

const contre = carnet && await agent(`TA MISSION : CONTRE-EPREUVE DU CARNET ${REPO}/source/docs/BETA_INSPIRATION.md. Suppose qu'il contient des erreurs et trouve-les : liens inventes ou casses (verifie les liens importants avec WebFetch, charge-le via ToolSearch), licences affirmees sans source, reels attribues au mauvais auteur ou mal decrits (compare a ${PD}/lecture/ et ${PD}/legendes/), videos Higgsfield mal decrites (compare a ${PD}/higgsfield/REVUE.md), idees qui violent les regles du site (envoi au nom de Joanna, competence ou chiffre invente, dedicace, Original modifie, mouvement reduit oublie), typographie (casse de phrase, espaces insecables, pas d'emoji). Corrige directement le fichier (c'est le seul que tu peux modifier ; aucune commande git) et ajoute a la fin une section "Points non verifies" honnete.`,
  { label: 'contre-epreuve', phase: 'Carnet', schema: RAPPORT, effort: 'medium' })

return {
  carnet,
  contre,
  podium: classement.slice(0, 12).map(i => ({ id: i.id, titre: i.titre, regard: i.regard, moyenne: i.moyenne, pitch: i.pitch })),
  nb_idees: classement.length,
  rapports: lus.map(r => ({ source: r.source, notes: r.notes_path })),
}
