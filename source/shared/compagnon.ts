/** Lecture locale du bilan privé : jamais de corps de mail dans l'assistant de code. */
export type BilanCompagnon = {
  total: number;
  aujourdHui: number;
  messages: { id: string; expediteur: string; sujet: string; recuLe: string | null; technique: boolean }[];
};

export function lireBilanCompagnon(value: unknown): BilanCompagnon | null {
  if (!value || typeof value !== 'object') return null;
  const j = value as Record<string, unknown>;
  if (j.ok !== true || typeof j.total !== 'number' || !Number.isInteger(j.total) || j.total < 0
    || typeof j.aujourdHui !== 'number' || !Number.isInteger(j.aujourdHui) || j.aujourdHui < 0) return null;
  const messages: BilanCompagnon['messages'] = [];
  for (const raw of Array.isArray(j.messages) ? j.messages : []) {
    if (!raw || typeof raw !== 'object') continue;
    const m = raw as Record<string, unknown>;
    if (typeof m.id === 'string' && typeof m.expediteur === 'string' && typeof m.sujet === 'string') {
      messages.push({ id: m.id, expediteur: m.expediteur, sujet: m.sujet,
        recuLe: typeof m.recuLe === 'string' ? m.recuLe : null, technique: m.technique === true });
    }
  }
  return { total: j.total, aujourdHui: j.aujourdHui, messages };
}

export function resumeBilanCompagnon(b: BilanCompagnon | null): string {
  if (!b) return 'Ouvre ton courrier pour consulter les nouveaux messages.';
  const nombre = b.aujourdHui;
  return nombre === 0 ? 'Aucun nouveau mail aujourd’hui.'
    : `Tu as reçu ${nombre} nouveau${nombre > 1 ? 'x' : ''} mail${nombre > 1 ? 's' : ''} aujourd’hui.`;
}
