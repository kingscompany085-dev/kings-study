const C="kings-study-v38",F=["./","manifest.json","icon-192.png","icon-512.png","config.js","core.js","vendor/supabase.js","legal.html"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith("kings-study-")).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;const k=e.request.url.split("?")[0];// sem a query: ?fbclid= e ?utm_ não viram cópias novas
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(k,c));return r}return caches.match(k).then(c=>c||r)}).catch(()=>caches.match(k).then(r=>r||caches.match("./"))))});
// Tocar na notificação: volta à aba do app que já está aberta ou abre o app.
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow("./")}))});
// Aviso do servidor (lembrete com o app fechado): vem sem conteúdo, o texto é este.
self.addEventListener("push",e=>{e.waitUntil(self.registration.showNotification("Hora de revisar",{body:"Seus cartões chegaram na hora de revisão. Toque para revisar.",tag:"rev",renotify:true,icon:"icon-192.png",badge:"icon-192.png",vibrate:[200,100,200]}))});
