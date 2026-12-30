// Keeps the last version on the phone so the game opens without a signal. Newest first: it asks the site, and uses the kept copy after 4 seconds or with no connection.
const PRE='well-lab-',C=PRE+'87c6c3d320c1',PAGE=new URL('./',self.location).href;
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-store'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname.endsWith('/version.json'))return;
 const page=r.mode==='navigate';if(page&&u.origin+u.pathname!==PAGE&&u.origin+u.pathname!==PAGE+'index.html')return;
 const key=page?PAGE:u.origin+u.pathname;
 const net=fetch(page?new Request(PAGE,{cache:'no-store'}):r).then(async x=>{if(x.ok)await(await caches.open(C)).put(key,x.clone());return x});
 const kept=()=>caches.open(C).then(c=>c.match(key));
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(async()=>await kept()||net));
});
