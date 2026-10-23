// Point d’entrée navigateur. Le catalogue et les calculs purs restent dans store.mjs.
// Carte des composants et des raccordements futurs : ../docs/REPRISE_IA.md.
// Les chaînes HTML ci-dessous utilisent du contenu local ; adapter le rendu si une API/CMS fournit ce contenu.
import { PRODUCTS, PRODUCT_MAP, money, cartKey, cartTotal, cartCount, normalizeCart, addCartItems, setCartQuantity, readSavedCart, searchProducts } from './store.mjs';
import { PAYMENT_CONFIG } from './payment-config.mjs';
import { requestCheckout } from './payment.mjs';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const dialogs = [...document.querySelectorAll('dialog')];
// Le panier reste utilisable en mémoire lorsque le navigateur refuse le stockage local.
const storage = (() => { try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {} }; } })();
let cart = readSavedCart(storage);
let filter = 'all';
let toastTimer;
let activeProduct = null;
let selectedSize = null;

function track(event, data = {}) {
  // Point de raccordement d’une future mesure avec gestion du consentement.
  // Aujourd’hui : événements en mémoire seulement, sans requête externe ni coordonnées client.
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}
// Stocker seulement ID / taille / quantité. Le prix vient du catalogue lors du recalcul.
function saveCart() {
  cart = normalizeCart(cart);
  try { storage.setItem('jaune-cart-v1', JSON.stringify(cart)); } catch { /* Session remains usable when storage is unavailable. */ }
  const count = cartCount(cart);
  $('#cart-count').textContent = count;
  $('#cart-open').setAttribute('aria-label', `Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`);
  renderCart();
}
// Dialogues natifs : conserver leur gestion du focus, d’Échap et des éléments inactifs en arrière-plan.
function openModal(dialog) {
  for (const other of dialogs) if (other.open && other !== dialog) other.close();
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('modal-open');
}
function closeModal(dialog) { dialog.close(); }
function announce(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3200);
}
for (const dialog of dialogs) {
  dialog.addEventListener('close', () => {
    document.body.classList.toggle('modal-open', dialogs.some(item => item.open));
    if (dialog.id === 'product-dialog' && location.hash.startsWith('#produit/')) history.replaceState(null, '', '#collection');
    // Retirer le formulaire et ses coordonnées dès sa fermeture, même après une annulation.
    if (dialog.id === 'checkout-dialog') $('#checkout-content').innerHTML = '';
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeModal(dialog); } });
}
// Délégation : les cartes et résultats de recherche sont recréés, leurs actions restent accessibles ici.
document.addEventListener('click', event => {
  const close = event.target.closest('[data-close]');
  if (close) closeModal(close.closest('dialog'));
  const product = event.target.closest('[data-product]');
  if (product) showProduct(product.dataset.product);
  const info = event.target.closest('[data-info]');
  if (info) showInfo(info.dataset.info);
});

// Une capsule traverse les catégories : « slogans » regroupe les deux t-shirts et le maillot.
function renderCollection() {
  let products = PRODUCTS.filter(product => filter === 'all' || product.category === filter || product.capsule === filter);
  const sort = $('#sort').value;
  if (sort !== 'featured') products = [...products].sort((a, b) => sort === 'price-asc' ? a.price - b.price : b.price - a.price);
  $('#product-grid').innerHTML = products.map(product => `<article class="product-card"><div class="product-picture ${product.capsule ? 'slogan-product' : ''}"><span class="product-tag ${product.id === 'vest' ? 'yellow' : ''}">${product.label.toUpperCase()}</span><button class="product-image-link" data-product="${product.id}" aria-label="Découvrir ${product.name.toLowerCase()}"><img class="${product.capsule ? 'garment-image' : ''}" src="${product.image}" alt="${product.name}, ${product.color.toLowerCase()}" width="800" height="1000" loading="lazy"></button><button class="quick-add" data-product="${product.id}" aria-label="Choisir les options : ${product.name}">${icon('plus')}</button></div><div class="product-meta"><div class="product-title-row"><h3><button class="product-title" data-product="${product.id}">${product.name}</button></h3><span class="product-price">${money(product.price)}</span></div><p class="product-description">${product.short}</p><div class="product-color"><span class="color-swatch ${product.id}" aria-hidden="true"></span>${product.color}</div></div></article>`).join('');
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', active); });
  renderCollection();
}));
$('#sort').addEventListener('change', renderCollection);
$('#slogans-discover').addEventListener('click', () => {
  document.querySelector('[data-filter="slogans"]').click();
  location.hash = '#collection';
});

function variantButtons(sizes) {
  return sizes.map(size => `<button class="variant" data-size="${size}" aria-pressed="${selectedSize === size}">${size}</button>`).join('');
}
function wireVariants(container, onSelect) {
  container.querySelectorAll('[data-size]').forEach(button => button.addEventListener('click', () => {
    selectedSize = button.dataset.size;
    container.querySelectorAll('[data-size]').forEach(item => item.setAttribute('aria-pressed', item === button));
    onSelect();
  }));
}
// Fiche partageable via #produit/<id>. Une taille doit être choisie si plusieurs variantes existent.
function showProduct(id) {
  const product = PRODUCT_MAP.get(id);
  if (!product) return;
  activeProduct = product;
  selectedSize = product.sizes.length === 1 ? product.sizes[0] : null;
  $('#product-dialog').classList.remove('kit-mode');
  // Ajouter des vues dans PRODUCTS[].views ; aucune modification du gestionnaire de galerie n’est nécessaire.
  const views = product.views || [{image:product.image,label:product.id === 'jersey' ? 'Dos' : 'Produit'}];
  $('#product-detail').innerHTML = `<div class="detail-layout"><div class="detail-gallery"><div class="detail-image"><img id="detail-photo" src="${views[0].image}" alt="${product.name} — ${views[0].label}" width="800" height="800"></div>${views.length > 1 ? `<div class="gallery-options" role="group" aria-label="Vues du produit">${views.map((view,index)=>`<button class="gallery-option" data-view="${index}" aria-pressed="${index === 0}" aria-label="Voir ${view.label.toLowerCase()}"><img src="${view.image}" alt="" width="50" height="50"><span>${view.label}</span></button>`).join('')}</div>` : ''}</div><div class="detail-copy"><span class="eyebrow">LA COLLECTION / ${product.label.toUpperCase()}</span><h2>${product.name}</h2><p class="detail-price">${money(product.price)}</p><p class="detail-description">${product.description}</p><span class="variant-label">TAILLE <span id="selected-variant">${selectedSize || '— À CHOISIR'}</span></span><div class="variants" role="group" aria-label="Choisir une taille">${variantButtons(product.sizes)}</div><button class="button button-dark" id="detail-add" ${selectedSize ? '' : 'disabled'}><span>${selectedSize ? 'Ajouter au panier' : 'Choisissez votre taille'}</span>${icon('plus')}</button><p class="detail-stock-note">${icon('package')} Livraison : modalités à confirmer avant ouverture.</p><ul class="details-list">${product.details.map(detail => `<li>${detail}</li>`).join('')}</ul><p class="provisional-note">${product.note} Prix indicatif, visuel de démonstration.</p></div></div>`;
  const container = $('#product-detail');
  container.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    const view = views[Number(button.dataset.view)];
    $('#detail-photo').src = view.image;
    $('#detail-photo').alt = `${product.name} — ${view.label}`;
    container.querySelectorAll('[data-view]').forEach(item => item.setAttribute('aria-pressed', item === button));
  }));
  wireVariants(container, () => {
    $('#selected-variant').textContent = selectedSize;
    $('#detail-add').disabled = false;
    $('#detail-add span').textContent = 'Ajouter au panier';
  });
  $('#detail-add').addEventListener('click', () => {
    if (!selectedSize) return;
    addItems([{ id: product.id, size: selectedSize, quantity: 1 }]);
    openCart();
  });
  history.replaceState(null, '', `#produit/${product.id}`);
  track('view_item', { ecommerce: { currency: 'EUR', items: [{ item_id: id, item_name: product.name, price: product.price / 100 }] } });
  openModal($('#product-dialog'));
}
function addItems(items) {
  cart = addCartItems(cart, items);
  saveCart();
  track('add_to_cart', { ecommerce: { currency: 'EUR', items: items.map(line => ({ item_id: line.id, item_variant: line.size, quantity: line.quantity, price: PRODUCT_MAP.get(line.id).price / 100 })) } });
}
function openCart() { renderCart(); openModal($('#cart-dialog')); }
$('#cart-open').addEventListener('click', openCart);
// Toute modification rerend les lignes : rétablir le focus sur l’action correspondante après le rendu.
function renderCart() {
  if (!cart.length) {
    $('#cart-content').innerHTML = `<div class="empty-cart">${icon('bag')}<h3>TOUT COMMENCE<br>PAR DU JAUNE.</h3><p>Votre prochaine tenue vous attend.</p><button class="button button-dark" id="empty-discover">Découvrir les essentiels ${icon('arrow')}</button></div>`;
    $('#cart-footer').innerHTML = '';
    $('#empty-discover').addEventListener('click', () => { closeModal($('#cart-dialog')); location.hash = '#collection'; });
    return;
  }
  $('#cart-content').innerHTML = cart.map(line => {
    const product = PRODUCT_MAP.get(line.id);
    const key = cartKey(line.id, line.size);
    return `<article class="cart-line"><img src="${product.image}" alt="${product.name}" width="84" height="105"><div><div class="cart-line-top"><h3>${product.name}</h3><span class="line-price">${money(product.price * line.quantity)}</span></div><p class="line-variant">${product.color} · ${line.size}</p><div class="cart-line-actions"><div class="quantity-control"><button data-quantity="${key}" data-delta="-1" aria-label="Diminuer la quantité de ${product.name}">${icon('minus')}</button><span aria-label="Quantité">${line.quantity}</span><button data-quantity="${key}" data-delta="1" ${line.quantity >= 99 ? 'disabled' : ''} aria-label="Augmenter la quantité de ${product.name}">${icon('plus')}</button></div><button class="remove-item" data-remove="${key}" aria-label="Retirer ${product.name}, ${line.size}">Retirer</button></div></div></article>`;
  }).join('');
  $('#cart-footer').innerHTML = `<div class="cart-total-row"><span>Sous-total</span><span>${money(cartTotal(cart))}</span></div><p>Frais et délais de livraison à confirmer.</p><button class="button button-dark" id="checkout-open">Continuer ma commande ${icon('arrow')}</button><p class="cart-demo">${icon('check')} Parcours de démonstration. Aucun paiement réel.</p>`;
  $('#cart-content').querySelectorAll('[data-quantity]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.quantity;
    const line = cart.find(item => cartKey(item.id, item.size) === key);
    if (!line) return;
    cart = setCartQuantity(cart, key, line.quantity + Number(button.dataset.delta));
    saveCart();
    const replacement = [...$('#cart-content').querySelectorAll('[data-quantity]')].find(item => item.dataset.quantity === key && item.dataset.delta === button.dataset.delta);
    (replacement || $('#cart-dialog [data-close]')).focus();
  }));
  $('#cart-content').querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
    cart = setCartQuantity(cart, button.dataset.remove, 0);
    saveCart();
    ($('#cart-content [data-remove]') || $('#empty-discover')).focus();
  }));
  $('#checkout-open').addEventListener('click', openCheckout);
}

// Ensemble de trois lignes normales, sans prix de pack ni remise cachée.
// Si les IDs du catalogue changent, adapter kitProducts ET les trois ajouts de ce gestionnaire.
$('#kit-open').addEventListener('click', () => {
  selectedSize = null;
  activeProduct = null;
  const kitProducts = ['vest', 'cap', 'tote'].map(id => PRODUCT_MAP.get(id));
  $('#product-dialog').classList.add('kit-mode');
  $('#product-detail').innerHTML = `<div class="kit-dialog-content"><span class="eyebrow">À PORTER ENSEMBLE / 3 PIÈCES</span><h2>VOTRE ENSEMBLE<span>.</span></h2><p>Le gilet jaune, la casquette noire et le tote bag écru. Trois pièces, à retrouver séparément dans votre panier.</p><div class="kit-dialog-images">${kitProducts.map(product => `<img src="${product.image}" alt="${product.name}" width="200" height="200">`).join('')}</div><span class="variant-label">TAILLE DU GILET</span><div class="variants" role="group" aria-label="Choisir la taille du gilet">${variantButtons(PRODUCT_MAP.get('vest').sizes)}</div><div class="kit-summary"><span>Les 3 pièces</span><span>${money(kitProducts.reduce((sum, product) => sum + product.price, 0))}</span></div><button class="button button-dark" id="kit-add" disabled><span>Choisissez la taille du gilet</span>${icon('plus')}</button><p class="provisional-note">Prix indicatifs. Pas de remise appliquée : vous payez la somme des trois articles.</p></div>`;
  wireVariants($('#product-detail'), () => { $('#kit-add').disabled = false; $('#kit-add span').textContent = 'Ajouter les 3 pièces au panier'; });
  $('#kit-add').addEventListener('click', () => {
    if (!selectedSize) return;
    addItems([{ id: 'vest', size: selectedSize, quantity: 1 }, { id: 'cap', size: 'Taille unique', quantity: 1 }, { id: 'tote', size: 'Taille unique', quantity: 1 }]);
    openCart();
  });
  openModal($('#product-dialog'));
});

function renderSearch() {
  const products = searchProducts($('#search-input').value);
  $('#search-results').innerHTML = products.length ? products.map(product => `<button class="search-result" data-product="${product.id}"><img src="${product.image}" alt="" width="64" height="70"><span><strong>${product.name}</strong><small>${product.short}</small></span><b>${money(product.price)}</b>${icon('diagonal')}</button>`).join('') : '<p class="empty-results">Aucun essentiel ne correspond à cette recherche.<br>Essayez « gilet », « cagoule » ou « noir ».</p>';
}
$('#search-open').addEventListener('click', () => { $('#search-input').value = ''; renderSearch(); openModal($('#search-dialog')); $('#search-input').focus(); });
$('#search-input').addEventListener('input', renderSearch);
$('#menu-open').addEventListener('click', () => openModal($('#menu-dialog')));
$('#menu-dialog nav').addEventListener('click', event => { if (event.target.closest('a')) closeModal($('#menu-dialog')); });

// Textes provisoires à compléter avec l’identité et les conditions commerciales du vendeur réel.
const infoContent = {
  contact: { title: 'PARLONS ENSEMBLE.', paragraphs: ['Le service client et son adresse de contact seront renseignés avant l’ouverture de la boutique.', 'Pour cette préversion, vous pouvez consulter les questions fréquentes et tester les produits et le panier.'] },
  legal: { title: 'MENTIONS LÉGALES.', paragraphs: ['JAUNE. est une identité provisoire utilisée pour présenter cette boutique en cours de conception. Ce site de démonstration ne prend pas de commandes réelles.', 'L’identité du vendeur, ses coordonnées, son immatriculation, le responsable de publication et les conditions générales de vente seront complétés avant l’ouverture. Ce texte provisoire ne constitue pas les mentions légales définitives.'] },
  privacy: { title: 'VOTRE CONFIDENTIALITÉ.', paragraphs: ['Cette préversion conserve uniquement votre panier dans le stockage local de votre navigateur. Aucun compte client, paiement ou service de suivi externe n’est connecté.', 'Les informations saisies dans le parcours de démonstration ne sont ni envoyées à un serveur ni conservées après la fermeture de ce parcours. Les événements de navigation sont disponibles en mémoire pour préparer une future mesure d’audience.', 'La politique définitive sera adaptée aux services effectivement utilisés lors de l’ouverture.'] },
  delivery: { title: 'LIVRAISON & RETOURS.', paragraphs: ['Les zones desservies, transporteurs, frais et délais seront définis avec le catalogue final et affichés avant toute commande réelle.', 'Aucune arrivée avant le 17 octobre n’est garantie dans cette préversion. Les conditions de retour et les coordonnées du service client seront complétées avant l’ouverture des ventes.'] }
};
function showInfo(key) {
  const data = infoContent[key];
  if (!data) return;
  $('#info-content').innerHTML = `<span class="eyebrow">JAUNE. / INFORMATIONS</span><h2>${data.title}</h2>${data.paragraphs.map(p => `<p>${p}</p>`).join('')}<button class="button button-dark" id="info-faq">Consulter les questions ${icon('arrow')}</button>`;
  $('#info-faq').addEventListener('click', () => { closeModal($('#info-dialog')); location.hash = '#questions'; });
  openModal($('#info-dialog'));
}

// SIMULATION UNIQUEMENT : ce parcours ne contacte aucun service de paiement ou de commande.
// Pour une vente réelle, créer une commande côté serveur et recalculer les prix/variantes avant paiement.
function openCheckout() {
  if (!cart.length) return;
  track('begin_checkout', { ecommerce: { currency: 'EUR', value: cartTotal(cart) / 100 } });
  $('#checkout-content').innerHTML = `<div class="checkout-content"><span class="eyebrow">JAUNE. / VOTRE COMMANDE</span><h2>ON Y EST PRESQUE<span>.</span></h2><p class="checkout-demo"><strong>Parcours de démonstration.</strong> Utilisez des coordonnées fictives pour tester. Aucun paiement, aucune commande ni transmission de données.</p><div class="checkout-layout"><form class="checkout-form" id="checkout-form"><label class="full">Adresse e-mail<input type="email" name="email" placeholder="vous@exemple.fr" autocomplete="off" required maxlength="120"></label><label>Prénom<input type="text" name="first-name" autocomplete="off" required maxlength="60"></label><label>Nom<input type="text" name="last-name" autocomplete="off" required maxlength="60"></label><label class="full">Adresse<input type="text" name="address" autocomplete="off" placeholder="Numéro et rue" required maxlength="140"></label><label>Code postal<input type="text" name="postal-code" inputmode="numeric" pattern="[0-9]{5}" title="Saisissez les 5 chiffres du code postal" autocomplete="off" required maxlength="5"></label><label>Ville<input type="text" name="city" autocomplete="off" required maxlength="100"></label><label class="full">Pays<select name="country"><option>France</option></select></label><button type="submit" class="button button-dark full">Simuler ma commande ${icon('arrow')}</button><p class="full">Les moyens de paiement seront raccordés avant l’ouverture des ventes. Aucun numéro de carte n’est demandé.</p></form><aside class="checkout-summary" aria-label="Récapitulatif de commande"><h3>VOTRE SÉLECTION.</h3>${cart.map(line => { const product = PRODUCT_MAP.get(line.id); return `<div class="checkout-summary-line"><span>${line.quantity} × ${product.name}<small>${line.size}</small></span><strong>${money(product.price * line.quantity)}</strong></div>`; }).join('')}<div class="checkout-summary-total"><span>Sous-total</span><span>${money(cartTotal(cart))}</span></div><p>Frais de livraison non définis. Le total définitif sera affiché avant le paiement réel.</p></aside></div></div>`;
  $('#checkout-form').addEventListener('submit', event => {
    // Empêcher la soumission réseau du formulaire. Ne pas stocker les champs dans le panier ou les analytics.
    event.preventDefault();
    const count = cartCount(cart);
    const total = money(cartTotal(cart));
    $('#checkout-content').innerHTML = `<div class="order-success">${icon('check')}<span class="eyebrow" style="justify-content:center;margin-bottom:20px">SIMULATION TERMINÉE</span><h2>VOTRE SÉLECTION<br>EST PRÊTE<span>.</span></h2><p>${count} article${count > 1 ? 's' : ''} · Sous-total ${total}</p><p>Le parcours fonctionne. Aucun paiement n’a été effectué, aucune commande n’a été créée et vos coordonnées n’ont pas été enregistrées.</p><p>Votre panier reste disponible pour poursuivre vos essais.</p><button class="button button-dark" id="success-return">Retour à la collection ${icon('arrow')}</button></div>`;
    $('#success-return').addEventListener('click', () => { closeModal($('#checkout-dialog')); location.hash = '#collection'; announce('Votre panier a été conservé.'); });
    $('#success-return').focus();
  });
  // Statut explicite, pas un bouton Apple Pay : le prestataire affichera le vrai wallet selon compatibilité.
  const paymentStatus = document.createElement('p');
  paymentStatus.className = 'full';
  paymentStatus.id = 'payment-status';
  paymentStatus.setAttribute('role', 'status');
  paymentStatus.textContent = 'Apple Pay — intégration en préparation. Aucun paiement Apple Pay disponible dans cette préversion.';
  $('#checkout-form').append(paymentStatus);
  if (PAYMENT_CONFIG.enabled && PAYMENT_CONFIG.mode === 'test') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-dark full';
    button.id = 'payment-test-open';
    button.textContent = 'Ouvrir le paiement test';
    paymentStatus.textContent = 'Paiement test uniquement. Apple Pay sera proposé par le prestataire si votre appareil et votre Wallet sont compatibles.';
    $('#checkout-form').append(button);
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const cancel = () => controller.abort();
      $('#checkout-dialog').addEventListener('close', cancel, { once: true });
      paymentStatus.textContent = 'Préparation du paiement test…';
      try {
        const url = await requestCheckout(cart, PAYMENT_CONFIG, { signal: controller.signal });
        if (controller.signal.aborted || !$('#checkout-dialog').open) return;
        window.location.assign(url);
      } catch {
        if ($('#checkout-dialog').open && button.isConnected) paymentStatus.textContent = 'Paiement test indisponible. Votre panier est conservé ; aucun paiement confirmé.';
      } finally {
        clearTimeout(timeout);
        $('#checkout-dialog').removeEventListener('close', cancel);
        button.disabled = false;
      }
    });
  }
  openModal($('#checkout-dialog'));
}
// Synchroniser les onglets du même navigateur ; la clé est aussi utilisée dans store.mjs.
window.addEventListener('storage', event => { if (event.key === 'jaune-cart-v1') { cart = readSavedCart(storage); saveCart(); } });
window.addEventListener('hashchange', () => { if (location.hash.startsWith('#produit/')) showProduct(location.hash.split('/')[1]); });
// Initialisation : catalogue, restauration du panier puis ouverture d’une fiche si son fragment est présent.
$('#catalog-count').textContent = String(PRODUCTS.length).padStart(2, '0');
renderCollection();
saveCart();
if (location.hash.startsWith('#produit/')) showProduct(location.hash.split('/')[1]);
