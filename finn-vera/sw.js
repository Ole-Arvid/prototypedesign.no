// Finn Vera – service worker
// Selve spillet (index.html) hentes alltid fra nett først, så nye versjoner kommer med en gang
// når mobilen er på nett. Uten nett brukes siste lagrede versjon.
// Bytt VERSION når ikoner eller andre filer enn index.html endres.
const VERSION = 'fv-2027-01-02-3';
const CORE = ['../delekasse/gps/gps-1.0.0.js', '../delekasse/voksenvarsel/voksenvarsel-1.0.0.js', './', './index.html', './manifest.webmanifest', './ikon-192.png', './ikon-512.png', './ikon-maskable-512.png'];
const LYD = ["anya_intro_inne", "anya_intro_ute", "anya_hoyre", "anya_venstre", "anya_rett", "anya_bak", "anya_opp", "anya_ned", "anya_varmere", "anya_kaldere", "anya_naer", "anya_feil_hoyre", "anya_feil_venstre", "anya_riktig_hoyre", "anya_riktig_venstre", "anya_horte", "anya_bra", "anya_alle", "anya_alarm1", "anya_alarm2", "anya_alarm3", "anya_alarm3_varsel", "anya_inne_igjen", "anya_gjem_igjen", "anya_squawk", "rop_vera", "rop_truls", "rop_ugla", "rop_gunnar", "rop_helene", "rop_gudmund", "fant_vera", "fant_truls", "fant_ugla", "fant_gunnar", "fant_helene", "fant_gudmund", "fare_vei_naer", "fare_vei_stopp", "fare_vann_naer", "fare_vann_stopp", "fare_bratt_naer", "fare_bratt_stopp", "fare_annet_naer", "fare_annet_stopp"].map(k => `./lyd/${k}.mp3`);
const CDN = ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(CORE);
    await Promise.all(LYD.map(u => c.add(u).catch(() => {})));
    await Promise.all(CDN.map(u => c.add(u).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fv-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.hostname === 'ntfy.sh') return; // varsler går alltid rett på nett
  const isPage = r.mode === 'navigate' || url.pathname.endsWith('/finn-vera/') || url.pathname.endsWith('/index.html');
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
