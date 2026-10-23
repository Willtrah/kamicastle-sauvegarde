import { PRODUCT_MAP } from './store.mjs';

// Ce contrôle client améliore les erreurs ; le futur serveur doit tout revalider indépendamment.
export function buildCheckoutRequest(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 100) throw new Error('Panier invalide.');
  const seen = new Set();
  return { version: 1, items: lines.map(line => {
    const product = PRODUCT_MAP.get(line?.id);
    if (!product || !product.sizes.includes(line.size) || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) throw new Error('Variante ou quantité invalide.');
    const key = `${line.id}:${line.size}`;
    if (seen.has(key)) throw new Error('Variante dupliquée.');
    seen.add(key);
    return { id: line.id, size: line.size, quantity: line.quantity };
  }) };
}

export function validateCheckoutResponse(data, mode) {
  if (mode !== 'test' || data?.mode !== 'test') throw new Error('Cette préparation autorise uniquement le mode test.');
  if (data.provider !== 'stripe') throw new Error('Prestataire non pris en charge par cet adaptateur.');
  const url = new URL(data.url);
  if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com' || url.port || url.username || url.password || !url.pathname.startsWith('/c/pay/')) throw new Error('Adresse de paiement non autorisée.');
  return url.href;
}

// Aucun appel tant que enabled=false. Activer uniquement avec un backend test opérationnel.
export async function requestCheckout(lines, config, { fetchImpl = globalThis.fetch, origin = globalThis.location?.origin, signal } = {}) {
  if (!config.enabled || config.mode !== 'test') throw new Error('Paiement non connecté.');
  if (typeof origin !== 'string' || !/^\/(?!\/)/.test(config.endpoint) || config.endpoint.includes('\\')) throw new Error('Endpoint de paiement invalide.');
  const endpoint = new URL(config.endpoint, origin);
  if (endpoint.origin !== origin) throw new Error('Endpoint externe refusé.');
  const response = await fetchImpl(endpoint.href, {
    method: 'POST', credentials: 'same-origin', redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(buildCheckoutRequest(lines)), signal
  });
  if (!response.ok) throw new Error('Le paiement test est momentanément indisponible.');
  return validateCheckoutResponse(await response.json(), config.mode);
}
