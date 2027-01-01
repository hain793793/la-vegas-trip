/* 여행 이야기 PWA (v2 multi-trip) — static asset cache for instant launch */
var CACHE = 'yeohaeng-pwa-v14-3';
var ASSETS = [
  './',
  './index.html',
  './guide.html',
  './payload-la.bin',
  './payload-master.bin',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './la-route-cute.png',
  './vegas-route-cute.png',
  './cover-mk-la.jpg',
  './cover-mk-vegas.jpg',
  './cover-mk-canyon.jpg',
  './install-guide.png',
  './install-guide-iphone.png',
  './install-guide-android.png',
  './install-guide-mac.png',
  './install-guide-windows.png',
  './mail-forward-guide.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS.map(function (url) {
        return new Request(url, { cache: 'reload' });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return null; });
      if (cached) return cached;
      return network.then(function (res) {
        if (res) return res;
        return new Response('오프라인 상태야!', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});
