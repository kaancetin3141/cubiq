/* Cubiq Service Worker v3 — çevrimdışı PWA
   Strateji: NETWORK-FIRST (çevrimiçiyken hep taze dosyalar; çevrimdışında önbellek).
   /api/* uçları daima ağa gider (liderlik/bulut çevrimdışında sessizce düşer).
   Sürüm notu: network-first tazeliği zaten sağlar; CACHE adı yalnız şema kırılımında
   değişir. v3: mobil viewport düzeltmesi (renderer/main) — eski v2 önbelleği temizlenir.
   v4: js/album.js eklendi.
   v5: img/ (3B blok malzemeleri ve ikonlar) eklendi.
   v6: js/event.js eklendi.
   v7: img/ice.webp eklendi. */

const CACHE = "cubiq-shell-v7";
const SHELL = [
  "/",
  "/index.html",
  "/css/styles.css",
  "/js/pieces.js",
  "/js/themes.js",
  "/js/store.js",
  "/js/api.js",
  "/js/album.js",
  "/js/event.js",
  "/js/game.js",
  "/js/renderer.js",
  "/js/main.js",
  "/manifest.json",
  "/icon.svg",
  "/img/blocks.webp",
  "/img/bomb.webp",
  "/img/boom.webp",
  "/img/brain.webp",
  "/img/brick.webp",
  "/img/broom.webp",
  "/img/calendar.webp",
  "/img/coin.webp",
  "/img/comet.webp",
  "/img/crown.webp",
  "/img/flame.webp",
  "/img/gem.webp",
  "/img/hammer.webp",
  "/img/ice.webp",
  "/img/shooting.webp",
  "/img/sparkle.webp",
  "/img/star.webp",
  "/img/target.webp",
  "/img/trophy.webp",
  "/img/volcano.webp",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit || caches.match("/index.html"))
      )
  );
});
