// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { OffreAnalysee } from '../../../shared/types';
import { LettreDialogue, raisonFournisseur } from './Lettre';

const etat = vi.hoisted(() => ({ admin: true }));
vi.mock('../studio/Studio', () => ({ useStudio: () => ({ admin: etat.admin, avecCle: async (fn: (cle: string) => Promise<unknown>) => fn('cle-de-test') }) }));
vi.mock('../studio/SuperKamiAvatar', () => ({ default: () => <span>Kami</span> }));
vi.mock('../studio/BoiteIdees', () => ({
  ajouterSegment: (a: string, b: string) => `${a} ${b}`.trim(), IconeMicro: () => <span>Micro</span>, MESSAGES_DICTEE: {},
  useDictee: () => ({ arreter: vi.fn(), demarrer: vi.fn(), disponible: false, ecoute: false, parle: false, provisoire: '', erreur: '' }),
}));
vi.mock('./Candidature', () => ({ EnvoiCandidature: () => null }));

const offre = {
  id: 'offre-lettre', origine: 'reelle', titre: 'Animatrice 2D', entreprise: 'Studio Test',
  description: 'Animation Toon Boom Harmony. Acting.', contacts: [],
  analyse: { specialitePrincipale: 'cut_out_2d', specialites: ['cut_out_2d'] },
} as unknown as OffreAnalysee;

afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); etat.admin = true; });

it('réécrit via IA sans remplacer le brouillon avant acceptation, puis permet annuler', async () => {
  const transport = vi.fn().mockResolvedValue({ json: async () => ({ ok: true, texte: 'Bonjour,\nJe candidate pour rejoindre votre équipe en animation 2D.\nJoanna Albert', conseil: 'Relis les derniers mots.', sources: ['Animation 2D cut-out'] }) });
  vi.stubGlobal('fetch', transport);
  render(<LettreDialogue offre={offre} onFermer={vi.fn()} />);
  const feuille = screen.getByLabelText('Feuille de candidature — prête à relire et modifier') as HTMLTextAreaElement;
  const avant = feuille.value;
  fireEvent.change(screen.getByLabelText('Ce que je veux, ce que je ne veux pas'), { target: { value: 'Très courte, sans parler de ma production en cours.' } });
  expect(transport).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Préparer ma lettre avec Kami' }));
  await screen.findByRole('button', { name: 'Garder cette proposition' });
  expect(feuille.value).toBe(avant);
  const corps = JSON.parse(transport.mock.calls[0]![1].body as string);
  expect(corps).toMatchObject({ offreId: offre.id, consentement: true, consigne: 'Très courte, sans parler de ma production en cours.' });
  expect(corps).not.toHaveProperty('profil');
  fireEvent.click(screen.getByRole('button', { name: 'Garder cette proposition' }));
  expect(feuille.value).toContain('Je candidate pour rejoindre');
  fireEvent.click(screen.getByRole('button', { name: 'Annuler la dernière modification' }));
  expect(feuille.value).toBe(avant);
});

it('interrompre annule le transport et ne perd pas la lettre', async () => {
  let signal: AbortSignal | undefined;
  vi.stubGlobal('fetch', vi.fn((_url, options: { signal: AbortSignal }) => {
    signal = options.signal;
    return new Promise((_resolve, reject) => signal?.addEventListener('abort', () => reject(new Error('aborted'))));
  }));
  render(<LettreDialogue offre={offre} onFermer={vi.fn()} />);
  const feuille = screen.getByLabelText('Feuille de candidature — prête à relire et modifier') as HTMLTextAreaElement;
  fireEvent.change(feuille, { target: { value: 'Mon brouillon précieux.' } });
  fireEvent.change(screen.getByLabelText('Ce que je veux, ce que je ne veux pas'), { target: { value: 'Simple et bref.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Préparer ma lettre avec Kami' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Interrompre' }));
  await waitFor(() => expect(signal?.aborted).toBe(true));
  expect(feuille.value).toBe('Mon brouillon précieux.');
  expect(screen.queryByRole('button', { name: 'Garder cette proposition' })).toBeNull();
});

it('sans chambre ouverte, la lettre reste éditable et aucun appel IA n’est proposé', () => {
  etat.admin = false;
  const transport = vi.fn(); vi.stubGlobal('fetch', transport);
  render(<LettreDialogue offre={offre} onFermer={vi.fn()} />);
  expect(screen.queryByRole('button', { name: 'Préparer ma lettre avec Kami' })).toBeNull();
  expect(screen.getByLabelText('Feuille de candidature — prête à relire et modifier')).toBeTruthy();
  expect(transport).not.toHaveBeenCalled();
});

it('donne une cause lisible sans jamais afficher le texte du fournisseur', () => {
  expect(raisonFournisseur(undefined)).toBe('');
  expect(raisonFournisseur({ http: 401, curl: 0, type: 'authentication_error' })).toContain('clé Anthropic');
  expect(raisonFournisseur({ http: 400, curl: 0, type: 'invalid_request_error' })).toContain('crédit du compte');
  expect(raisonFournisseur({ http: 0, curl: 28 })).toContain('trop de temps');
  expect(raisonFournisseur({ http: 529, curl: 0 })).toContain('surchargé');
  expect(raisonFournisseur({ http: 200, curl: 0, message: 'texte privé' })).toBe('');
});
