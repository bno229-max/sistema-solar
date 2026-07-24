/* Sistema Solar 3D — service worker (app-shell + CDN cache para uso offline) */
const CACHE = 'sistema-solar-v5';
const ASSETS = [
  'index.html',
  'sistema-solar.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'textures/sun.jpg',
  'textures/mercury.jpg',
  'textures/venus.jpg',
  'textures/earth.jpg',
  'textures/earth_clouds.jpg',
  'textures/moon.jpg',
  'textures/mars.jpg',
  'textures/jupiter.jpg',
  'textures/saturn.jpg',
  'textures/saturn_ring.png',
  'textures/uranus.jpg',
  'textures/neptune.jpg'
];

self.addEventListener('install', e => {
  // cache:'reload' ignora o cache HTTP do navegador — garante versões novas dos assets
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))
  ).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // cache-first com atualização em segundo plano (inclui CDN do Three.js)
  e.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
