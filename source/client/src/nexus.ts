/**
 * Le Nexus du site : un seul état partagé par toutes les pages (le site, le studio) et tous les onglets ouverts.
 * Il est allumé ou éteint, avec une intensité (la « fusion ») que l'hologramme pilote. Allumer le Nexus depuis
 * l'hologramme allume le vrai : le fond plein écran, le portail, les couleurs de nuit, partout.
 */
export const CLE_NEXUS = 'kami-nexus-v1';
export const CLE_FUSION = 'kami-nexus-fusion-v1';
const EVENEMENT = 'kami-nexus';
export const FUSION_DEFAUT = 87;

export type NiveauFusion = 'normal' | 'surcharge' | 'critique' | 'breche' | 'singularite' | 'eternite' | 'transcendance';

export function niveauFusion(f: number): NiveauFusion {
  return f >= 4999 ? 'transcendance' : f >= 1999 ? 'eternite' : f >= 999 ? 'singularite' : f >= 500 ? 'breche' : f >= 200 ? 'critique' : f >= 125 ? 'surcharge' : 'normal';
}

/** Ce que l'hologramme affiche de l'intensité, en casse de phrase. */
export function nomFusion(f: number): string {
  return f >= 9999 ? 'Terminal oméga' : f >= 4999 ? 'Transcendance' : f >= 1999 ? 'Éternité noire' : f >= 999 ? 'Singularité'
    : f >= 777 ? 'Rupture dimensionnelle' : f >= 500 ? 'Brèche quantique' : f >= 333 ? 'Surcharge critique' : f >= 200 ? 'Instable'
    : f >= 125 ? 'Surcharge' : f >= 60 ? 'Vif' : 'Calme';
}

export function lireNexus(): boolean {
  try { return localStorage.getItem(CLE_NEXUS) === 'true'; } catch { return false; }
}

export function lireFusion(): number {
  try {
    const brut = localStorage.getItem(CLE_FUSION);
    const n = brut === null ? NaN : Number(brut);
    return Number.isFinite(n) && n >= 0 ? Math.min(n, 99_999) : FUSION_DEFAUT;
  } catch { return FUSION_DEFAUT; }
}

/** Le fond plein écran (NexusCanvas) et les effets CSS lisent ces deux valeurs. */
export function appliquerFusion(f: number): void {
  const d = document.documentElement;
  d.style.setProperty('--nexus-fusion', String(Math.round(f)));
  d.dataset.fusionLevel = niveauFusion(f);
}

export function ecrireNexus(actif: boolean): void {
  try { localStorage.setItem(CLE_NEXUS, actif ? 'true' : 'false'); } catch { /* Nexus en mémoire */ }
  window.dispatchEvent(new CustomEvent(EVENEMENT));
}

export function ecrireFusion(f: number, garder = true): void {
  appliquerFusion(f);
  if (garder) {
    try { localStorage.setItem(CLE_FUSION, String(Math.round(f))); } catch { /* intensité en mémoire */ }
    window.dispatchEvent(new CustomEvent(EVENEMENT));
  }
}

/** Suit les changements faits ailleurs : un autre onglet (événement storage) ou une autre partie de la page. */
export function ecouterNexus(rappel: () => void): () => void {
  const stockage = (e: StorageEvent) => { if (e.key === CLE_NEXUS || e.key === CLE_FUSION) rappel(); };
  window.addEventListener('storage', stockage);
  window.addEventListener(EVENEMENT, rappel);
  return () => { window.removeEventListener('storage', stockage); window.removeEventListener(EVENEMENT, rappel); };
}
