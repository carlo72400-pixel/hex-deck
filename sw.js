/* HEX DECK v6 Offline-First PWA Service Worker (400 Spells across 8 Tabs + 120 Rituals + xxxHOLiC Anime Layered Plates) */

const CACHE_NAME = "hex-deck-v17";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/tokens.css",
  "./css/layout.css",
  "./css/cards.css",
  "./css/previews.css",
  "./data/spells.json",
  "./data/rituals.json",
  "./js/sfx.js",
  "./js/preview-engine.js",
  "./js/fusion-engine.js",
  "./js/drag-drop.js",
  "./js/cast-bridge.js",
  "./js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./art/board-tabletop.webp",
  "./art/fusion-altar.webp",
  "./art/frame-common.webp",
  "./art/frame-rare.webp",
  "./art/frame-mythic.webp",
  "./art/card-back.webp",
  "./art/popout-lilies.webp",
  "./art/orb-cast.webp",
  "./art/plate-holic-hero.webp",
  "./art/plate-holic-hero-subject.webp",
  "./art/plate-holic-wall.webp",
  "./art/plate-holic-wall-subject.webp",
  "./art/plate-holic-stage.webp",
  "./art/plate-holic-stage-subject.webp",
  "./art/plate-3d-relic.webp",
  "./art/plate-holic-words.webp",
  "./art/plate-holic-music.webp",
  "./art/plate-holic-3dstage.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
