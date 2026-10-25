import type { ReactNode } from 'react';
import './modes.css';

export type VarianteMode = 'nexus' | 'glace' | 'eden' | 'clair' | 'holo' | 'neutre';

/**
 * Interrupteur de mode : toujours un titre et un état lisible « OFF » / « ON ».
 * Tous les modes démarrent sur OFF ; c'est la personne qui décide de les allumer.
 */
export function InterrupteurMode({ titre, etat, onChange, icone, detail, variante = 'neutre', compact = false, className = '' }: {
  titre: string; etat: boolean; onChange: () => void; icone?: ReactNode; detail?: string; variante?: VarianteMode; compact?: boolean; className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={etat}
      className={`mode-switch mode-${variante}${etat ? ' est-actif' : ''}${compact ? ' compact' : ''} ${className}`.trim()}
      onClick={onChange}
      title={detail ? `${titre} — ${detail}` : titre}
    >
      {icone && <span className="mode-switch-icone" aria-hidden="true">{icone}</span>}
      <span className="mode-switch-texte">
        <strong>{titre}</strong>
        {detail && !compact && <small>{detail}</small>}
      </span>
      <span className="mode-switch-etat">
        <span className="mode-switch-piste" aria-hidden="true"><i /></span>
        <b>{etat ? 'ON' : 'OFF'}</b>
      </span>
    </button>
  );
}
