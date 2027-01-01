/* تنزيل القرآن كاملاً للعمل بلا إنترنت (2027-01-01). الزر في قائمة «العرض والمساعدة»، والتفاصيل في نافذة.
   - الحالة تُقرأ من مخزن المتصفح نفسه لا من علامة محفوظة، فلا يُقال «على جهازك» إلا والملفات كلها موجودة.
   - يُحفظ كل ملف ثم يُعدّ. ما نزل لا يُنزَّل ثانية، فالإلغاء أو الانقطاع لا يضيع شيئاً.
   - اسم المخزن يُسأل عنه sw.js (يتغيّر حين يتغيّر نص السور). و‎?dl تطلب الملف من الشبكة لا من المحفوظ.
   qa-off: أراد صاحب الجهاز التنزيل. qa-off-run (للجلسة): تنزيل جارٍ، يُستأنف عند الانتقال بين الصفحات. */
window.QAOff=(()=>{
const DL="/*MB_DL*/",DISK="/*MB_DISK*/",BASE=new URL("./",document.baseURI).href;
const FILES=Array.from({length:114},(_,i)=>"q/"+String(i+1).padStart(3,"0")+".json").concat("q/mut.json","quran.json","fonts/kfgqpc-hafs-v3.ttf"),N=FILES.length;
const ls=(s,k,v)=>{try{if(v===undefined)return s.getItem(k);v===null?s.removeItem(k):s.setItem(k,v)}catch(e){return null}};
let btn,dlg,run=null,have=null,err="",gone=false;
/* اسم مخزن السور من عامل الخدمة العامل الآن */
async function store(){for(let i=0;i<12;i++){const reg=await navigator.serviceWorker.getRegistration(BASE).catch(()=>null),w=reg&&reg.active;
  if(w){const n=await new Promise(r=>{const c=new MessageChannel(),t=setTimeout(()=>r(null),700);c.port1.onmessage=e=>{clearTimeout(t);r(e.data)};w.postMessage("qstore",[c.port2])});if(n)return n}
  await new Promise(r=>setTimeout(r,500))}throw Error("sw")}
async function missing(){const c=await caches.open(await store()),k=new Set((await c.keys()).map(r=>r.url));return[c,FILES.filter(f=>!k.has(BASE+f))]}
async function check(){try{have=N-(await missing())[1].length}catch(e){have=null}draw();return have}
async function start(){if(run)return;const me=run=new AbortController();let net=false;err="";gone=false;ls(localStorage,"qa-off","1");ls(sessionStorage,"qa-off-run","1");draw();
  try{const [c,L]=await missing();have=N-L.length;draw();
    const one=async()=>{while(L.length&&!me.signal.aborted){const f=L.shift(),r=await fetch(BASE+f+"?dl",{cache:"no-cache",signal:me.signal});
      if(!r.ok||/html/.test(r.headers.get("content-type")||"html"))throw Error("net");   // شبكة عامة قد تردّ بصفحة دخول بدل الملف
      await c.put(BASE+f,r);if(!me.signal.aborted){have++;draw()}}};
    /* ننتظر الأربعة كلها ولو فشل أحدها، فلا يُكتب ملف بعد إعلان النتيجة */
    const R=await Promise.allSettled([one(),one(),one(),one()].map(p=>p.catch(e=>{L.length=0;throw e}))),x=R.find(r=>r.status=="rejected");if(x)throw x.reason;
    if(!me.signal.aborted){const now=await store();for(const k of await caches.keys())if(/^qhq-/.test(k)&&k!==now)await caches.delete(k);
      if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
  }catch(e){net=!(e&&(e.name=="QuotaExceededError"||e.message=="sw"));if(!me.signal.aborted)err=e&&e.name=="QuotaExceededError"?"لا تكفي المساحة الفارغة في الجهاز. أفرغ بعضها ثم أكمل.":e&&e.message=="sw"?"التنزيل غير متاح في هذا المتصفح الآن. أعد فتح الصفحة ثم حاول.":"انقطع التنزيل. ما نزل محفوظ، فأكمل متى عاد الإنترنت."}
  if(run===me){run=null;if(!net)ls(sessionStorage,"qa-off-run",null);await check()}}
async function stop(){if(run)run.abort();run=null;ls(sessionStorage,"qa-off-run",null);await check()}
async function del(){ls(localStorage,"qa-off",null);err="";try{for(const k of await caches.keys())if(/^qhq-/.test(k))await caches.delete(k);gone=true}catch(e){err="تعذّر الحذف. حاول مرة أخرى."}await check();const g=dlg.querySelector("[data-o=go]");if(g)g.focus()}
const mobile=()=>{const c=navigator.connection;return!!c&&(c.type=="cellular"||c.saveData===true)};
function draw(){const want=ls(localStorage,"qa-off"),pc=Math.floor((have||0)/N*100);
  if(btn)btn.textContent=run?pc+"%":have===N?"✓ على جهازك":want&&have!==null?"أكمل التنزيل":"نزّل المصحف";
  if(!dlg||!dlg.open)return;const q=s=>dlg.querySelector(s),full=have===N;
  q(".of-i").hidden=full||!!run;q(".of-m").hidden=full||!!run;q(".of-m").classList.toggle("on",mobile());
  q(".of-m").textContent=mobile()?`أنت الآن على بيانات الجوال أو في وضع توفير البيانات. سيُخصم نحو ${DL} ميغابايت من باقتك. الأفضل أن تنتظر شبكة Wi-Fi.`:`إن كنت على بيانات الجوال فسيُخصم نحو ${DL} ميغابايت من باقتك. الأفضل شبكة Wi-Fi.`;
  q(".of-p").hidden=!run;q("progress").value=have||0;q(".of-n").textContent=`${pc}% (${have||0} من ${N} ملفاً)`;
  q(".of-s").textContent=run?"يجري التنزيل. أبقِ الموقع مفتوحاً حتى يكتمل.":err||(full?"القرآن كاملاً على جهازك. السور والتفسير والبحث تعمل بلا إنترنت.":gone?"حُذف ما نُزّل. تقدّمك في الحفظ باقٍ كما هو.":want&&have?`نزل ${have} من ${N} ملفاً. أكمل الباقي لتعمل كل السور.`:"");
  q(".of-s").classList.toggle("bad",!!err&&!run);
  const A=run?[["no","إلغاء"]]:full?[["rm","احذف من الجهاز"]]:[["go",have&&want?"أكمل التنزيل":"ابدأ التنزيل"]].concat(have&&want?[["rm","احذف ما نزل"]]:[]),k=A.map(a=>a[0]+a[1]).join();
  const b=q(".of-b");if(b.dataset.k!==k){const f=b.contains(document.activeElement);b.dataset.k=k;b.innerHTML=A.map(([o,t])=>`<button type="button" data-o="${o}"${o=="go"?' class="pri"':""}>${t}</button>`).join("");if(f)b.firstElementChild.focus()}}
function open(){if(!dlg){dlg=document.createElement("dialog");dlg.className="ofd";dlg.setAttribute("aria-labelledby","ofT");
  dlg.innerHTML=`<button type="button" class="of-x" data-o="x" aria-label="إغلاق">×</button><h2 id="ofT">القرآن بلا إنترنت</h2><div class="of-i"><p>نزّل القرآن كاملاً مرة واحدة، فتفتح صفحات المصحف وكل سورة وتفسيرها، ويعمل البحث، ولو انقطع الإنترنت.</p><p><b>الحجم:</b> تنزيل نحو ${DL} ميغابايت، ويشغل نحو ${DISK} ميغابايت من الجهاز.</p><p>أصوات القرّاء والتسميع الصوتي لا يشملها التنزيل، وتبقى محتاجة إلى الإنترنت.</p></div><p class="of-m"></p><div class="of-p"><progress max="${N}" value="0" aria-label="تقدّم التنزيل"></progress><span class="of-n"></span></div><p class="of-s" role="status"></p><div class="of-b"></div>`;
  dlg.onclick=e=>{const o=e.target===dlg?"x":e.target.dataset&&e.target.dataset.o;if(o)({x:()=>dlg.close(),go:start,no:stop,rm:del})[o]()};document.body.append(dlg)}
  gone=false;dlg.showModal();draw();if(!run)check()}
function bind(b){if(!("serviceWorker"in navigator)||!("caches"in window)||!window.HTMLDialogElement||window.top!==window){b.closest(".qrow").remove();return}
  btn=b;b.setAttribute("aria-haspopup","dialog");b.onclick=open;draw();
  /* انقطاع الشبكة والانتقال بين الصفحات يقطعان الطلبات سواءً، فتبقى علامة الاستئناف، وتكمل الصفحة التالية. ولا يُستأنف تلقائياً على بيانات الجوال */
  const resume=()=>{if(ls(sessionStorage,"qa-off-run")&&navigator.onLine!==false&&!mobile())start();else if(ls(localStorage,"qa-off"))check()};
  addEventListener("pageshow",e=>{if(e.persisted){if(run){run.abort();run=null}resume()}});resume()}
return{bind}})();
