// IOU family edition – siden hentes alltid fra nett først. Uten nett brukes siste lagrede versjon.
const VERSION = 'iou-1.0';
const CORE = ['./', './manifest.webmanifest', './ikon-192.png', './ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('iou-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('versjon.json')) return;
  const page = e.request.mode === 'navigate';
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(page ? './' : e.request, c)); }
    return r;
  }).catch(() => caches.match(page ? './' : e.request).then(r => r || Response.error())));
});
