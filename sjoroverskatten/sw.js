// Sjørøverskatten – service worker
// Selve spillet (index.html) hentes alltid fra nett først, så nye versjoner kommer med en gang
// når mobilen er på nett. Uten nett brukes siste lagrede versjon.
// Bytt VERSION når ikoner eller andre filer enn index.html endres.
const VERSION = 'sr-2026-12-25-1';
const CORE = ['./', './index.html', './manifest.webmanifest', './ikon-192.png', './ikon-512.png', './ikon-maskable-512.png'];
const LYD = ["blekksprut.webp", "blekksprut_s.webp", "blodnebb_ara.webp", "blodnebb_ara_s.webp", "blodnebb_ara_sil.webp", "blodnebb_kakadu.webp", "blodnebb_kakadu_s.webp", "blodnebb_kakadu_sil.webp", "fillip.webp", "fillip_s.webp", "kare.webp", "kare_s.webp", "krokhans.webp", "krokhans_s.webp", "mango.webp", "mango_s.webp", "sara.webp", "sara_s.webp", "svartpote.webp", "svartpote_s.webp"].map(k => `./img/${k}`);
const CDN = ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(CORE);
    await Promise.all(LYD.map(u => c.add(u).catch(() => {})));
    await Promise.all(CDN.map(u => c.add(u).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.hostname === 'ntfy.sh') return; // varsler går alltid rett på nett
  const isPage = r.mode === 'navigate' || url.pathname.endsWith('/sjoroverskatten/') || url.pathname.endsWith('/index.html');
  if (isPage) {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); }
    return res;
  })));
});
