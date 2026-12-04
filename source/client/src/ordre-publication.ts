/** Une collecte récente ne rend pas une ancienne publication nouvelle. */
export function ordrePublication(a: { id: string; datePublication?: string | null; dateCollecte: string }, b: { id: string; datePublication?: string | null; dateCollecte: string }): number {
  const date = (o: typeof a) => { const p = Date.parse(o.datePublication ?? ''); return Number.isFinite(p) ? p : (Date.parse(o.dateCollecte) || 0); };
  return date(b) - date(a) || a.id.localeCompare(b.id);
}
