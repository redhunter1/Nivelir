const C='brygadyr-v41';
const T='brygadyr-tiles',TMAX=700;/* супутникові знімки, які вже дивилися: для роботи без мережі */
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./lib/pdf.min.js','./lib/pdf.worker.min.js','./lib/xlsx.full.min.js','./lib/html2pdf.bundle.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('brygadyr-')&&x!==C&&x!==T)/* на тій самій адресі живе й «Нівелір»: чужий кеш не чіпаємо */.map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.host==='server.arcgisonline.com'){e.respondWith(tile(u.href));return}
  if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('/index.html'))){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&(u.origin===location.origin||u.host.includes('fonts.g'))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit)));
});
async function tile(u){
  const c=await caches.open(T),hit=await c.match(u);if(hit)return hit;
  const res=await fetch(u,{mode:'cors',credentials:'omit'});
  if(res.ok){await c.put(u,res.clone());const k=await c.keys();if(k.length>TMAX)await Promise.all(k.slice(0,k.length-TMAX).map(x=>c.delete(x)))}
  return res;
}
