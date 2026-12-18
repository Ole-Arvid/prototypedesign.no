// Mysteriet på kanalen, episode 2: appen åpner også med dårlig dekning.
const SKALL="kanalen-ep2-v1";
const FILER=["./","index.html","kanal-data.js","manifest.webmanifest","ikon-192.png","ikon-512.png","ikon-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(SKALL).then(c=>c.addAll(FILER)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("kanalen-ep2-")&&n!==SKALL).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;const u=new URL(q.url);
 if(u.origin!==location.origin||u.pathname.endsWith(".mp4"))return;
 if(q.mode==="navigate"&&/\/(index\.html)?$/.test(u.pathname)){e.respondWith(fetch(q.url,{cache:"no-cache"}).then(r=>{const k=r.clone();caches.open(SKALL).then(c=>c.put("index.html",k));return r}).catch(()=>caches.match("index.html")));return}
 e.respondWith(fetch(q).then(r=>{if(r.status===200&&FILER.some(f=>u.pathname.endsWith(f.replace("./","/")))){const k=r.clone();caches.open(SKALL).then(c=>c.put(q,k))}return r}).catch(()=>caches.match(q,{ignoreSearch:true})));
});
