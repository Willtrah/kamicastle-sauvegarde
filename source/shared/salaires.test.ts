import { describe, expect, it } from 'vitest';
import {
  comparerSalaires, detecterSalaire, formaterEquivalent, formaterSalaire, noteSalaire, noteSalaireDeOffre, rangsSalaires, salaireDeOffre, trierParSalaire,
} from './salaires';

/** Les espaces insécables de la typographie française, rendues lisibles pour les comparaisons. */
const plat = (s: string) => s.replace(/[  ]/g, ' ');

describe('salaires publiés : ce que l’annonce écrit', () => {
  it.each([
    ['Pay: £540 - £600 p/w (£28,080 - £31,200 per annum)', null, { min: 28080, max: 31200, devise: 'GBP', periode: 'an' }, '28 080 à 31 200 £ par an'],
    ['Salaire : 150 à 160 € brut/jour, selon expérience', null, { min: 150, max: 160, devise: 'EUR', periode: 'jour', brut: true }, '150 à 160 € brut par jour'],
    ['Pay: $50.00 per hour', null, { min: 50, max: 50, devise: 'USD', periode: 'heure' }, '50 $ de l’heure'],
    ['Salaire : 35 - 40 k€ brut annuel', null, { min: 35000, max: 40000, devise: 'EUR', periode: 'an', brut: true }, '35 000 à 40 000 € brut par an'],
    ['Rémunération : 2 200 € brut mensuel', null, { min: 2200, max: 2200, periode: 'mois', brut: true }, '2 200 € brut par mois'],
    ['Gratification : 4,35 € de l’heure', null, { min: 4.35, max: 4.35, periode: 'heure' }, '4,35 € de l’heure'],
    ['Salary: CA$65,000 - CA$75,000', null, { min: 65000, max: 75000, devise: 'CAD', periode: 'an' }, '65 000 à 75 000 $ CA par an'],
    ['TJM : 350 €', null, { min: 350, max: 350, devise: 'EUR', periode: 'jour' }, '350 € par jour'],
    ['Day rate: £250 - £300', null, { min: 250, max: 300, devise: 'GBP', periode: 'jour' }, '250 à 300 £ par jour'],
    ['€45k – €55k per annum + bonus', null, { min: 45000, max: 55000, devise: 'EUR', periode: 'an' }, '45 000 à 55 000 € par an'],
    ['Compensation: 6 000 - 7 000 PLN brutto monthly', null, { min: 6000, max: 7000, devise: 'PLN', periode: 'mois', brut: true }, '6 000 à 7 000 zł brut par mois'],
    ['Compensation: €60.000 to €90.000 annually, depending on experience.', null, { min: 60000, max: 90000, devise: 'EUR', periode: 'an' }, '60 000 à 90 000 € par an'],
  ] as const)('%s', (texte, pays, attendu, affichage) => {
    const s = detecterSalaire(texte, pays);
    expect(s).toMatchObject(attendu);
    expect(plat(formaterSalaire(s!))).toBe(affichage);
  });

  it('un « $ » seul dans une annonce canadienne est un dollar canadien', () => {
    expect(detecterSalaire('Salary: $60,000 to $70,000', 'Canada')?.devise).toBe('CAD');
    expect(detecterSalaire('Salary: $60,000 to $70,000', 'États-Unis')?.devise).toBe('USD');
  });

  it('réunit les fourchettes d’une même annonce (selon la ville) et le signale', () => {
    const s = detecterSalaire('The hiring range for this position in Washington, DC is $79,400.00 to $106,400.00 per year.\nThe hiring range for this position in Burbank, CA is $84,600.00 to $113,300.00 per year.');
    expect(s).toMatchObject({ min: 79400, max: 113300, devise: 'USD', periode: 'an', plusieurs: true });
    expect(s?.extrait).toContain('$79,400.00 to $106,400.00');
  });

  it.each([
    'Today we are 1,000 people, generating $1b+ in annual revenue',
    'We grew from $1M to $10M ARR',
    'Prime de cooptation allant jusqu’à 1 500 € selon profil',
    'Our team manages a budget of over €700,000/month',
    'Le studio a levé 2 000 000 € en 2025',
    'Mutuelle prise en charge à 100 %, tickets restaurant de 9 €.',
    'Studio de 45 personnes, 3 longs métrages en 2025.',
    'Salaire selon profil',
  ])('n’invente aucun salaire : %s', texte => {
    expect(detecterSalaire(texte)).toBeNull();
  });
});

describe('salaires non indiqués : ce que l’annonce en dit', () => {
  it.each<[string, string | null]>([
    ['Salaire selon profil', 'Selon profil ou expérience'],
    ['Salary depends on experience', 'Selon profil ou expérience'],
    ['Rémunération attractive', 'Annoncé attractif, sans montant'],
    ['Competitive salary and benefits', 'Annoncé attractif, sans montant'],
    ['This is an unpaid internship', 'Non rémunéré ou partage des revenus'],
    ['Rate is negotiable', 'À négocier ou à proposer'],
    ['Gratification de stage légale', 'Gratification de stage légale'],
    ['Belle équipe et beaux projets', null],
  ])('%s', (texte, note) => {
    expect(noteSalaire(texte)).toBe(note);
  });
});

describe('comparer et classer', () => {
  const livres = detecterSalaire('Salary: £28,080 - £31,200 per annum')!;
  const jour = detecterSalaire('Salaire : 150 à 160 € brut/jour')!;
  const heure = detecterSalaire('Pay: $50.00 per hour')!;

  it('compare sur un équivalent annuel indicatif en euros, arrondi à la centaine', () => {
    expect([livres.annuelMin, livres.annuelMax]).toEqual([33700, 37400]);
    expect([jour.annuelMin, jour.annuelMax]).toEqual([32700, 34900]);
    expect(heure.annuelMax).toBe(71900);
    expect(plat(formaterEquivalent(livres))).toBe('environ 33 700 à 37 400 € par an');
    expect(plat(formaterEquivalent(heure))).toBe('environ 71 900 € par an');
  });

  it('du plus élevé au moins élevé, ex aequo au même rang', () => {
    expect([jour, livres, heure].sort(comparerSalaires)).toEqual([heure, livres, jour]);
    expect(rangsSalaires([heure, livres, livres, jour])).toEqual([1, 2, 2, 4]);
  });

  it('tri « Salaire » : les annonces chiffrées d’abord, puis les autres dans l’ordre demandé', () => {
    const offres = [
      { id: '1', titre: 'Animator', description: 'Belle équipe.' },
      { id: '2', titre: 'Animator', description: 'Salaire : 150 à 160 € brut/jour' },
      { id: '3', titre: 'Junior animator', description: 'Pay: $50.00 per hour' },
      { id: '4', titre: 'Layout', description: 'Salaire selon profil' },
    ];
    expect(trierParSalaire(offres, (a, b) => a.id.localeCompare(b.id)).map(o => o.id)).toEqual(['3', '2', '1', '4']);
    expect(noteSalaireDeOffre(offres[3]!)).toBe('Selon profil ou expérience');
    expect(noteSalaireDeOffre(offres[1]!)).toBeNull();
  });

  it('recalcule quand le texte d’une annonce change', () => {
    const o = { id: 'meme-annonce', titre: 'Animateur', description: 'Salaire : 2 000 € brut par mois' };
    expect(salaireDeOffre(o)?.min).toBe(2000);
    expect(salaireDeOffre({ ...o, description: 'Salaire : 2 500 € brut par mois' })?.min).toBe(2500);
  });

  it('affiche les centimes de l’heure quand l’annonce en donne', () => {
    expect(plat(formaterSalaire({ min: 25, max: 30.5, devise: 'USD', periode: 'heure', brut: null }))).toBe('25,00 à 30,50 $ de l’heure');
  });
});
