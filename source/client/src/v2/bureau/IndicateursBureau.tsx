import './bureau.css';

/**
 * Bureau, cinquième ambiance : trois indicateurs réels, pas un de plus (revue Codex).
 * Annonces disponibles, nouvelles depuis la dernière visite, sélection gardée.
 * Aucun chiffre décoratif, aucun score moyen inventé.
 */
export function IndicateursBureau({ total, nouvelles, selection }: { total: number; nouvelles: number; selection: number }) {
  const ligne = (n: number, libelle: string, detail: string) => (
    <li><b>{n.toLocaleString('fr-FR')}</b><span>{libelle}</span><small>{detail}</small></li>
  );
  return (
    <ul className="bureau-indicateurs" aria-label="Indicateurs du jour">
      {ligne(total, 'Annonces disponibles', 'France et Europe, après tri')}
      {ligne(nouvelles, nouvelles > 1 ? 'Nouvelles' : 'Nouvelle', 'depuis ta dernière visite')}
      {ligne(selection, 'Ma sélection', selection > 1 ? 'annonces gardées' : 'annonce gardée')}
    </ul>
  );
}
