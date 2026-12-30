/* Safety Media App · funcionamiento sin señal */
const APP='sma-app-v1',TILES='sma-tiles-v1';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.allSettled(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok&&c.put(u,r))))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const isTile=u=>/arcgisonline\.com|elevation-tiles-prod/.test(u.host);
const isLib=u=>/unpkg\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
async function netFirst(req,key,ms){const c=await caches.open(APP);
  try{const r=await Promise.race([fetch(req),new Promise((_,rej)=>setTimeout(()=>rej(new Error('lento')),ms))]);if(r&&r.ok)c.put(key,r.clone());return r}
  catch(e){const hit=await c.match(key,{ignoreSearch:true});if(hit)return hit;throw e}}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(isTile(u)){e.respondWith(caches.open(TILES).then(c=>c.match(req.url).then(h=>h||fetch(req))));return}
  if(isLib(u)){e.respondWith(caches.open(APP).then(c=>c.match(req.url).then(h=>h||fetch(req).then(r=>{if(r.ok)c.put(req.url,r.clone());return r}))));return}
  if(u.origin!==location.origin)return;
  if(req.mode==='navigate'){e.respondWith(netFirst(req,'index.html',5000));return}
  if(/\/data\/(proyecto|estado)\.json$/.test(u.pathname)){e.respondWith(netFirst(req,u.pathname.replace(/^.*\/data\//,'data/'),6000));return}
  if(/\/data\/fotos\//.test(u.pathname)){e.respondWith(caches.open(APP).then(c=>c.match(req,{ignoreSearch:true}).then(h=>h||fetch(req).then(r=>{if(r.ok)c.put(req,r.clone());return r}))));return}
  if(/\.(html|webmanifest|png|js)$/.test(u.pathname)){e.respondWith(netFirst(req,u.origin+u.pathname,5000));return}});
