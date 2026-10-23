import { useEffect, useMemo, useRef, useState } from 'react';
import type { OffreAnalysee } from '../../../shared/types';
import { LIBELLE_CONTRAT } from '../../../shared/types';
import { depuis } from './VeilleLigne';
import './pellicule.css';

/**
 * « La pellicule » : les dernières annonces trouvées par la veille, dans l'ordre où elles ont été
 * découvertes, sans aucun score. Une annonce = une image de la bande. On fait défiler, on clique.
 * dateCollecte = le moment où la veille a vu l'annonce pour la première fois.
 */

const MAX_IMAGES = 14;
const propre = (t: string) => t.replace(/^\[EXEMPLE\]\s*/i, '').replace(/\s*\(fictif\)/gi, '');

function jourDe(iso: string, maintenant: number): number {
  const a = new Date(iso); const b = new Date(maintenant);
  const debut = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((debut(b) - debut(a)) / 86400000);
}
const etiquette = (j: number) => j <= 0 ? 'Aujourd’hui' : j === 1 ? 'Hier' : j < 7 ? 'Cette semaine' : 'Plus tôt';

export function ordreRecent(a: OffreAnalysee, b: OffreAnalysee): number {
  return b.dateCollecte.localeCompare(a.dateCollecte)
    || (b.datePublication ?? '').localeCompare(a.datePublication ?? '')
    || a.id.localeCompare(b.id);
}

interface Props {
  offres: OffreAnalysee[];
  depuisVisite: string | null;
  onToutVoir: () => void;
}

export function Pellicule({ offres, depuisVisite, onToutVoir }: Props) {
  const rail = useRef<HTMLDivElement | null>(null);
  const [, battre] = useState(0);
  useEffect(() => { const t = window.setInterval(() => battre(n => n + 1), 60000); return () => window.clearInterval(t); }, []);

  const maintenant = Date.now();
  const images = useMemo(() => {
    const triees = offres.filter(o => o.origine !== 'exemple').slice().sort(ordreRecent).slice(0, MAX_IMAGES);
    let precedent = '';
    return triees.map((o, i) => {
      const groupe = etiquette(jourDe(o.dateCollecte, Date.now()));
      const amorce = groupe !== precedent; precedent = groupe;
      return { o, i, groupe, amorce };
    });
  }, [offres]);

  const [bords, setBords] = useState({ debut: true, fin: false });
  const majBords = () => {
    const el = rail.current; if (!el) return;
    setBords({ debut: el.scrollLeft < 8, fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => { majBords(); }, [images.length]);

  const defiler = (sens: 1 | -1) => {
    const el = rail.current; if (!el) return;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: sens * Math.max(260, el.clientWidth * 0.8), behavior: reduit ? 'auto' : 'smooth' });
  };

  if (images.length === 0) return null;
  // Première visite : on ne marque « nouvelles » que les trouvailles des deux derniers jours.
  const estNeuve = (o: OffreAnalysee) => depuisVisite ? o.dateCollecte > depuisVisite : jourDe(o.dateCollecte, maintenant) <= 1;
  const nouvelles = images.filter(({ o }) => estNeuve(o)).length;

  return (
    <section className="pellicule" aria-labelledby="pellicule-titre">
      <header className="pellicule-entete">
        <div>
          <p className="pellicule-kicker"><span className="pellicule-rec" aria-hidden="true" />Fraîchement repérées</p>
          <h2 id="pellicule-titre">Les dernières trouvailles</h2>
          <p className="pellicule-sous">
            Dans l’ordre où la veille les a découvertes{nouvelles > 0 ? <> · <strong>{nouvelles} nouvelle{nouvelles > 1 ? 's' : ''} {depuisVisite ? 'depuis ta dernière visite' : 'ces deux derniers jours'}</strong></> : null}.
          </p>
        </div>
        <div className="pellicule-commandes">
          <button type="button" onClick={() => defiler(-1)} disabled={bords.debut} aria-label="Images plus récentes">‹</button>
          <button type="button" onClick={() => defiler(1)} disabled={bords.fin} aria-label="Images plus anciennes">›</button>
        </div>
      </header>

      <div className="pellicule-film">
        <div className="pellicule-rail" ref={rail} onScroll={majBords} tabIndex={0} role="list" aria-label="Annonces, de la plus récente à la plus ancienne">
          {images.map(({ o, i, groupe, amorce }) => {
            const neuve = estNeuve(o);
            const lieu = [o.lieu.ville, o.lieu.pays].filter(Boolean).join(', ');
            return (
              <div className="pellicule-element" role="listitem" key={o.id}>
                {amorce && <div className="pellicule-amorce" aria-hidden="true"><span>{groupe}</span></div>}
                <a className={`pellicule-image${neuve ? ' est-neuve' : ''}`} href={`#offre/${o.id}`} style={{ ['--i' as string]: i }}>
                  <span className="pellicule-perfo haut" aria-hidden="true" />
                  <span className="pellicule-corps">
                    <span className="pellicule-meta">
                      <span className="pellicule-numero">{String(i + 1).padStart(2, '0')}</span>
                      <span className="pellicule-temps">{neuve && <i className="pellicule-point" aria-hidden="true" />}Trouvée {depuis(o.dateCollecte, maintenant)}</span>
                    </span>
                    <strong className="pellicule-studio">{propre(o.entreprise)}</strong>
                    <span className="pellicule-titre">{propre(o.titre)}</span>
                    <span className="pellicule-pastilles">
                      {lieu && <span>{lieu}</span>}
                      {o.contrat !== 'Inconnu' && <span>{LIBELLE_CONTRAT[o.contrat]}</span>}
                    </span>
                    <span className="pellicule-voir">Voir l’annonce <span aria-hidden="true">→</span></span>
                  </span>
                  <span className="pellicule-perfo bas" aria-hidden="true" />
                </a>
              </div>
            );
          })}
          <div className="pellicule-element" role="listitem">
            <button type="button" className="pellicule-image pellicule-fin" onClick={onToutVoir}>
              <span className="pellicule-perfo haut" aria-hidden="true" />
              <span className="pellicule-corps">
                <strong className="pellicule-studio">Toutes les annonces</strong>
                <span className="pellicule-titre">Les voir toutes, de la plus récente à la plus ancienne</span>
                <span className="pellicule-voir">Tout voir <span aria-hidden="true">→</span></span>
              </span>
              <span className="pellicule-perfo bas" aria-hidden="true" />
            </button>
          </div>
        </div>
        <span className={`pellicule-fondu gauche${bords.debut ? ' est-cache' : ''}`} aria-hidden="true" />
        <span className={`pellicule-fondu droite${bords.fin ? ' est-cache' : ''}`} aria-hidden="true" />
      </div>
    </section>
  );
}
