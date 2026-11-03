import { describe, expect, it } from 'vitest';
import { lireBilanCompagnon, resumeBilanCompagnon } from './compagnon';

describe('bilan factuel du compagnon', () => {
  it('distingue le total des emails reçus aujourd’hui et ne déduit pas un entretien', () => {
    const b = lireBilanCompagnon({ ok: true, total: 200, aujourdHui: 1,
      messages: [{ id: '1:2', expediteur: 'Studio', sujet: 'Entretien', technique: false }] });
    expect(b?.messages[0]?.expediteur).toBe('Studio');
    expect(resumeBilanCompagnon(b)).toBe('Tu as reçu 1 nouveau mail aujourd’hui.');
  });
  it('ne transforme jamais une erreur réseau ou d’authentification en boîte vide', () => {
    expect(lireBilanCompagnon({ ok: false, err: 'cle' })).toBeNull();
    expect(lireBilanCompagnon({ ok: true, total: 12 })).toBeNull();
    expect(resumeBilanCompagnon(null)).not.toContain('Aucun');
    expect(resumeBilanCompagnon({ total: 200, aujourdHui: 0, messages: [] })).toContain('Aucun nouveau');
  });
});
