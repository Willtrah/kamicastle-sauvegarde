import { offreSchema, type Offre, type Contact } from '../../shared/types';
import { detecterContrat,detecterLieu,detecterTeletravail,extraireContacts } from '../scoring/extraire';
import { decode } from 'html-entities';
export function textePublic(html:string):string {return decode(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<\/(?:p|div|li|h[1-6])>|<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,' ')).replace(/[ \t]+/g,' ').trim();}
export interface EntreeSource { id:string;sourceId:string;sourceNom:string;titre:string;entreprise:string;texte:string;url:string;lieuTexte:string;datePublication?:string|null;contacts?:Contact[];contrat?:Offre['contrat'];teletravail?:Offre['teletravail'];codePays?:string;contactsNote?:string; }
export function normaliserSource(e:EntreeSource, maintenant:string):Offre {
  const description=textePublic(e.texte), lieu=detecterLieu(e.lieuTexte);
  if(!lieu.codePays&&e.codePays)lieu.codePays=e.codePays;
  return offreSchema.parse({id:`${e.sourceId}-${e.id}`,origine:'reelle',titre:e.titre,entreprise:e.entreprise||'Entreprise non précisée',lieu,contrat:e.contrat??detecterContrat(description),teletravail:e.teletravail??detecterTeletravail(description),description,datePublication:e.datePublication??null,dateCollecte:maintenant,urlOrigine:e.url,sources:[{sourceId:e.sourceId,nom:e.sourceNom,url:e.url,vuLe:maintenant}],contacts:e.contacts??extraireContacts(description,e.url),contactsNote:e.contactsNote??'Contacts présents dans le contenu public uniquement.'});
}
