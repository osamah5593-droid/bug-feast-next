const cacheName='feast-next-59b9941a016a'
const files=["audio.js","engine.js","game.css","game.js","icon-180.png","icon-192.png","icon-512.png","index.html","levels.json","manifest.json","map.js","progress.js","render.js","shared.js","store.js","tutorial.js"]
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('feast-next-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 const root=new URL(self.registration.scope)
 if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return
 const name=url.pathname.slice(root.pathname.length)||'index.html'
 if(!files.includes(name))return
 event.respondWith(caches.open(cacheName).then(async c=>(await c.match(name))||fetch(event.request)))
})
