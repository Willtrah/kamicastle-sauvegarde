import { z } from 'zod';
import type { Connecteur } from './types';
import { normaliserSource,textePublic } from './normaliser-offre';
import { urlPubliqueSchema } from '../../shared/types';
export const studioSchema=z.object({nom:z.string().min(1),ats:z.enum(['lever','greenhouse']),slug:z.string().regex(/^[a-z0-9_-]+$/i),region:z.enum(['global','eu']).default('global'),urlCarriereOfficielle:urlPubliqueSchema,verificationManuelleLe:z.iso.date(),codePays:z.string().length(2)});
export type Studio=z.infer<typeof studioSchema>;
const lever=z.object({id:z.string(),text:z.string(),hostedUrl:urlPubliqueSchema,categories:z.object({location:z.string().optional(),commitment:z.string().optional()}).optional(),descriptionPlain:z.string().optional(),additionalPlain:z.string().optional(),lists:z.array(z.object({text:z.string(),content:z.string()})).optional(),workplaceType:z.string().optional()});
const greenhouse=z.object({id:z.number(),title:z.string(),absolute_url:urlPubliqueSchema,content:z.string(),location:z.object({name:z.string()}),updated_at:z.string().optional()});
export function connecteurStudio(studio:Studio):Connecteur {
  const s=studioSchema.parse(studio),id=`studio-${s.ats}-${s.slug}`;
  return{id,async collecter(ctx){
    const url=s.ats==='lever'?`https://${s.region==='eu'?'api.eu.lever.co':'api.lever.co'}/v0/postings/${s.slug}?mode=json&limit=100`:`https://boards-api.greenhouse.io/v1/boards/${s.slug}/jobs?content=true`;
    const brut=await ctx.requete(url);
    const offres=s.ats==='lever'?z.array(lever).parse(brut).map(a=>normaliserSource({id:a.id,sourceId:id,sourceNom:s.nom,titre:a.text,entreprise:s.nom,texte:[a.descriptionPlain,...(a.lists??[]).map(l=>`${l.text}\n${textePublic(l.content)}`),a.additionalPlain].filter(Boolean).join('\n'),url:a.hostedUrl,lieuTexte:a.categories?.location??'',teletravail:a.workplaceType==='remote'?'total':a.workplaceType==='hybrid'?'hybride':a.workplaceType==='on-site'?'sur_site':'inconnu',codePays:s.codePays,contactsNote:'Contenu public Lever uniquement ; date de publication non fournie.'},ctx.maintenant)):z.object({jobs:z.array(greenhouse)}).parse(brut).jobs.map(a=>normaliserSource({id:String(a.id),sourceId:id,sourceNom:s.nom,titre:a.title,entreprise:s.nom,texte:a.content,url:a.absolute_url,lieuTexte:a.location.name,codePays:s.codePays,contactsNote:'Contenu public Greenhouse. updated_at est une date de modification, pas une publication.'},ctx.maintenant));
    return{offres,etat:{id,nom:s.nom,acces:'flux_ats',couverture:'France et Europe selon les lieux publiés',statut:'ok',derniereVerification:ctx.maintenant,nbOffres:offres.length,message:s.ats==='lever'?'Flux public lu, limité à 100 résultats. Aucune soumission.':'Flux public lu. Aucune soumission.',prerequis:[]}};
  }};
}
