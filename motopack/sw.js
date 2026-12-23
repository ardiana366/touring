/**
 * MotoPack — Offline-First Service Worker
 * Menggunakan path relatif sehingga bekerja baik di root maupun subpath GitHub Pages.
 */

const CACHE_NAME = 'motopack-v2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/variables.css',
  './css/base.css',
  './css/layout.css',
  './css/components.css',
  './css/motorcycle.css',
  './css/responsive.css',
  './js/app.js',
  './js/utils.js',
  './js/icons.js',
  './js/storage.js',
  './js/state.js',
  './js/progress.js',
  './js/sampleData.js',
  './js/motorcycle.js',
  './js/trips.js',
  './js/bags.js',
  './js/groups.js',
  './js/checklist.js',
  './js/search.js',
  './js/backup.js',
  './js/settings.js',
  './js/pwa.js',
  './js/router.js',
  './assets/vendor/lucide.min.js',
  './assets/vendor/sortable.min.js',
  './assets/icons/icon.svg',
  './assets/icons/icon-maskable.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/motorcycle/motorcycle-top.svg',
  './assets/luggage/tankbag.svg',
  './assets/luggage/sidebag.svg',
  './assets/luggage/hardcase-side.svg',
  './assets/luggage/drybag.svg',
  './assets/luggage/duffelbag.svg',
  './assets/luggage/topbox.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('motopack-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network first with cached app-shell fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static assets: cache first, update in background (stale-while-revalidate)
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
