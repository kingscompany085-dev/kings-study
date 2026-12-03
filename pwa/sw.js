// A versão antiga do app ficava aqui. Este arquivo só a desinstala e leva quem estava nela para o app atual.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{await caches.delete("kings-study-v5");await self.registration.unregister();for(const c of await self.clients.matchAll({type:"window"}))c.navigate(c.url).catch(()=>{})})()));
