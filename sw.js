/* العمل عند ضعف الإنترنت أو انقطاعه. تُبنى من src/sw_tpl.js.
   - الصفحات: من الشبكة أولاً (4 ثوانٍ)، ثم آخر نسخة محفوظة.
   - نصوص السور والخطوط والبرامج: النسخة المحفوظة فوراً، وتُحدَّث في الخلفية.
   - نصوص السور وملف البحث وخط صفحات المصحف (ttf) في مخزن مستقل (Q) لا يُمحى مع كل تحديث للموقع، بل يُستبدل حين يتغيّر النص.
     حينها يبقى أكمل مخزن سابق احتياطاً: لا يُقرأ منه إلا إن تعذّرت الشبكة، ويحذفه offline.js بعد اكتمال التنزيل الجديد.
   - ‎?dl (زر التنزيل، offline.js): من الشبكة مباشرة، والصفحة تحفظه بنفسها في Q.
   - لا يُحفظ شيء من الخادم (الحسابات) ولا من مواقع أخرى (التلاوات). */
const V='qh-48de096f135b',Q='qhq-1e216433a97c',CORE=["./", "index.html", "hifz.html", "account.html", "search.html", "halaqa.html", "privacy.html", "install.html", "qr.js", "fonts.css", "supabase.js", "manifest.webmanifest", "favicon.svg", "icon-192.png", "fonts/amiri-quran-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-500-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-700-normal.woff2", "fonts/noto-naskh-arabic-arabic-600-normal.woff2", "fonts/noto-naskh-arabic-arabic-700-normal.woff2", "fonts/noto-naskh-arabic-latin-600-normal.woff2", "fonts/noto-naskh-arabic-latin-700-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
const isQ=k=>k.includes('/q/')||k.endsWith('/quran.json')||k.endsWith('.ttf');
self.addEventListener('message',e=>{if(e.data==='qstore'&&e.ports[0])e.ports[0].postMessage(Q)});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();let keep='',n=0;
  for(const k of ks)if(/^qhq-/.test(k)&&k!==Q){const m=(await(await caches.open(k)).keys()).length;if(m>=n){n=m;keep=k}}
  await Promise.all(ks.filter(k=>/^qhq?-/.test(k)&&k!==V&&k!==Q&&k!==keep).map(k=>caches.delete(k)));await self.clients.claim()})())});
const put=(k,r)=>{if(r&&r.ok&&r.type==='basic'){const x=r.clone();caches.open(isQ(k)?Q:V).then(c=>c.put(k,x)).catch(()=>{})}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||q.headers.has('range')||u.search==='?dl')return;
  const key=u.origin+u.pathname;   // ‎?s=2&a=5 صفحة واحدة
  if(q.mode==='navigate'){
    e.respondWith((async()=>{const hit=await caches.match(key);/* no-cache: يسأل الخادم عن الجديد بدل نسخة المتصفح المحفوظة 10 دقائق */
      const net=fetch(q.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>put(key,r.redirected?Response.redirect(r.url):r));
      if(!hit)return net.catch(async()=>(await caches.match(self.registration.scope+'index.html'))||Response.error());
      net.catch(()=>{});return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),4000))])})());return}
  if(/\.(json|js|css|woff2|ttf|png|svg|webmanifest)$/.test(u.pathname)&&!u.pathname.endsWith('/sw.js'))
    e.respondWith((async()=>{const hit=await(isQ(key)?(await caches.open(Q)).match(key):caches.match(key));const net=fetch(q).then(r=>put(key,r));if(hit){net.catch(()=>{});return hit}
      return net.catch(async x=>{const old=await caches.match(key);if(old)return old;throw x})})());
});
