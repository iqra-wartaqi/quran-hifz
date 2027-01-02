/* نسخة قديمة مفتوحة: تطبيق الهاتف يعود من الخلفية إلى الصفحة كما تركها ولا يطلبها من جديد، والشبكة البطيئة تعرض النسخة المحفوظة.
   عند الفتح والعودة نقارن رقم الصفحة (meta qv) برقمها في v.txt (من الشبكة دائماً، وعامل الخدمة لا يعترض txt).
   إن اختلفا: تُحدَّث الصفحة وحدها إن لم يلمسها المستخدم وليس فيها عمل مفتوح، وإلا ظهر شريط بزر. التقدّم محفوظ على الجهاز فلا يمسه ذلك. */
(()=>{const m=document.querySelector('meta[name=qv]'),pg=location.pathname.split('/').pop()||'index.html';if(!m||window.top!==window||!/^http/.test(location.protocol))return;
let last=0,used=false,bar=null;
for(const t of ['pointerdown','keydown','wheel','touchstart'])addEventListener(t,()=>{used=true},{passive:true,capture:true});
const idle=()=>!used&&!document.querySelector('dialog[open]')&&(pg!=='hifz.html'||document.body.classList.contains('rdon'))&&['index.html','hifz.html','search.html','privacy.html','install.html'].includes(pg)&&![...document.querySelectorAll('input:not([type]),input[type=text],input[type=search],input[type=password],input[type=email],textarea')].some(e=>e.value&&e.offsetParent&&e.value!==e.defaultValue);
async function renew(v,auto){try{const r=await fetch(location.pathname,{cache:'reload'}),t=await r.text();if(!r.ok||!t.includes(`name="qv" content="${v}"`))return;
    if(auto&&!idle())return show(v);sessionStorage.setItem('qa-up',pg+v);if(pg==='hifz.html'&&document.body.classList.contains('rdon'))history.replaceState(null,'',location.pathname+'#read');location.reload()}catch(e){}}
function show(v){if(bar){bar.v=v;return}bar=document.createElement('div');bar.v=v;bar.className='upbar';bar.setAttribute('role','status');bar.innerHTML='<span>صدر تحديث للموقع.</span><button type="button">حدّث الآن</button><button type="button" aria-label="إخفاء">×</button>';
  const [a,b]=bar.querySelectorAll('button');a.onclick=()=>renew(bar.v);b.onclick=()=>{bar.remove();bar=null};document.body.append(bar)}
async function check(){if(document.visibilityState!=='visible'||Date.now()-last<5e3)return;last=Date.now();let v;try{const r=await fetch('v.txt',{cache:'no-store'});if(!r.ok)return;v=(await r.json())[pg]}catch(e){last=0;return}
  if(!v||v===m.content)return;if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});
  let o='';try{o=sessionStorage.getItem('qa-up')}catch(e){}idle()&&o!==pg+v?renew(v,1):show(v)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){used=false;check()}});
addEventListener('pageshow',e=>{if(e.persisted){used=false;check()}});addEventListener('online',()=>check());
addEventListener('load',()=>setTimeout(check,1200))})()
