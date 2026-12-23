// модели скачиваются один раз и потом берутся из памяти телефона
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET'||!/\.(glb|bin)$/.test(new URL(r.url).pathname)) return;
e.respondWith(caches.open('models-1').then(async c=>{ const hit=await c.match(r); if(hit) return hit; const res=await fetch(r); if(res.ok) c.put(r,res.clone()).catch(()=>{}); return res; })); });
