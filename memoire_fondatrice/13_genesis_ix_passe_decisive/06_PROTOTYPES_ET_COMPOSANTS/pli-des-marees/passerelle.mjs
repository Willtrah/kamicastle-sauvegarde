// Projection de Genesis IX. Le moteur de vol est injecté pour garder une seule physique.
export const CLE_PLI = 'kami.genesis9.observatoire.passerelle.v1';
export const ACCOMPLISSEMENT = 'observatoire/passerelle';

export function creerFait(simuler, angle, force) {
  const vol = simuler(angle, force);
  if (vol.fin !== 'porte') return null;
  return { version: 1, cle: ACCOMPLISSEMENT, angle, force };
}

export function lireFait(texte, simuler) {
  if (texte === null) return null;
  if (typeof texte !== 'string' || texte.length > 512) throw Error('Format de pli inconnu');
  const o = JSON.parse(texte);
  if (!o || o.version !== 1 || o.cle !== ACCOMPLISSEMENT) throw Error('Version de pli inconnue');
  const fait = creerFait(simuler, o.angle, o.force);
  if (!fait) throw Error('La trajectoire enregistrée ne traverse pas la porte');
  return fait;
}

export function profiler(points, panneaux = 5) {
  if (points.length < 2 || !Number.isInteger(panneaux) || panneaux < 1 || panneaux > 32)
    throw RangeError('Profil de pli invalide');
  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    distances.push(distances[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const longueur = distances.at(-1);
  if (!Number.isFinite(longueur) || longueur === 0) throw RangeError('Trajectoire vide');
  const profil = [];
  let droite = 1;
  for (let pli = 0; pli <= panneaux; pli++) {
    const distance = longueur * pli / panneaux;
    while (droite < points.length - 1 && distances[droite] < distance) droite++;
    const a = points[droite - 1], b = points[droite];
    const segment = distances[droite] - distances[droite - 1];
    const t = segment === 0 ? 0 : (distance - distances[droite - 1]) / segment;
    profil.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return profil;
}
