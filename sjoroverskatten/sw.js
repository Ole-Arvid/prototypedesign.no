// Sjørøverskatten – service worker
// Selve spillet (index.html) hentes alltid fra nett først, så nye versjoner kommer med en gang
// når mobilen er på nett. Uten nett brukes siste lagrede versjon.
// Bytt VERSION når ikoner eller andre filer enn index.html endres.
const VERSION = 'sr-2027-01-02-3';
const CORE = ['../delekasse/gps/gps-1.0.0.js', '../delekasse/voksenvarsel/voksenvarsel-1.0.0.js', './', './index.html', './manifest.webmanifest', './ikon-192.png', './ikon-512.png', './ikon-maskable-512.png'];
const LYD = ["img/blekksprut.webp", "img/blekksprut_s.webp", "img/blodnebb_ara.webp", "img/blodnebb_ara_s.webp", "img/blodnebb_ara_sil.webp", "img/blodnebb_ara_fly.webp", "img/blodnebb_kakadu_fly.webp", "img/blodnebb_kakadu.webp", "img/blodnebb_kakadu_s.webp", "img/blodnebb_kakadu_sil.webp", "img/fillip.webp", "img/fillip_s.webp", "img/kare.webp", "img/kare_s.webp", "img/kiste.webp", "img/krokhans.webp", "img/krokhans_s.webp", "img/mango.webp", "img/mango_s.webp", "img/sara.webp", "img/sara_s.webp", "img/svartpote.webp", "img/svartpote_s.webp", "lyd/s_krokhans.mp3", "lyd/s_sara.mp3", "lyd/s_fillip.mp3", "lyd/s_svartpote.mp3", "lyd/s_mango.mp3", "lyd/s_kare.mp3", "lyd/s_blekksprut.mp3", "lyd/b_alarm1.mp3", "lyd/b_alarm2.mp3", "lyd/b_alarm3.mp3", "lyd/b_alarm3v.mp3", "lyd/b_innenfor.mp3", "lyd/b_fare_vei_naer.mp3", "lyd/b_fare_vei_stopp.mp3", "lyd/b_fare_vann_naer.mp3", "lyd/b_fare_vann_stopp.mp3", "lyd/b_fare_bratt_naer.mp3", "lyd/b_fare_bratt_stopp.mp3", "lyd/b_fare_annet_naer.mp3", "lyd/b_fare_annet_stopp.mp3", "lyd/b_alle.mp3", "lyd/b_bab1.mp3", "lyd/b_bab2.mp3", "lyd/b_bak1.mp3", "lyd/b_bak2.mp3", "lyd/b_falsk1.mp3", "lyd/b_falsk2.mp3", "lyd/b_falsk3.mp3", "lyd/b_feilB1.mp3", "lyd/b_feilB2.mp3", "lyd/b_feilS1.mp3", "lyd/b_feilS2.mp3", "lyd/b_fun1.mp3", "lyd/b_fun2.mp3", "lyd/b_gjem.mp3", "lyd/b_horte.mp3", "lyd/b_igjen.mp3", "lyd/b_ikke1.mp3", "lyd/b_ikke2.mp3", "lyd/b_intro_inne.mp3", "lyd/b_intro_ute.mp3", "lyd/b_kald.mp3", "lyd/b_lav1.mp3", "lyd/b_lav2.mp3", "lyd/b_lav3.mp3", "lyd/b_lav4.mp3", "lyd/b_mic.mp3", "lyd/b_naer.mp3", "lyd/b_ned.mp3", "lyd/b_ok.mp3", "lyd/b_opp.mp3", "lyd/b_rett1.mp3", "lyd/b_rett2.mp3", "lyd/b_riktigB.mp3", "lyd/b_riktigS.mp3", "lyd/b_rop_blekksprut.mp3", "lyd/b_rop_fillip.mp3", "lyd/b_rop_kare.mp3", "lyd/b_rop_krokhans.mp3", "lyd/b_rop_mango.mp3", "lyd/b_rop_sara.mp3", "lyd/b_rop_svartpote.mp3", "lyd/b_ros1.mp3", "lyd/b_ros2.mp3", "lyd/b_ros3.mp3", "lyd/b_sang_intro.mp3", "lyd/b_skatt.mp3", "lyd/b_start.mp3", "lyd/b_styr1.mp3", "lyd/b_styr2.mp3", "lyd/b_varm.mp3", "lyd/c_blekksprut.mp3", "lyd/c_fillip.mp3", "lyd/c_kare.mp3", "lyd/c_krokhans.mp3", "lyd/c_mango.mp3", "lyd/c_sara.mp3", "lyd/c_svartpote.mp3", "lyd/fx_kiste.mp3", "lyd/fx_raketter.mp3", "lyd/visa.mp3", "lyd/visa_a.mp3"].map(k => `./${k}`);
const CDN = ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(CORE);
    await Promise.all(LYD.map(u => c.add(u).catch(() => {})));
    await Promise.all(CDN.map(u => c.add(u).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sr-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
