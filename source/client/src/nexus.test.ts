import { afterEach, expect, it, vi } from 'vitest';
import {
  CLE_FUSION,
  CLE_TEINTE_VISITEUR,
  lireFusion,
  lireTeinteVisiteur,
  nomFusion,
  teinteAffichee,
  teinteSuivante,
} from './nexus';

afterEach(() => { vi.unstubAllGlobals(); });

it('teinte du Nexus : le choix du visiteur passe avant le réglage de la chambre', () => {
  expect(teinteAffichee('bleu', 'rouge')).toBe('bleu');
  expect(teinteAffichee('rouge', 'bleu')).toBe('rouge');
});

it('teinte du Nexus : sans choix valide du visiteur, le réglage de la chambre reste la valeur par défaut', () => {
  expect(teinteAffichee(null, 'rouge')).toBe('rouge');
  expect(teinteAffichee(null, 'bleu')).toBe('bleu');
  expect(teinteAffichee('vert', 'bleu')).toBe('bleu');
  expect(teinteAffichee(undefined, 'rouge')).toBe('rouge');
});

it('bouton-pastille : un appui passe du rouge braise au bleu électrique, et inversement', () => {
  expect(teinteSuivante('rouge')).toBe('bleu');
  expect(teinteSuivante('bleu')).toBe('rouge');
  expect(teinteSuivante(teinteSuivante('rouge'))).toBe('rouge');
});

it('teinte du visiteur : lue dans son navigateur, ignorée si absente, invalide ou stockage bloqué', () => {
  const stock = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => stock.get(k) ?? null });
  expect(lireTeinteVisiteur()).toBeNull();
  stock.set(CLE_TEINTE_VISITEUR, 'bleu');
  expect(lireTeinteVisiteur()).toBe('bleu');
  stock.set(CLE_TEINTE_VISITEUR, 'violet');
  expect(lireTeinteVisiteur()).toBeNull();
  vi.stubGlobal('localStorage', { getItem: () => { throw new Error('bloqué'); } });
  expect(lireTeinteVisiteur()).toBeNull();
});

it('fusion sans limite : accepte des intensités au-delà de 99 999 % et le retour à 0 Hz', () => {
  const stock = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => stock.get(k) ?? null });
  stock.set(CLE_FUSION, '2500000');
  expect(lireFusion()).toBe(2500000);
  expect(nomFusion(2500000)).toBe('Supernova infinie');
  expect(nomFusion(0)).toBe('Zéro absolu (0 Hz)');
});
