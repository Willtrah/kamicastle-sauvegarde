import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import {
  TEXTES_SITE, comprendreChambre, contexteAssistante, decrire, estDirect, inverse, nettoyerOperations, pageDuChangement, sansEffet, versPatch,
  type EtatSite, type Operation,
} from './assistant-chambre';

const etat = (): EtatSite => ({
  site: { nom: 'Kami', accroche: 'Animatrice 2D cut-out · artiste · cosplayeuse', bio: 'Je suis animatrice 2D.', dispo: '', liens: { instagram: 'https://www.instagram.com/kamikami_art_cos/', linkedin: '', email: '', reel: '', portfolio: '' } },
  theme: { palette: 'nuit', mode: '' },
  textes: {},
  commissions: { ouvert: false, intro: '', conditions: '', places: '', tarifs: [{ id: 'abcd1234', titre: 'Chibi', prix: '25 €', note: '' }] },
});
const ops = (m: string, e = etat()) => comprendreChambre(m, e, 21).operations.map(o => `${o.champ}${o.cle ? `[${o.cle}]` : ''}=${o.valeur}`);

it('distingue le cosmos Canvas du jardin vidéo et du décor cinéma', () => {
  expect(ops('mets le décor cosmos')).toEqual(['theme.fond=cosmos']);
  expect(ops('mets le décor cinema')).toEqual(['theme.fond=cinema']);
});

it('change la palette par son nom, ou par une couleur à côté de « palette »', () => {
  expect(ops('passe en sakura')).toEqual(['theme.palette=sakura']);
  expect(ops('mets la palette foret elfique')).toEqual(['theme.palette=elfique']);
  expect(ops('je veux du rose comme couleur')).toEqual(['theme.palette=sakura']);
  expect(ops('Passe en palette Lune d’argent')).toEqual(['theme.palette=argent']);
  // Une couleur seule, dans une phrase longue sans « palette », ne suffit pas.
  expect(ops('mon amie trouve que le rose de mes dessins est très réussi')).toEqual([]);
  const choix = comprendreChambre('change les couleurs', etat());
  expect(choix.genre).toBe('choix');
  expect(choix.choix).toHaveLength(5);
});

it('règle le mode, les commissions, les places et les formules', () => {
  expect(ops('mode sombre')).toEqual(['theme.mode=dark']);
  expect(ops('ouvre mes comissions')).toEqual(['commissions.ouvert=oui']);
  expect(ops('il me reste 3 places pour novembre')).toEqual(['commissions.places=3 places pour novembre']);
  expect(ops('ajoute une formule Portrait à 40 €')).toEqual(['tarif[Portrait]=40 €']);
  expect(ops('la formule Chibi passe à 30 euros')).toEqual(['tarif[Chibi]=30 €']);
  expect(ops('retire la formule chibi')).toEqual(['tarif.retirer[Chibi]=']);
  // Une question sur l'état n'est pas un ordre.
  const q = comprendreChambre('mes commissions sont ouvertes ?', etat());
  expect(q.genre).toBe('question');
  expect(q.operations).toEqual([]);
});

it('pose un texte cité ou écrit après « : », « en », « par »', () => {
  expect(ops('change mon accroche en Animatrice 2D et cosplayeuse')).toEqual(['site.accroche=Animatrice 2D et cosplayeuse']);
  expect(ops('mon acroche : « Animatrice 2D, layout et mapping »')).toEqual(['site.accroche=Animatrice 2D, layout et mapping']);
  expect(ops('change le titre de mon à propos en « Qui je suis »')).toEqual(['texte[atelier.apropos.titre]=Qui je suis']);
  expect(ops('remplace « Observatoire Studio » par « Studio de Kami »')).toEqual(['texte[topbar.titre]=Studio de Kami']);
  expect(ops('je suis disponible à partir de janvier')).toEqual(['site.dispo=Disponible à partir de janvier']);
  // Un lien écrit dans la présentation reste dans la présentation.
  expect(ops('ma bio : Je suis Kami, voir https://kami.art')).toEqual(['site.bio=Je suis Kami, voir https://kami.art']);
});

it('n’invente pas : écrire ou réécrire demande le raisonnement avancé', () => {
  for (const m of ['écris ma bio', 'mets mon accroche en anglais', 'change ma bio pour qu’elle soit plus courte']) {
    const r = comprendreChambre(m, etat());
    expect(r.genre).toBe('composer');
    expect(r.confiance).toBe('basse');
    expect(r.operations).toEqual([]);
  }
});

it('reconnaît les liens, les courriels et les retraits', () => {
  expect(ops('mon portfolio : kami-portfolio.fr')).toEqual(['lien.portfolio=https://kami-portfolio.fr']);
  expect(ops('https://youtu.be/abc123 c’est mon showreel')).toEqual(['lien.reel=https://youtu.be/abc123']);
  expect(ops('mon email est kami@exemple.fr')).toEqual(['lien.email=kami@exemple.fr']);
  expect(ops('mon insta : @kami_dessins')).toEqual(['lien.instagram=https://www.instagram.com/kami_dessins/']);
  const e = etat();
  e.site.liens.linkedin = 'https://www.linkedin.com/in/kami';
  expect(ops('retire mon lien linkedin', e)).toEqual(['lien.linkedin=']);
});

it('ne propose rien qui ne change rien', () => {
  const r = comprendreChambre('ferme les commissions', etat());
  expect(r.operations).toEqual([]);
  expect(r.texte).toContain('déjà fermées');
  expect(comprendreChambre('remets le grand titre d’origine', etat()).texte).toContain('déjà le texte d’origine');
});

it('aiguille vers les tiroirs, l’atelier, la boîte à idées', () => {
  expect(comprendreChambre('ajoute un dessin', etat()).tiroir).toBe('mur');
  expect(comprendreChambre('je veux changer ma clé', etat()).tiroir).toBe('cle');
  expect(comprendreChambre('montre-moi mon atelier', etat()).lien).toBe('#atelier');
  expect(comprendreChambre('annule', etat()).genre).toBe('annuler');
  const page = comprendreChambre('ajoute une page boutique', etat());
  expect(page.genre).toBe('idee');
  expect(page.idee).toBe('ajoute une page boutique');
  expect(comprendreChambre('mets mon nom en rose', etat()).genre).toBe('idee');
  expect(comprendreChambre('bonjour', etat(), 21).texte).toMatch(/^Bonsoir Kami\./);
});

it('applique, puis annule exactement ce qui a changé', () => {
  const e = etat();
  const liste: Operation[] = [
    { champ: 'theme.palette', cle: '', valeur: 'braise', note: '' },
    { champ: 'texte', cle: 'hero.titre', valeur: 'Mes pistes', note: '' },
    { champ: 'tarif', cle: 'Portrait', valeur: '40 €', note: 'buste' },
    { champ: 'lien.reel', cle: '', valeur: 'https://vimeo.com/1', note: '' },
  ];
  expect(versPatch(liste, e, () => 'nouv1234')).toEqual({
    theme: { palette: 'braise' }, textes: { 'hero.titre': 'Mes pistes' }, site: { liens: { reel: 'https://vimeo.com/1' } },
    commissions: { tarifs: [{ id: 'abcd1234', titre: 'Chibi', prix: '25 €', note: '' }, { id: 'nouv1234', titre: 'Portrait', prix: '40 €', note: 'buste' }] },
  });
  expect(inverse(liste, e)).toEqual({
    theme: { palette: 'nuit' }, textes: { 'hero.titre': null }, site: { liens: { reel: '' } },
    commissions: { tarifs: [{ id: 'abcd1234', titre: 'Chibi', prix: '25 €', note: '' }] },
  });
  expect(estDirect(liste)).toBe(false);
  expect(estDirect([liste[0]!])).toBe(true);
  expect(pageDuChangement([liste[1]!])).toBe('#today');
  expect(decrire(liste[1]!, e)).toMatchObject({ avant: 'Opportunités du jour', apres: 'Mes pistes' });
  expect(sansEffet({ champ: 'theme.palette', cle: '', valeur: 'nuit', note: '' }, e)).toBe(true);
});

it('ne laisse passer du raisonnement avancé que des changements possibles', () => {
  const propres = nettoyerOperations([
    { champ: 'theme.palette', cle: 'x', valeur: 'sakura', note: '' }, { champ: 'theme.palette', valeur: 'nuit' },
    { champ: 'theme.mode', valeur: 'auto' }, { champ: 'theme.mode', valeur: 'violet' },
    { champ: 'texte', cle: 'hero.titre', valeur: '  Mes   pistes  ' }, { champ: 'texte', cle: 'cle.inventee', valeur: 'x' },
    { champ: 'lien.reel', valeur: 'javascript:alert(1)' }, { champ: 'lien.portfolio', valeur: 'kami.art' }, { champ: 'lien.email', valeur: 'pas-un-mail' },
    { champ: 'tarif.retirer', cle: 'chibi' }, { champ: 'tarif.retirer', cle: 'inexistante' }, { champ: 'site.nom', valeur: '' },
    { champ: 'pirater', valeur: 'x' }, { champ: 'commissions.ouvert', valeur: 'true' }, { champ: 'site.bio', valeur: 'a'.repeat(4000) },
  ], etat());
  expect(propres.map(o => `${o.champ}${o.cle ? `[${o.cle}]` : ''}`)).toEqual([
    'theme.palette', 'theme.mode', 'texte[hero.titre]', 'lien.portfolio', 'tarif.retirer[Chibi]', 'commissions.ouvert', 'site.bio',
  ]);
  expect(propres.find(o => o.champ === 'texte')!.valeur).toBe('Mes pistes');
  expect(propres.find(o => o.champ === 'site.bio')!.valeur).toHaveLength(3000);
  expect(nettoyerOperations('pas une liste', etat())).toEqual([]);
});

it('envoie au raisonnement avancé le contenu public, sans les œuvres', () => {
  const c = contexteAssistante(etat(), { oeuvres: 12, publiques: 9 });
  expect(c.textes).toHaveLength(TEXTES_SITE.length);
  expect(c.theme.mode).toBe('auto');
  expect(JSON.stringify(c)).not.toContain('"mur":[');
});

it('connaît exactement les textes réécrivables des pages (composant Ed)', () => {
  const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/src');
  const fichiers = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? (f.name === 'archives' ? [] : fichiers(path.join(d, f.name))) : /\.tsx$/.test(f.name) ? [path.join(d, f.name)] : []));
  const trouves = new Map<string, string>();
  for (const f of fichiers(racine)) {
    for (const m of readFileSync(f, 'utf8').matchAll(/<Ed k="([^"]+)" def=(?:"([^"]*)"|\{([^}]*)\})/g)) {
      if (!m[1]!.startsWith('site.')) trouves.set(m[1]!, m[2] ?? m[3]!);
    }
  }
  expect([...trouves.keys()].sort()).toEqual(TEXTES_SITE.map(t => t.cle).sort());
  for (const t of TEXTES_SITE) {
    const def = trouves.get(t.cle)!;
    if (!def.includes('?')) expect(def, t.cle).toBe(t.defaut);
  }
});

it('règle la teinte du Nexus et reconnaît une palette sur mesure', () => {
  const bleu = etat();
  bleu.theme.nexus = 'bleu';
  expect(ops('mets le nexus en rouge', bleu)).toEqual(['theme.nexus=rouge']);
  expect(ops('remets le Nexus bleu d’origine')).toEqual(['theme.nexus=bleu']);
  expect(comprendreChambre('passe le nexus en rouge', etat()).texte).toContain('déjà rouge');
  const allume = comprendreChambre('active le mode nexus', etat());
  expect(allume.operations).toEqual([]);
  expect(allume.texte).toContain('interrupteur');
  // « bleu » à côté de « Nexus » ne change pas la palette du site.
  expect(ops('nexus bleu stp')).toEqual(['theme.nexus=bleu']);
  for (const m of ['fais-moi une palette vert sapin et or', 'je veux une palette sur mesure', 'mets du bordeaux et du doré partout', 'Invente-moi une palette rien qu’à moi']) {
    const r = comprendreChambre(m, etat());
    expect(r.genre, m).toBe('composer');
    expect(r.tiroir, m).toBe('ambiance');
  }
});

it('pose et annule une palette sur mesure proposée par le raisonnement avancé', () => {
  const e = etat();
  const [op] = nettoyerOperations([{ champ: 'theme.couleurs', valeur: 'principale #1F5F45, vive #d4a017, douce #f3e5ab, appoint #2b4a3a', note: 'Vert sapin et or' }], e);
  expect(op).toEqual({ champ: 'theme.couleurs', cle: '', valeur: '#1f5f45 #d4a017 #f3e5ab #2b4a3a', note: 'Vert sapin et or' });
  expect(nettoyerOperations([{ champ: 'theme.couleurs', valeur: '#1f5f45 #d4a017' }, { champ: 'theme.nexus', valeur: 'vert' }], e)).toEqual([]);
  expect(versPatch([op!], e)).toEqual({ theme: { perso: { nom: 'Vert sapin et or', cool: '#1f5f45', hot: '#d4a017', warm: '#f3e5ab', violet: '#2b4a3a' }, palette: 'perso' } });
  expect(inverse([op!], e)).toEqual({ theme: { perso: null, palette: 'nuit' } });
  expect(estDirect([op!])).toBe(true);
  expect(decrire(op!, e)).toMatchObject({ avant: 'Nuit étoilée', apres: 'Sur mesure « Vert sapin et or »' });
  const pose = { ...e, theme: { ...e.theme, palette: 'perso', perso: { nom: 'Vert sapin et or', cool: '#1f5f45', hot: '#d4a017', warm: '#f3e5ab', violet: '#2b4a3a' } } };
  expect(sansEffet(op!, pose)).toBe(true);
  expect(contexteAssistante(pose, { oeuvres: 0, publiques: 0 }).theme).toMatchObject({ nexus: 'rouge', surMesure: { nom: 'Vert sapin et or' } });
});

it('décors : un décor prêt se pose tout de suite, une description part au raisonnement avancé (Claude Code)', () => {
  // Une description de décor n'est pas un décor prêt : elle va au raisonnement avancé, qui le fait dessiner sur mesure.
  const hd = comprendreChambre('Met un fond pur hd style herbe arbre et tout', etat(), 21);
  expect(hd.genre).toBe('composer');
  expect(hd.operations).toEqual([]);
  expect(ops('mets le décor prairie')).toEqual(['theme.fond=prairie']);
  const enPrairie = { ...etat(), theme: { ...etat().theme, fond: 'prairie' } };
  expect(ops('remets le fond ciel étoilé', enPrairie)).toEqual(['theme.fond=ciel']);
  expect(comprendreChambre('remets le fond ciel étoilé', etat(), 21).texte).toContain('déjà');
  expect(ops('passe en forêt elfique')).toEqual(['theme.palette=elfique']);
  expect(ops('mets un fond noir')).toEqual(['theme.mode=dark']);
  const op = comprendreChambre('mets le décor prairie', etat(), 21).operations[0]!;
  expect(estDirect([op])).toBe(true);
  expect(versPatch([op], etat())).toEqual({ theme: { fond: 'prairie' } });
  expect(inverse([op], etat())).toEqual({ theme: { fond: 'ciel' } });
  // Seuls les décors enregistrés dans shared/decors.ts passent.
  expect(nettoyerOperations([{ champ: 'theme.fond', valeur: 'Prairie' }, { champ: 'theme.fond', valeur: 'jungle' }], etat())).toEqual([{ champ: 'theme.fond', cle: '', valeur: 'prairie', note: '' }]);
  expect(sansEffet(op, enPrairie)).toBe(true);
  expect(contexteAssistante(etat(), { oeuvres: 0, publiques: 0 }).theme.decors.map(d => d.id)).toEqual(['ciel', 'cinema', 'cosmos', 'prairie', 'photo']);
});
