const CACHE_NAME = "memberhub-static-v2";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./menu.html",
  "./laporan.html",
  "./tunggakan_member.html",
  "./manifest.json",
  "./assets/js/config.js",
  "./assets/js/auth.js",
  "./assets/js/format.js",
  "./assets/js/api.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Jangan cache request ke Google Apps Script / API eksternal agar data selalu terbaru
  if (url.hostname.includes("script.google.com") || url.hostname.includes("googleusercontent.com")) {
    return;
  }

  // Hanya tangani aset pada origin yang sama (GitHub Pages)
  if (url.origin !== self.location.origin) return;

  // Untuk halaman HTML: utamakan jaringan agar update terbaru cepat terbaca, fallback ke cache
  if (request.mode === "navigate" || url.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(request)
        .then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match("./menu.html")))
    );
    return;
  }

  // Untuk aset statis (JS, CSS, ikon, manifest): cache-first lalu perbarui di latar belakang
  event.respondWith(
    caches.match(request).then(cached => {
      const fetchPromise = fetch(request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
