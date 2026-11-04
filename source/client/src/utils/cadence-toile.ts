import { enDefilement, pasDecor } from './sobriete';

/**
 * Cadence commune des toiles animées : au plus `ips` images par seconde, et rien du tout quand la toile
 * est hors de l'écran ou l'onglet caché. Sur téléphone, plusieurs toiles à 60 i/s saturaient le processeur
 * (mesure du 27 octobre 2026 : 0,5 à 0,9 s de calcul par seconde).
 * Sobriété (4 novembre 2026) : sur téléphone ou appareil lent, la cadence suit `ipsDecor` et la toile garde
 * son image pendant le défilement du doigt (le défilement reste fluide, le décor repart aussitôt après).
 */
export interface Cadence {
  /** 'dessiner' : faire une image ; 'attendre' : redemander une image sans dessiner ; 'dormir' : ne plus rien demander. */
  passe(now: number): 'dessiner' | 'attendre' | 'dormir';
  arreter(): void;
}

export function cadenceToile(el: Element, ips: number, reveil: () => void): Cadence {
  let visible = true;
  let derniere = -Infinity;
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entrees => {
      const avant = visible;
      visible = entrees.some(e => e.isIntersecting);
      if (visible && !avant) reveil();
    }, { rootMargin: '80px' })
    : null;
  io?.observe(el);
  const onglet = () => { if (!document.hidden) reveil(); };
  document.addEventListener('visibilitychange', onglet);
  return {
    passe(now) {
      if (document.hidden || !visible) return 'dormir';
      if (now - derniere < pasDecor(ips) || (derniere > 0 && enDefilement(now))) return 'attendre';
      derniere = now;
      return 'dessiner';
    },
    arreter() {
      io?.disconnect();
      document.removeEventListener('visibilitychange', onglet);
    },
  };
}
