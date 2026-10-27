/**
 * Cadence commune des toiles animées : au plus `ips` images par seconde, et rien du tout quand la toile
 * est hors de l'écran ou l'onglet caché. Sur téléphone, plusieurs toiles à 60 i/s saturaient le processeur
 * (mesure du 27 octobre 2026 : 0,5 à 0,9 s de calcul par seconde).
 */
export interface Cadence {
  /** 'dessiner' : faire une image ; 'attendre' : redemander une image sans dessiner ; 'dormir' : ne plus rien demander. */
  passe(now: number): 'dessiner' | 'attendre' | 'dormir';
  arreter(): void;
}

export function cadenceToile(el: Element, ips: number, reveil: () => void): Cadence {
  let visible = true;
  let derniere = -Infinity;
  const pas = 1000 / ips - 2;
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
      if (now - derniere < pas) return 'attendre';
      derniere = now;
      return 'dessiner';
    },
    arreter() {
      io?.disconnect();
      document.removeEventListener('visibilitychange', onglet);
    },
  };
}
