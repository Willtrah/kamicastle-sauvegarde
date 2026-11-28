export const meta = {
  name: 'kami-ressources-createurs',
  description: 'Retrouver, verifier et classer les ressources des createurs (recues en message ou encore a demander) utiles a la BETA',
  phases: [{ title: 'Ressources des créateurs', detail: 'recues : verification en ligne ; a demander : classement pour le proprietaire' }],
}
const PD = 'C:/Users/SaidiFamily/Desktop/Armes du site ultime/petit-dejeuner'
const OUT = {
  type: 'object',
  properties: {
    notes_path: { type: 'string' },
    resume: { type: 'string' },
    recues: { type: 'array', items: { type: 'object', properties: {
      nom: { type: 'string' }, url: { type: 'string' }, createur: { type: 'string' }, ce_que_c_est: { type: 'string' },
      licence: { type: 'string' }, verdict: { type: 'string', enum: ['a-utiliser', 'a-etudier', 'reference', 'inutile', 'inaccessible'] }, usage_beta: { type: 'string' },
    }, required: ['nom', 'url', 'createur', 'ce_que_c_est', 'verdict'] } },
    a_demander: { type: 'array', items: { type: 'object', properties: {
      createur: { type: 'string' }, reel: { type: 'string' }, mot_cle: { type: 'string' }, ce_qu_on_obtiendrait: { type: 'string' }, interet: { type: 'integer', minimum: 0, maximum: 5 },
    }, required: ['createur', 'reel', 'ce_qu_on_obtiendrait', 'interet'] } },
  },
  required: ['notes_path', 'resume', 'recues', 'a_demander'],
}
phase('Ressources des créateurs')
const r = await agent(`Le proprietaire du site Kami (site d'une animatrice 2D cut-out, en refonte "BETA Chateau de papier" : chateau de papier en 3D sur une table lumineuse, three.js, Blender, videos generees par IA, agents de code) a enregistre des centaines de reels de createurs. Beaucoup donnent leur ressource (skill, depot GitHub, prompt, document) seulement en message prive, apres un commentaire. Il t'autorise a exploiter ses messages pour retrouver ces ressources.
SOURCES (lis-les en entier) :
1. ${PD}/messages/createurs_et_messages.md : pour chaque createur dont il a garde un reel, la conversation retrouvee avec lui (messages du createur, liens recus, mots qu'il a envoyes), puis la liste des createurs a ressource SANS conversation.
2. ${PD}/messages/liens_messages.md : les autres liens de ressources trouves dans ses messages.
3. Pour savoir ce que chaque reel promettait : ${PD}/lecture/*.md (notes des lecteurs de reels : pepites et ressources reservees, avec l'auteur et le mot-cle) et ${PD}/legendes/*.md (legendes des reels).
CONFIDENTIALITE, REGLE ABSOLUE : ne recopie jamais le texte d'un message d'une personne privee ; ne nomme que des comptes publics de createurs. Pour un lien partage par une personne privee, ecris seulement "partage en conversation privee".
TRAVAIL :
A. RESSOURCES RECUES : pour chaque lien recu d'un createur (ou depuis les autres liens), ouvre la page publique avec WebFetch (charge WebFetch et WebSearch via ToolSearch) : ce que c'est vraiment, l'auteur, la licence (lue, sinon "inconnue"), l'utilite pour la BETA (rendu 3D, animation, generation d'images et de videos, skills de design pour agents de code, controle qualite, recherche d'emploi). N'ouvre pas ce qui demande une connexion ou un paiement : note "inaccessible sans compte". Ne telecharge rien, n'execute rien, ne t'inscris nulle part. Quand un createur a envoye un message sans lien (par exemple "voici le prompt" avec le texte), resume la ressource.
B. RESSOURCES A DEMANDER : parmi les reels a ressource reservee dont la ressource n'a pas ete recue, classe les plus utiles pour la BETA (createur, reel avec son lien Instagram, mot-cle a commenter, ce qu'on obtiendrait, interet de 0 a 5). Le proprietaire decidera lui-meme de commenter : tu ne commentes et n'envoies rien. Cherche aussi en ligne si la ressource est deja publique ailleurs (depot GitHub, site de l'auteur) : si oui, donne le lien, il n'y aura rien a demander.
ECRIS ${PD}/messages/RESSOURCES_CREATEURS.md : 1) ressources recues et verifiees (tableau puis les 5 plus utiles detaillees) ; 2) ressources trouvees publiques sans rien demander ; 3) ressources a demander, classees, avec le mot-cle exact.
RENDS notes_path, resume, recues (au plus 30), a_demander (au plus 25, les plus utiles).`,
  { label: 'ressources-createurs', phase: 'Ressources des créateurs', schema: OUT, effort: 'medium' })
return r
