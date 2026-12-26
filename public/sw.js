// network first, cached shell when offline
self.addEventListener("install", e => e.waitUntil(caches.open("kb1").then(c => c.addAll(["/", "/manifest.json"]))));
self.addEventListener("fetch", e => {
  if (e.request.method === "GET" && !e.request.url.includes("/api/"))
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
