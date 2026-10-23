import { analyserOffre } from './scoring/score';
import { CODES_EUROPE } from './scoring/vocabulaire';
import { dedoublonner,memeOffre } from '../shared/offres';
import { offresFichierSchema,sourcesFichierSchema,type OffresFichier } from '../shared/types';
import type { Profil } from '../shared/profil';
import { sourcesInitiales } from './sources';
import type { Connecteur,ContexteCollecte } from './connectors/types';
export async function collecter(connecteurs:Connecteur[],ctx:ContexteCollecte,profil:Profil,precedent:OffresFichier){
  if(precedent.origine!=='reelle')throw new Error('Le fichier EXEMPLE ne peut pas devenir une collecte réelle.');
  const sources=sourcesInitiales.map(s=>({...s,prerequis:[...s.prerequis]}));
  const anciennes=offresFichierSchema.parse(precedent).offres;
  const nouvelles=[];
  for(const c of connecteurs){
    const reference=sources.find(s=>s.id===c.id);
    try{
      const resultat=await c.collecter(ctx);
      const valides=dedoublonner(resultat.offres.filter(o=>{
        if(o.origine!=='reelle')throw new Error('Origine non réelle dans un connecteur');
        const a=analyserOffre(o,profil);
        const frais=!o.datePublication || Date.parse(ctx.maintenant)-Date.parse(o.datePublication)<=profil.score.age_max_offre_jours*86400000;
        return a.specialites.length>0&&frais&&(!o.lieu.codePays||CODES_EUROPE.has(o.lieu.codePays));
      }));
      for(const o of valides){const existante=anciennes.find(a=>memeOffre(a,o));nouvelles.push(existante?{...o,id:existante.id,dateCollecte:existante.dateCollecte}:o);}
      const etat={...resultat.etat,nbOffres:valides.length};
      if(reference)Object.assign(reference,etat);else sources.push(etat);
    }catch{
      const erreur={...(reference??{id:c.id,nom:c.id,acces:'flux_ats' as const,couverture:'À vérifier',prerequis:[]}),statut:'erreur' as const,derniereVerification:ctx.maintenant,nbOffres:0,message:'Lecture ou validation en échec. Données précédentes conservées. Aucun détail sensible enregistré.'};
      if(reference)Object.assign(reference,erreur);else sources.push(erreur);
    }
  }
  // Pas de suppression des offres absentes d'une première page, d'un flux en erreur ou non configuré.
  const offres=dedoublonner([...nouvelles,...anciennes]);
  return{offres:offresFichierSchema.parse({version:1,origine:'reelle',genereLe:ctx.maintenant,offres}),sources:sourcesFichierSchema.parse({version:1,origine:'reelle',genereLe:ctx.maintenant,sources})};
}
