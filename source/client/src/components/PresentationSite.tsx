export type Presentation = 'lecture' | 'studio' | 'immersif';
export function lirePresentation(): Presentation {
  try { const v = localStorage.getItem('kami-presentation-v2'); if (v === 'studio' || v === 'lecture') return v; } catch { /* préférence en mémoire */ }
  return 'immersif';
}
/** Les trois présentations partagent les annonces et les corrections courantes.
 * Ne pas servir un ancien build avec des données ou des API devenues obsolètes. */
export function PresentationSite({ value, onChange }: { value: Presentation; onChange: (v: Presentation) => void }) {
  return <label className="presentation-site">Présentation
    <select value={value} onChange={e => onChange(e.target.value as Presentation)}>
      <option value="immersif">Actuelle · Immersion</option>
      <option value="lecture">Lecture simplifiée · option</option>
      <option value="studio">Studio · présentation sobre</option>

    </select>
    <small>Les mêmes annonces · présentations alternatives</small>
  </label>;
}

