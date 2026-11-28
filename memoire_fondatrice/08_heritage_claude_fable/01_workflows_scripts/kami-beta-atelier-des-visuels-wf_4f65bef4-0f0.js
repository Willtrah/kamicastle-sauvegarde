export const meta = {
  name: 'kami-beta-atelier-des-visuels',
  description: 'Fabriquer les modeles 3D du chateau de papier dans Blender et les ciels dans Higgsfield',
  phases: [
    { title: 'Fabrication', detail: 'chateau pop-up, ciels des gelatines, pantin de Kami' },
  ],
}

const REPO = 'C:\\Users\\SaidiFamily\\Desktop\\kamicastle-site'
const BLENDER = 'C:\\Users\\SaidiFamily\\AppData\\Local\\Programs\\BlenderPortable\\blender-5.3.0-windows-x64\\blender.exe'
const NODE = 'C:\\Users\\SaidiFamily\\AppData\\Local\\Programs\\node22\\node-v22.23.4-win-x64\\node.exe'
const HORS_DEPOT = 'C:\\Users\\SaidiFamily\\Desktop\\Armes du site ultime'

const OUT = {
  type: 'object',
  properties: {
    files: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, bytes: { type: 'integer' }, role: { type: 'string' } }, required: ['path', 'role'] } },
    summary: { type: 'string' },
    technical_notes: { type: 'string' },
    self_critique: { type: 'string' },
    issues: { type: 'array', items: { type: 'string' } },
  },
  required: ['files', 'summary', 'technical_notes', 'self_critique', 'issues'],
}

const COMMUN = `Tu fabriques des visuels pour la BETA "Chateau de papier" du site Kami (site d'une animatrice 2D cut-out). LIS D'ABORD EN ENTIER ${REPO}\\source\\docs\\BETA_DIRECTION.md : c'est la direction artistique, elle fait loi (parti, palette exacte, portes, gelatines, regles 3D).
Regles : n'ecris que dans les dossiers indiques ci-dessous ; ne modifie aucun autre fichier du depot ; aucune commande git qui ecrit (pas de add, commit, checkout, push) ; n'installe rien. PC modeste (2 coeurs, 8 Go, pas de carte graphique utilisable) : sois sobre. Travaille par iterations courtes : fabrique, regarde le rendu (ouvre l'image avec Read), critique comme un directeur artistique exigeant, corrige, recommence. Ne declare jamais reussi ce que tu n'as pas regarde.`

const BLENDER_REGLES = `BLENDER. Executable : "${BLENDER}" (version 5.3, portable). Il ne peut PAS ouvrir de fenetre sur ce PC : lance-le toujours sans interface avec PowerShell, par exemple : & "${BLENDER}" -b -P chemin\\script.py -- arguments . Le moteur EEVEE n'est pas disponible (pas de carte graphique) : rendu Cycles sur processeur uniquement (scene.render.engine='CYCLES', scene.cycles.device='CPU'), debruitage active. Pour iterer : 960x540, 32 a 48 echantillons (moins d'une minute). Une commande PowerShell au premier plan est limitee a 10 minutes (timeout 600000) : au-dela, lance-la en arriere-plan. L'API Python de Blender 5 a change par rapport a la 3.x/4.x : en cas d'erreur, interroge l'API (dir(), bpy.ops.xxx.get_rna_type().properties) au lieu de deviner. Ecris des scripts Python complets et rejouables (un script reconstruit toute la scene depuis zero) plutot que des retouches a la main.
LOOK WEB A REPRODUIRE. Sur le site, les modeles seront affiches SANS eclairage temps reel : three.js MeshBasicMaterial avec vertexColors. Donc la couleur finale doit etre cuite dans les couleurs par sommet (attribut de couleur exporte en COLOR_0) : couleur de base de la piece multipliee par une occlusion ambiante cuite (Cycles, bake type AO vers les couleurs de sommet), par exemple base x (0.55 + 0.45 x AO), plus un leger degrade clair vers le bas des pieces (lumiere de la table qui monte). Subdivise suffisamment les grandes pieces pour que l'occlusion soit douce. Pour tes rendus de controle et l'affiche, utilise un materiau d'emission branche sur la couleur de sommet : le rendu doit montrer exactement ce que le site montrera.
EXPORT. glTF binaire (.glb), axe Y vers le haut, transformations appliquees sauf celles des pieces mobiles, couleurs de sommet incluses, pas de texture, pas de camera ni de lumiere. Verifie le fichier exporte avec un petit script Node ("${NODE}") qui lit l'en-tete et le bloc JSON du .glb et affiche : noeuds et hierarchie, maillages, attributs (COLOR_0 obligatoire), nombre de sommets et de triangles, poids. Corrige jusqu'a ce que tout y soit.`

const TACHES = [
  {
    key: 'chateau',
    effort: 'high',
    prompt: `${COMMUN}
${BLENDER_REGLES}
TA PIECE : LE CHATEAU POP-UP SUR LA TABLE LUMINEUSE (scene d'accueil de la BETA).
Dossiers d'ecriture : scripts dans ${REPO}\\source\\atelier-3d\\ (prefixe chateau_) ; sorties web dans ${REPO}\\source\\client\\public\\media\\beta\\3d\\ et ${REPO}\\source\\client\\public\\media\\beta\\ ; fichier .blend et rendus de travail dans ${HORS_DEPOT}\\Blender\\beta\\ (hors depot).
CE QU'IL FAUT MODELISER (unites Blender, Z vers le haut dans Blender ; le disque est centre a l'origine) :
1. La table : un disque lumineux de rayon 3, epaisseur 0.06, couleur du halo (#FFE9A8 au centre, plus sombre au bord), avec une reglette a tenons a l'avant (une barre fine, un tenon rond au centre, deux tenons rectangulaires de part et d'autre) et de petites graduations sur le pourtour. Une feuille de papier ivoire (#FBF4E6) presque ronde posee dessus, d'ou "sort" le chateau.
2. Le chateau en livre anime : des pieces de carton PLATES (epaisseur 0.025), debout, sur trois plans de profondeur, comme un theatre de papier.
   - Plan du fond : donjon large a creneaux, deux hautes tours a toits coniques (toits = pieces separees de couleur), drapeaux.
   - Plan du milieu : muraille a creneaux avec la grande porte en arche au centre ("porte_pont"), a gauche la tour de guet plus haute avec lanterne ("porte_vigie"), a droite l'aile de l'atelier avec une grande verriere eclairee ("porte_atelier"), et une grande facade lisse servant d'ecran de projection avec un petit projecteur sur trepied devant ("porte_mur").
   - Plan de devant : muret bas, collines et buissons de papier, a droite une petite coupole d'observatoire avec une planete sur tige ("porte_observatoire"), a gauche une tourelle a serrure ("porte_chambre"), un chemin de papier qui mene a la grande porte.
   - Decor de theatre : lune (disque), quelques etoiles et nuages decoupes montes sur de fines tiges, deux ou trois arbres.
3. Les six portes : chaque porte est un OBJET SEPARE, plat, nomme exactement porte_vigie, porte_atelier, porte_mur, porte_observatoire, porte_chambre, porte_pont, dont l'ORIGINE est posee sur sa charniere (bord gauche, axe vertical) pour qu'une rotation autour de l'axe vertical l'ouvre comme un volet. Derriere chaque porte, l'ouverture est une piece claire couleur halo (la lumiere de la table) nommee lumiere_<nom>. Chaque porte doit etre reconnaissable de loin (forme, couleur d'accent) et mesurer au moins 0.45 de large : ce sont des cibles tactiles.
4. Regroupe le reste en quelques objets nommes : table, feuille, plan_fond, plan_milieu, plan_devant, decor. Garde des tiges ou languettes de papier visibles : on doit sentir le livre anime.
STYLE : formes simples, genereuses, un peu naives, de livre de contes ; pas de realisme. Palette de BETA_DIRECTION.md : murs en papier ivoire et kraft, toits rouge (#C92A37) et bleu nuit (#23406B), accents or (#F2B84B), vegetation vert (#1F7A68) et bleu, portes en couleurs d'accent distinctes. Chaque piece a une teinte unie legerement differente de sa voisine pour que les plans se detachent. Les ombres douces entre les plans viennent de l'occlusion cuite.
BUDGET : chateau.glb de moins de 900 Ko, moins de 60 000 triangles.
LIVRABLES :
 a) ${REPO}\\source\\client\\public\\media\\beta\\3d\\chateau.glb
 b) Affiches de secours rendues dans Blender avec le look web, fond transparent ou fond #0E0B16, camera de trois quarts legerement en plongee qui montre les six portes : ${REPO}\\source\\client\\public\\media\\beta\\chateau-affiche.webp (1600x900, moins de 220 Ko) et chateau-affiche-m.webp (900x1200 cadree pour telephone, moins de 180 Ko). Convertis avec ffmpeg (deja installe, dans le PATH).
 c) Nuage de glyphes : echantillonne environ 9 000 points repartis selon l'aire sur toutes les surfaces visibles, avec normale et identifiant de piece (0 table et feuille, 1 murs, 2 tours, 3 toits, 4 portes, 5 decor). Ecris ${REPO}\\source\\client\\public\\media\\beta\\3d\\chateau-glyphes.bin : Float32 little-endian, 7 valeurs par point (x, y, z, nx, ny, nz, piece), dans le repere du .glb (Y vers le haut), et chateau-glyphes.json (nombre de points, bornes, ordre des champs).
 d) ${REPO}\\source\\atelier-3d\\chateau_construire.py (script complet rejouable) et un court ${REPO}\\source\\atelier-3d\\LISEZMOI.md (comment regenerer, conventions de noms et d'axes).
 e) Le .blend et trois rendus de controle (face, trois quarts, dessus) dans ${HORS_DEPOT}\\Blender\\beta\\.
Fais au moins trois tours complets rendu puis critique puis correction avant de livrer. Criteres : silhouette lisible en une seconde ; trois plans nettement detaches ; six portes identifiables et bien reparties (aucune cachee par une autre depuis la camera de trois quarts) ; palette respectee ; aucune face qui scintille (pieces superposees decalees) ; charme de papier decoupe.
DANS technical_notes, donne precisement : la liste des noeuds, pour chaque porte la position de sa charniere, son axe et l'angle d'ouverture conseille (dans le repere du .glb), la camera conseillee (position, cible, champ) pour bureau et pour telephone, les bornes de la scene, et tout ce qu'un developpeur three.js doit savoir.`,
  },
  {
    key: 'ciels',
    effort: 'medium',
    prompt: `${COMMUN}
TA PIECE : LES CIELS DES GELATINES, GENERES AVEC HIGGSFIELD.
Outils : le connecteur Higgsfield est branche a cette session. Charge ses outils avec ToolSearch (mots-cles : generate_image, models_explore, balance, jobs_wait, job_display, show_generations, media_upload, media_confirm ; leurs noms commencent par mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__).
REGLES D'ARGENT, ABSOLUES : le compte a un essai ILLIMITE gratuit sur certains modeles seulement (images : nano_banana_pro, nano_banana_2, nano_banana_2_1, gpt_image_2_6, gpt_image_2_5, gpt_image_2, seedream_5_5, seedream_v5_pro, soul_2) et 10 credits payants qu'il est INTERDIT de depenser. Avant la premiere generation : appelle balance (tu dois lire 10 credits) et models_explore (action get) sur le modele choisi pour verifier que ta configuration exacte (resolution, format) est couverte par l'illimite. Apres la PREMIERE generation, rappelle balance : si le solde n'est plus 10, ARRETE tout et signale-le dans issues. Une seule generation a la fois : attends la fin avant de lancer la suivante. N'achete rien, n'ouvre aucune page de paiement, ne lance aucune video.
CE QU'IL FAUT : quatre ciels de fond, un par gelatine (Nuit, Glace, Sakura, Nacre), dans UNE MEME FAMILLE visuelle : diorama de papier decoupe en couches, ombres douces entre les couches, grain de papier visible, eclairage de theatre. Ils passeront DERRIERE un chateau de papier en 3D pose sur un disque lumineux : donc AUCUN chateau, AUCUN personnage, AUCUN texte, aucune signature dans l'image ; l'horizon vers 55 a 60 % de la hauteur ; le tiers bas et le centre calmes et sombres (le chateau et l'interface viendront devant) ; l'interet (lune, aurore, cerisier, planete) plutot en haut et sur les cotes.
 - Nuit : collines de papier indigo et violet, lune pale, etoiles decoupees suspendues a de fins fils, lueur ambre a l'horizon.
 - Glace : montagnes de papier bleu et blanc, aurore boreale en bandes de papier calque turquoise, cristaux.
 - Sakura : vallee de papier rose et prune, branches de cerisier en fleurs sur les cotes, soleil bas.
 - Nacre : grande planete nacree aux reflets irises en papier perle, nuages de papier opalin.
Le site possede deja des fonds de ce style : regarde ${REPO}\\source\\client\\public\\media\\v2\\sakura.webp, glace.webp, nexus.webp, nuit.webp (convertis-les en JPG avec ffmpeg pour les ouvrir ou les envoyer). Sers-t'en comme references de style (envoi par media_upload puis media_confirm) pour rester dans la famille, en visant plus de finesse et de profondeur.
Format : 16:9 en 2k pour le bureau. Pour le telephone, genere aussi une variante 9:16 de chaque ciel (meme sujet, composition verticale) si le quota illimite le couvre, sinon recadre.
Pour chaque ciel : jusqu'a trois essais, regarde chaque resultat (telecharge-le puis ouvre-le avec Read), garde le meilleur selon les criteres (famille visuelle commune aux quatre, zone calme pour le chateau, pas de texte ni d'artefact, finesse du papier).
FICHIERS. Telecharge les originaux retenus avec curl.exe dans ${HORS_DEPOT}\\Higgsfield\\beta\\ (hors depot). Fabrique avec ffmpeg les variantes web dans ${REPO}\\source\\client\\public\\media\\beta\\ciels\\ : ciel-<nom>-1920.webp (moins de 260 Ko), ciel-<nom>-960.webp (moins de 90 Ko), ciel-<nom>-m-1080.webp (vertical, moins de 200 Ko), avec <nom> = nuit, glace, sakura, nacre.
PROVENANCE. Ecris ${REPO}\\source\\docs\\BETA_MEDIAS.md : pour chaque media retenu, le prompt exact, le modele, les reglages, la date (11 novembre 2026), l'identifiant de generation, le fichier source et ses variantes, et la mention "creation generee pour l'interface, non attribuee a l'artiste". Note aussi le solde de credits avant et apres.
Dans technical_notes : pour chaque ciel, la couleur dominante du bas de l'image (hexadecimal) et la position de l'horizon, utiles pour raccorder la scene 3D.`,
  },
  {
    key: 'pantin',
    effort: 'high',
    prompt: `${COMMUN}
${BLENDER_REGLES}
TA PIECE : LE PANTIN DE KAMI, ARTICULE, EN PAPIER DECOUPE.
Dossiers d'ecriture : scripts dans ${REPO}\\source\\atelier-3d\\ (prefixe pantin_) ; sorties web dans ${REPO}\\source\\client\\public\\media\\beta\\3d\\ ; .blend et rendus de travail dans ${HORS_DEPOT}\\Blender\\beta\\ (hors depot).
REFERENCE OBLIGATOIRE : le site possede deja ce personnage, en pieces detachees, dans ${REPO}\\source\\client\\public\\media\\pose-cle\\ (tete.webp, torse.webp, brasG/D.webp, avbrasG/D.webp, jambeG/D.webp, tibiaG/D.webp, fond.webp). Convertis-les en PNG avec ffmpeg et REGARDE-LES toutes avant de modeliser. C'est une petite fille en papier decoupe : cheveux noirs au carre avec une meche, ruban rouge sur le cote, grands yeux noirs, joues roses, petit sourire, haut rouge a capuche, bandouliere et sacoche brunes, short bleu, collants bleu fonce rayes, bottes brunes a revers rouge. Reste fidele a CE personnage (memes couleurs, memes proportions, meme douceur) : tu en fais la version propre, vectorielle, en volume leger.
MODELISATION : chaque piece est une plaque de papier plate (epaisseur 0.012) vue de face, dans le plan vertical ; les details (yeux, joues, sourire, ruban, bandouliere, rayures, revers) sont de petites pieces de papier posees dessus, decalees de 0.004 en profondeur pour ne pas scintiller. Hauteur totale du pantin : 1.0. Pieces et hierarchie (noms exacts) :
 bassin (racine, porte le short) > torse > tete ; torse > brasG > avbrasG ; torse > brasD > avbrasD ; bassin > jambeG > tibiaG ; bassin > jambeD > tibiaD.
 L'ORIGINE de chaque piece est son pivot d'articulation (cou, epaules, coudes, hanches, genoux) pour qu'une rotation autour de l'axe de profondeur la fasse pivoter comme un pantin a attaches parisiennes. Ajoute a chaque pivot un petit disque couleur or (#F2B84B) nomme pivot_<piece> : les attaches doivent se voir.
 Ordre de profondeur d'un vrai pantin : bras et jambe de derriere, puis torse et bassin, puis tete, puis bras et jambe de devant.
Couleurs cuites dans les sommets (voir LOOK WEB), occlusion tres legere.
BUDGET : pantin.glb de moins de 160 Ko.
LIVRABLES :
 a) ${REPO}\\source\\client\\public\\media\\beta\\3d\\pantin.glb
 b) ${REPO}\\source\\client\\public\\media\\beta\\3d\\pantin.json : pour chaque piece, la position de repos de son pivot (repere du .glb, Y vers le haut), son parent, et des bornes d'angle raisonnables en degres.
 c) ${REPO}\\source\\atelier-3d\\pantin_construire.py (script complet rejouable).
 d) Dans ${HORS_DEPOT}\\Blender\\beta\\ : le .blend, un rendu de face en pose de repos a cote de la reference, et un rendu dans une pose de marche (pour verifier que les pivots tournent au bon endroit et que rien ne se decroche).
Fais au moins trois tours rendu puis critique puis correction. Criteres : on reconnait immediatement le personnage de la reference ; visage soigne et sympathique ; pivots au bon endroit ; aucune piece qui scintille ; lisible a 80 pixels de haut.
Dans technical_notes : hierarchie, axe de rotation des articulations dans le repere du .glb, pose de repos, et une proposition de cycle de marche en 8 poses (angles par articulation) a jouer en 12 images par seconde.`,
  },
]

phase('Fabrication')
const results = await parallel(TACHES.map(t => () =>
  agent(t.prompt, { label: `visuels:${t.key}`, phase: 'Fabrication', schema: OUT, effort: t.effort })
    .then(r => (r ? { key: t.key, ...r } : { key: t.key, failed: true }))
))
return { results }
