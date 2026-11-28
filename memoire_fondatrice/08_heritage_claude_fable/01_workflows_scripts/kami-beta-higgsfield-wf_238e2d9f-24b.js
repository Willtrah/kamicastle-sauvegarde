export const meta = {
  name: 'kami-beta-higgsfield',
  description: 'Produire avec Higgsfield (essai illimite) les ciels, boucles video, vignettes des portes et textures de la BETA',
  phases: [
    { title: 'Production Higgsfield', detail: 'generations une a une, tri, variantes web, provenance', model: 'sonnet' },
  ],
}

const REPO = 'C:/Users/SaidiFamily/Desktop/kamicastle-site'
const BRUT = 'C:/Users/SaidiFamily/Desktop/Armes du site ultime/Higgsfield/beta'
const WEB = REPO + '/source/client/public/media/beta'

const OUT = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    kept: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, web_files: { type: 'array', items: { type: 'string' } }, model: { type: 'string' }, note: { type: 'string' } }, required: ['name', 'web_files', 'model'] } },
    credits_before: { type: 'string' },
    credits_after: { type: 'string' },
    not_done: { type: 'array', items: { type: 'string' } },
    issues: { type: 'array', items: { type: 'string' } },
  },
  required: ['summary', 'kept', 'credits_before', 'credits_after', 'not_done', 'issues'],
}

phase('Production Higgsfield')
const r = await agent(`Tu es le directeur des medias generes de la BETA "Chateau de papier" du site Kami (site d'une animatrice 2D cut-out). Lis d'abord ${REPO}/source/docs/BETA_DIRECTION.md (parti, palette exacte, gelatines, regle sur les medias). Le proprietaire a un essai ILLIMITE Higgsfield jusqu'au 13 novembre 2026 et demande d'en tirer le maximum d'elements utiles au site.

OUTILS. Le connecteur Higgsfield est branche a cette session : charge ses outils avec ToolSearch (ils commencent par mcp__b7994bb2-75cc-435c-b2e8-1773b14bcf06__ ; il te faut au moins balance, models_explore, generate_image, generate_video, jobs_wait ou job_display, show_generations, media_upload, media_confirm). ffmpeg et curl.exe sont dans le PATH.

ARGENT, REGLES ABSOLUES. L'illimite ne couvre que certains modeles et certaines configurations (images : nano_banana_pro, nano_banana_2, nano_banana_2_1, gpt_image_2_6, gpt_image_2_5, gpt_image_2, seedream_5_5, seedream_v5_pro, soul_2 ; video : seedance_2_0, seedance_2_0_mini, seedance_2_5). Le compte a aussi 10 credits payants qu'il est INTERDIT d'entamer. Avant la premiere generation : balance (tu dois lire 10 credits) puis models_explore action "get" sur chaque modele que tu comptes utiliser, pour lire les configurations couvertes par l'illimite (resolution, duree, mode) et t'y tenir. Apres ta PREMIERE image et apres ta PREMIERE video, rappelle balance : si le solde a baisse, ARRETE ce type de generation et note-le dans issues. Une seule generation a la fois (attends la fin avant la suivante). N'ouvre aucune page de paiement, n'utilise ni upscale, ni suppression de fond, ni 3D, ni audio, ni aucun outil hors de cette liste.

STYLE COMMUN, a reprendre dans chaque prompt (en anglais, les modeles le suivent mieux) : "layered cut-paper diorama, handmade paper craft, soft contact shadows between paper layers, visible paper grain and fibres, matte gouache colours, theatrical lighting glowing from below like an animation light table, storybook charm, no text, no letters, no watermark, no people". Le site possede deja des fonds de cette famille : regarde ${REPO}/source/client/public/media/v2/sakura.webp et glace.webp (convertis-les en JPG de 1024 px avec ffmpeg pour les ouvrir, et envoie-les comme references de style avec media_upload puis media_confirm si le modele accepte des references). Vise plus de finesse et de profondeur que ces fonds.

ECONOMIE. Ton budget de jetons est limite : avant d'ouvrir une image avec Read, reduis-la a 768 px de large en JPG avec ffmpeg ; deux essais au plus par element ; pas de long commentaire. Suis l'ORDRE ci-dessous : s'il faut s'arreter, les premiers elements sont les plus utiles.

A PRODUIRE, DANS CET ORDRE
1. Affiche du chateau (16:9, 2k) : un chateau de conte en livre anime (pop-up) de papier decoupe, pose sur le disque rond et lumineux d'une table d'animation avec sa reglette a trois tenons (un rond entre deux rectangulaires), dans un atelier sombre la nuit ; murs ivoire et kraft, toits rouge #C92A37 et bleu nuit #23406B, six petites portes de couleurs differentes, etoiles et lune de papier sur de fines tiges, halo ambre #FFE9A8 sous le chateau. Nom : chateau-affiche.
2. Cinq ciels de fond (16:9, 2k), un par gelatine, MEME famille : aucun chateau, aucun personnage ; horizon vers 55 a 60 % de la hauteur ; tiers bas et centre calmes et sombres (le chateau 3D et l'interface passeront devant) ; l'interet en haut et sur les cotes. nuit : collines indigo et violet, lune pale, etoiles decoupees suspendues a des fils, lueur ambre a l'horizon. glace : montagnes de papier bleu et blanc, aurore en bandes de calque turquoise, cristaux. sakura : vallee rose et prune, branches de cerisier sur les cotes, soleil bas. nexus : vide tres sombre, grille de perspective tenue, fines colonnes de petits signes lumineux blanc froid comme une pluie de caracteres (abstraits, illisibles). bureau : atelier calme au petit matin, grande fenetre, table a dessin vide, papier clair, lumiere douce et neutre. Noms : ciel-nuit, ciel-glace, ciel-sakura, ciel-nexus, ciel-bureau.
3. Les memes cinq ciels en vertical (9:16) pour telephone. Noms : ciel-<nom>-m.
4. Boucles video (modele video couvert par l'illimite, 5 secondes, sans son, camera strictement fixe, mouvement discret et continu ; si le modele accepte une image de depart ET une image de fin, donne la MEME image aux deux pour que la boucle raccorde) : a) depuis chateau-affiche, le livre anime se deplie, les plaques de papier se relevent une a une ; nom boucle-chateau. b) depuis ciel-nuit : les etoiles oscillent au bout de leurs fils, une etoile filante de papier passe ; boucle-nuit. c) depuis ciel-glace : l'aurore ondule lentement ; boucle-glace. d) depuis ciel-sakura : des petales de papier tombent ; boucle-sakura.
5. Six vignettes carrees (1:1, 1k, fond sombre uni #0E0B16), une par porte, meme style : vigie (tour de guet a lanterne), atelier (disque de table d'animation, reglette, feuilles), mur (petit projecteur et son faisceau sur un mur), observatoire (coupole et planete a anneau), chambre (tourelle, porte a serrure, cle), pont (pont-levis abaisse). Noms : porte-<nom>.
6. Deux matieres plein cadre, eclairage uniforme, sans objet : papier d'animation ivoire a fibres fines (matiere-papier) et dessus de table d'atelier sombre aubergine (matiere-table).

TRI. Regarde chaque resultat. Garde-le seulement s'il est dans la famille, sans texte ni artefact, et utile ; sinon refais-le une fois avec un prompt corrige, puis passe au suivant.

FICHIERS. Telecharge chaque original retenu avec curl.exe dans "${BRUT}/" (hors depot ; cree le dossier). Fabrique les variantes web avec ffmpeg dans ${WEB}/ : images dans ${WEB}/ciels/, ${WEB}/portes/, ${WEB}/matieres/ et ${WEB}/ en WebP (ciels 16:9 : <nom>-1920.webp de moins de 260 Ko et <nom>-960.webp de moins de 90 Ko ; ciels verticaux : <nom>-1080.webp de moins de 200 Ko ; vignettes : 512 px, moins de 60 Ko ; matieres : 1024 px, moins de 120 Ko ; affiche : 1600 px, moins de 220 Ko) ; videos dans ${WEB}/boucles/ en MP4 H.264 sans piste audio (-an), 1280 px de large, -movflags +faststart, moins de 1,3 Mo chacune, avec une image fixe <nom>-poster.webp. N'ecris nulle part ailleurs dans le depot, sauf le fichier de provenance. Aucune commande git qui ecrit.

PROVENANCE. Ecris ${REPO}/source/docs/BETA_MEDIAS.md (en francais, casse de phrase, sans emoji) : pour chaque media retenu, son nom, le prompt exact, le modele et ses reglages, la date (11 novembre 2026), l'identifiant de generation, le fichier original et ses variantes avec leur poids, et la mention "creation generee pour l'interface, non attribuee a l'artiste". Termine par le solde de credits avant et apres, et la liste de ce qui n'a pas ete produit.`,
  { label: 'higgsfield', phase: 'Production Higgsfield', schema: OUT, model: 'sonnet', effort: 'medium' })
return r
