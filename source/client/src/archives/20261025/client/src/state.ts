import { z } from 'zod';
import { offreSchema, statutSchema, type Offre, type Statut } from '../../shared/types';
export const STORAGE_KEY = 'kami-archive-20261025-local-v1';
const schema = z.object({ version: z.literal(1), imports: z.array(offreSchema), statuts: z.record(z.string(), statutSchema), derniereVisite: z.string().nullable() });
export type EtatLocal = z.infer<typeof schema>;
export const etatVide = (): EtatLocal => ({ version: 1, imports: [], statuts: {}, derniereVisite: null });
export function lireEtat(storage: Pick<Storage, 'getItem'>): { etat: EtatLocal; erreur: string | null } {
  try { const raw = storage.getItem(STORAGE_KEY); if (!raw) return { etat: etatVide(), erreur: null };
    const etat = schema.parse(JSON.parse(raw)); if (etat.imports.some(o => o.origine !== 'import_manuel')) throw new Error('Origine invalide');
    return { etat, erreur: null };
  } catch { return { etat: etatVide(), erreur: 'Données locales illisibles ou stockage indisponible. Elles ont été conservées ; aucun remplacement automatique.' }; }
}
export function ecrireEtat(storage: Pick<Storage, 'setItem'>, etat: EtatLocal): void { storage.setItem(STORAGE_KEY, JSON.stringify(schema.parse(etat))); }
export function avecStatut(etat: EtatLocal, id: string, statut: Statut): EtatLocal { return { ...etat, statuts: { ...etat.statuts, [id]: statut } }; }
export function avecImport(etat: EtatLocal, offre: Offre): EtatLocal { return { ...etat, imports: [...etat.imports, offre] }; }
