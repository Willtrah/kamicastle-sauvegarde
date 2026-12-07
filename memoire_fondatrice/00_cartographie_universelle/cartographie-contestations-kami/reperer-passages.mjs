#!/usr/bin/env node
// Repère les passages à vérifier ; ne résume pas et ne décide pas qui parle.
// Usage : node reperer-passages.mjs claude|general|document < fichier
// Aucun texte source ne ressort. Ne pas traiter des exports hors périmètre.
import { readFileSync } from "node:fs";
function indexKAMI(input, format) {
  const motifs = {
    immersion: /\bimmers|plein[\s-]écran|étoiles filantes/iu,
    design: /\brefonte|design|déco|washi|éclairage/iu,
    atelier: /atelier|posing|timing|dessin/iu,
    catalogue: /catalogue|offres|candidatur/iu,
    astra: /\bastra\b|passeur/iu,
    sauvegarde: /github|passation|reprise|quota/iu
  };
  const signal = /pas|non|mais|contraire|priorit|je veux|corrig|au lieu|plutôt|dois|faut/iu;
  const found=[]; const lines=input.split(/\r?\n/);
  const mark=(value,line,date,indirect)=> {
    const tags=Object.keys(motifs).filter(k=>motifs[k].test(value));
    if(tags.length) found.push({ligne:line,date,themes:tags,correctionPossible:signal.test(value),citationRapporteePossible:indirect});
  };
  if(format==="claude") for(let i=0;i<lines.length;i++){
    let j; try{j=JSON.parse(lines[i]);}catch{continue;}
    if(j.type!=="user"||j.message?.role!=="user"||j.isMeta||j.isSidechain)continue;
    const c=j.message.content;const t=typeof c==="string"?c:(Array.isArray(c)?c.filter(x=>x.type==="text").map(x=>x.text).join("\n"):"");
    if(t)mark(t,i+1,j.timestamp||null,/<pasted_content|de la part de|conversation log/i.test(t));
  } else if(format==="general") for(let i=0;i<lines.length;i++){
    const m=lines[i].match(/^--- \[VOUS\] \(([^)]*)\)/);if(!m)continue;
    let j=i+1;while(j<lines.length&&!/^--- \[/.test(lines[j]))j++;
    const t=lines.slice(i+1,j).join("\n");mark(t,i+1,m[1],/<pasted_content|de la part de|conversation log|^>|^#{1,3}\s/im.test(t));i=j-1;
  } else if(format==="document"){
    for(let i=0;i<lines.length;i++) if(lines[i].trim())mark(lines[i],i+1,null,true);
  } else throw new Error("Format inconnu : claude, general ou document");
  return {format,lignes:lines.length,passages:found};
}
console.log(JSON.stringify(indexKAMI(readFileSync(0,"utf8"),process.argv[2]),null,2));
