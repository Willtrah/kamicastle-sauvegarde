export const meta = {
  name: 'kami-ressources-messages',
  description: 'Verifier en ligne les ressources recues en message Instagram (depots, documents, outils) et juger leur utilite pour la BETA',
  phases: [{ title: 'Ressources des messages', detail: 'un agent : verification en ligne et verdict' }],
}
const PD = 'C:/Users/SaidiFamily/Desktop/Armes du site ultime/petit-dejeuner'
const OUT = {
  type: 'object',
  properties: {
    notes_path: { type: 'string' },
    resume: { type: 'string' },
    ressources: { type: 'array', items: { type: 'object', properties: {
      nom: { type: 'string' }, url: { type: 'string' }, createur: { type: 'string' }, ce_que_c_est: { type: 'string' },
      licence: { type: 'string' }, accessible: { type: 'boolean' }, verdict: { type: 'string', enum: ['a-utiliser', 'a-etudier', 'reference', 'inutile', 'inaccessible'] },
      usage_beta: { type: 'string' },
    }, required: ['nom', 'url', 'ce_que_c_est', 'accessible', 'verdict'] } },
  },
  required: ['notes_path', 'resume', 'ressources'],
}
phase('Ressources des messages')
const r = await agent(`Le proprietaire du site Kami (site d'une animatrice 2D cut-out, en refonte "BETA Chateau de papier" : chateau de papier en 3D sur une table lumineuse, three.js, Blender, videos generees) a recu par message Instagram des liens de createurs de contenu (souvent apres avoir commente une publication) vers des depots, documents et outils. Il t'autorise a les exploiter.
SOURCE : ${PD}/messages/liens_messages.md (seuls les messages contenant un lien vers une ressource de travail y figurent).
CONFIDENTIALITE, REGLE ABSOLUE : certaines conversations sont privees (amis). Ne recopie jamais le texte d'un message prive ni le nom d'une personne privee ; ne cite comme createur que les comptes publics de createurs (nom de page comme "Jordan Djebali | IA & Intelligence Humaine" ou "Baptiste · Sites immersifs & 3D"). Pour un lien partage par une personne privee, ecris seulement "partage en conversation privee".
TRAVAIL : pour chaque lien, ouvre la page publique avec WebFetch (charge-le via ToolSearch ; WebSearch aussi si besoin) et dis ce que c'est vraiment, qui l'a fait, sa licence (lue, sinon "inconnue"), et si c'est utile pour construire la BETA (rendu 3D, animation, generation d'images et de videos, agents de code, design, recherche d'emploi). N'ouvre pas ce qui demande une connexion ou un paiement : note "inaccessible sans compte". Ne telecharge rien, n'execute rien, ne t'inscris nulle part.
ECRIS ${PD}/messages/RESSOURCES_MESSAGES.md : tableau (nom, lien, createur public, ce que c'est, licence, verdict, usage dans la BETA), puis les 5 ressources les plus utiles detaillees.
RENDS notes_path, resume, ressources.`,
  { label: 'ressources-messages', phase: 'Ressources des messages', schema: OUT, effort: 'medium' })
return r
