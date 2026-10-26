export type Presentation = 'lecture' | 'studio' | 'immersif';
export function lirePresentation(): Presentation {
  try { const v = localStorage.getItem('kami-presentation-v1'); if (v === 'studio' || v === 'immersif') return v; } catch { /* préférence en mémoire */ }
  return 'lecture';
}
/** Les trois présentations partagent les annonces et les corrections courantes.
 * Ne pas servir un ancien build avec des données ou des API devenues obsolètes. */
export function PresentationSite({ value, onChange }: { value: Presentation; onChange: (v: Presentation) => void }) {
  return <label className="presentation-site">Version d’affichage
    <select value={value} onChange={e => onChange(e.target.value as Presentation)}>
      <option value="lecture">Essentiel · lecture simple</option>
      <option value="studio">Studio · atelier classique</option>
      <option value="immersif">Immersion · version animée</option>
    </select>
    <small>Les mêmes annonces dans chaque version</small>
  </label>;
}
