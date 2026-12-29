// 同じドメイン（github.io）の他アプリのキャッシュを消さないよう、接頭辞で区別する
const CACHE_PREFIX = "ponjan-";
const CACHE_NAME = CACHE_PREFIX + "v1";

const ASSETS = [
  "./",
  "manifest.webmanifest",
  "css/style.css",
  "css/animations.css",
  "js/data/yaku.js",
  "js/storage.js",
  "js/state.js",
  "js/game.js",
  "js/screens/start.js",
  "js/screens/playerSetup.js",
  "js/screens/winEntry.js",
  "js/screens/game.js",
  "js/screens/result.js",
  "js/screens/history.js",
  "js/router.js",
  "js/install.js",
  "js/main.js",
  "icons/icon-192.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// オンライン時は常に最新版を使い、オフライン時だけキャッシュを使う
async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true })
      || (request.mode === "navigate" && await cache.match("./"));
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(networkFirst(request));
});
