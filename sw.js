const CACHE = 'rtr-v15';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './zakat.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Network first, so updates show up; cache when offline.
// Pages are always re-checked with the server (no stale browser copy), and the offline
// fallback ignores ?lang=, so the plain link and the language links all open the app.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return; // skip analytics and other external requests
  const nav = req.mode === 'navigate';
  e.respondWith(fetch(nav ? new Request(req.url, { cache: 'no-cache', credentials: req.credentials }) : req)
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
