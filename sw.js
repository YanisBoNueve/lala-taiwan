// Réseau d'abord (les mises à jour arrivent toujours), cache en secours hors ligne.
const CACHE = 'cadeaux-lala-v2';
const FICHIERS = ['./', 'style.css', 'contenu.js', 'son.js', 'pixels.js', 'app.js', 'manifest.json', 'img/affiche.jpg', 'rappel.ics', 'icons/icon-192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const police = /fonts\.(googleapis|gstatic)\.com/.test(e.request.url);
  if (!police && new URL(e.request.url).origin !== self.location.origin) return; // météo et YouTube : direct
  const reseau = () => fetch(e.request, police ? {} : { cache: 'no-cache' }).then((r) => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, k)); } return r; });
  e.respondWith(police ? caches.match(e.request).then((r) => r || reseau()) : reseau().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
