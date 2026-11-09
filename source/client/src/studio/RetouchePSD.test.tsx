// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import RetouchePSD from './RetouchePSD';

afterEach(cleanup);
it('ne charge Photopea qu’à la demande et garde la session ouverte si la fermeture est annulée', () => {
  const { container } = render(<RetouchePSD />);
  expect(container.querySelector('iframe')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir Photopea dans l’atelier' }));
  const frame = screen.getByTitle('Photopea — retouche PSD et calques');
  expect(frame.getAttribute('src')).toBe('https://www.photopea.com/');
  expect(frame.getAttribute('src')).not.toMatch(/files|server|token|cle=/);
  fireEvent.click(screen.getByRole('button', { name: 'Fermer l’éditeur', exact: true }));
  fireEvent.click(screen.getByRole('button', { name: 'Continuer à travailler' }));
  expect(container.querySelector('iframe')).toBe(frame);
  fireEvent.click(screen.getByRole('button', { name: 'Fermer l’éditeur', exact: true }));
  fireEvent.click(screen.getByRole('button', { name: 'Fermer l’éditeur maintenant' }));
  expect(container.querySelector('iframe')).toBeNull();
});
