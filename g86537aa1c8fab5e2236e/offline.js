// Only the neutral entry document is cached here. No URL fragment or plaintext is persisted.
const base = self.registration.scope
const gateCache = 'entry-' + new URL(base).pathname
async function refresh(){
 const res=await fetch(base,{cache:'no-store',credentials:'omit'})
 if(!res.ok)throw new Error('unavailable')
 try{const c=await caches.open(gateCache);await c.put(base,res.clone())}catch{}
 return res
}
self.addEventListener('install',e=>e.waitUntil(refresh().then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate'||e.request.method!=='GET')return
 const where=new URL(e.request.url)
 if(where.pathname!==new URL(base).pathname||where.origin!==self.location.origin)return
 e.respondWith((async()=>{
  const previous=await caches.open(gateCache).then(c=>c.match(base)).catch(()=>null)
  const latest=refresh()
  if(!previous)return latest
  return Promise.race([latest.catch(()=>previous),new Promise(ok=>setTimeout(()=>ok(previous),3500))])
 })())
})
