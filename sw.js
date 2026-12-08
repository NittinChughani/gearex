'use strict';
// The build replaces the two markers with a content-derived cache version and an exact public asset allowlist.
const CACHE='gearex-pwa-__BUILD_VERSION__';
const PUBLIC=__PRECACHE_URLS__;
const allowed=new Set(PUBLIC.map(path=>new URL(path,self.location.origin).href));
const shell=new URL('/index.html',self.location.origin).href;
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   await Promise.all(PUBLIC.map(async path=>{
    const url=new URL(path,self.location.origin);
    const response=await fetch(new Request(url.href,{cache:'reload',credentials:'omit',redirect:'error'}));
    if(!response.ok||response.type!=='basic'||response.headers.get('vary')?.includes('*'))throw Error('Public asset unavailable');
    await cache.put(url.href,response);
   }));
  }catch(error){await caches.delete(CACHE);throw error;}
 })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('gearex-pwa-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data==='GEAREX_ACTIVATE_UPDATE'&&event.source&&new URL(event.source.url).origin===self.location.origin)event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 // Never cache cross-origin traffic, API calls, authenticated requests, mutations, or arbitrary URLs.
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('authorization')||request.headers.has('range'))return;
 if(request.mode==='navigate'){
  // Auth redirects and arbitrary URL parameters remain entirely outside the cache.
  if(url.search||!(url.pathname==='/'||url.pathname==='/index.html'))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(shell)||fetch(request);})());
  return;
 }
 if(!allowed.has(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(url.href)||fetch(request);})());
});
