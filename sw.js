// Réseau d'abord pour la page et les textes (les mises à jour arrivent toujours), cache en secours hors ligne.
// Musiques, polices et images : cache d'abord, elles ne changent qu'avec le numéro de version.
const CACHE = 'cadeaux-lala-f7167f7c';
const LOURD = ['musique/enveloppe.bin', 'musique/poeme.bin', 'musique/enveloppe.m4a', 'musique/poeme.m4a', 'img/affiche.jpg', ...['caveat', 'josefin', 'poiret', 'pressstart', 'tangerine', 'unifraktur'].map((p) => `polices/${p}.woff2`)];
const FICHIERS = ['./', 'style.css', 'contenu.js', 'son.js', 'pixels.js', 'app.js', 'manifest.json', 'rappel.ics', 'icons/icon-192.png', 'icons/icon-180.png', ...LOURD];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'no-cache' }))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // météo : direct
  const garde = () => caches.match(e.request, { ignoreSearch: true });
  const reseau = () => fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.status === 200) { const k = r.clone(); caches.open(CACHE).then((c) => c.put(u.origin + u.pathname, k)); } return r; });
  e.respondWith(LOURD.some((f) => u.pathname.endsWith('/' + f)) ? garde().then((r) => r || reseau()) : reseau().catch(garde));
});
