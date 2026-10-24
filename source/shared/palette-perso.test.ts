import { expect, it } from 'vitest';
import { VARIABLES_PERSO, contraste, hexVersRgb, lisible, paletteDepuisTexte, palettePropre, variablesPalette } from './palette-perso';

const sapin = { nom: 'Vert sapin et or', cool: '#1f5f45', hot: '#d4a017', warm: '#f3e5ab', violet: '#2b4a3a' };

it('garde chaque couleur lisible sur la salle noire et sur le papier clair', () => {
  const sombre = variablesPalette(sapin, false);
  for (const k of ['--pal-cool', '--pal-hot', '--pal-warm', '--pal-violet']) {
    expect(contraste(hexVersRgb(sombre[k]!), [5, 5, 11]), k).toBeGreaterThanOrEqual(4.5);
  }
  const clair = variablesPalette(sapin, true);
  for (const k of ['--key', '--kraft', '--violet', '--cobalt']) {
    expect(contraste(hexVersRgb(clair[k]!), [246, 244, 252]), k).toBeGreaterThanOrEqual(4.5);
  }
  expect(contraste(hexVersRgb(clair['--rough']!), [246, 244, 252])).toBeGreaterThanOrEqual(7);
  // Une couleur déjà lisible n'est pas touchée.
  expect(lisible([255, 210, 214], [5, 5, 11])).toEqual([255, 210, 214]);
});

it('écrit les jetons rgb attendus par les styles', () => {
  const v = variablesPalette({ nom: '', cool: '#fb923c', hot: '#ef4444', warm: '#fcd34d', violet: '#f472b6' }, false);
  expect(v['--pal-cool']).toBe('#fb923c');
  expect(v['--pal-cool-rgb']).toBe('251, 146, 60');
  expect(VARIABLES_PERSO).toContain('--pal-violet-c-rgb');
  expect(VARIABLES_PERSO).toContain('--sapphire');
});

it('refuse les palettes incomplètes ou mal écrites', () => {
  expect(palettePropre({ ...sapin, hot: 'rouge' })).toBeNull();
  expect(palettePropre(null)).toBeNull();
  expect(palettePropre({ ...sapin, nom: '  ' })?.nom).toBe('Sur mesure');
  expect(paletteDepuisTexte('#1F5F45 #d4a017 #f3e5ab #2b4a3a', 'Sapin')).toEqual({ nom: 'Sapin', cool: '#1f5f45', hot: '#d4a017', warm: '#f3e5ab', violet: '#2b4a3a' });
  expect(paletteDepuisTexte('#1f5f45 #d4a017', 'x')).toBeNull();
});
