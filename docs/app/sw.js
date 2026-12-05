// Offline cache for the web app. Bump VERSION on every release so phones pick up the new files.
const VERSION = 'alsim-0.3.1';
const FILES = [
  './', './index.html', './app.css', './manifest.webmanifest',
  './js/main.js', './js/nav.js', './js/util.js', './js/content.js', './js/academy.js', './js/sims.js', './js/sims2.js',
  './js/model.js', './js/schematic.js', './js/simulator.js', './js/tools.js', './js/catalog.js', './js/exams.js', './js/help.js',
  '../assets/base.css', '../assets/icon.svg', '../assets/icon-192.png',
  '../assets/fonts/archivo-latin-standard-normal.woff2', '../assets/fonts/archivo-latin-ext-standard-normal.woff2',
  ...['nym3x15', 'nym3x25', 'nym5x25', 'h07vk', 'mcb', 'rcd', 'rcbo', 'spd', 'mainswitch', 'schuko', 'wallswitch', 'wago', 'flushbox', 'jbox', 'ledbulb']
    .map((id) => `../assets/katalog/${id}.jpg`),
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('alsim-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// network first, so updates show up at once; the cache is the fallback when offline
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
