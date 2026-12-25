// Tiene una copia dell'app sul dispositivo: si apre anche senza rete
const C='saf-manovre-8';
const F=['./','manifest.webmanifest','icona-192.png','icona-512.png','favicon-64.png','apple-touch-icon.png','vista3d.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('saf-manovre-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    // prima la rete, cosi' gli aggiornamenti arrivano subito; se manca o e' lenta, la copia
    e.respondWith((async()=>{
      const c=await caches.open(C),copia=await c.match('./');
      const rete=fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok)c.put('./',x.clone());return x});
      if(!copia)return rete;
      rete.catch(()=>{});
      return Promise.race([rete.then(x=>x.ok?x:copia).catch(()=>copia),new Promise(y=>setTimeout(()=>y(copia),5000))]);
    })());
    return;
  }
  e.respondWith(caches.match(r).then(x=>x||fetch(r)));
});
