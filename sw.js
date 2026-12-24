const C='myns-v4';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','https://cdn.tailwindcss.com/3.4.17','https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js','https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js'];
// Each file is saved on its own, so one missing file doesn't stop offline mode
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(async u=>c.put(u,await fetch(u,u.startsWith('http')?{mode:'no-cors'}:{}))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('myns-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  // Online backup data is never saved in the offline cache
  if(e.request.method!=='GET'||new URL(e.request.url).hostname.endsWith('.supabase.co'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
