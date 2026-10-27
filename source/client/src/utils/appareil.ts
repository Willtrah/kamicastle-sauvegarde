/**
 * Téléphone modeste (Oppo, Wiko, Redmi d'entrée de gamme…) : 4 Go de mémoire ou moins, 4 cœurs ou moins,
 * ou économiseur de données. Les décors s'allègent alors d'eux-mêmes ; ils s'allègent aussi en cours de route
 * si les images arrivent trop lentement (voir CosmosCanvas).
 */
export function appareilModeste(): boolean {
  try {
    const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || Boolean(n.connection?.saveData);
  } catch {
    return false;
  }
}
