/** Signes dessinés pour le studio : contours de papier, pivots et repères de layout. */
export function SigneStudio({ type, className = '' }: { type: 'papier' | 'cadre' | 'projection' | 'feuille' | 'pantin' | 'etoile' | 'cle' | 'son' | 'ambiance'; className?: string }) {
  return <svg className={`signe-studio ${className}`} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'papier' && <><path d="m8 24 13-14 4 12 15-5-13 19-6-9Z"/><path d="m8 24 17-2-4 5 6 9M21 10v17"/><circle cx="25" cy="22" r="2.4" fill="currentColor" stroke="none"/></>}
    {type === 'cadre' && <><path d="M8 17V9h8m16 0h8v8m0 15v8h-8m-16 0H8v-8M16 24h16m-8-8v16"/><rect x="13" y="14" width="22" height="20" rx="1"/></>}
    {type === 'projection' && <><path d="m17 19 22-9v28l-22-9ZM9 18h8v13H9zM8 38h14m-7-7v7M25 16v17M32 13v23"/><circle cx="13" cy="24" r="1.5" fill="currentColor"/></>}
    {type === 'feuille' && <><path d="M12 39C25 27 26 18 36 8c2 16-1 31-19 25M17 33c-8-1-11-10-9-17 10 0 16 5 15 13M16 23l3 7m9-12 1 7 6-1"/></>}
    {type === 'pantin' && <><circle cx="24" cy="10" r="5"/><path d="m24 15-2 14 11 11m-11-11-9 11m10-20-12-5m12 5 13-4"/><circle cx="22" cy="29" r="2" fill="currentColor"/><circle cx="23" cy="20" r="2" fill="currentColor"/></>}
    {type === 'etoile' && <><path d="m24 5 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z"/><circle cx="24" cy="24" r="4"/><path d="m10 10 4 4m20 20 4 4m0-28-4 4M14 34l-4 4"/></>}
    {type === 'cle' && <><circle cx="17" cy="18" r="9"/><path d="m24 25 15 15m-9-9 5-5m0 10 5-5"/><circle cx="15" cy="16" r="2"/></>}
    {type === 'son' && <><path d="M10 19h8l10-8v26l-10-8h-8Z"/><path d="M34 18c3 3 3 9 0 12m5-17c6 6 6 16 0 22"/></>}
    {type === 'ambiance' && <><path d="M12 10v28m12-28v28m12-28v28M7 17h10m2 14h10m2-12h10"/><circle cx="12" cy="17" r="3" fill="var(--sheet)"/><circle cx="24" cy="31" r="3" fill="var(--sheet)"/><circle cx="36" cy="19" r="3" fill="var(--sheet)"/></>}
  </svg>;
}
