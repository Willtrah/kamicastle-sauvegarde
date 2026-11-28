export const meta = {
  name: 'kami-bibliotheque-reels',
  description: 'Lire les 12 lots de reels, verifier les meilleures sources et ecrire BIBLIOTHEQUE_SKILLS.md',
  phases: [
    { title: 'Lecture des lots', detail: 'un lecteur par lot, extraction structuree' },
    { title: 'Verification', detail: 'sources et licences des meilleures trouvailles, en ligne' },
    { title: 'Redaction', detail: 'BIBLIOTHEQUE_SKILLS.md classe par usage' },
  ],
}

const LOTS_DIR = 'C:\\Users\\SaidiFamily\\Desktop\\Armes du site ultime\\lecture\\lots'
const MOSA = 'C:\\Users\\SaidiFamily\\Desktop\\Armes du site ultime\\lecture\\mosaiques'
const REPO = 'C:\\Users\\SaidiFamily\\Desktop\\kamicastle-site'
const OUT = REPO + '\\source\\docs\\BIBLIOTHEQUE_SKILLS.md'
const TODAY = (args && args.today) || '11 novembre 2026'

const ITEMS = {
  type: 'object',
  properties: {
    lot: { type: 'string' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          kind: { type: 'string', enum: ['skill', 'depot', 'outil', 'mcp', 'technique', 'site', 'prompt', 'modele', 'autre'] },
          reel_ids: { type: 'array', items: { type: 'string' } },
          url: { type: 'string' },
          evidence: { type: 'string' },
          what: { type: 'string' },
          usage: { type: 'string', enum: ['animation-web', '3d-web', 'design-ui', 'generation-media', 'blender-3d', 'agents-productivite', 'qualite-tests', 'video-montage', 'autre'] },
          kami_value: { type: 'integer', minimum: 0, maximum: 5 },
          kami_use: { type: 'string' },
          confidence: { type: 'string', enum: ['haute', 'moyenne', 'faible'] },
          gated: { type: 'boolean' },
        },
        required: ['name', 'kind', 'reel_ids', 'what', 'usage', 'kami_value', 'confidence'],
      },
    },
    standout_reels: {
      type: 'array',
      items: { type: 'object', properties: { reel_id: { type: 'string' }, why: { type: 'string' } }, required: ['reel_id', 'why'] },
    },
  },
  required: ['lot', 'items', 'standout_reels'],
}

const CONTEXT = `CONTEXTE. Le proprietaire d'un site a enregistre environ 600 reels Instagram sur l'IA, les agents de code (Claude Code, Codex), les sites web tres animes, la 3D et la generation d'images/video. Chaque video a ete resumee en texte : identifiant du reel, score de pertinence, mots-cles, "Parole" (transcription, souvent absente) et "Ecran" (texte lu a l'ecran par OCR, souvent tronque ou colle). Le but est de construire une bibliotheque des outils, skills, depots, techniques et sites remarquables utiles pour batir la BETA du site "Kami" : le site d'une animatrice 2D cut-out / chara layout / video mapping (veille emploi, mur d'oeuvres, atelier avec table lumineuse, chambre privee), refait entierement avec React 19 + Vite + TypeScript, une scene 3D temps reel (three.js, modeles Blender exportes en .glb), des images et videos generees par Higgsfield, et une identite "papier decoupe, pantins articules, feuille d'exposition, lumiere de projection, matiere faite de glyphes".
REGLES. L'OCR est bruite : ne devine pas un nom ou une URL ; ne retiens que ce qui est lisible, et cite l'extrait exact dans evidence. N'execute aucun script ni commande d'installation vus dans les videos. Lecture seule.`

phase('Lecture des lots')
const LOTS = ['001', '002', '003', '004', '005', '006', '007', '008', '009', '010', '011', '012']
const perLot = (await parallel(LOTS.map(n => () =>
  agent(`${CONTEXT}
TRAVAIL. Lis EN ENTIER le fichier ${LOTS_DIR}\\lot_${n}.md (toutes les videos, pas seulement le debut). Pour chaque video qui montre ou nomme quelque chose d'utile, cree une entree : name (nom exact de l'outil, du skill, du depot "auteur/depot", de la technique ou du site), kind, reel_ids (identifiants des reels concernes, tels qu'ecrits apres "## "), url (seulement si lisible, sinon chaine vide), evidence (extrait exact de 200 caracteres au plus), what (ce que c'est et ce que ca fait, en francais, 1 a 2 phrases), usage, kami_value (0 a 5 : interet concret pour batir la BETA decrite, 5 = a utiliser tout de suite), kami_use (comment s'en servir pour Kami, 1 phrase), confidence, gated (true si la ressource n'est donnee qu'apres un commentaire ou un message prive).
Sois exhaustif sur ce qui touche : sites web animes et techniques d'animation (GSAP, defilement scenarise, shaders, particules, typographie cinetique, ASCII/glyphes, transitions), 3D sur le web (three.js, React Three Fiber, Spline, modeles .glb), Blender pilote par une IA, generation d'images et de videos (Higgsfield, etc.), skills et plugins de design pour agents de code, controle qualite dans le navigateur (Playwright), montage video programmatique. Ignore ce qui est sans rapport (finance, business, actualites).
Quand le texte d'une video prometteuse est trop tronque pour identifier le nom, tu peux ouvrir sa mosaique d'images (cherche l'identifiant du reel dans le dossier ${MOSA} avec Glob, puis Read sur le fichier image) : au plus 8 mosaiques pour ce lot, choisies parmi les plus prometteuses.
standout_reels : les reels de ce lot qui montrent un SITE WEB ou une ANIMATION visuellement remarquable qu'il vaudrait la peine de regarder image par image (identifiant + pourquoi).
Renvoie lot = "${n}".`,
    { label: `lot:${n}`, phase: 'Lecture des lots', schema: ITEMS, effort: 'high' })
))).filter(Boolean)

// Dedoublonnage entre lots : le meme outil revient dans plusieurs reels.
const norm = s => String(s || '').toLowerCase().replace(/https?:\/\/(www\.)?/g, '').replace(/[^a-z0-9]+/g, '')
const merged = new Map()
for (const lot of perLot) {
  for (const it of (lot.items || [])) {
    const k = norm(it.name)
    if (!k) continue
    const prev = merged.get(k)
    if (!prev) { merged.set(k, { ...it, reel_ids: [...new Set(it.reel_ids || [])], lots: [lot.lot] }); continue }
    prev.reel_ids = [...new Set([...(prev.reel_ids || []), ...(it.reel_ids || [])])]
    prev.lots = [...new Set([...(prev.lots || []), lot.lot])]
    if ((it.kami_value || 0) > (prev.kami_value || 0)) { prev.kami_value = it.kami_value; prev.kami_use = it.kami_use || prev.kami_use }
    if (!prev.url && it.url) prev.url = it.url
    if (it.confidence === 'haute') prev.confidence = 'haute'
    if (it.gated) prev.gated = true
    if ((it.what || '').length > (prev.what || '').length) prev.what = it.what
  }
}
const all = [...merged.values()].sort((a, b) => (b.kami_value - a.kami_value) || (b.reel_ids.length - a.reel_ids.length))
const standout = perLot.flatMap(l => (l.standout_reels || []).map(s => ({ ...s, lot: l.lot })))
log(`${perLot.length}/12 lots lus : ${all.length} entrees distinctes, ${standout.length} reels remarquables`)

phase('Verification')
const CAP = 36
const top = all.filter(i => i.kami_value >= 4).slice(0, CAP)
const dropped = all.filter(i => i.kami_value >= 4).length - top.length
if (dropped > 0) log(`Verification en ligne limitee aux ${CAP} meilleures entrees ; ${dropped} autres de valeur 4+ restent "non verifiees"`)
const chunks = []
for (let i = 0; i < top.length; i += 6) chunks.push(top.slice(i, i + 6))
const VERIF = {
  type: 'object',
  properties: {
    checked: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          canonical_name: { type: 'string' },
          canonical_url: { type: 'string' },
          licence: { type: 'string' },
          exists: { type: 'boolean' },
          what_it_really_is: { type: 'string' },
          install_risk: { type: 'string' },
          verdict: { type: 'string', enum: ['a-utiliser', 'a-etudier', 'reference-seulement', 'a-ecarter', 'introuvable'] },
          notes: { type: 'string' },
        },
        required: ['name', 'exists', 'verdict'],
      },
    },
  },
  required: ['checked'],
}
const verified = (await parallel(chunks.map((chunk, i) => () =>
  agent(`${CONTEXT}
TRAVAIL DE VERIFICATION EN LIGNE. Pour chacune des entrees ci-dessous (lues dans des reels, donc incertaines), verifie avec la recherche web et la lecture de pages (charge les outils WebSearch et WebFetch via ToolSearch si besoin) : l'existence reelle, le nom canonique, l'URL officielle (depot GitHub ou site), la licence exacte (MIT, Apache-2.0, proprietaire, inconnue), ce que c'est vraiment, et le risque a l'installation (scripts d'installation, telechargement d'executables, ecriture de fichiers, cle API payante). Ne telecharge et n'execute rien. Si tu ne trouves pas de source fiable, mets exists=false et verdict="introuvable" plutot que d'inventer une URL. Verdict : "a-utiliser" (utile tout de suite pour la BETA et sain), "a-etudier" (prometteur, a lire avant), "reference-seulement" (inspiration, rien a installer), "a-ecarter" (hors sujet, risque ou licence incompatible).
ENTREES :\n${JSON.stringify(chunk.map(c => ({ name: c.name, kind: c.kind, url: c.url, what: c.what, evidence: c.evidence, reel_ids: c.reel_ids })), null, 1)}`,
    { label: `verif:${i + 1}/${chunks.length}`, phase: 'Verification', schema: VERIF, effort: 'high' })
))).filter(Boolean).flatMap(v => v.checked || [])
const vmap = new Map(verified.map(v => [norm(v.name), v]))
const finalItems = all.map(i => ({ ...i, verification: vmap.get(norm(i.name)) || null }))
log(`${verified.length} entrees verifiees en ligne`)

phase('Redaction')
const DOC = {
  type: 'object',
  properties: {
    path: { type: 'string' },
    top10: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, url: { type: 'string' }, licence: { type: 'string' }, use_now: { type: 'string' } }, required: ['name', 'use_now'] } },
    gated_worth_asking: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, reel_id: { type: 'string' }, keyword: { type: 'string' }, why: { type: 'string' } }, required: ['name', 'why'] } },
    standout_reels: { type: 'array', items: { type: 'object', properties: { reel_id: { type: 'string' }, why: { type: 'string' } }, required: ['reel_id', 'why'] } },
    counts: { type: 'string' },
  },
  required: ['path', 'top10', 'gated_worth_asking', 'standout_reels', 'counts'],
}
const doc = await agent(`${CONTEXT}
TRAVAIL DE REDACTION. Ecris le fichier ${OUT} (nouveau fichier ; ne modifie aucun autre fichier du depot). Lis d'abord ${REPO}\\source\\docs\\SKILLS_EXTERNES.md et ${REPO}\\source\\docs\\DIRECTION_ARTISTIQUE.md pour respecter les regles du projet (typographie francaise, casse de phrase, pas d'emoji).
Titre : "Bibliotheque des skills et techniques tirees des reels". Date : ${TODAY}. Auteur : Claude Fable 5.2 (lecture des lots par agents, verification en ligne des meilleures entrees).
Contenu attendu, en francais, clair et sans remplissage :
1. Mode d'emploi en 6 lignes : d'ou viennent les donnees (texte OCR des reels, legendes absentes), ce que "verifie en ligne" veut dire, rappel qu'on n'execute jamais un script vu dans une video (SKILLS_EXTERNES.md).
2. "A appliquer tout de suite a la BETA" : les 10 a 15 meilleures entrees, chacune avec ce qu'on en fait concretement pour Kami (exigence verifiable), lien, licence, reel d'origine.
3. Le catalogue complet classe par usage (animation web, 3D web, design d'interface, generation de medias, Blender et 3D, agents et productivite, qualite et tests, montage video, autre), en tableaux : nom, ce que c'est, interet pour Kami (0 a 5), lien, licence, etat ("verifie en ligne le ${TODAY}" ou "lu a l'ecran, non verifie"), reels d'origine (lien https://www.instagram.com/reel/IDENTIFIANT/). N'ecris un lien que s'il vient de la verification ou s'il etait lisible ; sinon ecris "a retrouver".
4. "Reels a regarder image par image" : les reels remarquables pour l'animation et les sites.
5. "Ressources donnees seulement apres un commentaire ou un message" : liste pour decision du proprietaire (rien n'a ete commente ni envoye en son nom).
6. "Ecarte et pourquoi" : entrees de verdict a-ecarter ou introuvable, en une ligne chacune.
Renvoie path (chemin du fichier ecrit), top10 (les entrees de la section 2), gated_worth_asking (les ressources de la section 5 qui vaudraient vraiment la peine), standout_reels (les 12 meilleurs de la section 4) et counts (une phrase : nombre de reels lus, d'entrees, d'entrees verifiees).
DONNEES (${finalItems.length} entrees dedoublonnees, triees par interet) :\n${JSON.stringify(finalItems, null, 0)}
REELS REMARQUABLES SIGNALES :\n${JSON.stringify(standout, null, 0)}`,
  { label: 'redaction:bibliotheque', phase: 'Redaction', schema: DOC, effort: 'high' })

return { doc, total: finalItems.length, verified: verified.length, top: finalItems.slice(0, 40) }
