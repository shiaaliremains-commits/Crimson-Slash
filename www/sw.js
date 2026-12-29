const CACHE_NAME = 'crimson-slash-v8.1.0';
const CORE_ASSETS = ['./','./index.html','./styles.css','./hospital.css','./app.js','./hospital.js','./manifest.json','./assets/hands/grab.png','./assets/hands/hand_grip_tilted.png','./assets/hands/hand_open.png','./assets/hands/hand_point_right.png','./assets/hands/open.png','./assets/hands/point.png'];
const STATIC_RE = /\.(html|css|js|json|png|svg|webp|woff2?)$/i;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()).catch((err) => console.warn('[SW:install]', err))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()).catch((err) => console.warn('[SW:activate]', err))
  );
});

function fetchWithTimeout(req, ms) {
  if (typeof AbortController === 'undefined') return fetch(req);
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { signal: ctrl.signal }).finally(() => clearTimeout(id));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (!isNav && !url.pathname.endsWith('/') && !STATIC_RE.test(url.pathname)) return;
  e.respondWith(
    fetchWithTimeout(req, 4000).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const cp = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, cp)).catch((err) => console.warn('[SW:put]', err));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      if (isNav) return caches.match('./index.html', { ignoreSearch: true });
      return new Response('', { status: 503, statusText: 'Offline' });
    }))
  );
});
