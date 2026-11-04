import { useMemo, useState } from 'react';
import type { OffreAnalysee } from '../../../shared/types';
import { casseTitre } from '../../../shared/texte-fr';
import { detecterLangueAnnonce } from '../../../collector/scoring/extraire';
import {
  DATE_TAUX, comparerSalaires, formaterEquivalent, formaterSalaire, noteSalaireDeOffre, rangsSalaires, salaireDeOffre, type SalaireDetecte,
} from '../../../shared/salaires';
import { ordrePublication } from '../ordre-publication';
import './salaires.css';

/**
 * Les salaires publiés (demande du propriétaire, 4 novembre 2026) : les annonces qui chiffrent leur rémunération,
 * classées du plus élevé au moins élevé (ou l'inverse), puis la liste des annonces qui ne la chiffrent pas, avec ce
 * qu'elles en disent (« selon profil », « à négocier »…). Rien n'est deviné : le montant affiché est celui de l'annonce
 * et sa phrase d'origine reste consultable. L'équivalent annuel en euros ne sert qu'à comparer.
 */
type Ordre = 'decroissant' | 'croissant';
type Perimetre = 'toutes' | 'metiers';
/** Les premières annonces sans montant ; les autres s'affichent d'un geste. */
const PREMIERES_SANS = 30;

const nettoyerTitre = (t: string) => casseTitre(t.replace(/^\[EXEMPLE\]\s*/i, ''));
const nettoyerStudio = (s: string) => s.replace(/\s*\(fictif\)/gi, '');
const lieuDe = (o: OffreAnalysee) => [o.lieu.ville, o.lieu.pays].filter(Boolean).join(', ');
const studioEtLieu = (o: OffreAnalysee) => [nettoyerStudio(o.entreprise), lieuDe(o)].filter(Boolean).join(', ');
const langueDe = (o: OffreAnalysee) => { const l = detecterLangueAnnonce(o.description); return l === 'autre' ? undefined : l; };
const pluriel = (n: number, un: string, plusieurs: string) => `${n}\u00a0${n > 1 ? plusieurs : un}`;

/** Barre de 24 images, comme le score : le salaire rapporté au plus élevé de la liste
 *  (bas de fourchette en plein, haut de fourchette en demi-teinte). */
function Barre({ s, max }: { s: SalaireDetecte; max: number }) {
  const plein = Math.max(1, Math.round(s.annuelMin / max * 24));
  const haut = Math.max(plein, Math.round(s.annuelMax / max * 24));
  return (
    <span className="salaire-barre" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => <i key={i} className={i < plein ? 'on' : i < haut ? 'fourchette' : undefined} />)}
    </span>
  );
}

export function Salaires({ offres }: { offres: OffreAnalysee[] }) {
  const [ordre, setOrdre] = useState<Ordre>('decroissant');
  const [perimetre, setPerimetre] = useState<Perimetre>('toutes');
  const [toutVoir, setToutVoir] = useState(false);

  const reelles = useMemo(() => offres.filter(o => o.origine !== 'exemple'), [offres]);
  const metiers = useMemo(() => reelles.filter(o => o.analyse.specialites.length > 0), [reelles]);
  const retenues = perimetre === 'metiers' ? metiers : reelles;
  const { chiffrees, sans } = useMemo(() => {
    const chiffrees: { o: OffreAnalysee; s: SalaireDetecte }[] = [];
    const sans: { o: OffreAnalysee; note: string | null }[] = [];
    for (const o of retenues) {
      const s = salaireDeOffre(o);
      if (s) chiffrees.push({ o, s }); else sans.push({ o, note: noteSalaireDeOffre(o) });
    }
    chiffrees.sort((a, b) => comparerSalaires(a.s, b.s) || ordrePublication(a.o, b.o));
    // Celles qui disent un mot de leur rémunération d'abord, puis les plus récentes.
    sans.sort((a, b) => Number(b.note !== null) - Number(a.note !== null) || ordrePublication(a.o, b.o));
    return { chiffrees, sans };
  }, [retenues]);

  const rangs = rangsSalaires(chiffrees.map(c => c.s));
  const lignes = chiffrees.map((c, i) => ({ ...c, rang: rangs[i]! }));
  if (ordre === 'croissant') lignes.reverse();
  const max = Math.max(1, ...chiffrees.map(c => c.s.annuelMax));
  const sansVisibles = toutVoir ? sans : sans.slice(0, PREMIERES_SANS);
  const reste = sans.length - sansVisibles.length;

  return (
    <div className="salaires">
      <p className="intro">
        {chiffrees.length
          ? <>{pluriel(chiffrees.length, 'annonce', 'annonces')} sur {retenues.length} {chiffrees.length > 1 ? 'publient' : 'publie'} un salaire. Chaque montant vient du texte de l’annonce, et sa phrase d’origine reste consultable.</>
          : <>Aucune annonce de cette sélection ne publie de salaire pour l’instant.</>}
      </p>

      <div className="tri-bascule salaires-perimetre" role="group" aria-label="Annonces prises en compte">
        <button type="button" aria-pressed={perimetre === 'toutes'} onClick={() => setPerimetre('toutes')}>Toutes les annonces</button>
        <button type="button" aria-pressed={perimetre === 'metiers'} onClick={() => setPerimetre('metiers')}>Mes spécialités</button>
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
                {ordre === 'decroissant' ? 'Du plus élevé au moins élevé' : 'Du moins élevé au plus élevé'}, d’après un équivalent annuel indicatif en euros{'\u202f'}: 12 mois, 52 semaines, 218 jours ou 1 607 heures par an, taux de la BCE du {DATE_TAUX}.
              </p>
              <ol className="salaires-liste">
                {lignes.map(({ o, s, rang }) => (
                  <li key={o.id} className="salaire">
                    <span className="salaire-rang" aria-hidden="true">{rang}</span>
                    <div className="salaire-annonce">
                      <h3 className="salaire-titre"><a href={`#offre/${encodeURIComponent(o.id)}`}>{nettoyerTitre(o.titre)}</a></h3>
                      <p className="salaire-studio">{studioEtLieu(o)}</p>
                    </div>
                    <div className="salaire-chiffres">
                      <p className="salaire-montant">{formaterSalaire(s)}</p>
                      {(s.devise !== 'EUR' || s.periode !== 'an') && <p className="salaire-equivalent">soit {formaterEquivalent(s)}</p>}
                      {s.plusieurs && <p className="salaire-equivalent">réunit plusieurs fourchettes de l’annonce</p>}
                      <Barre s={s} max={max} />
                    </div>
                    <details className="salaire-source">
                      <summary>Phrase de l’annonce</summary>
                      <blockquote lang={langueDe(o)}>{s.extrait}</blockquote>
                    </details>
                  </li>
                ))}
              </ol>
            </>
          : <p className="salaires-vide">
              {perimetre === 'metiers' && reelles.some(o => salaireDeOffre(o))
                ? <>Aucune annonce de tes spécialités ne publie de salaire pour l’instant. <button type="button" className="text-btn" onClick={() => setPerimetre('toutes')}>Voir toutes les annonces</button></>
                : 'Aucun salaire publié pour l’instant. La veille relit les annonces toutes les six heures.'}
            </p>}
      </section>

      <section className="panel salaires-sans" aria-labelledby="salaires-non-indiques">
        <h2 id="salaires-non-indiques">Salaires non indiqués <span className="salaires-compte">{sans.length}</span></h2>
        {sans.length > 0
          ? <>
              <p className="salaires-convention">Ces annonces ne donnent aucun montant. Quand elles disent quelque chose de la rémunération, c’est noté à côté.</p>
              <ul className="salaires-sans-liste">
                {sansVisibles.map(({ o, note }) => (
                  <li key={o.id}>
                    <a href={`#offre/${encodeURIComponent(o.id)}`}>{nettoyerTitre(o.titre)}</a>
                    <span className="salaires-sans-studio">{studioEtLieu(o)}</span>
                    {note && <span className="salaires-note">{note}</span>}
                  </li>
                ))}
              </ul>
              {reste > 0 && <button type="button" className="btn salaires-plus" onClick={() => setToutVoir(true)}>{reste === 1 ? 'Afficher la dernière annonce' : `Afficher les ${reste}\u00a0autres annonces`}</button>}
            </>
          : <p className="salaires-vide">Toutes les annonces de cette sélection publient un salaire.</p>}
      </section>
    </div>
  );
}
