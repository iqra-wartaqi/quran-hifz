/* الربط بالخادم (Supabase): الدخول، ونسخ التقدّم إلى الحساب ومزامنته بين الأجهزة، ونموذج الأفكار.
   مشترك بين الصفحات الثلاث. إن كان الإعداد فارغاً يعمل الموقع كله على الجهاز كما كان.
   المفتاح هنا هو المفتاح العام (anon/publishable) وحده، والحماية في قواعد RLS على الخادم. */
window.QA_CLOUD=(()=>{
const CFG={url:'/*SB_URL*/',key:'/*SB_KEY*/'};
const on=!!(CFG.url&&!CFG.url.startsWith('/*')&&CFG.key&&!CFG.key.startsWith('/*'));
const LIB='supabase.js';
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const J=(k,d)=>{try{const v=JSON.parse(ls.get(k));return v??d}catch(e){return d}};
const CACHE='qa-cache',SYNCED='qa-synced';
const progKey=pid=>'hifz-proto-v1'+(pid?':'+pid:'');
/* هل على هذا الجهاز جلسة دخول؟ (دون تحميل المكتبة) */
function hasSession(){if(!on)return false;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k))return true}}catch(e){}return false}
let _c=null;
function client(){
  if(!on)return Promise.reject(new Error('off'));
  return _c||(_c=new Promise((res,rej)=>{
    const go=()=>res(window.supabase.createClient(CFG.url,CFG.key,{auth:{flowType:'implicit',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}}));
    if(window.supabase&&window.supabase.createClient)return go();
    const s=document.createElement('script');s.src=LIB;s.onload=go;s.onerror=()=>{_c=null;rej(new Error('تعذّر الاتصال بالخادم. تحقّق من الإنترنت ثم أعد المحاولة.'))};document.head.append(s)}));
}

/* ===== دمج تقدّمين: لا يضيع حفظ من أي جهاز ===== */
function canon(o){if(Array.isArray(o))return'['+o.map(canon).join(',')+']';if(o&&typeof o=='object')return'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}';return JSON.stringify(o)}
const better=(a,b)=>QH.betterAyah(a,b);   // core.js: الأحدث تسميعاً لكل آية
function merge(L,R){L=L||{};R=R||{};const rs=Math.max(+L.rs||0,+R.rs||0);if(rs){L=QH.afterReset(L,rs);R=QH.afterReset(R,rs)}
  const M=Object.assign({},R,L);
  const ay={},A=L.ay||{},B=R.ay||{};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))ay[k]=better(A[k],B[k]);M.ay=ay;
  const q={},qa=L.quiz||{},qb=R.quiz||{};for(const k of new Set([...Object.keys(qa),...Object.keys(qb)]))q[k]=Math.max(+qa[k]||0,+qb[k]||0);if(L.quiz||R.quiz)M.quiz=q;
  if(L.badges||R.badges)M.badges=Object.assign({},R.badges||{},L.badges||{});
  if('pts'in L||'pts'in R)M.pts=Math.max(+L.pts||0,+R.pts||0);
  if('last'in L||'last'in R){const ll=+L.last||0,rl=+R.last||0;if(rl>ll){M.last=rl;M.streak=R.streak||0}else if(rl==ll)M.streak=Math.max(+L.streak||0,+R.streak||0)}
  if('doneDay'in L||'doneDay'in R){const ld=+L.doneDay||0,rd=+R.doneDay||0;if(rd>ld){M.doneDay=rd;M.doneCount=R.doneCount||0}else if(rd==ld)M.doneCount=Math.max(+L.doneCount||0,+R.doneCount||0)}
  if(L.nt||R.nt){const n={},a=L.nt||{},b=R.nt||{};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))n[k]=!a[k]?b[k]:!b[k]?a[k]:((+a[k].at||0)>=(+b[k].at||0)?a[k]:b[k]);M.nt=n}  // علاماتي: الأحدث لكل آية
  if((L.w||R.w)&&window.QAW)M.w=QAW.merge(L.w,R.w);  // نقاطي: اتحاد الأيام والمشتريات
  if(L.tr||R.tr)M.tr=[...new Set([...(R.tr||[]),...(L.tr||[])])].slice(-60);   // نتائج المعلّم المضافة
  if(L.el||R.el)M.el=QH.mergeLog(L.el,R.el);   // سجل الأخطاء: اتحاد
  if(L.al||R.al)M.al=QH.mergeLog(L.al,R.al);   // سجل المحاولات: اتحاد
  for(const f of ['dy','wd','rt'])if(L[f]||R[f]){const a=L[f]||{},b=R[f]||{},o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];
    if(typeof x=='object'||typeof y=='object'){o[k]={};for(const g of new Set([...Object.keys(x||{}),...Object.keys(y||{})]))o[k][g]=Math.max(+(x||{})[g]||0,+(y||{})[g]||0)}else o[k]=Math.max(+x||0,+y||0)}M[f]=o}
  for(const k of Object.keys(M))if(M[k]===undefined)delete M[k];
  return M}

/* ===== بيانات الحساب المحفوظة مؤقتاً على الجهاز (لتعمل الصفحات فوراً) ===== */
async function refresh(){
  const sb=await client();const {data:{session}}=await sb.auth.getSession();
  if(!session){ls.del(CACHE);return null}
  /* حساب البريد: صاحبه هو المستخدم نفسه. الدخول باسم مستخدم: الجهاز مستخدم مجهول مربوط بالحساب، فنقرأ الملف بقواعد الخادم (acct) */
  const anon=!!session.user.is_anonymous;
  const [p,k,l]=await Promise.all([anon?sb.from('profiles').select('*').maybeSingle():sb.from('profiles').select('*').eq('id',session.user.id).maybeSingle(),sb.from('children').select('*').order('created_at'),sb.rpc('my_links')]);
  if(p.error)throw p.error;
  if(anon&&!p.data){ls.del(CACHE);return null}   // جهاز لم يدخل بعد إلى حساب
  const uid=p.data?p.data.id:session.user.id;
  const user=p.data?{...p.data,id:uid}:{id:uid,email:session.user.email,name:(session.user.user_metadata?.name)||String(session.user.email||'').split('@')[0],role:session.user.user_metadata?.role||'learner',country:'',age:null,pendingProfile:true};
  const kids=(k.data||[]).map(x=>({id:x.id,name:x.name,age:x.age,kind:'local',ok:x.consent_at||null}));
  const links=(l.data||[]);
  const c={user,kids,links,at:Date.now()};ls.set(CACHE,JSON.stringify(c));return c}
function cache(){return hasSession()?J(CACHE,null):null}

/* ===== المزامنة ===== */
const pushT={};
async function pushNow(pid){
  const c=cache();if(!c)return;const sb=await client();
  const st=J(progKey(pid),null);if(!st)return;
  /* ندمج مع ما في الحساب قبل الرفع: صفحة قديمة مفتوحة على جهاز لا تمحو ما حُفظ من جهاز آخر */
  const {data:row,error:e1}=await sb.from('progress').select('state').eq('owner_id',c.user.id).eq('profile',pid||'').maybeSingle();if(e1)throw e1;
  const {error}=await sb.from('progress').upsert({owner_id:c.user.id,profile:pid||'',state:row&&row.state?merge(st,row.state):st,updated_at:new Date().toISOString()});
  if(error)throw error;ls.set(SYNCED,String(Date.now()))}
/* يُستدعى بعد كل حفظ في المصحف: يرفع بعد ثوانٍ قليلة من آخر تغيير */
function push(pid){if(!hasSession())return;pid=pid||'';
  const c=J(CACHE,null);if(pid&&!(c&&c.kids.some(k=>k.id==pid)))return; // ملف حساب مربوط: للقراءة فقط
  clearTimeout(pushT[pid]);pushT[pid]=setTimeout(()=>pushNow(pid).catch(()=>{}),4000)}
function flush(){for(const pid in pushT){clearTimeout(pushT[pid]);delete pushT[pid];pushNow(pid).catch(()=>{})}}
/* يجلب تقدّم الحساب ويدمجه مع الجهاز ويرفع الناتج. يُرجع true إن تغيّر شيء على هذا الجهاز. */
async function sync(){
  if(!hasSession())return false;const sb=await client();const c=await refresh();if(!c)return false;
  let changed=false;
  /* اسم على الجهاز أضاف صاحبه بريده: يُدمج تقدّمه في تقدّم الحساب (دمج لا استبدال)، ثم يصير الحساب هو صاحبه */
  const cl=J('qa-claim',null);
  if(cl&&cl.id&&Date.now()-(+cl.at||0)<3*864e5){
    const lp=J(progKey(cl.id),null);if(lp){ls.set(progKey(''),JSON.stringify(merge(lp,J(progKey(''),{}))));changed=true}
    const a=J('qa-locals',[]),x=a.find(p=>p&&p.id==cl.id);
    if(x){if(x.av){ls.set('qa-acct-av',x.av);const S=J(progKey(''),{});S.av=x.av;ls.set(progKey(''),JSON.stringify(S))}if(x.g){ls.set('qa-acct-g',x.g);const S=J(progKey(''),{});S.g=x.g;ls.set(progKey(''),JSON.stringify(S))}ls.set('qa-locals',JSON.stringify(a.filter(p=>p.id!=cl.id)));ls.set(progKey(cl.id)+'-moved',ls.get(progKey(cl.id))||'');ls.set('qa-moved:'+cl.id,c.user.id);ls.del(progKey(cl.id))}
    const ap=J('qa-profile',null);if(ap&&ap.id==cl.id){ls.del('qa-profile');changed=true}
  }
  if(cl)ls.del('qa-claim');
  const mine=['',...c.kids.map(k=>k.id)];
  const {data,error}=await sb.from('progress').select('owner_id,profile,state,updated_at');if(error)throw error;
  const rows=data||[];
  for(const pid of mine){
    const row=rows.find(r=>r.owner_id==c.user.id&&r.profile==pid),loc=J(progKey(pid),null);
    if(!row&&!loc)continue;
    const m=merge(loc||{},row?row.state:{});
    if(canon(m)!=canon(loc||{})){ls.set(progKey(pid),JSON.stringify(m));changed=true}
    if(!row||canon(m)!=canon(row.state)){const {error:e2}=await sb.from('progress').upsert({owner_id:c.user.id,profile:pid,state:m,updated_at:new Date().toISOString()});if(e2)throw e2}
  }
  /* تقدّم الأبناء المربوطين بموافقتهم: نسخة للعرض فقط */
  for(const l of c.links)if(l.side=='parent'&&l.status=='approved'){
    const row=rows.find(r=>r.owner_id==l.other_id&&r.profile=='');const key=progKey(l.other_id);
    if(row&&canon(row.state)!=canon(J(key,{}))){ls.set(key,JSON.stringify(row.state));changed=true}}
  {const S=J(progKey(''),{});if(S.av&&!ls.get('qa-acct-av'))ls.set('qa-acct-av',S.av)}
  ls.set(SYNCED,String(Date.now()));return changed}

/* ===== الدخول من أي جهاز باسم مستخدم ورمز سري (2026-12-12) =====
   الجهاز يدخل دخولاً مجهولاً (جلسة Supabase حقيقية)، ثم تتحقّق دوال الخادم من الاسم والرمز وتربطه بالحساب.
   الرمز لا يُخزَّن على الجهاز، ويُجزَّأ ويُحدّ عدد محاولاته في الخادم. */
const UNAMES='qa-unames';
const digits=s=>String(s??'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0);   // أرقام عربية/فارسية ← 0-9 (بترميز \u لأن البناء يحوّل الأرقام)
const cleanU=u=>digits(u).trim();
/* رمز ضعيف (كما في الخادم): أقل من 6 أرقام، أو رقم مكرّر، أو أرقام متتالية */
function weakPin(p){p=digits(p);return!/^\d{6,12}$/.test(p)||/^(.)\1+$/.test(p)||'01234567890123456789'.includes(p)||'98765432109876543210'.includes(p)}
const UERR={needs_guardian:'من هو دون 13 سنة لا يُنشأ له حساب وحده. يحفظ على هذا الجهاز، أو يضيفه وليّ أمره إلى حساب العائلة.',bad_username:'اسم المستخدم من 3 إلى 20 حرفاً: حروف عربية أو إنجليزية وأرقام و _ أو نقطة، بلا مسافات.',username_taken:'هذا الاسم مأخوذ، فاختر اسماً آخر.',
  weak_pin:'اختر رمزاً أصعب: 6 أرقام ليست متتالية ولا مكرّرة.',has_username:'لهذا الحساب اسم مستخدم من قبل.',signed_in:'اخرج من الحساب الحالي أولاً.',
  not_signed_in:'تعذّر الاتصال بالخادم. أعد المحاولة.',no_username:'ليس لهذا الحساب اسم مستخدم.'};
function uerr(e){const m=String(e&&e.message||e||'');for(const k in UERR)if(m.includes(k))return new Error(UERR[k]);
  if(/anonymous.*disabled|Anonymous sign-ins are disabled/i.test(m))return new Error('الدخول باسم المستخدم غير متاح الآن.');
  if(/rate|too many|security purposes/i.test(m))return new Error('محاولات كثيرة من هذا الجهاز. انتظر قليلاً ثم حاول.');
  if(/fetch|network|Failed|الاتصال/i.test(m))return new Error('تعذّر الاتصال بالخادم. تحقّق من الإنترنت ثم أعد المحاولة.');
  return new Error('حدث خطأ، أعد المحاولة. ('+m.slice(0,80)+')')}
/* جلسة لهذا الجهاز: الموجودة، أو دخول مجهول جديد */
async function deviceSession(){const sb=await client();const {data:{session}}=await sb.auth.getSession();if(session)return{sb,session};
  const {data,error}=await sb.auth.signInAnonymously();if(error)throw uerr(error);return{sb,session:data.session}}
const unames=()=>J(UNAMES,[]).filter(x=>x&&x.u);
function remember(x){const a=unames().filter(y=>y.u.toLowerCase()!=x.u.toLowerCase());a.unshift(x);ls.set(UNAMES,JSON.stringify(a.slice(0,8)))}
function forget(u){ls.set(UNAMES,JSON.stringify(unames().filter(y=>y.u.toLowerCase()!=String(u).toLowerCase())))}
const isUname=()=>{const c=cache();return!!(c&&c.user&&c.user.username&&!c.user.email)};
async function uAvailable(u){const sb=await client();const {data,error}=await sb.rpc('pin_available',{u:cleanU(u)});if(error)throw uerr(error);return data}
/* تقدّم الجهاز بلا صاحب (زائر) لا يُدمج في حساب غيره: نحفظه جانباً */
function stashGuest(){const v=ls.get(progKey(''));if(v){ls.set(progKey('')+'-guest',v);ls.del(progKey(''))}}
/* إنشاء حساب باسم مستخدم (أو إضافته لحساب بالبريد). d: {u,pin,name,country,age,role}. يُرجع رمز الاسترداد */
async function uRegister(d){
  if(weakPin(d.pin))throw new Error(UERR.weak_pin);
  if(!cache()&&(d.role||'learner')!='parent'&&!(+d.age>=QA.CFG.childAge))throw new Error(UERR.needs_guardian);
  const {sb}=await deviceSession();
  const {data,error}=await sb.rpc('pin_register',{u:cleanU(d.u),pin:digits(d.pin),p_name:d.name||null,p_country:d.country||null,p_age:+d.age||null,p_role:d.role||'learner'});
  if(error)throw uerr(error);
  const c=await refresh();if(c&&c.user)remember({u:c.user.username||cleanU(d.u),name:c.user.name,av:d.av||'',g:d.g||''});
  return data}
/* الدخول من أي جهاز. يُرجع {ok:true} أو {ok:false,err,wait,left} */
async function uLogin(u,pin){
  if(hasSession()&&cache())throw new Error(UERR.signed_in);
  const {sb}=await deviceSession();
  const {data,error}=await sb.rpc('pin_login',{u:cleanU(u),pin:digits(pin)});if(error)throw uerr(error);
  if(!data||!data.ok)return data||{ok:false,err:'bad'};
  const known=unames().some(x=>x.u.toLowerCase()==cleanU(u).toLowerCase());
  stashGuest();ls.del('qa-acct-av');ls.del('qa-acct-g');ls.del('qa-profile');
  await sync();const c=cache();
  if(c&&c.user&&recoverMoved(c.user.id,known)){await sync()}
  if(c&&c.user){const S=J(progKey(''),{});remember({u:c.user.username||cleanU(u),name:c.user.name,av:S.av||'',g:S.g||''})}
  return{ok:true}}
/* نسخة احتياطية لاسم محلي فُعّل على هذا الجهاز ولم يُرفع تقدّمه (خلل 2026-12-12): تُدمج في حسابه عند الدخول.
   تُعرف بربطها بالحساب (qa-moved:<id>)، أو إن كان على الجهاز اسم واحد فقط فُعّل بلا ربط وهذا الحساب فُعّل من هنا. */
function recoverMoved(acc,known){let done=false;const keys=[];
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^hifz-proto-v1:l-.*-moved$/.test(k)&&!ls.get(k+'-merged'))keys.push(k)}}catch(e){}
  const id=k=>k.slice('hifz-proto-v1:'.length,-'-moved'.length);
  const mine=keys.filter(k=>ls.get('qa-moved:'+id(k))==acc),loose=keys.filter(k=>!ls.get('qa-moved:'+id(k)));
  const use=mine.length?mine:(known&&loose.length==1?loose:[]);
  for(const k of use){const b=J(k,null);if(b&&b.ay){ls.set(progKey(''),JSON.stringify(merge(J(progKey(''),{}),b)));done=true}ls.set('qa-moved:'+id(k),acc);ls.set(k+'-merged','1')}
  return done}
/* نسيت الرمز: رمز الاسترداد + رمز جديد. يُرجع {ok:true,rc} أو {ok:false,...} */
async function uReset(u,rc,pin){
  if(weakPin(pin))throw new Error(UERR.weak_pin);
  const {sb}=await deviceSession();
  const {data,error}=await sb.rpc('pin_reset',{u:cleanU(u),rc:digits(rc),new_pin:digits(pin)});if(error)throw uerr(error);
  if(!data||!data.ok)return data||{ok:false,err:'bad'};
  if(!cache()){stashGuest();ls.del('qa-acct-av');ls.del('qa-acct-g');ls.del('qa-profile')}
  await sync();const c=cache();if(c&&c.user){const S=J(progKey(''),{});remember({u:c.user.username||cleanU(u),name:c.user.name,av:S.av||'',g:S.g||''})}
  return data}
async function uChange(oldPin,pin){if(weakPin(pin))throw new Error(UERR.weak_pin);const sb=await client();
  const {data,error}=await sb.rpc('pin_change',{old_pin:digits(oldPin),new_pin:digits(pin)});if(error)throw uerr(error);return data}
/* الخروج من حساب باسم مستخدم: يُرفع التقدّم، ويُفكّ ربط الجهاز، ويُزال تقدّم الحساب من الجهاز حتى لا يراه غيره */
async function uLogout(){
  const sb=await client();let pushed=true;
  for(const pid in pushT){clearTimeout(pushT[pid]);delete pushT[pid]}
  try{await pushNow('')}catch(e){pushed=false}
  const c=cache();if(c)for(const k of c.kids)try{await pushNow(k.id)}catch(e){pushed=false}
  try{await sb.rpc('pin_logout')}catch(e){}
  try{await sb.auth.signOut()}catch(e){}
  ls.del(CACHE);ls.del('qa-profile');ls.del('qa-acct-av');ls.del('qa-acct-g');
  if(pushed){ls.del(progKey(''));if(c)for(const k of c.kids)ls.del(progKey(k.id))}
  return pushed}

/* بعد حذف الحساب على الخادم: يُزال أثره من هذا الجهاز (الأسماء المحلية الأخرى لا تُمسّ) */
function forgetAccount(kids){const c=J(CACHE,null),u=c&&c.user;for(const p in pushT){clearTimeout(pushT[p]);delete pushT[p]}
  if(u&&u.username)forget(u.username);
  try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k))ls.del(k)}}catch(e){}
  for(const k of ['',...(kids||[])])for(const x of [progKey(k),'qa-journal'+(k?':'+k:''),'qa-days'+(k?':'+k:''),'qa-adhkar'+(k?':'+k:'')])ls.del(x);
  for(const k of [CACHE,SYNCED,'qa-acct-av','qa-acct-g','qa-claim'])ls.del(k);
  const ap=J('qa-profile',null);if(!ap||!J('qa-locals',[]).some(p=>p&&p.id==ap.id))ls.del('qa-profile');_c=null}
/* نموذج «شاركنا فكرتك» */
async function sendIdea(d){if(!on)return false;
  const r=await fetch(CFG.url+'/rest/v1/ideas',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json',Prefer:'return=minimal'},
    body:JSON.stringify({kind:String(d.kind||'').slice(0,30),body:String(d.text||'').slice(0,3000),name:String(d.name||'').slice(0,80)||null,email:String(d.email||'').slice(0,120)||null,site:String(d.site||'').slice(0,60)})});
  return r.ok}

/* عدّاد الزوّار: كل جهاز يُعدّ مرة واحدة برقم عشوائي يُحفظ عنده (لا بيانات شخصية).
   visits() تسجّل الجهاز أول مرة وتعيد العدد، والعدد الأخير يُحفظ ليظهر فوراً. */
const VID='qa-visitor',VOK='qa-visitor-ok',VN='qa-visitors';
function uuid(){try{if(crypto.randomUUID)return crypto.randomUUID()}catch(e){}
  return'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c=='x'?r:(r&3|8)).toString(16)})}
let _v=null;
function visits(){if(!on)return Promise.resolve(null);
  return _v||(_v=(async()=>{let id=ls.get(VID);if(!id){id=uuid();ls.set(VID,id)}
    const reg=!ls.get(VOK);
    try{const r=await fetch(CFG.url+'/rest/v1/rpc/visitor_count',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify(reg?{p_id:id}:{})});
      if(!r.ok)return null;const n=+(await r.json());if(!isFinite(n))return null;
      if(reg)ls.set(VOK,'1');ls.set(VN,String(n));return n}catch(e){return null}})())}
const visitsCached=()=>{const n=+ls.get(VN);return n>0?n:null};
/* الصفحات غير الرئيسية: تسجيل صامت أول مرة فقط */
if(on&&typeof document!='undefined'&&!ls.get(VOK))setTimeout(visits,1500);

if(on&&typeof addEventListener=='function'){addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')flush()})}
return{on,CFG,client,hasSession,refresh,cache,sync,push,flush,merge,canon,sendIdea,visits,visitsCached,lastSync:()=>+(ls.get(SYNCED)||0),
  weakPin,uAvailable,uRegister,uLogin,uReset,uChange,uLogout,forgetAccount,unames,remember,forget,isUname,stashGuest,digits};
})();
