// Short Times — service worker. Caches the app shell so the paper opens
// instantly and works offline with the last fetched edition.
// Bump CACHE_NAME when the shell (index/style/script/icons) changes.
var CACHE_NAME = 'short-times-v1';
var CORE = [
  './',
  'index.html',
  'style.css',
  'script.js',
  'manifest.webmanifest',
  'archive.html',
  'data/archive.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'favicon.svg',
  'favicon.ico'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE_NAME;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function sameOrigin(url) {
  return new URL(url).origin === self.location.origin;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || !sameOrigin(req.url)) return;

  var url = new URL(req.url);
  var isNews = url.pathname.indexOf('/news/') !== -1;
  var isArchiveData = url.pathname.indexOf('/data/archive.json') !== -1;

  if (req.mode === 'navigate') {
    // App pages: fresh when online, cached shell when offline.
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match('index.html');
      })
    );
    return;
  }

  if (isNews || isArchiveData) {
    // Daily editions + archive list: fresh first, cached edition as fallback.
    event.respondWith(
      fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req);
      })
    );
    return;
  }

  // Everything else same-origin (CSS, JS, icons, fonts fall through):
  // cache first, network fills the cache.
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
