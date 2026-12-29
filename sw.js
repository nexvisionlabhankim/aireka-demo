// 잠긴 파일을 받아 열쇠로 풀어 준다. 열쇠가 없으면 아무것도 풀지 않는다.
const B=new URL('./',self.location).pathname,T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',webp:'image/webp',png:'image/png',glb:'model/gltf-binary'};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const keys=()=>new Promise(ok=>{const q=indexedDB.open('lock',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onerror=()=>ok(null);q.onsuccess=()=>{const d=q.result,g=d.transaction('k').objectStore('k').get('k');g.onsuccess=()=>{d.close();ok(g.result&&g.result.until>Date.now()?g.result:null)};g.onerror=()=>{d.close();ok(null)}}});
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function open(req,p,s){
  const k=await keys();if(!k)return fetch(req);
  const n=hex(await crypto.subtle.sign('HMAC',k.mac,new TextEncoder().encode(p))).slice(0,40);
  const r=await fetch(B+'d/'+n+'.bin'+s,{signal:req.signal});if(!r.ok)return req.mode==='navigate'?fetch(req):r;
  const b=await r.arrayBuffer();
  try{const o=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(p)},k.aes,b.slice(12));
    return new Response(o,{headers:{'Content-Type':T[p.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'}})}
  catch(e){return req.mode==='navigate'?fetch(req):new Response('',{status:403})}
}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(B))return;
  let p=decodeURIComponent(u.pathname.slice(B.length))||'index.html';if(p==='sw.js'||p.startsWith('d/')||p==='check.bin')return;e.respondWith(open(e.request,p,u.search))});
