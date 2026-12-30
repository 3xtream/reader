const CACHE='lembar-v2';
const CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net'];
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('lembar-')&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
async function save(req,res){
  if(res.ok)await (await caches.open(CACHE)).put(req,res.clone());
  return res;
}
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  if(CDN.includes(url.hostname)){
    // pustaka dan data OCR: pakai cache dulu
    e.respondWith(caches.match(req.url).then(hit=>hit||fetch(req.url,{mode:'cors'}).then(r=>save(req.url,r))));
  }else if(url.origin===location.origin){
    // berkas aplikasi: ambil yang terbaru, cache saat offline
    e.respondWith(fetch(req).then(r=>save(req,r)).catch(()=>caches.match(req,{ignoreSearch:true})));
  }
});
