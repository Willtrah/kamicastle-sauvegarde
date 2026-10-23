// Configuration publique seulement. Ne jamais ajouter de clé secrète ici.
// Le fournisseur et le backend seront choisis ultérieurement. Aucun mode réel dans cette préparation.
export const PAYMENT_CONFIG = Object.freeze({
  enabled: false,
  mode: 'test',
  endpoint: '/api/checkout/session'
});
