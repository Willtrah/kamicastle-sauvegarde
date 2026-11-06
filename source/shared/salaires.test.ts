import { describe, expect, it } from 'vitest';
import {
  comparerSalaires, detecterSalaire, formaterEquivalent, formaterEuros, formaterSalaire, mediane, noteSalaire, noteSalaireDeOffre, passeFiltreSalaire, rangsSalaires,
  salaireDeOffre, salaireDepuisChamp, trierParSalaire,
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

describe('enquête du 4 novembre : formats relevés dans les annonces d’origine', () => {
  it.each([
    ['London-Based £50,000 (£31,000 plus £19,000 tronc paid Pro-Rata)', '50 000 £ par an'],
    ['Rotterdam, Nederland € 450 per maand, 40 uur per week', '450 € par mois'],
    ['Een stagevergoeding van € 475.-- bruto per maand op basis van 40 uur per week.', '475 € brut par mois'],
    ['Lön: 35 000 kr/mån', '35 000 kr par mois'],
    ['Gehalt: 3.000 bis 3.500 € brutto pro Monat', '3 000 à 3 500 € brut par mois'],
    ['Salario: 25.000 - 30.000 € bruto anual', '25 000 à 30 000 € brut par an'],
    ['Wynagrodzenie: od 6000 do 8000 zł brutto miesięcznie', '6 000 à 8 000 zł brut par mois'],
    ['Estimated pay range for this position: 14 800 - 20 400 PLN gross monthly.', '14 800 à 20 400 zł brut par mois'],
    ['Salaire : à partir de 2 000 € brut mensuel', 'à partir de 2 000 € brut par mois'],
    ['Salary: up to £40k', 'jusqu’à 40 000 £ par an'],
    ['The annual salary range for this role in the primary location is €74,800 - €112,200.', '74 800 à 112 200 € par an'],
    ['Jahres-Bruttogehalt zum Start (bei Vollzeit): zwischen 33.000 – 43.000 EUR, je nach Erfahrung', '33 000 à 43 000 € brut par an'],
    ['Rate: EUR 250 - 400/day (depending on experience.', '250 à 400 € par jour'],
    ['Hourly rate starting from 20 EUR/h, depending on experience.', 'à partir de 20 € de l’heure'],
  ])('%s', (texte, affichage) => {
    expect(plat(formaterSalaire(detecterSalaire(texte)!))).toBe(affichage);
  });

  it.each([
    'Estimated job median (per year) Market rate $70,000 US market range (per year) $55k–$90k',
    '💰 $59 Job Post',
    'Based in Canada, 50,000 per year',
  ])('écarte ce qui n’est pas le salaire de l’annonce : %s', texte => {
    expect(detecterSalaire(texte)).toBeNull();
  });

  it('« Canada » devant un montant n’est pas un « à partir de »', () => {
    expect(detecterSalaire('Salary in Canada: $60,000 per year', 'Canada')?.borne).toBeNull();
  });
});

describe('champ salaire du site d’annonces (salairePublie)', () => {
  it('lit les montants, la devise et la période, et garde la source', () => {
    const s = salaireDepuisChamp({ min: 65000, max: 90000, devise: 'CAD', periode: 'an', source: 'Himalayas' });
    expect(s).toMatchObject({ min: 65000, max: 90000, devise: 'CAD', periode: 'an', origine: 'champ', champ: 'Himalayas' });
    expect(salaireDepuisChamp({ min: 1100, max: 1600, devise: 'CAD', periode: 'semaine', source: 'Greenhouse' })?.annuelMax).toBe(53300);
  });
  it('sans période : seulement un salaire annuel ou un taux horaire sans ambiguïté', () => {
    expect(salaireDepuisChamp({ min: 30000, max: 35000, devise: 'GBP' })?.periode).toBe('an');
    expect(salaireDepuisChamp({ min: 12, max: 15, devise: 'GBP' })?.periode).toBe('heure');
    expect(salaireDepuisChamp({ min: 400, max: 450, devise: 'GBP' })).toBeNull();
  });
  it('un libellé seul est lu comme une phrase de l’annonce', () => {
    expect(plat(formaterSalaire(salaireDepuisChamp({ texte: '$3.5k–$5k/month', source: 'Remotive' })!))).toBe('3 500 à 5 000 $ par mois');
  });
  it('ignore un champ mal formé sans rien casser', () => {
    for (const c of [null, 'texte', { min: 0, max: 0, devise: 'EUR', periode: 'an' }, { min: 30000, devise: 'XYZ' }, { min: 900000, devise: 'EUR', periode: 'an' }]) {
      expect(salaireDepuisChamp(c)).toBeNull();
    }
  });
  it('sans montant dans le texte, le champ est lu, et le filtre « Salaire » s’en sert', () => {
    const o = { id: 'champ-1', titre: 'Animator', description: 'Une belle équipe.', salairePublie: { min: 30000, max: 35000, devise: 'GBP', periode: 'an', source: 'Reed' } };
    expect(salaireDeOffre(o)).toMatchObject({ origine: 'champ', champ: 'Reed', annuelMax: 42000 });
    expect([passeFiltreSalaire(o, ''), passeFiltreSalaire(o, 'publie'), passeFiltreSalaire(o, '40000'), passeFiltreSalaire(o, '50000')]).toEqual([true, true, true, false]);
    expect(passeFiltreSalaire({ id: 'champ-2', titre: 'Animator', description: 'Rien.' }, 'publie')).toBe(false);
  });
  it('l’annonce écrite passe avant un champ moins complet (fiche qui ne donne que le bas de fourchette)', () => {
    const o = { id: 'champ-3', titre: 'Digital Visuals Editor', description: 'The salary range for this position is $79,400 - $113,300 per year.',
      salairePublie: { min: 79400, max: 79400, devise: 'USD', periode: 'an', texte: null, source: 'fiche de l’annonce' } };
    expect(salaireDeOffre(o)).toMatchObject({ origine: 'texte', min: 79400, max: 113300 });
  });
  it('écarte un montant invraisemblable plutôt que de le deviner', () => {
    expect(salaireDeOffre({ id: 'absurde', titre: '2D Animator', description: 'Pay: £300 per hour', lieu: { pays: 'Royaume-Uni' } })).toBeNull();
  });
  it('tri « Salaire » dans les deux sens, les annonces sans montant toujours après', () => {
    const offres = [
      { id: 'a', titre: 'A', description: 'Rien.' },
      { id: 'b', titre: 'B', description: 'Salary: £30,000 per annum' },
      { id: 'c', titre: 'C', description: 'Salary: £40,000 per annum' },
    ];
    const ordre = (x: { id: string }, y: { id: string }) => x.id.localeCompare(y.id);
    expect(trierParSalaire(offres, ordre).map(o => o.id)).toEqual(['c', 'b', 'a']);
    expect(trierParSalaire(offres, ordre, true).map(o => o.id)).toEqual(['b', 'c', 'a']);
  });
  it('médiane et euros', () => {
    expect([mediane([1, 5, 3]), mediane([1, 2, 3, 4]), mediane([])]).toEqual([3, 2.5, null]);
    expect([plat(formaterEuros(35000)), plat(formaterEuros(11.88))]).toEqual(['35 000 €', '11,88 €']);
  });
});
