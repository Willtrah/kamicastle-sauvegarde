/** Outils de l'atelier, avec le même trait que la navigation.
 * Les intitulés des boutons portent le sens ; les dessins sont décoratifs. */
export function GlypheAtelier({ type }: { type: 'cutout' | 'layout' | 'mapping' | 'flore' | 'pantin' | 'pose' }) {
  return <svg className={`glyphe-atelier glyphe-atelier--${type}`} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'cutout' && <><path className="glyphe-piece-a" d="m9 7 12 2 3 17-16-2Z" fill="currentColor" fillOpacity=".07"/><path className="glyphe-piece-b" d="M12 12c5-5 10 3 5 6-5 3-8-1-5-6Z"/><circle cx="16" cy="16" r="1.8"/><path d="M6 4 4 10m21 13 3 5"/></>}
    {type === 'layout' && <><path d="M3 11V5h7m12 0h7v6M3 22v6h7m12 0h7v-6M7 22 24 9"/><path className="glyphe-piece-b" d="m9 18 9 2-1-9m4-3 3 1-1 3"/><circle className="glyphe-piece-a" cx="12" cy="13" r="2"/></>}
    {type === 'mapping' && <><path className="glyphe-piece-a" d="m8 12 20-8v24L8 20Z" fill="currentColor" fillOpacity=".06"/><rect x="3" y="12" width="7" height="8" rx="1"/><path className="glyphe-piece-b" d="m10 16 18-7m-18 7 18 7M6 20v6m-3 0h6"/><circle cx="6.5" cy="16" r="1.2"/></>}
    {type === 'flore' && <><path className="glyphe-piece-a" d="M16 28c-2-8 0-15 5-23M16 22C5 22 6 12 6 12c9 0 10 7 10 10Zm1-9C29 14 27 5 27 5c-7 0-10 5-10 8Z"/><path className="glyphe-piece-b" d="m11 17 4 4m7-12-5 4"/></>}
    {type === 'pantin' && <><circle className="glyphe-piece-a" cx="17" cy="6" r="3"/><path className="glyphe-piece-b" d="m14 11 6 1-2 10-7-1Zm-1 3-7 4-3-5m16 1 7-4 3 3M13 22l-3 6m7-6 4 6"/><circle cx="15" cy="21" r="1.5"/><circle cx="15" cy="13" r="1.5"/></>}
    {type === 'pose' && <><path className="glyphe-piece-a" d="M6 11C11 1 28 5 27 17S8 31 5 21C2 13 7 8 13 6"/><path className="glyphe-piece-b" d="m10 16 4 4 9-10"/><circle cx="27" cy="5" r="1" fill="currentColor"/></>}
  </svg>;
}
