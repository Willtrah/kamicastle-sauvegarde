// Kami hors-ligne. Interface et médias : cache d'abord, rafraîchi en arrière-plan.
// Annonces (veille) : réseau d'abord, dernière copie si hors-ligne. Chambre, planète, envois : jamais en cache.
const CACHE = 'kami-v1';
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try { const liste = await (await fetch('./hors-ligne.json', { cache: 'no-store' })).json(); await c.addAll(liste); } catch { /* installation partielle */ }
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (/\/(chambre|planete)\//.test(u.pathname)) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(rep => { const copie = rep.clone(); caches.open(CACHE).then(c => c.put('./index.html', copie)); return rep; }).catch(async () => (await caches.match('./index.html')) || Response.error()));
    return;
  }
  if (/\/veille\//.test(u.pathname)) {
    e.respondWith(fetch(r).then(rep => { if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(r, copie)); } return rep; }).catch(async () => (await caches.match(r, { ignoreSearch: true })) || Response.error()));
    return;
  }
  e.respondWith(caches.match(r).then(enCache => {
    const reseau = fetch(r).then(rep => { if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(r, copie)); } return rep; });
    return enCache || reseau;
  }));
});
