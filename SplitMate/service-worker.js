// Caches static files only. Group data (Firestore) is never cached.
const V='splitmate-v1';
const SHELL=['offline.html','css/style.css','js/app.js','manifest.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return; // Firebase and Google requests are never intercepted
  if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('offline.html')));return}
  if(/\.(css|js|png|json)$/.test(u.pathname))e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r)));
});
