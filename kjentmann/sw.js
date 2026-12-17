// Kjentmann service worker: appen og nedlastede turer virker uten dekning.
const SKALL = "kjentmann-skall-v27";
const FILER = ["./", "index.html", "manifest.webmanifest", "ikon-192.png", "ikon-512.png",
  "lib/leaflet.js", "lib/leaflet.css", "turer/index.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SKALL).then(c => c.addAll(FILER)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(
    k.filter(n => n.startsWith("kjentmann-skall-") && n !== SKALL).map(n => caches.delete(n))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const egen = url.origin === location.origin;

  // Sider: nett først (nyeste versjon), lagret kopi uten dekning
  if (req.mode === "navigate") {
    e.respondWith(fetch(req.url, { cache: "no-cache" }).then(r => {
      const kopi = r.clone(); caches.open(SKALL).then(c => c.put("index.html", kopi)); return r;
    }).catch(() => caches.match("index.html")));
    return;
  }
  // Turdata og turliste: nett først, så lagret
  if (egen && (url.pathname.includes("/turer/") || url.pathname.includes("/lag/"))) {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => {
      const kopi = r.clone(); caches.open(SKALL).then(c => c.put(req, kopi)); return r;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  // Lyd: nett først (så ny innlesing når fram), oppdater nedlastet kopi; lagret kopi uten dekning
  if (egen && url.pathname.includes("/lyd/")) {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => {
      if (r.status === 200) {
        const kopi = r.clone();
        caches.keys().then(navn => navn.filter(n => n.startsWith("kjentmann-tur-")).forEach(n =>
          caches.open(n).then(c => c.match(req, { ignoreSearch: true }).then(h => h && c.put(req, kopi.clone())))));
      }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  // Kartbiter og appfiler: lagret først, ellers nett
  e.respondWith(caches.match(req, { ignoreSearch: egen }).then(hit => hit || fetch(req)));
});
