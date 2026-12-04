import type { Offre, SourceEtat } from '../../shared/types';
export type RequeteJson = (url:string, init?:RequestInit)=>Promise<unknown>;
export interface ContexteCollecte { maintenant:string; requete:RequeteJson; secrets:Record<string,string|undefined>; }
export interface ResultatSource { offres:Offre[]; etat:SourceEtat; }
export interface Connecteur { id:string; collecter(ctx:ContexteCollecte):Promise<ResultatSource>; }
