// IOU family edition – siden hentes alltid fra nett først. Uten nett brukes siste lagrede versjon.
const VERSION = 'iou-1.1-ikon2';   // nytt app-ikon 29.12.2026. Appen selv er fortsatt versjon 1.1
const CORE = ['./', './manifest.webmanifest', './ikon-192.png', './ikon-512.png', './ikon-maskable-512.png'];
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
// Varselet er tomt fra mottakeren. Teksten er fast og sier ikke hva det gjelder.
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('IOU family edition', { body: 'Du har fått en ny beskjed.', icon: 'ikon-192.png', tag: 'iou', renotify: true })));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(a => { const c = a.find(c => c.url.includes('/iou/')); return c ? c.focus() : self.clients.openWindow('./'); })); });
