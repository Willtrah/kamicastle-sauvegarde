// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { OffreAnalysee } from '../../../shared/types';
import { CandidaturesGroupe, emailsCandidature, objetCandidature } from './CandidaturesGroupe';

vi.mock('./Studio', () => ({ useStudio: () => ({ admin: true, avecCle: <T,>(f: (cle: string) => Promise<T>) => f('cle-de-test') }) }));
const offre = (id: string): OffreAnalysee => ({
  id, origine: 'reelle', titre: `Animatrice 2D ${id}`, entreprise: `Studio ${id}`,
  lieu: { ville: null, pays: 'France', codePays: 'FR' }, teletravail: 'inconnu', contrat: 'Inconnu', dureeLibelle: null,
  experienceLibelle: null, datePublication: null, dateCollecte: '2026-11-02', description: 'Animation Toon Boom Harmony.',
  urlOrigine: `https://example.org/jobs/${id}`, sources: [{ sourceId: 'test', nom: 'Test', url: 'https://example.org', vuLe: '2026-11-02' }],
  contacts: [{ type: 'email', valeur: `${id}@example.org` }], contactsNote: null,
  analyse: { score: 70, poseCle: true, framesSur24: 17, specialites: ['cut_out_2d'], specialitePrincipale: 'cut_out_2d', criteres: [], pointsForts: [], manques: [], plafond: null },
});
function preparerEtRelire() {
  fireEvent.click(screen.getByRole('button', { name: 'Préparer les lettres des offres éligibles' }));
  for (const caseRelue of screen.getAllByLabelText('J’ai relu cette lettre et son destinataire.')) fireEvent.click(caseRelue);
}
function confirmer() {
  fireEvent.click(screen.getByRole('button', { name: /Voir le récapitulatif/ }));
  fireEvent.click(screen.getByLabelText(/J’autorise l’envoi réel/));
  fireEvent.click(screen.getByRole('button', { name: /Confirmer et envoyer/ }));
}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('exclut exemples, adresses inventées et adresses malformées ; respecte l’objet serveur', () => {
  expect(emailsCandidature({ ...offre('a'), origine: 'exemple' })).toEqual([]);
  expect(emailsCandidature({ ...offre('a'), contacts: [{ type: 'nom', valeur: 'bonjour@example.org' }, { type: 'email', valeur: 'a@example.org\r\nBcc: b@example.org' }] })).toEqual([]);
  expect(emailsCandidature({ ...offre('a'), contacts: [{ type: 'email', valeur: 'a@example.org' }, { type: 'email', valeur: 'a@example.org' }] })).toEqual(['a@example.org']);
  expect(objetCandidature('Un\r\ntitre')).toBe('Candidature — Un  titre');
  expect(Array.from(objetCandidature('🖌'.repeat(190)).slice('Candidature — '.length))).toHaveLength(180);
});

it('n’envoie rien à la préparation et exige la relecture puis une confirmation explicite', () => {
  const transport = vi.fn(); vi.stubGlobal('fetch', transport);
  render(<CandidaturesGroupe offres={[offre('a')]} />);
  fireEvent.click(screen.getByRole('button', { name: /Préparer les lettres/ }));
  expect((screen.getByRole('button', { name: /Voir le récapitulatif/ }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByLabelText('J’ai relu cette lettre et son destinataire.'));
  fireEvent.click(screen.getByRole('button', { name: /Voir le récapitulatif/ }));
  expect((screen.getByRole('button', { name: /Confirmer et envoyer/ }) as HTMLButtonElement).disabled).toBe(true);
  expect(transport).not.toHaveBeenCalled();
});

it('envoie séquentiellement, bloque le double clic et s’arrête au quota', async () => {
  const transport = vi.fn().mockResolvedValueOnce({ status: 200, json: async () => ({ ok: true }) }).mockResolvedValueOnce({ status: 409, json: async () => ({ ok: false, err: 'patience' }) });
  vi.stubGlobal('fetch', transport);
  render(<CandidaturesGroupe offres={[offre('a'), offre('b'), offre('c')]} />);
  preparerEtRelire(); confirmer();
  fireEvent.click(screen.getByRole('button', { name: /Confirmer et envoyer/ }));
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('plafond'));
  expect(transport).toHaveBeenCalledTimes(2);
  expect(screen.getAllByText('Acceptée par le transport. Réception non garantie.')).toHaveLength(1);
  const premier = transport.mock.calls[0]?.[1] as RequestInit;
  expect((premier.body as FormData).get('email')).toBe('a@example.org');
  expect((premier.body as FormData).get('confirme')).toBe('oui');
});

it('garde le même identifiant et le même texte après une réponse perdue', async () => {
  const transport = vi.fn().mockRejectedValueOnce(new Error('réponse perdue')).mockResolvedValueOnce({ status: 200, json: async () => ({ ok: true }) });
  vi.stubGlobal('fetch', transport);
  render(<CandidaturesGroupe offres={[offre('a')]} />);
  preparerEtRelire(); confirmer();
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Réponse non reçue'));
  expect((screen.getByLabelText('Ta lettre personnalisée') as HTMLTextAreaElement).disabled).toBe(true);
  confirmer();
  await waitFor(() => expect(transport).toHaveBeenCalledTimes(2));
  const corps = transport.mock.calls.map(c => (c[1] as RequestInit).body as FormData);
  expect(corps[1]?.get('id')).toBe(corps[0]?.get('id'));
  expect(corps[1]?.get('texte')).toBe(corps[0]?.get('texte'));
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('acceptée par le transport'));
});

it('ne dépasse pas 20 destinataires sélectionnés et conserve les candidatures externes', () => {
  render(<CandidaturesGroupe offres={[...Array.from({ length: 23 }, (_, i) => offre(String(i))), { ...offre('ats'), contacts: [] }]} />);
  fireEvent.click(screen.getByRole('button', { name: /Préparer les lettres/ }));
  const choix = screen.getAllByLabelText(/Sélectionner Studio/) as HTMLInputElement[];
  expect(choix.filter(c => c.checked)).toHaveLength(20);
  expect(choix.filter(c => c.disabled)).toHaveLength(3);
  expect(screen.getByText('1 offres à candidater sur leur site')).toBeTruthy();
  expect(screen.getByRole('link', { name: /Studio ats/ , hidden: true }).getAttribute('href')).toBe('https://example.org/jobs/ats');
});

it('interrompt la série au démontage sans tenter le destinataire suivant', async () => {
  const transport = vi.fn().mockImplementation((_url: string, options: RequestInit) => new Promise((_resolve, reject) => {
    options.signal?.addEventListener('abort', () => reject(new DOMException('Arrêt', 'AbortError')));
  }));
  vi.stubGlobal('fetch', transport);
  const vue = render(<CandidaturesGroupe offres={[offre('a'), offre('b')]} />);
  preparerEtRelire(); confirmer();
  expect(transport).toHaveBeenCalledTimes(1);
  const signal = (transport.mock.calls[0]?.[1] as RequestInit).signal;
  vue.unmount();
  expect(signal?.aborted).toBe(true);
  await Promise.resolve();
  expect(transport).toHaveBeenCalledTimes(1);
});
