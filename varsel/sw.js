// Voksenvarsel – tar imot varsler fra Finn Vera og Sjørøverskatten og viser dem på voksen-mobilen.
// Fila lagrer ingen sider. Den viser varselet, kvitterer til tjenesten og sier fra til siden hvis den er åpen.
const TJENER = 'https://varsel.prototypedesign.workers.dev';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let p = null; try { p = e.data.json(); } catch (x) {}
  const ts = (p && p.ts) || Date.now(), kl = new Date(ts).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
  e.waitUntil(self.registration.showNotification((p && p.tt) || 'Voksenvarsel', {
    body: p && p.b ? `${p.b} · kl. ${kl}` : 'Nytt varsel. Åpne Voksenvarsel for å se hva det gjelder.',
    tag: 'varsel-' + ((p && p.g) || ''), renotify: true, requireInteraction: !!(p && p.h), timestamp: ts, lang: 'nb',
    vibrate: p && p.h ? [500, 200, 500, 200, 500, 200, 900] : [200, 100, 200],
    icon: 'ikon-192.png', badge: 'merke-96.png', data: { g: (p && p.g) || '' }
  }).then(() => Promise.all([
    p && p.m && p.g && p.d ? kvitter(p) : null,
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ varsel: p })))
  ])));
});
// Kvitteringen sendes først når varselet er vist. Da kan barnets mobil vise at det kom fram. Tre forsøk, i tilfelle nettet hikker.
async function kvitter(p) {
  for (let i = 0; i < 3; i++) {
    try { if ((await fetch(`${TJENER}/k/${p.g}/mottatt`, { method: 'POST', body: JSON.stringify({ m: p.m, d: p.d }) })).ok) return; } catch (e) {}
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const rot = new URL(self.registration.scope).pathname;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(c => new URL(c.url).pathname.startsWith(rot));
    return c ? c.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
