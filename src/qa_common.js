/* مشترك بين الرئيسية وصفحة الحساب: الإعدادات، قراءة التقدّم المحفوظ على الجهاز، والجلسة */
/* نقل بيانات الجهاز من الرابط القديم (drabdulhafizjumah-crypto.github.io) بعد نقل الموقع 2026-12-10:
   الصفحة القديمة تحوّل إلى ‎#import=‎ ومعها مفاتيح التخزين. لا يُكتب مفتاح موجود، ولا يُقبل إلا من الرابط القديم. */
(()=>{try{const h=location.hash;if(!h.startsWith('#import='))return;
const clean=()=>history.replaceState(null,'',location.pathname+location.search);
if(!/^https:\/\/drabdulhafizjumah-crypto\.github\.io\//.test(document.referrer)){clean();return}
const b=atob(decodeURIComponent(h.slice(8))),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
const d=JSON.parse(new TextDecoder().decode(u));let n=0;
for(const k in d){if(!/^(hifz-|qa-|theme$|fs$|age$|rec-ui$)/.test(k)||/^qa-(session|act)$/.test(k)||typeof d[k]!=='string')continue;
 if(localStorage.getItem(k)===null){localStorage.setItem(k,d[k]);n++}}
clean();if(n)location.reload()}catch(e){}})();
window.QA=(()=>{
const CFG={
  // رابط الموقع الذي يُرسل في المشاركة ورسائل البريد. يُستبدل بالنطاق بعد شرائه.
  siteUrl:'https://iqra-wartaqi.github.io/quran-hifz/',
  // خدمة استقبال «شاركنا فكرتك» (مثل Formspree). فارغ = النموذج لا يرسل بعد ويحفظ الفكرة على الجهاز.
  ideasEndpoint:'',
  // دون هذا العمر لا يُنشأ حساب على الخادم إلا ملفاً يضيفه وليّ الأمر بموافقته (supabase/child-consent-and-delete.sql)
  childAge:13,consentVersion:'2026-12b',
  // 'demo' = حسابات تجريبية في المتصفح. عند تفعيل Supabase تصبح 'supabase' مع url و anonKey.
  // الخادم: يُضبط في qa_cloud.js (QA_CLOUD.on)
};
const NAMES=/*NAMES*/[];
const SUR=/*SURAHS*/[];
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const J=(k,d)=>{try{const v=JSON.parse(ls.get(k));return v??d}catch(e){return d}};
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const num=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* عدد مع المعدود: days(3) = «٣ أيام» */
function count(n,[one,two,few,many]){if(n==1)return one;if(n==2)return two;if(n>=3&&n<=10)return num(n)+' '+few;return num(n)+' '+many}
const progKey=pid=>'hifz-proto-v1'+(pid?':'+pid:'');
/* ملخّص تقدّم ملف (pid فارغ = صاحب الجهاز) */
function prog(pid){
  const S=J(progKey(pid),{}),ay=S.ay||{},t=today();let mem=0,due=0;
  for(const k in ay){if(ay[k].mem)mem++;if(ay[k].b&&ay[k].due<=t)due++}
  const surahs=SUR.map(([n,name,c])=>{let m=0;for(let i=1;i<=c;i++)if(ay[n+':'+i]?.mem)m++;return{n,name,c,m}});
  const live=S.last>=t-1;
  return{S,mem,due,surahs,full:surahs.filter(s=>s.m===s.c),started:surahs.filter(s=>s.m>0&&s.m<s.c),
    quiz:Object.values(S.quiz||{}).filter(v=>v>=1).length,streak:live?(S.streak||0):0,last:S.last||0,
    doneToday:S.doneDay===t?(S.doneCount||0):0,goal:S.goal||5,pts:S.pts||0,surah:S.surah||114,any:Object.keys(ay).length>0};
}
/* الجلسة في النسخة التجريبية */
function session(){if(window.QA_CLOUD&&QA_CLOUD.on){const c=QA_CLOUD.cache();return c&&c.user?{user:c.user,cloud:c}:null}
  const ss=J('qa-session',null),db=J('qa-demo-db',{});const u=ss&&db.users&&db.users[ss.uid];return u?{user:u,db}:null}
/* ملفات الأبناء لوليّ الأمر المسجّل: ملفات أنشأها على الجهاز + حسابات مربوطة بموافقة الابن */
function kids(){
  const s=session();if(!s||s.user.role!=='parent')return[];
  if(s.cloud)return[...s.cloud.kids,...s.cloud.links.filter(l=>l.side=='parent'&&l.status=='approved').map(l=>({id:l.other_id,name:l.other_name||'',age:l.other_age,kind:'linked'}))];
  const db=s.db;
  const local=Object.values(db.kids||{}).filter(k=>k.parent===s.user.id).map(k=>({id:k.id,name:k.name,age:k.age,kind:'local'}));
  const linked=Object.values(db.links||{}).filter(l=>l.parent===s.user.id&&l.status==='approved').map(l=>{const u=db.users[l.child];return u&&{id:u.id,name:u.name,age:u.age,kind:'linked'}}).filter(Boolean);
  return[...local,...linked];
}
/* ===== «ابدأ باسمك»: أسماء على هذا الجهاز بلا بريد ولا بيانات شخصية =====
   كل اسم ملف مستقل: تقدّمه في hifz-proto-v1:<id>، والنشط في qa-profile كبقية الملفات. */
const AV=[["📖","مصحف"],["🕌","مسجد"],["🌙","هلال"],["⭐","نجمة"],["💡","نور"],["✏️","قلم"],["🎧","أستمع"],["🌴","نخلة"],["🌱","نبتة"],["🌳","شجرة"],["🧭","هداية"],["🏆","فوز"]];
const locals=()=>J('qa-locals',[]).filter(p=>p&&p.id&&p.name);
const saveLocals=a=>ls.set('qa-locals',JSON.stringify(a));
const active=()=>J('qa-profile',null);
function use(p){if(p&&p.id)ls.set('qa-profile',JSON.stringify(p));else ls.del('qa-profile')}
function addLocal(name,av,g,x){x=x||{};
  name=String(name||'').trim().replace(/\s+/g,' ').slice(0,30);if(!name)return null;
  const a=locals(),id='l-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),p={id,name,av:av||'⭐',g:g=='b'||g=='g'?g:'',age:+x.age||null,country:x.country||'',at:Date.now()};
  /* أول اسم على جهاز حفظ عليه صاحبه قبل الأسماء (ولا حساب فيه): يأخذ ذلك التقدّم، وتبقى نسخة احتياطية */
  if(!a.length&&!session()&&!(active()&&active().id)){const old=ls.get(progKey(''));if(old){ls.set(progKey(id),old);ls.set('hifz-proto-v1-before-names',old);ls.del(progKey(''))}}
  a.push(p);saveLocals(a);use({id,name:p.name,av:p.av,g:p.g,age:p.age,local:1});
  /* بيانات الملف تُحفظ مع التقدّم أيضاً، فتنتقل إلى الحساب بالدمج */
  const S=J(progKey(id),{});S.g=p.g;S.prof={age:p.age,country:p.country};ls.set(progKey(id),JSON.stringify(S));return p}
const SUR_JUZ=/*JUZ*/[];
/* ما يحفظه من قبل: يُعلَّم محفوظاً وتوزَّع مراجعته على الأيام القادمة. يُرجع عدد الآيات */
function setPrior(pid,pr){
  const S=J(progKey(pid),{}),ay=S.ay=S.ay||{},t=today(),keys=[];
  const all=[];SUR.forEach(([n,,c])=>{for(let i=1;i<=c;i++)all.push([n,i])});
  const jz=all.map(([n,i])=>{let j=0;SUR_JUZ.forEach(([s,a],k)=>{if(n>s||(n==s&&i>=a))j=k+1});return j});
  if(pr.k=='all')all.forEach(x=>keys.push(x));
  else if(pr.k=='surahs'){const set=new Set(pr.s||[]);all.forEach(x=>{if(set.has(x[0]))keys.push(x)})}
  else if(pr.k=='juz'){const n=Math.max(1,Math.min(30,+pr.n||1)),ok=j=>pr.d=='start'?j<=n:j>30-n;all.forEach((x,k)=>{if(ok(jz[k]))keys.push(x)})}
  keys.forEach(([n,i],k)=>{const key=n+':'+i;/* ما سُمّع هنا أو نُسي يبقى سجله: الدليل أولى من القول */const x=ay[key];if(!x||!(x.mem||x.lg||x.fg||x.b))ay[key]={mem:1,b:4,due:t+1+(n%14),prior:1}});
  S.prof=Object.assign(S.prof||{},{prior:{k:pr.k,n:pr.n,d:pr.d,s:pr.s}});
  ls.set(progKey(pid),JSON.stringify(S));return Object.values(ay).filter(x=>x.mem).length}
/* خطة الحفظ والمراجعة: حفظ جديد (يستعمله المصحف goal) ومراجعة يومية */
/* الخطة المفصّلة (2026-12-12): الهدف بالأجزاء، سورة البداية، مقدار الحفظ، أيام الحفظ والتسميع والمراجعة (0=الأحد)،
   دورة المراجعة بالأيام، والإضافات. new = آيات في يوم الحفظ، rev = آيات المراجعة في يوم المراجعة (تُحسب من الدورة) */
const CYCLES=[7,14,30,60];
function surJuz(n){let j=1;SUR_JUZ.forEach(([s,a],k)=>{if(n>s||(n==s&&a<=1))j=k+1});return j}
const juzSur=j=>SUR.filter(([n])=>surJuz(n)==j).map(([n])=>n);
/* ترتيب السور بعد سورة البداية: إلى آخر جزئها، ثم ما قبلها من الجزء صعوداً، ثم الأجزاء السابقة كل جزء من أوله، ثم اللاحقة.
   والبداية بالفاتحة: بعدها الناس ثم الفلق صعوداً، كما يحفظ أكثر الصغار */
function planOrder(start){start=+start||114;const out=[],seen=new Set(),add=n=>{if(!seen.has(n)){seen.add(n);out.push(n)}};
  if(start==1){add(1);start=114}const j0=surJuz(start),L=juzSur(j0);
  L.filter(n=>n>=start).forEach(add);L.filter(n=>n<start).reverse().forEach(add);
  for(let j=j0-1;j>=1;j--)juzSur(j).forEach(add);for(let j=j0+1;j<=30;j++)juzSur(j).forEach(add);SUR.forEach(([n])=>add(n));return out}
/* لكل جزء: عدد آياته والمحفوظ منها */
function juzStats(pid){const ay=(J(progKey(pid),{}).ay)||{},z=Array.from({length:31},()=>({t:0,m:0}));
  SUR.forEach(([n,,c])=>{for(let i=1;i<=c;i++){let j=1;for(let k=SUR_JUZ.length-1;k>=0;k--){const [s,a]=SUR_JUZ[k];if(n>s||(n==s&&i>=a)){j=k+1;break}}z[j].t++;if(ay[n+':'+i]&&ay[n+':'+i].mem)z[j].m++}});return z}
/* السورة المقترحة للبداية: سورة بدأها ولم يتمّها، وإلا أول سورة من الجزء التالي لمحفوظه، والفاتحة لمن لم يحفظ شيئاً */
function suggestStart(pid){const P=prog(pid);if(!P.mem)return 1;
  const st=P.surahs.filter(s=>s.m>0&&s.m<s.c);if(st.length)return st[st.length-1].n;
  const fromStart=((P.S.prof||{}).prior||{}).d=='start';
  const nx=fromStart?P.surahs.find(s=>s.m<s.c):P.surahs.slice().reverse().find(s=>s.m<s.c);if(!nx)return 1;
  return fromStart?nx.n:(juzSur(surJuz(nx.n))[0]||nx.n)}
/* السورة التي يحفظ منها الآن، وأول آية لم يحفظها */
function nextSurah(pid,start){const S=J(progKey(pid),{}),ay=S.ay||{};start=start||(S.plan&&S.plan.start)||suggestStart(pid);
  for(const n of planOrder(start)){const c=SUR[n-1][2];for(let i=1;i<=c;i++)if(!(ay[n+':'+i]&&ay[n+':'+i].mem))return{n,name:SUR[n-1][1],c,from:i}}return null}
function planOf(pid){const S=J(progKey(pid),{}),p=S.plan||{},P=prog(pid),age=+((S.prof||{}).age)||0,one=[1,1,1,1,1,1,1];
  const o={new:S.plan?(+p.new||0):(S.goal||5),cycle:+p.cycle||0,goal:+p.goal||0,start:+p.start||0,
    days:{h:(p.days&&p.days.h)||one.slice(),t:(p.days&&p.days.t)||one.slice(),r:(p.days&&p.days.r)||one.slice()},
    fahm:p.fahm==null?1:+p.fahm,remind:+p.remind||0,time:p.time||"",at:p.at||0};
  if(!o.cycle){const r=+p.rev||0;o.cycle=r&&P.mem?CYCLES.reduce((b,c)=>Math.abs(c-P.mem/r)<Math.abs(b-P.mem/r)?c:b,30):(age&&age<=10?60:30)}
  o.rev=planRev(P.mem,o);return o}
/* آيات المراجعة في كل يوم مراجعة: المحفوظ ÷ أيام المراجعة في الدورة */
function planRev(mem,o){if(!mem)return 0;const r=Math.max(1,(o.days&&o.days.r||[1]).filter(Boolean).length);return Math.max(1,Math.ceil(mem/(o.cycle*r/7)))}
function savePlan(pid,pl){const S=J(progKey(pid),{}),P=prog(pid);const o=Object.assign({},planOf(pid),pl);o.rev=planRev(P.mem,o);
  if(+o.new>0)S.goal=+o.new;S.plan=Object.assign({},o,{at:Date.now()});ls.set(progKey(pid),JSON.stringify(S));
  const nx=nextSurah(pid,o.start);if(nx){const T=J(progKey(pid),{});T.surah=nx.n;ls.set(progKey(pid),JSON.stringify(T))}}
/* اعتُمدت خطة بُنيت على اختبار المستوى: ما تعثّر فيه يُراجَع أولاً */
function levelDone(pid){const S=J(progKey(pid),{});if(!S.lvl||S.lvl.ok)return;QH.levelReview(S.ay||{},S.lvl,today(),Date.now());S.lvl.ok=1;ls.set(progKey(pid),JSON.stringify(S))}
function editLocal(id,ch){const a=locals(),p=a.find(x=>x.id==id);if(!p)return;Object.assign(p,ch);saveLocals(a);const ap=active();if(ap&&ap.id==id)use({id,name:p.name,av:p.av,g:p.g,local:1})}
function delLocal(id){saveLocals(locals().filter(x=>x.id!=id));ls.del(progKey(id));const ap=active();if(ap&&ap.id==id)use(null)}
/* من يحفظ الآن؟ اسم محلي، أو ملف ابن، أو صاحب الحساب، أو لا أحد (زائر) */
function who(){const ap=active(),s=session();
  if(ap&&ap.id){const l=locals().find(x=>x.id==ap.id);return{pid:ap.id,name:(l||ap).name,av:(l||ap).av||({b:"b1",g:"g1"})[(l||ap).g]||'⭐',g:(l||ap).g||'',age:(l||ap).age||null,local:!!l}}
  if(s)return{pid:'',name:String(s.user.name||'').split(' ')[0],av:ls.get('qa-acct-av')||'⭐',g:ls.get('qa-acct-g')||(J(progKey(''),{}).g)||'',acct:true};
  return null}
/* إضافة البريد لاحقاً: نتذكّر أي اسم يُنقل تقدّمه إلى الحساب، ويتمّ الدمج بعد الدخول (QA_CLOUD.sync) */
function claim(id){if(id)ls.set('qa-claim',JSON.stringify({id,at:Date.now()}));else ls.del('qa-claim')}
/* لقب التشجيع: «الحافظ أحمد» و«الحافظة سارة» */
const hafiz=W=>W&&W.g=='b'?'الحافظ':W&&W.g=='g'?'الحافظة':'';
function setG(W,g){if(!W)return;if(W.local)editLocal(W.pid,{g});else if(W.acct){ls.set('qa-acct-g',g);const S=J(progKey(''),{});S.g=g;ls.set(progKey(''),JSON.stringify(S))}}
const ageText=a=>a?count(+a,['سنة واحدة','سنتان','سنوات','سنة']):'';
return{CFG,NAMES,SUR,ls,J,today,num,esc,count,prog,progKey,session,kids,ageText,AV,locals,addLocal,editLocal,delLocal,active,use,who,claim,hafiz,setG,setPrior,planOf,savePlan,levelDone,planOrder,juzStats,suggestStart,nextSurah,surJuz,planRev,CYCLES,
  name(){return NAMES[0]||['اقرأ وارتقِ','','']}};
})();
