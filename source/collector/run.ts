import { readFile,mkdir,copyFile,writeFile,rename,open,unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { z } from 'zod';
import { profilSchema } from '../shared/profil';
import { offresFichierSchema, type OffresFichier, type SourcesFichier } from '../shared/types';
import { sourcesInitiales } from './sources';
import { collecter } from './collecter';
import { franceTravail,adzuna } from './connectors/api';
import { connecteurStudio,studioSchema } from './connectors/studios';
import { creerRequete } from './connectors/http';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2);const autorises=['--dry-run','--live','--write-status','--write','--help'];
async function main(){
  if(args.some(a=>!autorises.includes(a))||(args.includes('--live')&&args.includes('--dry-run'))|| (args.includes('--write')&&!args.includes('--live')))throw new Error('Arguments incompatibles. Consulter npm run collect -- --help.');
  if(args.includes('--help')){console.log('Par défaut : lecture locale, aucun réseau ni écriture. --write-status prépare les états sans réseau. --live lit les API configurées ; --live --write écrit après sauvegarde. Aucun envoi de candidature.');return;}
  const profil=profilSchema.parse(parse(await readFile(path.join(root,'profil/joanna_profil.yaml'),'utf8')));
  const studioConfig=z.object({studios:z.array(studioSchema)}).parse(parse(await readFile(path.join(root,'collector/studios.yaml'),'utf8')));
  const fichier=path.join(root,'client/public/data/offres.json');
  const precedent=offresFichierSchema.parse(JSON.parse(await readFile(fichier,'utf8')));
  const maintenant=new Date().toISOString();const live=args.includes('--live');
  let resultat:{offres:OffresFichier;sources:SourcesFichier}={offres:precedent,sources:{version:1,origine:'reelle',genereLe:maintenant,sources:sourcesInitiales}};
  if(live){
    // Secrets chargés uniquement pour une future exécution --live ; jamais journalisés.
    try{process.loadEnvFile(path.join(root,'.env'));}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw new Error('Configuration .env illisible.');}
    resultat=await collecter([franceTravail,adzuna,...studioConfig.studios.map(connecteurStudio)],{maintenant,requete:creerRequete(),secrets:process.env},profil,precedent);
  }
  const ecriture=args.includes('--write-status')||args.includes('--write');
  if(ecriture){
    const lock=path.join(root,'collector/.cache/collect.lock');await mkdir(path.dirname(lock),{recursive:true});
    let handle;
    try{handle=await open(lock,'wx');}catch{throw new Error('Collecte déjà verrouillée. Inspecter le verrou avant de reprendre.');}
    try{
      const backup=path.join(root,'collector/.cache/backups',maintenant.replace(/[:.]/g,'-'));await mkdir(backup,{recursive:true});
      for(const nom of ['offres.json','sources_status.json']){
        const cible=path.join(root,'client/public/data',nom);await copyFile(cible,path.join(backup,nom));
      }
      const fichiers=live&&args.includes('--write')?[['offres.json',resultat.offres],['sources_status.json',resultat.sources]]:[['sources_status.json',resultat.sources]];
      for(const [nom,donnees] of fichiers){const cible=path.join(root,'client/public/data',nom as string),temp=`${cible}.tmp`;await writeFile(temp,JSON.stringify(donnees,null,2)+'\n');await rename(temp,cible);}
    }finally{await handle.close();await unlink(lock);}
  }
  console.log(JSON.stringify({mode:live?'lecture API configurées':'diagnostic local sans réseau',ecriture,offres:resultat.offres.offres.length,studiosConfigures:studioConfig.studios.length,sources:resultat.sources.sources.map(s=>({id:s.id,statut:s.statut,nbOffres:s.nbOffres})),collecteQuotidienneActive:false,candidaturesEnvoyees:0},null,2));
  if(resultat.sources.sources.some(s=>s.statut==='erreur'))process.exitCode=1;
}
main().catch(()=>{console.error('Collecte arrêtée : vérifier configuration, données et verrou local. Aucun détail sensible imprimé. Les sauvegardes sont dans collector/.cache/backups/.');process.exitCode=1;});
