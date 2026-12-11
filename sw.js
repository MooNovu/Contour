importScripts('data.js');
const key='kontur-v6',assets=['./','index.html','app.js','data.js','style.css','icon.svg','icon-192.png','icon-512.png','terrain.svg','manifest.webmanifest',...cards.map(([id])=>'cards/'+id+'.png')];
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kontur-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>(await c.match(e.request))||fetch(e.request)))}


