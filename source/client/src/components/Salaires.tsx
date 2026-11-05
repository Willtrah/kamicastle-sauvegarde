import { useMemo, useState, type CSSProperties } from 'react';
import type { OffreAnalysee } from '../../../shared/types';
import { casseTitre } from '../../../shared/texte-fr';
import { detecterLangueAnnonce } from '../../../collector/scoring/extraire';
import {
  DATE_TAUX, comparerSalaires, formaterEquivalent, formaterEuros, formaterSalaire, mediane, milieuAnnuel, noteSalaireDeOffre, rangsSalaires,
  salaireDeOffre, type SalaireDetecte,
} from '../../../shared/salaires';
import { CONSTATS_MARCHE, REPERES_FRANCE, ecartAuRepere, libelleUnite, repereDansPeriode, repereDuPoste, type Repere } from '../../../shared/reperes-salaires';
import { ordrePublication } from '../ordre-publication';
import './salaires.css';

/**
 * Les salaires publiés (demande du propriétaire, 4 novembre 2026) : les annonces qui chiffrent leur rémunération,
 * classées du plus élevé au moins élevé (ou l'inverse), puis la liste des annonces qui ne la chiffrent pas, avec ce
 * qu'elles en disent (« selon profil », « à négocier »…). Rien n'est deviné : le montant affiché est celui de l'annonce
 * (son texte, ou le champ salaire du site d'annonces), et sa source reste consultable. L'équivalent annuel en euros
 * ne sert qu'à comparer. En France, chaque salaire est situé par rapport aux minima officiels (shared/reperes-salaires.ts).
 */
type Ordre = 'decroissant' | 'croissant';
type Perimetre = 'toutes' | 'metiers';
type Zone = 'partout' | 'france' | 'europe';
/** Les premières annonces sans montant ; les autres s'affichent d'un geste. */
const PREMIERES_SANS = 30;
const CODES_FRANCE = new Set(['FR', 'RE', 'GP', 'MQ', 'GF', 'YT', 'PF', 'NC', 'PM', 'BL', 'MF', 'WF']);
const CODES_EUROPE = new Set([...CODES_FRANCE, 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'CH', 'GB', 'AD', 'MC', 'SM', 'RS', 'BA', 'ME', 'MK', 'AL', 'UA']);

const nettoyerTitre = (t: string) => casseTitre(t.replace(/^\[EXEMPLE\]\s*/i, ''));
const nettoyerStudio = (s: string) => s.replace(/\s*\(fictif\)/gi, '');
const lieuDe = (o: OffreAnalysee) => [o.lieu.ville, o.lieu.pays].filter(Boolean).join(', ');
const studioEtLieu = (o: OffreAnalysee) => [nettoyerStudio(o.entreprise), lieuDe(o)].filter(Boolean).join(', ');
const langueDe = (o: OffreAnalysee) => { const l = detecterLangueAnnonce(o.description); return l === 'autre' ? undefined : l; };
const pluriel = (n: number, un: string, plusieurs: string) => `${n}\u00a0${n > 1 ? plusieurs : un}`;
const enFrance = (o: OffreAnalysee) => CODES_FRANCE.has((o.lieu.codePays ?? '').toUpperCase()) || /\bfrance\b/i.test(o.lieu.pays ?? '');
const enEurope = (o: OffreAnalysee) => CODES_EUROPE.has((o.lieu.codePays ?? '').toUpperCase()) || enFrance(o);
/** Une échelle ronde, commune à toutes les lignes : de 0 à la dizaine de milliers au-dessus du plus haut salaire. */
const echelleDe = (max: number) => Math.max(30000, Math.ceil(max / 10000) * 10000);

/** « 12 % au-dessus du minimum conventionnel d'animateur » : l'annonce française située par rapport à son minimum officiel. */
function phraseEcart(s: SalaireDetecte, r: Repere): string | null {
  const e = ecartAuRepere(s, r);
  if (e === null) return null;
  return e === 0 ? `au niveau du ${r.court}` : e > 0 ? `${e}\u00a0% au-dessus du ${r.court}` : `${-e}\u00a0% sous le ${r.court}`;
}

/** D'où vient le montant : « Phrase de l’annonce », « Champ salaire d’Adzuna », « Champ salaire de la fiche de l’annonce ». */
function origineMontant(s: SalaireDetecte): string {
  if (s.origine !== 'champ') return 'Phrase de l’annonce';
  if (!s.champ) return 'Champ salaire du site d’annonces';
  if (/^fiche\b/i.test(s.champ)) return `Champ salaire de la ${s.champ}`;
  return `Champ salaire ${/^[aeiouyàâéèêîïôûh]/i.test(s.champ) ? 'd’' : 'de '}${s.champ}`;
}

interface Ligne { o: OffreAnalysee; s: SalaireDetecte; passee: boolean; repere: Repere | null; rang: number }

/** Sur la fiche détaillée d'une annonce française : son minimum officiel, et l'écart du salaire publié s'il y en a un. */
export function RepereOffre({ offre: o }: { offre: OffreAnalysee }) {
  if (!enFrance(o)) return null;
  const r = repereDuPoste(o.titre, o.contrat, o.analyse.specialites);
  if (!r) return null;
  const s = salaireDeOffre(o);
  const phrase = s ? phraseEcart(s, r) : null;
  const ref = s ? repereDansPeriode(r, s.periode) : null;
  return (
    <p className="detail-repere">
      {s && phrase && ref !== null
        ? <>{phrase.charAt(0).toUpperCase() + phrase.slice(1)} ({formaterEuros(ref)} brut {libelleUnite(s.periode)}).</>
        : <>Repère{'\u202f'}: {r.court}, {formaterEuros(r.montant)}{r.brut === false ? '' : ' brut'} {libelleUnite(r.unite)}.</>}
      {' '}<a className="text-link" href="#salaires">Voir les repères</a>
    </p>
  );
}

export function Salaires({ offres, archives = [] }: { offres: OffreAnalysee[]; archives?: OffreAnalysee[] }) {
  const [ordre, setOrdre] = useState<Ordre>('decroissant');
  const [perimetre, setPerimetre] = useState<Perimetre>('toutes');
  const [zone, setZone] = useState<Zone>('partout');
  const [avecPassees, setAvecPassees] = useState(false);
  const [toutVoir, setToutVoir] = useState(false);

  const reelles = useMemo(() => offres.filter(o => o.origine !== 'exemple'), [offres]);
  const passees = useMemo(() => archives.filter(o => o.origine !== 'exemple' && salaireDeOffre(o)), [archives]);
  const garder = useMemo(() => (o: OffreAnalysee) =>
    (perimetre === 'toutes' || o.analyse.specialites.length > 0) && (zone === 'partout' || (zone === 'france' ? enFrance(o) : enEurope(o))), [perimetre, zone]);
  const retenues = useMemo(() => reelles.filter(garder), [reelles, garder]);

  const { lignes, sans } = useMemo(() => {
    const base: Omit<Ligne, 'rang'>[] = [];
    const sans: { o: OffreAnalysee; note: string | null; repere: Repere | null }[] = [];
    for (const o of retenues) {
      const s = salaireDeOffre(o);
      const repere = enFrance(o) ? repereDuPoste(o.titre, o.contrat, o.analyse.specialites) : null;
      if (s) base.push({ o, s, passee: false, repere }); else sans.push({ o, note: noteSalaireDeOffre(o), repere });
    }
    if (avecPassees) {
      for (const o of passees.filter(garder)) base.push({ o, s: salaireDeOffre(o)!, passee: true, repere: enFrance(o) ? repereDuPoste(o.titre, o.contrat, o.analyse.specialites) : null });
    }
    base.sort((a, b) => comparerSalaires(a.s, b.s) || Number(a.passee) - Number(b.passee) || ordrePublication(a.o, b.o));
    const rangs = rangsSalaires(base.map(l => l.s));
    // Celles qui disent un mot de leur rémunération d'abord, puis les plus récentes.
    sans.sort((a, b) => Number(b.note !== null) - Number(a.note !== null) || ordrePublication(a.o, b.o));
    return { lignes: base.map((l, i) => ({ ...l, rang: rangs[i]! })), sans };
  }, [retenues, passees, avecPassees, garder]);

  const affichees = ordre === 'croissant' ? [...lignes].reverse() : lignes;
  const actuelles = lignes.filter(l => !l.passee);
  const echelle = echelleDe(Math.max(0, ...lignes.map(l => l.s.annuelMax)));
  // Une médiane n'a de sens qu'à partir de trois salaires ; en dessous, le SMIC sert de repère.
  const francaises = actuelles.filter(l => enFrance(l.o));
  const medianeAnnuelle = actuelles.length >= 3 ? mediane(actuelles.map(l => milieuAnnuel(l.s))) : null;
  const medianeFrance = francaises.length >= 3 ? mediane(francaises.map(l => milieuAnnuel(l.s))) : null;
  const smic = REPERES_FRANCE.smic;
  const pct = (n: number) => `${Math.min(100, Math.max(0, n / echelle * 100)).toFixed(2)}%`;
  const sansVisibles = toutVoir ? sans : sans.slice(0, PREMIERES_SANS);
  const reste = sans.length - sansVisibles.length;
  const plusHaut = actuelles[0];

  return (
    <div className="salaires">
      <p className="intro">
        {actuelles.length
          ? <>{pluriel(actuelles.length, 'annonce', 'annonces')} sur {retenues.length} {actuelles.length > 1 ? 'publient' : 'publie'} un salaire. Chaque montant vient de l’annonce (son texte, ou le champ salaire du site d’annonces), et sa source reste consultable.</>
          : <>Aucune annonce de cette sélection ne publie de salaire pour l’instant.</>}
      </p>

      {actuelles.length > 0 && (
        <dl className="salaires-chiffres-cles">
          <div><dt>Salaires publiés</dt><dd>{actuelles.length}<small> sur {retenues.length}</small></dd></div>
          {medianeAnnuelle !== null && <div><dt>Salaire médian</dt><dd>{formaterEuros(medianeAnnuelle)}<small> par an</small></dd></div>}
          {plusHaut && <div><dt>Le plus élevé</dt><dd>{plusHaut.s.annuelMin === plusHaut.s.annuelMax ? formaterEuros(plusHaut.s.annuelMax) : <>{formaterEuros(plusHaut.s.annuelMin).replace(/\u00a0€$/, '')} à {formaterEuros(plusHaut.s.annuelMax)}</>}<small> par an</small></dd></div>}
          {medianeFrance !== null
            ? <div><dt>Médiane en France</dt><dd>{formaterEuros(medianeFrance)}<small> par an</small></dd></div>
            : Number.isFinite(smic.annuel) ? <div><dt>SMIC en France</dt><dd>{formaterEuros(smic.annuel)}<small> brut par an</small></dd></div> : null}
        </dl>
      )}

      <div className="salaires-outils">
        <div className="tri-bascule" role="group" aria-label="Annonces prises en compte">
          <button type="button" aria-pressed={perimetre === 'toutes'} onClick={() => setPerimetre('toutes')}>Toutes les annonces</button>
          <button type="button" aria-pressed={perimetre === 'metiers'} onClick={() => setPerimetre('metiers')}>Mes spécialités</button>
        </div>
        <div className="tri-bascule" role="group" aria-label="Lieu des annonces">
          <button type="button" aria-pressed={zone === 'partout'} onClick={() => setZone('partout')}>Partout</button>
          <button type="button" aria-pressed={zone === 'france'} onClick={() => setZone('france')}>France</button>
          <button type="button" aria-pressed={zone === 'europe'} onClick={() => setZone('europe')}>Europe</button>
        </div>
        {passees.length > 0 && (
          <label className="salaires-passees">
            <input type="checkbox" checked={avecPassees} onChange={e => setAvecPassees(e.target.checked)} />
            Ajouter les annonces passées ({pluriel(passees.length, 'salaire', 'salaires')})
          </label>
        )}
      </div>

      <section className="panel salaires-feuille" aria-labelledby="salaires-indiques">
        <div className="salaires-entete">
          <h2 id="salaires-indiques">Salaires indiqués <span className="salaires-compte">{lignes.length}</span></h2>
          {lignes.length > 1 && (
            <div className="tri-bascule" role="group" aria-label="Ordre des salaires">
              <button type="button" aria-pressed={ordre === 'decroissant'} onClick={() => setOrdre('decroissant')}>Plus élevé d’abord</button>
              <button type="button" aria-pressed={ordre === 'croissant'} onClick={() => setOrdre('croissant')}>Moins élevé d’abord</button>
            </div>
          )}
        </div>
        {lignes.length > 0
          ? <>
              <p className="salaires-convention">
                {ordre === 'decroissant' ? 'Du plus élevé au moins élevé' : 'Du moins élevé au plus élevé'}, d’après un équivalent annuel indicatif en euros{'\u202f'}: 12 mois, 52 semaines, 218 jours ou 1 607 heures par an, taux de la BCE du {DATE_TAUX}. Les barres partagent la même échelle, de 0 à {formaterEuros(echelle)} par an{smic.annuel < echelle ? <>{'\u202f'}; le trait vertical marque le SMIC annuel français ({formaterEuros(smic.annuel)} brut)</> : null}.
              </p>
              <ol className="salaires-liste">
                {affichees.map(({ o, s, rang, passee, repere }) => (
                  <li key={o.id} className={`salaire${passee ? ' est-passee' : ''}`}>
                    <span className="salaire-rang" aria-hidden="true">{rang}</span>
                    <div className="salaire-annonce">
                      <h3 className="salaire-titre"><a href={`#offre/${encodeURIComponent(o.id)}`}>{nettoyerTitre(o.titre)}</a></h3>
                      <p className="salaire-studio">{studioEtLieu(o)}</p>
                      {passee && <p className="salaire-passee">Annonce passée, à revérifier</p>}
                    </div>
                    <div className="salaire-chiffres">
                      <p className="salaire-montant">{formaterSalaire(s)}</p>
                      {(s.devise !== 'EUR' || s.periode !== 'an') && <p className="salaire-equivalent">soit {formaterEquivalent(s)}</p>}
                      {s.plusieurs && <p className="salaire-equivalent">réunit plusieurs fourchettes de l’annonce</p>}
                      {repere && phraseEcart(s, repere) && <p className="salaire-repere-texte">{phraseEcart(s, repere)}</p>}
                      <span className="salaire-echelle" aria-hidden="true">
                        <i className="salaire-plage" style={{ '--debut': pct(s.annuelMin), '--fin': pct(s.annuelMax) } as CSSProperties} />
                        {smic.annuel < echelle && <b className="salaire-smic" style={{ '--x': pct(smic.annuel) } as CSSProperties} />}
                      </span>
                    </div>
                    <details className="salaire-source">
                      <summary>{origineMontant(s)}</summary>
                      {s.extrait
                        ? <blockquote lang={langueDe(o)}>{s.extrait}</blockquote>
                        : <p className="salaire-champ-note">Montant rempli par l’employeur dans les champs de l’annonce, sans phrase à citer.</p>}
                    </details>
                  </li>
                ))}
              </ol>
            </>
          : <p className="salaires-vide">
              {(perimetre !== 'toutes' || zone !== 'partout') && reelles.some(o => salaireDeOffre(o))
                ? <>Aucune annonce de cette sélection ne publie de salaire pour l’instant. <button type="button" className="text-btn" onClick={() => { setPerimetre('toutes'); setZone('partout'); }}>Voir toutes les annonces</button></>
                : 'Aucun salaire publié pour l’instant. La veille relit les annonces toutes les six heures.'}
            </p>}
      </section>

      <section className="panel salaires-sans" aria-labelledby="salaires-non-indiques">
        <h2 id="salaires-non-indiques">Salaires non indiqués <span className="salaires-compte">{sans.length}</span></h2>
        {sans.length > 0
          ? <>
              <p className="salaires-convention">Ces annonces ne donnent aucun montant. Quand elles disent quelque chose de la rémunération, c’est noté{'\u202f'}; en France, le minimum officiel du poste sert de repère.</p>
              <ul className="salaires-sans-liste">
                {sansVisibles.map(({ o, note, repere }) => (
                  <li key={o.id}>
                    <a href={`#offre/${encodeURIComponent(o.id)}`}>{nettoyerTitre(o.titre)}</a>
                    <span className="salaires-sans-studio">{studioEtLieu(o)}</span>
                    {(note || repere) && (
                      <span className="salaires-sans-notes">
                        {note && <span className="salaires-note">{note}</span>}
                        {repere && <span className="salaires-note salaires-note-repere">{repere.court.charAt(0).toUpperCase() + repere.court.slice(1)}{'\u202f'}: {formaterEuros(repere.montant)}{repere.brut === false ? '' : ' brut'} {libelleUnite(repere.unite)}</span>}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {reste > 0 && <button type="button" className="btn salaires-plus" onClick={() => setToutVoir(true)}>{reste === 1 ? 'Afficher la dernière annonce' : `Afficher les ${reste}\u00a0autres annonces`}</button>}
            </>
          : <p className="salaires-vide">Toutes les annonces de cette sélection publient un salaire.</p>}
      </section>

      <section className="panel salaires-reperes" aria-labelledby="salaires-reperes-titre">
        <h2 id="salaires-reperes-titre">Repères officiels en France</h2>
        <p className="salaires-convention">{REPERES_FRANCE.intro}</p>
        <ul className="salaires-reperes-liste">
          {REPERES_FRANCE.tous.filter(r => Number.isFinite(r.montant)).map(r => (
            <li key={r.id}>
              <span className="salaires-repere-nom">{r.libelle}</span>
              <strong className="salaires-repere-montant">{formaterEuros(r.montant)}{r.brut === false ? '' : ' brut'} {libelleUnite(r.unite)}</strong>
              <span className="salaires-repere-source">{r.note ? `${r.note} ` : ''}Source{'\u202f'}: <a href={r.url} target="_blank" rel="noopener noreferrer">{r.source}</a>, {r.date}.</span>
            </li>
          ))}
        </ul>
        <h3 className="salaires-reperes-sous-titre">Ce que gagnent les métiers de l’animation</h3>
        <p className="salaires-convention">Des moyennes et des médianes observées, ou des minima syndicaux étrangers{'\u202f'}: un ordre de grandeur pour situer une annonce, jamais un minimum français.</p>
        <ul className="salaires-reperes-liste">
          {CONSTATS_MARCHE.map(c => (
            <li key={c.id}>
              <span className="salaires-repere-nom">{c.pays}{'\u202f'}: {c.libelle}</span>
              <strong className="salaires-repere-montant">{c.valeur}</strong>
              <span className="salaires-repere-source">Source{'\u202f'}: <a href={c.url} target="_blank" rel="noopener noreferrer">{c.source}</a>, {c.date}.</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
