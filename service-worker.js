const CACHE_NAME = "bwc-admin-shell-v2";
const APP_SHELL = [
  "./admin.html",
  "./assets/admin-app-icon.svg?v=20261206-logo"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("bwc-admin-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Keep auth, booking data, and all non-GET requests online and uncached.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./admin.html", copy));
          }
          return response;
        })
        .catch(async () => (await caches.match("./admin.html")) || Response.error())
    );
    return;
  }

  if (url.pathname.endsWith("/assets/admin-app-icon.svg")) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});