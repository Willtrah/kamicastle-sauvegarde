import { DEPART, simuler, sonder } from './moteur-genesis-v.mjs';
import { CLE_PLI, creerFait, lireFait, profiler } from './passerelle.mjs';

const el = id => document.getElementById(id);
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const svg = 'http://www.w3.org/2000/svg';
let fait = null, profil = [], station = 0, conseil = null, volActif = null;
let image = 0, archivePresente = false, formatInconnu = false;

function dire(id, phrase) { el(id).textContent = phrase; }
function placer(point) {
  el('voyageur').setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
}
function cap() { return [Number(el('angle').value), Number(el('force').value)]; }
function actualiserCap() {
  const [angle, force] = cap();
  dire('oa', angle + '°'); dire('of', String(force));
  conseil = null; el('adopter').hidden = true;
  const points = simuler(angle, force).points;
  el('trajet').setAttribute('d', points.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' '));
}
function polygone(points, couleur) {
  const p = document.createElementNS(svg, 'polygon');
  p.setAttribute('points', points.map(v => v.x.toFixed(2) + ',' + v.y.toFixed(2)).join(' '));
  p.setAttribute('fill', couleur); p.setAttribute('stroke', '#725f4e'); p.setAttribute('stroke-width', '1.2');
  return p;
}
function dessinerPapier() {
  const tablier = el('tablier');
  tablier.replaceChildren();
  profil = fait ? profiler(simuler(fait.angle, fait.force).points) : [];
  const bords = profil.map((p, i) => {
    const a = profil[Math.max(0, i - 1)], b = profil[Math.min(profil.length - 1, i + 1)];
    const longueur = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = -(b.y - a.y) * 8 / longueur, ny = (b.x - a.x) * 8 / longueur;
    return [{ x: p.x - nx, y: p.y - ny }, { x: p.x + nx, y: p.y + ny }];
  });
  for (let i = 1; i < bords.length; i++) {
    const [a, b] = bords[i - 1], [c, d] = bords[i];
    tablier.append(polygone([a, c, b], i % 2 ? '#f1c794' : '#c5d6bd'), polygone([b, c, d], i % 2 ? '#c58f6c' : '#91b6a4'));
  }
  el('marche').hidden = !fait;
  positionner();
  boutons();
}
function positionner() {
  if (!profil.length) { placer(DEPART); return; }
  station = Math.max(0, Math.min(station, profil.length - 1));
  placer(profil[station]);
  const dernier = station === profil.length - 1;
  dire('position', dernier ? 'Tu es arrivée à la porte de la nouvelle aile.' :
    station === 0 ? 'Tu es au château. Cinq plis mènent à la nouvelle aile.' : 'Pli ' + station + ' sur 5. La porte se rapproche.');
}
function boutons() {
  const occupe = volActif !== null;
  for (const id of ['vol','angle','force','dk','pk','adopter']) el(id).disabled = occupe;
  el('halte').hidden = !occupe;
  el('avancer').disabled = occupe || station >= profil.length - 1;
  el('revenir').disabled = occupe || station === 0;
  el('garder').hidden = !fait || archivePresente || formatInconnu;
  el('oublier').hidden = !fait && !archivePresente && !formatInconnu;
}
function finir(vol) {
  volActif = null;
  if (vol.fin === 'porte') {
    fait ??= creerFait(simuler, vol.angle, vol.force);
    station = 0; dessinerPapier();
    dire('etat', 'Porte atteinte. Les cinq plis de ta passerelle relient les deux rives.');
    dire('parole', 'Planète Kami suit du doigt la courbe que tu viens de tracer. « Tu veux la parcourir ? »');
  } else {
    placer(vol.points.at(-1));
    dire('etat', 'Le vol se termine ' + ({'Dark Kami':'près de Dark Kami','Planète Kami':'près de Planète Kami',bord:'au bord de la carte',temps:'à la fin du temps de vol'}[vol.fin]) + '. Tu peux régler un autre cap.');
    dire('parole', 'Dark Kami lève les yeux vers le point d’arrivée. Il peut calculer un autre cap si tu le lui demandes.');
  }
  boutons();
}
function lancer() {
  if (volActif) return;
  const vol = simuler(...cap());
  volActif = vol; boutons(); placer(DEPART); dire('etat', 'La graine est en vol.');
  if (calme.matches) { finir(vol); return; }
  const origine = performance.now();
  function dessiner(temps) {
    const i = Math.min(vol.points.length - 1, Math.floor((temps - origine) * 0.15));
    placer(vol.points[Math.max(0, i)]);
    if (i >= vol.points.length - 1) finir(vol);
    else image = requestAnimationFrame(dessiner);
  }
  image = requestAnimationFrame(dessiner);
}
function rappeler() {
  if (!volActif) return;
  cancelAnimationFrame(image); volActif = null; positionner(); boutons();
  dire('etat', 'La graine est rappelée. Tu peux choisir un autre cap.');
}
function lireArchive(texte) {
  const recu = lireFait(texte, simuler);
  archivePresente = recu !== null; formatInconnu = false;
  if (recu) {
    fait = recu; station = 0; dessinerPapier();
    dire('memo', 'Passerelle conservée sur cet appareil.');
    dire('etat', 'Ta passerelle de cinq plis est de nouveau ouverte.');
  }
}
function archiveInconnue() {
  formatInconnu = true;
  dire('memo', 'Un pli illisible ou d’une autre version est conservé ici. Tu peux jouer et choisir de l’oublier.');
  boutons();
}
async function changerArchive(oublier) {
  if (!navigator.locks) {
    if (oublier && !archivePresente && !formatInconnu) effacerSeance();
    dire('memo', 'La conservation partagée est indisponible dans ce navigateur. La séance reste locale.');
    return;
  }
  try {
    await navigator.locks.request(CLE_PLI, () => {
      if (oublier) {
        localStorage.removeItem(CLE_PLI);
        effacerSeance();
        dire('memo', 'Le pli a été oublié sur cet appareil.');
        return;
      }
      const ancien = localStorage.getItem(CLE_PLI);
      if (ancien !== null) {
        try { lireArchive(ancien); } catch { archiveInconnue(); }
        return;
      }
      if (fait) {
        localStorage.setItem(CLE_PLI, JSON.stringify(fait));
        archivePresente = true;
        dire('memo', 'Passerelle conservée sur cet appareil.');
      }
    });
  } catch {
    if (oublier) {
      effacerSeance();
      dire('memo', 'Le pli a été retiré de la séance. Le stockage inaccessible empêche de vérifier sa copie sur cet appareil.');
    } else {
      dire('memo', 'Le stockage est inaccessible. Le pli reste disponible pour cette visite.');
    }
  }
  boutons();
}
function effacerSeance() {
  rappeler(); fait = null; station = 0; archivePresente = false; formatInconnu = false;
  dessinerPapier(); dire('etat', 'La graine attend devant le château.');
  dire('parole', 'Les deux guides attendent ton prochain cap.');
}

for (const id of ['angle','force']) el(id).addEventListener('input', actualiserCap);
el('vol').addEventListener('click', lancer);
el('halte').addEventListener('click', rappeler);
el('pk').addEventListener('click', () => {
  const fin = simuler(...cap()).fin;
  dire('parole', fin === 'porte' ? 'Planète Kami incline la tête. « Ce tracé arrive sous l’arche. Tu veux essayer ? »' :
    'Planète Kami effleure les pointillés. « Regarde où la ligne quitte le papier. Et si tu déplaçais son départ ? »');
});
el('dk').addEventListener('click', () => {
  conseil = sonder(...cap()); el('adopter').hidden = conseil.fin !== 'porte';
  dire('parole', 'Dark Kami relève un sourcil. « ' + conseil.angle + ' degrés, force ' + conseil.force + '. » Il te laisse le choix.');
});
el('adopter').addEventListener('click', () => {
  if (!conseil) return;
  el('angle').value = conseil.angle; el('force').value = conseil.force;
  actualiserCap(); dire('etat', 'Le cap de Dark Kami est réglé. À toi de lancer.'); el('vol').focus();
});
el('avancer').addEventListener('click', () => { station++; positionner(); boutons(); });
el('revenir').addEventListener('click', () => { station = 0; positionner(); boutons(); el('avancer').focus(); });
el('garder').addEventListener('click', () => changerArchive(false));
el('oublier').addEventListener('click', () => changerArchive(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) rappeler(); });
calme.addEventListener('change', () => {
  if (calme.matches && volActif) { cancelAnimationFrame(image); finir(volActif); }
});
window.addEventListener('storage', e => {
  if (e.storageArea !== localStorage || (e.key !== CLE_PLI && e.key !== null)) return;
  try {
    const valeur = localStorage.getItem(CLE_PLI);
    if (valeur) lireArchive(valeur);
    else { effacerSeance(); dire('memo', 'Le pli conservé a été retiré dans un autre onglet.'); }
  } catch { archiveInconnue(); }
});
actualiserCap(); dessinerPapier();
try {
  const recu = localStorage.getItem(CLE_PLI);
  if (recu !== null) {
    try { lireArchive(recu); } catch { archiveInconnue(); }
  }
} catch { dire('memo', 'Stockage indisponible. Cette séance se joue en mémoire.'); }
