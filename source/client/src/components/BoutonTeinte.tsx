import { TEINTES_NEXUS, teinteSuivante, type TeinteNexus } from '../nexus';
import './bouton-teinte.css';

/**
 * Le bouton-pastille de la teinte du Nexus : un point rouge braise ou bleu électrique et son nom.
 * Un appui passe à l'autre teinte pour ce visiteur (gardée dans son navigateur, voir `ecrireTeinteVisiteur`).
 * Il reste là même quand le Nexus est éteint, pour choisir sa teinte à l'avance.
 * `barre` : barre du haut du site, habit du bouton de son ; `studio` : en-tête de Kami Studio ; `holo` : hologramme.
 * Dans la barre et le studio, un petit écran ne garde que le point, le nom passe en infobulle.
 */
export function BoutonTeinte({ teinte, onTeinte, variante }: {
  teinte: TeinteNexus;
  onTeinte: (t: TeinteNexus) => void;
  variante: 'barre' | 'studio' | 'holo';
}) {
  const choix = TEINTES_NEXUS.find(t => t.id === teinte);
  const habit = variante === 'barre' ? 'studio-sound' : variante === 'studio' ? 'mode' : 'holo-teinte-choix';
  return (
    <button
      type="button"
      className={`${habit} teinte-pastille teinte-${variante}`}
      aria-pressed={teinte === 'bleu'}
      aria-label={`Teinte du Nexus : ${teinte}`}
      onClick={() => onTeinte(teinteSuivante(teinte))}
    >
      <i className="teinte-point" aria-hidden="true" style={{ background: choix?.puces[0] }} />
      <span className="teinte-etiquette" aria-hidden="true">{choix?.nom ?? 'Nexus'}</span>
    </button>
  );
}
