// HaidCare service worker: hanya menyimpan berkas aplikasi (shell).
// Permintaan ke server Apps Script (script.google.com) TIDAK pernah di-cache,
// karena berisi data siswi yang tidak boleh tersimpan di perangkat.
const VERSI_CACHE = 'haidcare-shell-1.5.16';
const BERKAS_SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-512-maskable.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(VERSI_CACHE).then(function (c) { return c.addAll(BERKAS_SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (daftar) {
      return Promise.all(daftar.filter(function (k) { return k !== VERSI_CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  // Hanya berkas dari origin yang sama; lainnya (termasuk Apps Script) dibiarkan lewat tanpa cache
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        const salinan = res.clone();
        caches.open(VERSI_CACHE).then(function (c) { c.put(req, salinan); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hasil) {
        return hasil || caches.match('./index.html');
      });
    })
  );
});
