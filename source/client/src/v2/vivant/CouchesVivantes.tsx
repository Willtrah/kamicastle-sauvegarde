import { useEffect, useRef, useState } from 'react';
import { CosmosCanvas } from '../../components/CosmosCanvas';
import { FondCinema } from '../../components/FondCinema';
import { FrostCursorWake } from '../../components/FrostCursorWake';
import { FrostDendrites } from '../../components/FrostDendrites';
import { NexusCanvas } from '../../components/NexusCanvas';
import { EdenSakuraCanvas } from '../../components/EdenSakuraCanvas';
import type { AmbianceDecor } from '../decor/DecorPeint';
import './verre-vivant.css';

/**
 * Le vivant des dimensions, rendu au site (demande du propriétaire, 29 octobre 2026 :
 * « du fun ET du premium », jamais l'un à la place de l'autre).
 *
 * Le lot L4 avait retiré ces couches de l'écran ; elles reviennent telles qu'elles étaient,
 * par-dessus le plateau peint :
 * - Étoiles filantes (identifiant « nuit ») : le cosmos d'origine du site en plein écran, avec sa pluie d'étoiles filantes.
 * - Glace : la vidéo de glace, la neige et les cristaux, le gel qui envahit l'écran à l'entrée,
 *   le givre qui suit la souris, les stalactites et les cristaux en bord d'écran.
 * - Sakura : le sanctuaire vivant (pluie de pétales, carpes koï qui suivent le doigt, lucioles, éclosion au toucher).
 * - Nexus : le ciel du Nexus et l'ouverture du portail.
 * - Bureau : rien de plus (photographie sobre, par nature).
 *
 * Pause du décor : plus aucune couche vivante n'est montée (ni gel, ni flash, ni portail) ; le tableau peint
 * reste seul, immobile. Le mouvement réduit est respecté par chaque couche, et par verre-vivant.css pour les flashes.
 * Le paysage reste sous les fiches ; les effets transitoires et tactiles traversent le premier plan.
 * Ne pas enfermer ces derniers dans le contexte z-index 0 : le verre les effacerait.
 */
/** Clusters de Cristaux de Quartz / Glace 3D Bioluminescents aux coins inférieurs (WA0081 & WA0088) */
function CristauxDeGlace() {
  return (
    <>
      <svg className="frost-crystal-cluster frost-cluster-left" viewBox="0 0 260 320" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="iceSpireLitL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95"/>
            <stop offset="38%" stopColor="#67e8f9" stopOpacity="0.85"/>
            <stop offset="100%" stopColor="#0e7490" stopOpacity="0.9"/>
          </linearGradient>
          <linearGradient id="iceSpireShadeL" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0.88"/>
            <stop offset="50%" stopColor="#0284c7" stopOpacity="0.78"/>
            <stop offset="100%" stopColor="#04162e" stopOpacity="0.95"/>
          </linearGradient>
        </defs>
        {/* Pointe principale haute gauche */}
        <polygon points="-10,330 22,120 78,25 64,195" fill="url(#iceSpireLitL)"/>
        <polygon points="78,25 104,135 68,330 -10,330 64,195" fill="url(#iceSpireShadeL)"/>
        <polyline points="22,120 78,25 64,195 -10,330" stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.9"/>
        {/* Pointe secondaire inclinée vers la droite */}
        <polygon points="35,330 92,165 156,95 128,235" fill="url(#iceSpireLitL)"/>
        <polygon points="156,95 168,185 112,330 35,330 128,235" fill="url(#iceSpireShadeL)"/>
        <polyline points="92,165 156,95 128,235 35,330" stroke="#e0f2fe" strokeWidth="1.4" strokeOpacity="0.88"/>
        {/* Pointe courte d'avant-plan */}
        <polygon points="88,330 142,225 198,180 172,275" fill="url(#iceSpireLitL)"/>
        <polygon points="198,180 205,242 158,330 88,330 172,275" fill="url(#iceSpireShadeL)"/>
        <polyline points="142,225 198,180 172,275" stroke="#ffffff" strokeWidth="1.2"/>
      </svg>
      <svg className="frost-crystal-cluster frost-cluster-right" viewBox="0 0 260 320" fill="none" aria-hidden="true">
        {/* Pointe principale haute droite */}
        <polygon points="270,330 238,118 182,22 196,192" fill="url(#iceSpireLitL)"/>
        <polygon points="182,22 156,132 192,330 270,330 196,192" fill="url(#iceSpireShadeL)"/>
        <polyline points="238,118 182,22 196,192 270,330" stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.9"/>
        {/* Pointe secondaire inclinée vers la gauche */}
        <polygon points="225,330 168,162 104,92 132,232" fill="url(#iceSpireLitL)"/>
        <polygon points="104,92 92,182 148,330 225,330 132,232" fill="url(#iceSpireShadeL)"/>
        <polyline points="168,162 104,92 132,232 225,330" stroke="#e0f2fe" strokeWidth="1.4" strokeOpacity="0.88"/>
        {/* Pointe courte d'avant-plan */}
        <polygon points="172,330 118,222 62,178 88,272" fill="url(#iceSpireLitL)"/>
        <polygon points="62,178 55,240 102,330 172,330 88,272" fill="url(#iceSpireShadeL)"/>
        <polyline points="118,222 62,178 88,272" stroke="#ffffff" strokeWidth="1.2"/>
      </svg>
    </>
  );
}


export function CouchesVivantes({ ambiance, pause, suspendu = false, dark, gel, ouvertureNexus, etiquettes }: {
  ambiance: AmbianceDecor;
  pause: boolean;
  /** Suspension temporaire (portail des dimensions ouvert) : rien n'est rendu derrière, sans toucher à la pause. */
  suspendu?: boolean;
  dark: boolean;
  /** Le gel est en train de gagner l'écran (entrée en Glace). */
  gel: boolean;
  /** Le portail du Nexus s'ouvre. */
  ouvertureNexus: boolean;
  etiquettes: string[];
}) {
  const glace = ambiance === 'glace', nexus = ambiance === 'nexus';
  const anime = !pause;
  // Onglet masqué : les animations CSS (portail, givre) sont mises en pause explicitement, sans compter sur le navigateur.
  const [cache, setCache] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => { const v = () => setCache(document.hidden); document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v); }, []);
  // Un gel interrompu par la pause ne repart pas à la reprise : il est consommé jusqu'à sa fin naturelle.
  const gelCoupe = useRef(false);
  if (pause && gel) gelCoupe.current = true;
  if (!gel) gelCoupe.current = false;
  const gelVisible = anime && gel && !gelCoupe.current;
  // Pause : aucune couche vivante n'est montée (ni canvas, ni gel, ni flash, ni portail) ; le tableau peint reste seul.
  if (pause || suspendu || ambiance === 'bureau') return null;
  return (
    <>
    <div className={`couches-vivantes${cache?' est-cachee':''}`} aria-hidden="true">
      {ambiance === 'nuit' && <CosmosCanvas dark={dark}/>}
      {glace && <><FondCinema key="glace" dimension="glace" dark/><CosmosCanvas dark={dark} ice videoOverlay/></>}
      {ambiance === 'sakura' && <EdenSakuraCanvas active dark={dark} premierPlan/>}
      {nexus && <NexusCanvas active etiquettes={etiquettes}/>}
    </div>
    {/* display:contents n'ajoute aucun contexte d'empilement. FrostDendrites garde son canvas
        et redescend lui-même sous les fiches après le gel : aucune nouvelle croissance. */}
    <div className={`couches-effets${cache?' est-cachee':''}`} aria-hidden="true">
      {glace && <FrostDendrites freezing={gelVisible} ice/>}
      {glace && <FrostCursorWake active/>}
      {nexus && <div className={`nexus-portal-overlay is-open ${ouvertureNexus?'is-activating':''}`}/>}
      {glace && <div className={`kaguya-frost-overlay is-frozen ${gelVisible?'is-freezing':''}`}>
        <div className="frost-shockwave-ring"/>
        <div className="frost-icicles-top"/>
        <div className="frost-corner frost-tl"/>
        <div className="frost-corner frost-tr"/>
        <div className="frost-corner frost-bl"/>
        <div className="frost-corner frost-br"/>
        <CristauxDeGlace/>
      </div>}
    </div>
    </>
  );
}
