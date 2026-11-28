const CACHE_NAME = 'dojo-chop-v13';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './manifest.json',
  './assets/bg_temple_clean.jpg',
  './assets/tree_segment.png',
  './assets/tree_branch_left.png',
  './assets/tree_branch_right.png',
  './assets/shinobi_moves.jpg',
  './assets/shinobi_punch_left.png',
  './assets/shinobi_punch_right.png',
  './assets/shinobi_duck.png',
  './assets/shinobi_kick.png',
  './assets/shinobi_ready_right.png',
  './assets/shinobi_sheet.jpg',
  './assets/shinobi_side.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './src/main.js',
  './src/config.js',
  './src/storage.js',
  './src/audio.js',
  './src/haptics.js',
  './src/services/economy.js',
  './src/services/leaderboard.js',
  './src/services/achievements.js',
  './src/graphics/renderer.js',
  './src/graphics/skins.js',
  './src/engine/game.js',
  './src/ui/ui-manager.js'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-First with Cache Fallback
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return networkRes;
      })
      .catch(() =>
        caches.match(e.request, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
