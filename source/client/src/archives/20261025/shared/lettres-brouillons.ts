import { TONS_LETTRE, type TonLettre } from './lettres';

export interface BrouillonLettre { version: 1; texte: string; ton: TonLettre; modifieLe: string }
export interface StockageBrouillons { getItem(cle: string): string | null; setItem(cle: string, valeur: string): void }
export const cleBrouillon = (offreId: string): string => `kami-lettre-v1:${encodeURIComponent(offreId)}`;

/** Un enregistrement par offre : modifier une lettre ne réécrit jamais les autres. */
export function lireBrouillon(stockage: StockageBrouillons | null, offreId: string): BrouillonLettre | null {
  if (!stockage) return null;
  try {
    const brut = stockage.getItem(cleBrouillon(offreId));
    if (!brut) return null;
    const valeur: unknown = JSON.parse(brut);
    if (!valeur || typeof valeur !== 'object' || !('version' in valeur) || valeur.version !== 1 ||
      !('texte' in valeur) || typeof valeur.texte !== 'string' || !('ton' in valeur) ||
      typeof valeur.ton !== 'string' || !TONS_LETTRE.some(ton => ton === valeur.ton) ||
      !('modifieLe' in valeur) || typeof valeur.modifieLe !== 'string') return null;
    return { version: 1, texte: valeur.texte, ton: valeur.ton as TonLettre, modifieLe: valeur.modifieLe };
  } catch { return null; }
}

export function enregistrerBrouillon(stockage: StockageBrouillons | null, offreId: string, texte: string, ton: TonLettre, date = new Date()): boolean {
  if (!stockage) return false;
  try {
    stockage.setItem(cleBrouillon(offreId), JSON.stringify({ version: 1, texte, ton, modifieLe: date.toISOString() } satisfies BrouillonLettre));
    return true;
  } catch { return false; }
}
