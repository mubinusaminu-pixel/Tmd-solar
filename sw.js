const C='myns-v5';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','https://cdn.tailwindcss.com/3.4.17','https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js','https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js'];
// Download a file and save it only if the download worked
async function save(cache,req){
  const url=typeof req==='string'?req:req.url;
  const cross=new URL(url,self.location).origin!==self.location.origin;
  const r=await fetch(req,cross?{mode:'no-cors'}:{cache:'no-cache'});
  if(r.ok||r.type==='opaque')await cache.put(req,r.clone());
  return r;
}
// Each file is saved on its own, so one missing file doesn't stop offline mode.
// The app page itself must be saved, otherwise the old version stays in charge.
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
  await Promise.allSettled(CORE.map(u=>save(c,u)));
  if(!await c.match('index.html'))throw new Error('App page not saved');
  await self.skipWaiting();
})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('myns-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // Online backup data is never saved in the offline cache
  if(e.request.method!=='GET'||!url.protocol.startsWith('http')||url.hostname.endsWith('.supabase.co'))return;
  // Saved copy first so the app opens at once; our own files refresh in the background
  const own=url.origin===self.location.origin;
  const cache=caches.open(C);
  const saved=cache.then(c=>c.match(e.request,{ignoreSearch:own}));
  const fresh=saved.then(async hit=>(hit&&!own)?hit:save(await cache,e.request));
  e.respondWith(saved.then(hit=>hit||fresh));
  e.waitUntil(fresh.catch(()=>{}));
});
