// Prototype pur du Fil de carrière, non intégré. Données fictives, aucune I/O.
// Ne couvre pas la validation Zod de production, la persistance, la provenance complète,
// les permissions ni la concurrence inter-onglets. Révision locale seulement.
export function creerSession(brief,id,maintenant) {
  if (!brief || brief.version!==1 || ![brief.id,brief.offreId,brief.titre,brief.objectif,id].every(x=>typeof x==="string"&&x.trim()) || !["table","pose-cle"].includes(brief.outil) || !Array.isArray(brief.etapes)||!brief.etapes.length||brief.etapes.length>24||brief.etapes.some(e=>!e||typeof e.id!=="string"||!e.id.trim()||typeof e.libelle!=="string"||!e.libelle.trim())||new Set(brief.etapes.map(e=>e.id)).size!==brief.etapes.length) throw Error("brief invalide");
  const copie={version:1,id:brief.id,offreId:brief.offreId,titre:brief.titre,objectif:brief.objectif,outil:brief.outil,etapes:brief.etapes.map(e=>({id:e.id,libelle:e.libelle}))};
  return {version:1,id,brief:copie,etat:"brouillon",revision:0,etapesCochees:[],projetRef:null,modifieLe:maintenant};
}

export function transition(s,a,maintenant) {
  if(!a||a.revision!==s.revision)throw Error("revision obsolete");
  if(s.etat==="archive")throw Error("session archivee");
  let next={...s,revision:s.revision+1,modifieLe:maintenant};
  switch(a.type){
    case "commencer": if(s.etat!=="brouillon")throw Error("transition invalide");next.etat="en_cours";break;
    case "associer": if(typeof a.projetRef!=="string"||!a.projetRef.trim()||a.projetRef.length>128||!/^[a-zA-Z0-9_-]+$/.test(a.projetRef))throw Error("reference opaque requise");next.projetRef=a.projetRef;break;
    case "cocher": if(s.etat!=="en_cours"||typeof a.coche!=="boolean"||!s.brief.etapes.some(e=>e.id===a.etapeId))throw Error("etape invalide");next.etapesCochees=s.brief.etapes.map(e=>e.id).filter(id=>id===a.etapeId?a.coche:s.etapesCochees.includes(id));break;
    case "terminer":if(s.etat!=="en_cours"||!s.brief.etapes.every(e=>s.etapesCochees.includes(e.id)))throw Error("brief incomplet");next.etat="termine";break;
    case "rouvrir":if(s.etat!=="termine")throw Error("transition invalide");next.etat="en_cours";break;
    case "archiver":next.etat="archive";break;
    default:throw Error("action inconnue");
  }
  return next;
}

export function verifierPrototype(){
 const b={version:1,id:"brief-fictif-1",offreId:"offre-fictive-1",titre:"Exercice fictif : silhouette",objectif:"Lire trois poses",outil:"table",etapes:[{id:"a",libelle:"Anticipation"},{id:"b",libelle:"Action"}]};
 const t="2026-12-02T00:00:00Z";const s=creerSession(b,"session-test",t);let ok=0;
 const assert=(cond)=>{if(!cond)throw Error("assertion");ok++};
 const refuse=(f)=>{let threw=false;try{f()}catch{threw=true}assert(threw)};
 b.etapes[0].libelle="modifie";assert(s.brief.etapes[0].libelle==="Anticipation");
 let x=transition(s,{type:"commencer",revision:0},t);assert(x.etat==="en_cours"&&s.etat==="brouillon");
 refuse(()=>transition(x,{type:"cocher",revision:0,etapeId:"a",coche:true},t));
 refuse(()=>transition(x,{type:"terminer",revision:1},t));
 refuse(()=>transition(x,{type:"cocher",revision:1,etapeId:"inconnue",coche:true},t));
 refuse(()=>transition(x,{type:"associer",revision:1,projetRef:"../../secret"},t));
 x=transition(x,{type:"associer",revision:1,projetRef:"projet_1"},t);assert(x.projetRef==="projet_1");
 x=transition(x,{type:"cocher",revision:2,etapeId:"a",coche:true},t);
 x=transition(x,{type:"cocher",revision:3,etapeId:"b",coche:true},t);
 x=transition(x,{type:"terminer",revision:4},t);assert(x.etat==="termine"&&x.revision===5);
 x=transition(x,{type:"archiver",revision:5},t);refuse(()=>transition(x,{type:"rouvrir",revision:6},t));
 return ok;
}
