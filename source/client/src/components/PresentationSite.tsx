export type Presentation = 'lecture' | 'studio' | 'immersif';
export function lirePresentation(): Presentation {
  try { const v = localStorage.getItem('kami-presentation-v2'); if (v === 'studio' || v === 'lecture') return v; } catch { /* préférence en mémoire */ }
  return 'immersif';
}
/** Les trois présentations partagent les annonces et les corrections courantes.
 * Ne pas servir un ancien build avec des données ou des API devenues obsolètes. */
export function PresentationSite({ value, onChange }: { value: Presentation; onChange: (v: Presentation) => void }) {
  return <label className="presentation-site">Présentation
    <select value={value} onChange={e => { const v=e.target.value; if(v.startsWith("historique-")){location.assign(v+".html");return;} onChange(v as Presentation); }}>
      <option value="immersif">Actuelle · Immersion</option>
      <option value="historique-20261018">Archive · Cosmos du 18 octobre</option>
      <option value="historique-20261025">Archive · Cosmos du 25 octobre</option>
      <option value="lecture">Lecture simplifiée · option</option>
      <option value="studio">Studio · présentation sobre</option>

    </select>
    <small>Version actuelle, archives datées et vues sobres</small>
  </label>;
}

