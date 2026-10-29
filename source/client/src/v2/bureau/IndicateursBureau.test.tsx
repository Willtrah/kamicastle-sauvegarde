// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { IndicateursBureau } from './IndicateursBureau';

afterEach(cleanup);

describe('IndicateursBureau', () => {
  it('affiche exactement trois indicateurs réels, avec leurs valeurs', () => {
    render(<IndicateursBureau total={196} nouvelles={3} selection={1} />);
    const liste = screen.getByRole('list', { name: 'Indicateurs du jour' });
    const items = liste.querySelectorAll('li');
    expect(items).toHaveLength(3);
    expect(items[0]!.textContent).toContain('196');
    expect(items[0]!.textContent).toContain('Annonces disponibles');
    expect(items[1]!.textContent).toContain('Nouvelles');
    expect(items[2]!.textContent).toContain('annonce gardée');
  });
});
