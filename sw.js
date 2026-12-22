// Bira Mahzenim - Service Worker (v322)
// Ag-oncelikli: internet varsa her zaman en guncel surum, yoksa onbellek.
const CACHE_NAME = 'biramahzenim-cache-v1';

self.addEventListener('install', function (event) {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys()
            .then(function (names) {
                return Promise.all(
                    names.filter(function (n) { return n !== CACHE_NAME; })
                         .map(function (n) { return caches.delete(n); })
                );
            })
            .then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (event) {
    if (event.request.method !== 'GET') return;

    var url;
    try { url = new URL(event.request.url); } catch (e) { return; }
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then(function (response) {
                // v322: yalnizca basarili (200) yanitlar onbellege girer
                if (response && response.ok && response.status === 200 && response.type === 'basic') {
                    var kopya = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        return cache.put(event.request, kopya);
                    }).catch(function () {});
                }
                return response;
            })
            .catch(function () {
                return caches.match(event.request).then(function (cached) {
                    return cached || Response.error();
                });
            })
    );
});
