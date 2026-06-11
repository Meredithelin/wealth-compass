/* 财富罗盘 · Service Worker
   只缓存本站外壳（同源文件），实现离线可用。
   行情接口是跨域请求（type 非 basic），不会被缓存，始终走网络拿实时数据。
   改动任何资源后，请把 CACHE 版本号 +1，确保用户装入最新文件。 */
const CACHE = "wealth-compass-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./content.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const network = fetch(e.request).then((resp) => {
        // 只缓存同源外壳文件（type === "basic"）；行情接口是 cors/opaque，不缓存
        if (resp && resp.status === 200 && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return resp;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
