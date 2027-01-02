// Skyggefronten: gjør spillet installerbart som app. Henter alltid ferskt fra nettet, bruker lagret kopi bare uten dekning.
const SKALL="skyggefronten-v1";
self.addEventListener("install",e=>{e.waitUntil(caches.open(SKALL).then(c=>c.addAll(["velg.html","ikon-192.png","ikon-512.png"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("skyggefronten-")&&n!==SKALL).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;const u=new URL(q.url);if(u.origin!==location.origin||u.pathname.endsWith(".mp4")||u.pathname.endsWith(".mp3"))return;
 e.respondWith(fetch(q,{cache:"no-cache"}).then(r=>{if(r.status===200&&/\.(html|js|png|webmanifest|json)$|\/$/.test(u.pathname)){const k=r.clone();caches.open(SKALL).then(c=>c.put(q,k))}return r}).catch(()=>caches.match(q,{ignoreSearch:true})))});
