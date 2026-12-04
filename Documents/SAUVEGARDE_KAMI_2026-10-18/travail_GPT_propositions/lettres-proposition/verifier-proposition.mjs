import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const app = 'C:/Users/jawad/Documents/joanna-albert-site';
const require = createRequire(`${app}/package.json`);
const ts = require('typescript');
const yaml = require('yaml');
const root = import.meta.dirname;
const source = fs.readFileSync(path.join(root, 'shared/lettres.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`;
const moteur = await import(moduleUrl);
const sourceBrouillons = fs.readFileSync(path.join(root, 'shared/lettres-brouillons.ts'), 'utf8');
const jsBrouillons = ts.transpileModule(sourceBrouillons, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace("'./lettres'", JSON.stringify(moduleUrl));
const brouillons = await import(`data:text/javascript;base64,${Buffer.from(jsBrouillons).toString('base64')}`);
const profil = yaml.parse(fs.readFileSync(`${app}/profil/joanna_profil.yaml`, 'utf8'));
const offres = JSON.parse(fs.readFileSync(`${app}/client/public/data/offres.json`, 'utf8')).offres;
const mesures = [];
for (const specialite of ['cut_out_2d', 'layout_posing', 'video_mapping']) {
  for (const ton of moteur.TONS_LETTRE) {
    const offre = { ...offres[0], titre:'[EXEMPLE] Animatrice 2D', entreprise:'Studio Exemple', description:'Animation ToonBoom Harmony. Acting et lip-sync.', analyse:{ specialitePrincipale:specialite, specialites:[specialite], pointsForts:['Je maîtrise Resolume et MadMapper depuis 15 ans.'] } };
    const proposition = moteur.construireLettre(offre, profil, ton);
    const mots = moteur.compterMots(proposition.texte);
    assert(mots >= 65 && mots <= 110, `${specialite}/${ton}: ${mots}`);
    assert(!/\bnous\b|agréer|Madame|Monsieur|Resolume|MadMapper/.test(proposition.texte));
    mesures.push({specialite,ton,mots,texte:proposition.texte});
  }
}
let max = 0;
for (const offre of offres) {
  for (const specialite of ['cut_out_2d', 'layout_posing', 'video_mapping']) {
    for (const ton of moteur.TONS_LETTRE) {
      const proposition = moteur.construireLettre({...offre,analyse:{specialitePrincipale:specialite,specialites:[specialite]}},profil,ton);
      max=Math.max(max,moteur.compterMots(proposition.texte));
      assert(moteur.compterMots(proposition.texte)<=110);
    }
  }
}
const valeurs = new Map();
const stockage={getItem:cle=>valeurs.get(cle)??null,setItem:(cle,valeur)=>valeurs.set(cle,valeur)};
assert(brouillons.enregistrerBrouillon(stockage,'A','Mon texte.','naturel'));
assert(brouillons.enregistrerBrouillon(stockage,'B','Un autre texte.','direct'));
assert(brouillons.enregistrerBrouillon(stockage,'A','','creatif'));
assert.equal(brouillons.lireBrouillon(stockage,'A').texte,'');
assert.equal(brouillons.lireBrouillon(stockage,'B').texte,'Un autre texte.');
assert.equal(brouillons.enregistrerBrouillon(null,'A','Texte','direct'),false);
fs.writeFileSync(path.join(root, 'VERIFICATION.json'), JSON.stringify({ controles:'Moteur réel transpilé, profil YAML actuel, aucune écriture dans l’application', offres:offres.length, combinaisons:offres.length*9, motsMaximum:max, mesures },null,2));
console.log(JSON.stringify({offres:offres.length,combinaisons:offres.length*9,motsMaximum:max,exemples:mesures.map(({specialite,ton,mots})=>({specialite,ton,mots})),brouillons:'OK'},null,2));
