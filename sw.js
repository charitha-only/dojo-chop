const CACHE_NAME = 'dojo-chop-v1';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './manifest.json',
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
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
