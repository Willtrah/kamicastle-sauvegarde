import { describe, expect, it } from 'vitest';
import { profil } from './profil-joanna';
import { analyserDemandeLettre, construireLettre, compterMots, TONS_LETTRE } from './lettres';
import { cleBrouillon, enregistrerBrouillon, lireBrouillon, type StockageBrouillons } from './lettres-brouillons';
import type { OffreAnalysee, Specialite } from './types';

const offre = (specialite: Specialite | null = 'cut_out_2d'): OffreAnalysee => ({
  id: 'offre-lettre', origine: 'exemple', titre: '[EXEMPLE] Animatrice 2D', entreprise: 'Studio Exemple',
  lieu: { ville: null, pays: 'France', codePays: 'FR' }, teletravail: 'inconnu', contrat: 'Inconnu', dureeLibelle: null,
  experienceLibelle: null, datePublication: null, dateCollecte: '2026-10-18', description: 'Animation ToonBoom Harmony. Acting et lip-sync.',
  urlOrigine: 'https://example.com/offre', sources: [{ sourceId: 'test', nom: 'Exemple', url: 'https://example.com', vuLe: '2026-10-18' }], contacts: [], contactsNote: null,
  analyse: { score: 70, poseCle: true, framesSur24: 17, specialites: specialite ? [specialite] : [], specialitePrincipale: specialite,
    criteres: [], pointsForts: ['Je maîtrise Resolume et MadMapper depuis 15 ans.'], manques: [], plafond: null },
});

function stockageMemoire(): StockageBrouillons {
  const valeurs = new Map<string, string>();
  return { getItem: cle => valeurs.get(cle) ?? null, setItem: (cle, valeur) => { valeurs.set(cle, valeur); } };
}

describe('Lettres courtes et factuelles', () => {
  it.each(['cut_out_2d', 'layout_posing', 'video_mapping'] as const)('reste courte et personnelle pour %s dans les trois tons', specialite => {
    for (const ton of TONS_LETTRE) {
      const resultat = construireLettre(offre(specialite), profil, ton);
      expect(compterMots(resultat.texte)).toBeGreaterThanOrEqual(65);
      expect(compterMots(resultat.texte)).toBeLessThanOrEqual(110);
      expect(resultat.texte).not.toMatch(/\bnous\b|Madame|Monsieur|agréer|toute mon attention/i);
      expect(resultat.texte).toContain('Joanna Albert');
      expect(resultat.texte).not.toContain('[EXEMPLE]');
    }
  });
  it('ne transforme jamais les points forts du score en faits du CV', () => {
    const resultat = construireLettre(offre(), profil);
    expect(resultat.texte).not.toMatch(/Resolume|MadMapper|15 ans|maîtrise/);
    expect(resultat.texte).toContain('Toon Boom Harmony');
    expect(resultat.logicielsCommuns).toEqual(['Toon Boom Harmony']);
  });
  it('ne revendique pas les outils inconnus ni la disponibilité ou la mobilité', () => {
    const annonce = offre('video_mapping');
    annonce.description = 'Technicienne Resolume, MadMapper, anglais courant, mobile partout en Europe et disponible immédiatement.';
    const resultat = construireLettre(annonce, profil);
    expect(resultat.logicielsCommuns).toEqual([]);
    expect(resultat.texte).not.toMatch(/Resolume|MadMapper|courant|immédiatement|Europe/);
    expect(resultat.preuves.some(preuve => preuve.includes('The Tiny Cabaret'))).toBe(true);
  });
  it('respecte les frontières des noms de logiciels', () => {
    const annonce = offre(); annonce.description = 'SuperBlenderPro et HarmonyCloud, pas de logiciel cité.';
    expect(construireLettre(annonce, profil).logicielsCommuns).toEqual([]);
  });
  it('utilise uniquement les compétences toujours présentes dans le profil', () => {
    const modifie = structuredClone(profil);
    modifie.specialites.cut_out_2d.competences = [];
    modifie.specialites.cut_out_2d.logiciels = [];
    const resultat = construireLettre(offre(), modifie);
    expect(resultat.texte).not.toMatch(/acting|lip-sync|Harmony/);
  });
  it('reste concise même avec des intitulés importés très longs', () => {
    const annonce = offre(); annonce.titre = 'Animation '.repeat(80); annonce.entreprise = 'Studio '.repeat(60);
    for (const ton of TONS_LETTRE) expect(compterMots(construireLettre(annonce, profil, ton).texte)).toBeLessThanOrEqual(110);
  });
  it('garde une proposition factuelle quand la spécialité n’est pas reconnue', () => {
    const resultat = construireLettre(offre(null), profil);
    expect(resultat.specialite).toBe('cut_out_2d');
    expect(resultat.texte).not.toMatch(/correspond à ce que vous recherchez|profil idéal/i);
  });
  it('adapte la lettre aux consignes données librement à Super Kami (inclure et éviter)', () => {
    const analyse = analyserDemandeLettre('Mets en avant mon sens du rythme sur les scènes comiques, mais ne parle pas de lip-sync ni de production');
    expect(analyse.inclure).toContain('sens du rythme');
    expect(analyse.eviter).toContain('lip-sync');
    const resultat = construireLettre(offre('cut_out_2d'), profil, 'naturel', {
      demandeLibre: 'Mets en avant mon sens du rythme sur les scènes comiques, mais ne parle pas de lip-sync ni de production',
    });
    expect(resultat.texte).not.toContain('sens du rythme sur les scènes comiques');
    expect(resultat.texte).not.toContain('lip-sync');
    expect(resultat.texte).not.toContain('Mon parcours comprend notamment');
    expect(resultat.preuves.some(p => p.startsWith('Consigne à Kami'))).toBe(false);
    expect(resultat.preuves.some(p => p.startsWith('Écarté à ta demande'))).toBe(true);
  });
});

describe('Brouillons indépendants et résilients', () => {
  it('isole deux offres et restitue le ton choisi', () => {
    const stockage = stockageMemoire();
    enregistrerBrouillon(stockage, 'A', 'Mon premier message.', 'naturel');
    enregistrerBrouillon(stockage, 'B', 'Un autre message.', 'creatif');
    enregistrerBrouillon(stockage, 'A', 'Version corrigée.', 'direct');
    expect(lireBrouillon(stockage, 'A')?.texte).toBe('Version corrigée.');
    expect(lireBrouillon(stockage, 'B')).toMatchObject({ texte: 'Un autre message.', ton: 'creatif' });
  });
  it('conserve un texte volontairement vidé au lieu de le régénérer', () => {
    const stockage = stockageMemoire();
    enregistrerBrouillon(stockage, 'A', '', 'naturel');
    expect(lireBrouillon(stockage, 'A')?.texte).toBe('');
  });
  it('tolère un stockage bloqué sans annoncer une sauvegarde réussie', () => {
    const stockage: StockageBrouillons = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('quota'); } };
    expect(lireBrouillon(stockage, 'A')).toBeNull();
    expect(enregistrerBrouillon(stockage, 'A', 'Texte', 'direct')).toBe(false);
    expect(enregistrerBrouillon(null, 'A', 'Texte', 'direct')).toBe(false);
  });
  it('ignore les valeurs corrompues, sans les supprimer', () => {
    const stockage = stockageMemoire();
    stockage.setItem(cleBrouillon('A'), '{broken');
    expect(lireBrouillon(stockage, 'A')).toBeNull();
    expect(stockage.getItem(cleBrouillon('A'))).toBe('{broken');
    stockage.setItem(cleBrouillon('A'), JSON.stringify({ version: 1, texte: 'Texte', ton: 'inconnu', modifieLe: '2026-10-18' }));
    expect(lireBrouillon(stockage, 'A')).toBeNull();
  });
});
