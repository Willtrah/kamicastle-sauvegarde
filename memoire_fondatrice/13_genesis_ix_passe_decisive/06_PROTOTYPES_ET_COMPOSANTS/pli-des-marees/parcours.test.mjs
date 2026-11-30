// Vérifie le JavaScript de la page autonome avec un DOM de test, sans navigateur.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CLE_PLI } from './passerelle.mjs';

const dossier = fileURLToPath(new URL('.', import.meta.url));
const python = process.env.PYTHON || 'python3';
const html = execFileSync(python, ['-B','-c','from exporter import assembler; print(assembler())'], {cwd: dossier, encoding:'utf8'});
const programme = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];

class Element {
  constructor() {
    this.ecouteurs = new Map();
    this.enfants = [];
    this.attributs = new Map();
  }
  addEventListener(nom, f) { this.ecouteurs.set(nom, f); }
  setAttribute(nom, valeur) { this.attributs.set(nom, valeur); }
  replaceChildren() { this.enfants = []; }
  append(...enfants) { this.enfants.push(...enfants); }
  focus() { this.aLeFocus = true; }
  async emettre(nom, ev = {}) { return this.ecouteurs.get(nom)?.(ev); }
}

function ouvrir({stock = new Map(), calme = true, refuse = false} = {}) {
  const elements = new Map();
  for (const balise of html.matchAll(/<[^<>]+\bid="([^"]+)"[^<>]*>/g)) {
    const e = new Element();
    e.value = balise[0].match(/\bvalue="([^"]+)"/)?.[1];
    e.hidden = /\bhidden\b/.test(balise[0]);
    elements.set(balise[1], e);
  }
  const document = Object.assign(new Element(), {
    getElementById: id => elements.get(id),
    createElementNS: () => new Element()
  });
  const fenetre = new Element();
  const localStorage = {
    getItem(k) { if (refuse) throw Error('stockage refusé'); return stock.get(k) ?? null; },
    setItem(k, v) { if (refuse) throw Error('stockage refusé'); stock.set(k, v); },
    removeItem(k) { if (refuse) throw Error('stockage refusé'); stock.delete(k); }
  };
  const mouvement = Object.assign(new Element(), {matches: calme});
  const horloge = new Map();
  let sequence = 0;
  vm.runInNewContext(programme, {
    document, window:fenetre, localStorage, navigator:{locks:{request: async (_, f) => f()}},
    matchMedia:() => mouvement, performance:{now:() => 100},
    requestAnimationFrame: f => { horloge.set(++sequence, f); return sequence; },
    cancelAnimationFrame: n => horloge.delete(n)
  });
  return {
    el: id => elements.get(id), stock, horloge,
    async cliquer(id) {
      const e = elements.get(id);
      assert.ok(!e.hidden && !e.disabled, 'Commande disponible : ' + id);
      await e.emettre('click');
    },
    notifier: async () => fenetre.emettre('storage', {key:CLE_PLI, storageArea:localStorage})
  };
}

async function gagner(jeu) {
  await jeu.cliquer('dk'); await jeu.cliquer('adopter'); await jeu.cliquer('vol');
  assert.match(jeu.el('etat').textContent, /Porte atteinte/);
  assert.equal(jeu.el('tablier').enfants.length, 10);
}
test('le parcours autonome mène au château, se conserve, se recharge et se retire dans un autre onglet', async () => {
  const jeu = ouvrir();
  await jeu.cliquer('vol');
  assert.match(jeu.el('etat').textContent, /près de Dark Kami/);
  await gagner(jeu);
  for (let i = 0; i < 5; i++) await jeu.cliquer('avancer');
  assert.match(jeu.el('position').textContent, /arrivée/);
  await jeu.cliquer('revenir');
  assert.match(jeu.el('position').textContent, /au château/);
  assert.equal(jeu.stock.size, 0);
  await jeu.cliquer('garder');
  const autre = ouvrir({stock:jeu.stock});
  assert.equal(autre.el('marche').hidden, false);
  assert.match(autre.el('etat').textContent, /de nouveau ouverte/);
  await autre.cliquer('oublier');
  await jeu.notifier();
  assert.equal(jeu.el('marche').hidden, true);
});
test('un futur format est préservé et un stockage refusé autorise le jeu et l’oubli de séance', async () => {
  const stock = new Map([[CLE_PLI, '{"version":99}']]);
  const futur = ouvrir({stock});
  await gagner(futur);
  assert.equal(futur.el('garder').hidden, true);
  assert.equal(stock.get(CLE_PLI), '{"version":99}');
  const prive = ouvrir({refuse:true});
  await gagner(prive); await prive.cliquer('garder');
  assert.match(prive.el('memo').textContent, /inaccessible/);
  await prive.cliquer('oublier');
  assert.equal(prive.el('marche').hidden, true);
});
test('rappeler un vol en cours arrête son animation sans créer de passerelle', async () => {
  const jeu = ouvrir({calme:false});
  await jeu.cliquer('vol');
  assert.equal(jeu.horloge.size, 1);
  await jeu.cliquer('halte');
  assert.equal(jeu.horloge.size, 0);
  assert.match(jeu.el('etat').textContent, /rappelée/);
  assert.equal(jeu.el('marche').hidden, true);
});
