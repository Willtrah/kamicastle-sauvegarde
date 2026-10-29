import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as EvClavier, type ReactNode } from 'react';
import { PLAQUES, type AmbianceDecor } from '../decor/DecorPeint';
import './portail-dimensions.css';

/**
 * Le portail des dimensions (validé par Codex le 29 octobre 2026).
 * Cinq châssis de théâtre, un par dimension, chacun avec son tableau et son vivant en miniature.
 * - Survol, toucher, focus ou flèches : la dimension s'ouvre en aperçu. Rien ne change encore.
 * - Seul le bouton d'entrée confirme. Sur la dimension actuelle : « Rester dans… », sans effet rejoué.
 * - Entrée : le châssis choisi s'agrandit jusqu'au plein écran (0,58 s, puis un temps de pose), et la dimension prend le relais
 *   (son propre effet d'entrée). En pause ou en mouvement réduit : changement immédiat, miniatures figées.
 */
export const ORDRE_DIMENSIONS: AmbianceDecor[] = ['nuit', 'nexus', 'glace', 'sakura', 'bureau'];
const TEXTES: Record<AmbianceDecor, { phrase: string; vie: string; entrer: string; rester: string }> = {
  nuit: { phrase: 'La pluie d’étoiles filantes du cosmos de Kami, comme au premier jour.', vie: 'pluie d’étoiles filantes, étincelles, constellations ; une étoile part de là où tu cliques.', entrer: 'Entrer sous les étoiles', rester: 'Rester sous les étoiles' },
  nexus: { phrase: 'Planète de papier et maisons-studios.', vie: 'pluie de signes, portail qui s’ouvre, la Planète Kami.', entrer: 'Ouvrir le Nexus', rester: 'Rester dans le Nexus' },
  glace: { phrase: 'Glacier de papier et lune froide.', vie: 'le gel envahit l’écran à l’entrée, le givre suit ta souris, neige, cristaux, l’Igloo des offres.', entrer: 'Entrer dans la Glace', rester: 'Rester dans la Glace' },
  sakura: { phrase: 'Jardin de cerisiers au crépuscule.', vie: 'pétales, carpes koï qui suivent ton doigt, lucioles, l’Arbre de Kami.', entrer: 'Entrer dans Sakura', rester: 'Rester dans Sakura' },
  bureau: { phrase: 'Studio de production au crépuscule. Sobre, pour lire et décider.', vie: 'la lumière du soir à travers le verre. Aucun effet.', entrer: 'Passer au Bureau', rester: 'Rester au Bureau' },
};
/** Durée de l'agrandissement du châssis choisi jusqu'au plein écran. */
export const DUREE_ENTREE = 760;

const media = (a: AmbianceDecor) => `${import.meta.env.BASE_URL}media/v2/${a}.webp`;
const reduit = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** Graines déterministes : les miniatures sont identiques d'une ouverture à l'autre. */
function semis(n: number, graine: number) {
  let s = graine; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 100, d: r(), v: r() }));
}
const ETOILES = semis(36, 7), FILANTES = semis(5, 17), FLOCONS = semis(30, 11), PETALES = semis(22, 13);

function Vivant({ a }: { a: AmbianceDecor }) {
  if (a === 'nuit') return <span className="pd-vie pd-v-nuit">{ETOILES.map((p, i) => <i key={i} style={{ left: `${p.x}%`, top: `${p.y * .8}%`, animationDelay: `${-p.d * 3}s` }} />)}{FILANTES.map((p, i) => <b key={i} style={{ left: `${40 + p.x * .6}%`, top: `${p.y * .5}%`, animationDelay: `${p.d * 4}s` }} />)}</span>;
  if (a === 'glace') return <span className="pd-vie pd-v-glace">{FLOCONS.map((p, i) => <i key={i} style={{ left: `${p.x}%`, animationDelay: `${-p.d * 7}s`, animationDuration: `${5 + p.v * 5}s` }} />)}</span>;
  if (a === 'sakura') return <span className="pd-vie pd-v-sakura">{PETALES.map((p, i) => <i key={i} style={{ left: `${p.x}%`, animationDelay: `${-p.d * 8}s`, animationDuration: `${6 + p.v * 6}s` }} />)}</span>;
  return <span className={`pd-vie pd-v-${a}`} />;
}

export function PortailDimensions({ titreId, ambiance, pause, onAmbiance, onFermer, reglages }: {
  titreId: string;
  ambiance: AmbianceDecor;
  pause: boolean;
  onAmbiance: (a: AmbianceDecor) => void;
  onFermer: () => void;
  /** La rangée de réglages (Papier clair, pause, son, présentation…), rendue par le tiroir. */
  reglages: ReactNode;
}) {
  const [apercu, setApercu] = useState<AmbianceDecor>(ambiance);
  const [entree, setEntree] = useState<{ a: AmbianceDecor; cadre: { top: number; left: number; width: number; height: number }; plein: boolean } | null>(null);
  const [reglagesTel, setReglagesTel] = useState(false);
  const minuteurs = useRef<number[]>([]);
  const chassis = useRef<Partial<Record<AmbianceDecor, HTMLLIElement | null>>>({});
  useEffect(() => () => { for (const m of minuteurs.current) clearTimeout(m); }, []);

  const entrer = (a: AmbianceDecor) => {
    if (entree) return;
    if (a === ambiance) { onFermer(); return; } // « Rester dans… » : aucun effet rejoué
    const el = chassis.current[a];
    if (pause || reduit() || !el) { onAmbiance(a); onFermer(); return; }
    const r = el.getBoundingClientRect();
    setEntree({ a, cadre: { top: r.top, left: r.left, width: r.width, height: r.height }, plein: false });
    // Deux images plus tard, le châssis part vers le plein écran (la transition CSS fait le reste).
    requestAnimationFrame(() => requestAnimationFrame(() => setEntree(e => e && { ...e, plein: true })));
    minuteurs.current.push(window.setTimeout(() => { onAmbiance(a); onFermer(); }, DUREE_ENTREE));
  };

  const fleches = (e: EvClavier, i: number) => {
    const pas = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const suivant = ORDRE_DIMENSIONS[(i + pas + ORDRE_DIMENSIONS.length) % ORDRE_DIMENSIONS.length]!;
    setApercu(suivant);
    chassis.current[suivant]?.focus();
  };

  return (
    <div className={`pd${pause ? ' pd--fige' : ''}`}>
      <div className="pd-tete">
        <h2 id={titreId}>Choisir une dimension</h2>
        <p>Chaque dimension change le décor, la lumière et ce qui vit derrière tes offres. Choisis-en une pour y entrer.</p>
        <button type="button" className="pd-btn pd-btn-reglages" aria-expanded={reglagesTel} aria-controls={`${titreId}-reglages`} onClick={() => setReglagesTel(v => !v)}>Réglages</button>
        <button type="button" className="pd-btn ambiance-fermer" onClick={onFermer}>Fermer</button>
      </div>
      <div id={`${titreId}-reglages`} className={`pd-reglages${reglagesTel ? ' est-ouvert' : ''}`}>{reglages}</div>
      <ul className="pd-chassis" role="radiogroup" aria-label="Dimensions (aperçu)">
        {ORDRE_DIMENSIONS.map((a, i) => {
          const ouvert = apercu === a, actuelle = ambiance === a, t = TEXTES[a];
          return (
            <li key={a} ref={el => { chassis.current[a] = el; }} role="radio" aria-checked={ouvert} tabIndex={ouvert ? 0 : -1}
              aria-label={`${PLAQUES[a].nom}${actuelle ? ', dimension actuelle' : ''}`} data-ambiance={a}
              className={`pd-dim${ouvert ? ' est-ouvert' : ''}${actuelle ? ' est-actuelle' : ''}`}
              onMouseEnter={() => setApercu(a)} onFocus={() => setApercu(a)} onClick={() => setApercu(a)} onKeyDown={e => fleches(e, i)}>
              <span className="pd-plaque" aria-hidden="true" style={{ backgroundImage: `url("${media(a)}")`, '--cadrage': PLAQUES[a].cadrage, '--cadrage-tel': PLAQUES[a].cadrageTelephone } as CSSProperties} />
              <Vivant a={a} />
              <span className="pd-texte">
                {actuelle && <span className="pd-etat">Dimension actuelle</span>}
                <span className="pd-nom" aria-hidden="true">{PLAQUES[a].nom}</span>
                <span className="pd-plus">
                  <span>
                    <span className="pd-phrase">{t.phrase}</span>
                    <span className="pd-vit">Ce qui vit ici : {t.vie}</span>
                    {ouvert && (
                      <button type="button" className="pd-btn pd-entrer" onClick={e => { e.stopPropagation(); entrer(a); }}>
                        {actuelle ? t.rester : t.entrer}
                      </button>
                    )}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {entree && (
        <div className={`pd-entree${entree.plein ? ' est-plein' : ''}`} aria-hidden="true"
          style={entree.plein ? undefined : { top: entree.cadre.top, left: entree.cadre.left, width: entree.cadre.width, height: entree.cadre.height }}>
          <span className="pd-plaque" style={{ backgroundImage: `url("${media(entree.a)}")`, '--cadrage': PLAQUES[entree.a].cadrage, '--cadrage-tel': PLAQUES[entree.a].cadrageTelephone } as CSSProperties} />
          <span className="pd-entree-nom">{PLAQUES[entree.a].nom}</span>
        </div>
      )}
    </div>
  );
}
