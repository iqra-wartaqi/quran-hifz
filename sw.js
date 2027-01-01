/* العمل عند ضعف الإنترنت أو انقطاعه. تُبنى من src/sw_tpl.js.
   - الصفحات: من الشبكة أولاً (4 ثوانٍ)، ثم آخر نسخة محفوظة.
   - نصوص السور والخطوط والبرامج: النسخة المحفوظة فوراً، وتُحدَّث في الخلفية.
   - نصوص السور في مخزن مستقل (Q) لا يُمحى مع كل تحديث للموقع، بل حين يتغيّر النص.
   - لا يُحفظ شيء من الخادم (الحسابات) ولا من مواقع أخرى (التلاوات). */
const V='qh-3cdf3f709d64',Q='qhq-1e216433a97c',CORE=["./", "index.html", "hifz.html", "account.html", "search.html", "halaqa.html", "privacy.html", "install.html", "qr.js", "fonts.css", "supabase.js", "manifest.webmanifest", "favicon.svg", "icon-192.png", "fonts/amiri-quran-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-500-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-700-normal.woff2", "fonts/noto-naskh-arabic-arabic-600-normal.woff2", "fonts/noto-naskh-arabic-arabic-700-normal.woff2", "fonts/noto-naskh-arabic-latin-600-normal.woff2", "fonts/noto-naskh-arabic-latin-700-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^qhq?-/.test(k)&&k!==V&&k!==Q).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(k,r)=>{if(r&&r.ok&&r.type==='basic'){const x=r.clone();caches.open(k.includes('/q/')?Q:V).then(c=>c.put(k,x)).catch(()=>{})}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||q.headers.has('range'))return;
  const key=u.origin+u.pathname;   // ‎?s=2&a=5 صفحة واحدة
  if(q.mode==='navigate'){
    e.respondWith((async()=>{const hit=await caches.match(key);const net=fetch(q).then(r=>put(key,r));
      if(!hit)return net.catch(async()=>(await caches.match(self.registration.scope+'index.html'))||Response.error());
      net.catch(()=>{});return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),4000))])})());return}
  if(/\.(json|js|css|woff2|png|svg|webmanifest)$/.test(u.pathname)&&!u.pathname.endsWith('/sw.js'))
    e.respondWith((async()=>{const hit=await caches.match(key);const net=fetch(q).then(r=>put(key,r));if(hit){net.catch(()=>{});return hit}return net})());
});
