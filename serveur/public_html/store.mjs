// Source de vérité du catalogue de démonstration. Guide des champs : ../docs/REPRISE_IA.md.
// price = centimes entiers ; image/views = chemins relatifs à dist/ ; id = clé stable du panier et des URL.
// Les caractéristiques et visuels sont provisoires. Pas de prix, certification ou stock définitif implicite.
export const PRODUCTS = [
  { id: 'tee-ninja', name: 'T-shirt « Ninja »', category: 'vetements', capsule: 'slogans', label: 'Concept Ninja', price: 2990, image: 'assets/tee-ninja.webp', views: [{image:'assets/tee-ninja.webp',label:'T-shirt'},{image:'assets/ninja-artwork.webp',label:'Illustration'}], color: 'Noir délavé / jaune / violet', sizes: ['S','M','L','XL','XXL'], short: 'L’art de ne pas rester en place.', description: 'Une pose suspendue transformée en ninja fictif. Une illustration ivoire, jaune fluorescent et violet sur un t-shirt noir délavé : une nouvelle proposition graphique pour JAUNE.', details: ['Motif original : ninja en mouvement', 'Coupe proposée : ample, épaules tombantes', 'Coloris proposé : noir délavé, impression jaune et violet'], note: 'Concept de démonstration inspiré de la pose de la photo fournie, sans reproduction de ses personnes. Fabrication, coupe, composition, technique d’impression et mesures à confirmer. Ce visuel n’est pas une photo de produit fabriqué.' },
  { id: 'vest', name: 'Le gilet jaune', category: 'gilets', label: 'L’original', price: 990, image: 'assets/vest.webp', color: 'Jaune fluorescent', sizes: ['S / M', 'L / XL', 'XXL'], short: 'La pièce qui donne le ton.', description: 'Un jaune franc, des lignes argentées et une coupe simple à superposer à votre tenue. L’essentiel de la collection.', details: ['Couleur : jaune fluorescent', 'Finition : bordure noire', 'Coupe : sans manches, à superposer'], note: 'Référence illustrative. Composition, dimensions et éventuelles certifications à confirmer avec le produit définitif.' },
  { id: 'balaclava', name: 'La cagoule noire', category: 'vetements', label: 'Le contraste', price: 1490, image: 'assets/balaclava.webp', color: 'Noir', sizes: ['Taille unique'], short: 'Du noir, tout simplement.', description: 'Une pièce de maille sobre pour compléter votre vestiaire d’extérieur. Une couleur unique et une silhouette épurée.', details: ['Couleur : noir', 'Ouverture : ovale', 'Finition : maille côtelée'], note: 'Référence illustrative. Composition, entretien et mesures à confirmer avec le produit définitif.' },
  { id: 'cap', name: 'La casquette noire', category: 'accessoires', label: 'Le détail', price: 1690, image: 'assets/cap.webp', color: 'Noir', sizes: ['Taille unique'], short: 'L’essentiel en tête.', description: 'Une visière courbe, une silhouette classique et du noir. La touche simple qui accompagne le jaune.', details: ['Couleur : noir', 'Silhouette : six panneaux', 'Visière : courbe'], note: 'Référence illustrative. Composition, réglage et dimensions à confirmer avec le produit définitif.' },
  { id: 'tote', name: 'Le tote bag écru', category: 'accessoires', label: 'À emporter', price: 1290, image: 'assets/tote.webp', color: 'Écru / noir', sizes: ['Taille unique'], short: 'Emporter le nécessaire.', description: 'Un sac écru, deux anses noires et une ligne sans détour. Pour garder vos essentiels à portée de main.', details: ['Couleur : écru', 'Anses : noires', 'Silhouette : cabas souple'], note: 'Référence illustrative. Composition, dimensions et capacité à confirmer avec le produit définitif.' },
  { id: 'tee-tenebres', name: 'T-shirt « Les ténèbres »', category: 'vetements', capsule: 'slogans', label: 'Capsule slogans', price: 2490, image: 'assets/tee-tenebres.webp', views: [{image:'assets/tee-tenebres.webp',label:'Face'},{image:'assets/tee-tenebres-back.webp',label:'Dos'},{image:'assets/tee-tenebres-detail.webp',label:'Impression'}], color: 'Noir / lilas', sizes: ['S','M','L','XL','XXL'], short: 'Bismillah, c’est les ténèbres.', description: 'La phrase passe du fil au vestiaire. Un t-shirt noir, une typographie lilas et quelques étoiles : le slogan prend toute la place.', details: ['Slogan : « Bismillah, c’est les ténèbres »', 'Coloris proposé : noir, impression lilas', 'Silhouette proposée : t-shirt à col rond'], note: 'Concept de collection inspiré de la phrase fournie. Coupe, composition, mesures et impression à confirmer avec le produit définitif.' },
  { id: 'tee-proxy', name: 'T-shirt « Proxy de LFI »', category: 'vetements', capsule: 'slogans', label: 'Capsule slogans', price: 2490, image: 'assets/tee-proxy.webp', color: 'Écru / noir', sizes: ['S','M','L','XL','XXL'], short: 'Trois mots. Un t-shirt.', description: '« Proxy de LFI », en grand et sans détour. Un t-shirt écru, un marquage noir et une ligne simple pour laisser parler la typographie.', details: ['Slogan : « Proxy de LFI »', 'Coloris proposé : écru, impression noire', 'Silhouette proposée : t-shirt à col rond'], note: 'Concept de collection inspiré de la phrase fournie. Coupe, composition, mesures et impression à confirmer avec le produit définitif.' },
  { id: 'jersey', name: 'Le maillot « 13-12 »', category: 'vetements', capsule: 'slogans', label: 'Le maillot', price: 3990, image: 'assets/jersey.webp', color: 'Violet / noir', sizes: ['S','M','L','XL','XXL'], short: 'Du violet, des étoiles, un numéro.', description: 'Un maillot violet à motifs étoilés, des détails noirs et « 13-12 » dans le dos. La pièce graphique de la capsule, inspirée de votre idée.', details: ['Numéro au dos : « 13-12 »', 'Inscription : « Les ténèbres »', 'Coloris proposé : violet et noir'], note: 'Maquette originale de maillot. Matière, coupe, mesures et flocage à confirmer avec le produit définitif.' }
];
export const PRODUCT_MAP = new Map(PRODUCTS.map(product => [product.id, product]));
export const money = cents => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100);
// Une variante est une ligne distincte : un même article en M et XL ne doit pas fusionner.
export const cartKey = (id, size) => `${id}:${size}`;
// Les données de localStorage ne sont pas fiables : conserver uniquement les références du catalogue.
// Quantité zéro = retrait ; doublons = fusion ; plafond = 99 unités par variante.
export function normalizeCart(value) {
  if (!Array.isArray(value)) return [];
  const lines = new Map();
  for (const line of value.slice(0, 100)) {
    if (!line || !PRODUCT_MAP.has(line.id)) continue;
    const product = PRODUCT_MAP.get(line.id);
    if (!product.sizes.includes(line.size) || !Number.isInteger(line.quantity) || line.quantity < 1) continue;
    const key = cartKey(line.id, line.size);
    const current = lines.get(key)?.quantity || 0;
    lines.set(key, { id: line.id, size: line.size, quantity: Math.min(99, current + line.quantity) });
  }
  return [...lines.values()];
}
// Calcul en centimes pour éviter les erreurs de flottants. Ce total client n’autorise jamais un encaissement.
export const cartTotal = lines => normalizeCart(lines).reduce((sum, line) => sum + PRODUCT_MAP.get(line.id).price * line.quantity, 0);
export const cartCount = lines => normalizeCart(lines).reduce((sum, line) => sum + line.quantity, 0);
export function addCartItems(cart, additions) { return normalizeCart([...cart, ...additions]); }
export function setCartQuantity(cart, key, quantity) {
  return normalizeCart(cart.map(line => cartKey(line.id, line.size) === key ? { ...line, quantity } : line));
}
// Cette clé doit rester cohérente avec app.js ; migrer les données si le format de panier évolue.
export function readSavedCart(storage) {
  try { return normalizeCart(JSON.parse(storage.getItem('jaune-cart-v1') || '[]')); } catch { return []; }
}
// Recherche locale française : « tenebres » trouve « ténèbres », tous les mots doivent correspondre.
export function searchProducts(query) {
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  return PRODUCTS.filter(product => words.every(word => normalize(`${product.name} ${product.label} ${product.color} ${product.category} ${product.short} ${product.description} ${product.details.join(' ')}`).includes(word)));
}
