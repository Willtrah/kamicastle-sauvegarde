import { expect, it } from 'vitest';
import { ordrePublication } from './ordre-publication';
it('classe la publication avant la collecte, sans tenir compte du score', () => {
 const ancien={id:'ancien',datePublication:'2026-09-01',dateCollecte:'2026-10-26',score:99};
 const recent={id:'recent',datePublication:'2026-10-25',dateCollecte:'2026-10-25',score:10};
 expect([ancien,recent].sort(ordrePublication).map(o=>o.id)).toEqual(['recent','ancien']);
});
it('utilise la découverte si la date de publication est absente ou invalide', () => {
 expect(ordrePublication({id:'a',dateCollecte:'2026-10-26'}, {id:'b',datePublication:'inconnue',dateCollecte:'2026-10-25'})).toBeLessThan(0);
});
