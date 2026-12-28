const CACHE_NAME = 'crimson-slash-v7.1.0';
const CORE_ASSETS = ['./','./index.html','./styles.css','./hospital.css','./app.js','./hospital.js','./manifest.json'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r && r.status === 200 && r.type === 'basic') { const cp = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request).then((c) => c || caches.match('./index.html')))
  );
});
