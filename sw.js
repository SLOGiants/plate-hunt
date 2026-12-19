const C='plate-hunt-v9';
const F=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
async function notify(){const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.postMessage({type:'update'}))}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const path=new URL(e.request.url).pathname;
  const isPage=e.request.mode==='navigate'||path.endsWith('/')||path.endsWith('index.html');
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(m=>{
    const n=fetch(e.request).then(async r=>{
      if(r&&r.ok){
        const cp=r.clone();
        if(m&&isPage){try{const [a,b]=await Promise.all([m.clone().text(),r.clone().text()]);if(a!==b)notify()}catch(x){}}
        caches.open(C).then(c=>c.put(e.request,cp));
      }
      return r;
    }).catch(()=>m);
    return m||n;
  }));
});
