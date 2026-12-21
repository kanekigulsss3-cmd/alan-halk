const CACHE='alan-halk-v48';
const assets=['./','./index.html','./style.css','./app.js','./content.js','./locales-content.js','./local-lexicon.js','./logo.png','./logo-192.png','./mountains.webp','./manifest.json','./characters/azamat.webp','./characters/ismail.webp','./characters/fatima.webp','./characters/murat.webp','./portraits/kuliev.webp','./portraits/krymshamkhalov-group.webp','./heritage/scripts.png'];
const scope=new URL(self.registration.scope);
const known=new Set(assets.map(a=>new URL(a,scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 try{
  // Fetch in small batches; wait for every write before cleaning up a failed install.
  for(let i=0;i<assets.length;i+=3){
   const results=await Promise.allSettled(assets.slice(i,i+3).map(async a=>{const u=new URL(a,scope);const r=await fetch(new Request(u,{cache:'reload',credentials:'same-origin'}));if(!r.ok||r.redirected||r.url!==u.href)throw Error('App shell unavailable');await c.put(u.href,r)}));
   if(results.some(r=>r.status==='rejected'))throw Error('App shell unavailable');
  }
 }catch(err){await caches.delete(CACHE);throw err}
 // Wait for explicit update action or the normal browser lifecycle.
})()));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE_UPDATE')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('alan-halk-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==scope.origin)return;
 const shell=e.request.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL('index.html',scope).pathname);
 if(!shell&&!known.has(u.href))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(shell?new URL('index.html',scope).href:u.href);return cached||fetch(e.request)})());
});
