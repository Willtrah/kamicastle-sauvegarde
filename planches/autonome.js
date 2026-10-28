// Fabrique des copies autonomes (polices OFL incluses en base64) pour le dossier partagé.
const fs=require('fs'),path=require('path');
const F=path.join(__dirname,'typo/fonts');
const pages=[['v2-claude/peint.html','autonome/plateau-peint.html'],['pose-cle/index.html','autonome/pose-cle.html'],['v2-claude/index.html','autonome/plateau-multiplane.html']];
fs.mkdirSync(path.join(__dirname,'autonome'),{recursive:true});
for(const [src,dst] of pages){let s=fs.readFileSync(path.join(__dirname,src),'utf8');
 s=s.replace(/url\(\.\.\/typo\/fonts\/([^)]+)\)/g,(m,f)=>'url(data:font/ttf;base64,'+fs.readFileSync(path.join(F,f)).toString('base64')+')');
 fs.writeFileSync(path.join(__dirname,dst),s);console.log(dst,s.length)}
fs.writeFileSync(path.join(__dirname,'autonome/LISEZMOI.txt'),'Copies autonomes des planches : les polices Dela Gothic One, Bricolage Grotesque et Atkinson Hyperlegible Next (SIL Open Font License 1.1, Google Fonts) sont incluses dans chaque fichier pour un affichage fidèle hors du dépôt.\n');
