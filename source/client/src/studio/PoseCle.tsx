import { useEffect, useRef, useState } from 'react';
import { isStudioSoundEnabled } from '../utils/sound';
import { Partie, type EtatPartie } from './pose-cle/partie';
import './pose-cle/pose-cle.css';

/**
 * Pose clé — le jeu de l'atelier (remplace Pantin 24).
 * Un pantin cut-out peint, correctement articulé : on tourne ses pièces pour recouvrir la silhouette bleue,
 * on valide la pose, puis le pantin rejoue les poses faites à 12 images par seconde.
 * Souris, doigt ou clavier (Tab pour choisir une pièce, flèches pour la tourner, Maj pour un degré).
 */
const MEDIA = `${import.meta.env.BASE_URL}media/pose-cle/`;
const reduit = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export default function PoseCle() {
  const svg = useRef<SVGSVGElement>(null);
  const partie = useRef<Partie | null>(null);
  const [e, setE] = useState<EtatPartie | null>(null);

  useEffect(() => {
    if (!svg.current) return;
    const p = new Partie({ svg: svg.current, media: MEDIA, onEtat: setE, sonActif: isStudioSoundEnabled, mouvementReduit: reduit });
    partie.current = p;
    if (new URLSearchParams(location.search).has('test')) (window as unknown as { __poseCle?: Partie }).__poseCle = p;
    return () => { p.detruire(); partie.current = null; delete (window as unknown as { __poseCle?: Partie }).__poseCle; };
  }, []);

  const secondes = (e?.secondes ?? 0).toFixed(1).replace('.', ',');
  const fin = e?.fin ?? null;

  return (
    <section className="pose-cle" aria-labelledby="pose-cle-titre">
      <div className="pc-plateau" style={{ backgroundImage: `url("${MEDIA}fond.webp")` }}>
        <svg ref={svg} className="pc-scene" viewBox="0 0 600 620" role="group"
          aria-label="Pantin à poser. Choisis une pièce avec Tab, tourne-la avec les flèches." />
        <div className={`pc-score${e?.scorePose != null ? ' montre' : ''}${e?.scorePose != null && e.scorePose >= 80 ? ' retenue' : ''}`} aria-hidden="true">
          <span>{e?.scorePose ?? 0}</span>
          <svg viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M52 6C22 4 4 22 6 42s22 34 48 32 40-18 38-38S70 4 44 9" /></svg>
        </div>
        <p className={`pc-bandeau${e?.bandeau ? ' montre' : ''}`} aria-hidden="true">{e?.bandeau}</p>
      </div>

      <div className="pc-panneau">
        <h2 id="pose-cle-titre">Pose clé</h2>
        <p className="pc-niveau">{e?.nomNiveau}</p>
        {e && e.nbPoses > 1 && (
          <ol className="pc-etapes" aria-label={`Pose ${e.etape + 1} sur ${e.nbPoses}`}>
            {Array.from({ length: e.nbPoses }, (_, i) => <li key={i} className={fin || i < e.etape ? 'faite' : i === e.etape ? 'encours' : ''} />)}
          </ol>
        )}
        <p className="pc-cible">{fin ? 'Ta scène' : e?.nomPose}</p>
        {!fin && <p className="pc-consigne">{e?.consigne}</p>}
        <dl className="pc-compteurs">
          {!fin && <div><dt>secondes</dt><dd>{secondes}</dd></div>}
          <div><dt>points</dt><dd>{e?.total ?? 0}</dd></div>
          {!fin && <div><dt>pièces justes</dt><dd>{e?.justes ?? 0}/{e?.nbPieces ?? 10}</dd></div>}
        </dl>
        {/* Pendant la scène, le pantin rejoue tes poses : la justesse n'a plus de sens, on la retire. */}
        {!fin && <div className="pc-justesse" aria-hidden="true"><i style={{ width: `${Math.round((e?.jauge ?? 0) * 100)}%` }} /></div>}
        {/* Annonce discrète pour les lecteurs d'écran : résultat de chaque validation. */}
        <p className="sr-only" role="status" aria-live="polite">{e?.bandeau ? `${e.bandeau}, ${e.scorePose ?? 0} % de justesse.` : ''}</p>

        {!fin ? (
          <div className="pc-boutons">
            <button type="button" className="pc-principal" onClick={() => partie.current?.valider(false)}>Valider la pose</button>
            {!e?.apprendre && (
              <button type="button" aria-pressed={e?.fugitif ?? false} onClick={() => partie.current?.basculerFantome()}>
                Fantôme fugitif : {e?.fugitif ? 'oui (+20)' : 'non'}
              </button>
            )}
            <button type="button" onClick={() => partie.current?.recommencer()}>Recommencer</button>
          </div>
        ) : (
          <div className="pc-fin">
            <p className="pc-etoiles" aria-label={`${fin.etoiles} étoile${fin.etoiles > 1 ? 's' : ''} sur 3`}>
              {'★'.repeat(fin.etoiles)}{'☆'.repeat(3 - fin.etoiles)}
            </p>
            <p>{fin.bilan}</p>
            <p className="pc-petit">Meilleur score de ce niveau dans ce navigateur : {fin.record} points.</p>
            <div className="pc-boutons">
              <button type="button" className="pc-principal" onClick={() => partie.current?.jouerScene()}>Revoir à 12 images/s</button>
              <button type="button" onClick={() => partie.current?.niveauSuivant()}>{e?.apprendre ? 'Passer au niveau 1' : 'Niveau suivant'}</button>
              <button type="button" onClick={() => partie.current?.recommencer()}>Rejouer ce niveau</button>
            </div>
          </div>
        )}
        <p className="pc-petit">Souris, doigt ou clavier : Tab pour choisir une pièce, flèches pour la tourner, Maj pour un degré à la fois.</p>
      </div>
    </section>
  );
}
