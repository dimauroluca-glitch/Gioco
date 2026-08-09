const CACHE_NAME = 'neon-rpg-v2'; // Aggiornato a v2 per forzare il refresh
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './game.js'
];

// Installa il Service Worker e salva i file aggiornati
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Cancella le vecchie cache (come la v1) per sbloccare la griglia offline
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Intercetta le richieste e carica i file corretti dalla nuova cache
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});
