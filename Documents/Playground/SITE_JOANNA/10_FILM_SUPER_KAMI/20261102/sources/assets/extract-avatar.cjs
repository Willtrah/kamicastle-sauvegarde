// Extrait le dessin SVG exact du composant de production, sans lancer le site.
// Aucun accès réseau, aucun rendu de courrier, aucun effet React n'est exécuté.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const repo = 'C:/Users/jawad/Documents/Playground/kami-candidatures-20261031/kamicastle-site-main/source';
const projectRequire = createRequire(path.join(repo, 'package.json'));
const esbuild = projectRequire('esbuild');
const React = projectRequire('react');
const { renderToStaticMarkup } = projectRequire('react-dom/server');
const code = fs.readFileSync(path.join(repo, 'client/src/studio/SuperKamiAvatar.tsx'), 'utf8');
const svgJsx = code.slice(code.indexOf('<svg className="sk-portrait"'), code.indexOf('</svg>') + 6);
for (const evolue of [false, true]) {
  const body = `const identifiant='sk-film'; const evolue=${evolue}; const compact=false, chatouille=false, actif=false; const regard={x:0,y:0}; const dx='0',dy='0'; const dessin=(${svgJsx}); return dessin;`;
  const compiled = esbuild.transformSync(body, { loader:'tsx', jsxFactory:'React.createElement', jsxFragment:'React.Fragment', target:'es2022' }).code;
  const element = new Function('React',compiled)(React);
  let svg = renderToStaticMarkup(element);
  svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" ');
  const styles = `<style>.sk-bouche{opacity:0}.sk-lunettes{opacity:${evolue?1:0}}.sk-yeux{opacity:${evolue?0:1}}.sk-etincelles{opacity:.7}</style>`;
  svg = svg.replace('<defs>', styles+'<defs>');
  fs.writeFileSync(path.join(__dirname, evolue ? 'super-kami.svg' : 'kami.svg'), svg, 'utf8');
}
console.log('Deux états SVG fidèles au composant écrits.');
