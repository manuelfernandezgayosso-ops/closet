// Keeps the app working offline. Network first, so an update on GitHub shows up on the next open.
const CACHE = 'closet-app-v2';
const AI = 'closet-ai-v1';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'engine.js', 'db.js', 'photo.js', 'weather.js', 'recognise.js', 'manifest.webmanifest', 'fonts/hanken.woff2', 'icons/180.png', 'icons/192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('closet-app-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // The recogniser is about 41 MB and never changes under the same name, so download it once.
  if (u.pathname.includes('/ai/')) {
    e.respondWith((async () => {
      const store = await caches.open(AI); const hit = await store.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) e.waitUntil(store.put(e.request, r.clone()).catch(() => {}));
      return r;
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!cached) return net;
    net.catch(() => {});
    // On a slow connection, do not keep someone waiting while they get dressed.
    return Promise.race([net, new Promise((ok) => setTimeout(() => ok(cached), 1500))]).catch(() => cached);
  })());
});
