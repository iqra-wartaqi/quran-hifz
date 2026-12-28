/* نقاطي ومتجري (2026-12-14): نقاط يومية تُصرف في متجر صغير، بلا مال ولا إعلانات.
   كل شيء في ملف التقدّم نفسه S.w (hifz-proto-v1[:id])، فينتقل مع المزامنة:
     d:{يوم:{l:دخل (قديم)، g:آيات قيّمها، h:أتمّ حفظ اليوم، n:أنهى المراجعة القريبة، r:أنهى البعيدة، f:أتمّ «افهم»، m:آيات أتقنها، z:لا مستحق باقٍ، v:2 القاعدة الجديدة}}
     sb:{سورة:يوم أتمّها}   own:{قطعة:يوم شرائها}   eq:{bg:لون صفحة المصحف}   rest:1 = يوم راحة أسبوعي (إن فُعّل في الموقع)
   الرصيد لا يُخزَّن بل يُحسب من السجل، فلا يتعارض بين جهازين ولا يُعبث به برقم واحد. */
/* قاعدة 2026-12-28 (بتكليف صاحب الموقع: المكافأة لا ترتبط بفتح الموقع، والمراجعة أهم من الدخول):
     - لا نقاط للدخول. أيام ما قبل القاعدة (بلا v) تُحسب كما كانت، فلا ينقص رصيد أحد.
     - المراجعة المستحقة إن اكتملت 10، والحفظ الجديد 5، و«افهم» 5، وكل آية تبلغ الإتقان 3 (مرة واحدة في عمرها).
     - المضاعف لا يعمل في يوم بقيت فيه مراجعة مستحقة (z:1 = لم يبق شيء). */
window.QAW=(()=>{
const CFG={
  login:5,         // للأيام القديمة فقط
  task:5,          // حفظ اليوم، وقراءة التفسير
  review:10,       // إنهاء المراجعة القريبة، ومثلها البعيدة
  master:3,        // آية بلغت الإتقان
  surah:20,        // إتمام سورة: 20 + عدد آياتها، مرة واحدة لكل سورة
  mult:[[7,2],[3,1.5]],  // مضاعف المواظبة: من اليوم السابع ×2، ومن الثالث ×1.5
  unfreeze:3,      // بعد الانقطاع: النقاط مجمّدة حتى يواظب 3 أيام متتالية
  restDay:true     // يوم راحة واحد في الأسبوع لا يقطع السلسلة (اعتمده صاحب الموقع 2026-12-14)
};
/* عدد آيات كل سورة (لمكافأة إتمام السورة في أي صفحة) */
const AYAT=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const CNT={};AYAT.forEach((c,i)=>CNT[i+1]=c);
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
/* المتجر: صور رمزية إضافية (رسوم في avatars.js) وألوان لصفحة المصحف */
const ITEMS=[
 {id:'bs1',k:'av',g:'b',n:'ببشت ذهبي تحت الهلال',p:250},
 {id:'bs2',k:'av',g:'b',n:'بالكمّة العُمانية ومصحف',p:150},
 {id:'bs3',k:'av',g:'b',n:'بغترة حمراء والنخيل',p:200},
 {id:'bs4',k:'av',g:'b',n:'بالطاقية البيضاء وفانوس',p:200},
 {id:'gs1',k:'av',g:'g',n:'بحجاب مطرّز تحت الهلال',p:250},
 {id:'gs2',k:'av',g:'g',n:'بحجاب أخضر ومصحف',p:150},
 {id:'gs3',k:'av',g:'g',n:'بحجاب ليلكي والنخيل',p:200},
 {id:'gs4',k:'av',g:'g',n:'بحجاب سماوي وفانوس',p:200},
 {id:'pg1',k:'bg',n:'رملي',p:80,c:['#f7ecd4','#1d1912']},
 {id:'pg2',k:'bg',n:'نعناعي',p:80,c:['#e6f5ec','#111d17']},
 {id:'pg3',k:'bg',n:'سماوي',p:100,c:['#e5f1fb','#101924']},
 {id:'pg4',k:'bg',n:'وردي هادئ',p:100,c:['#fbe9ee','#1f1418']},
 {id:'pg5',k:'bg',n:'ليلكي',p:120,c:['#efe9fa','#17142a']},
 {id:'pg6',k:'bg',n:'ورق قديم',p:150,c:['#f1e3c2','#221c10'],tex:1}];
const item=id=>ITEMS.find(x=>x.id==id);
const W=S=>{S.w=S.w||{};const w=S.w;w.d=w.d||{};w.sb=w.sb||{};w.own=w.own||{};w.eq=w.eq||{};return w};
const day=(S,t)=>{const d=W(S).d;return d[t]||(d[t]={})};
const active=x=>!!(x&&(x.g||x.f||x.h||x.n||x.r));
/* بعد كل آية يقيّمها في المصحف. due: كانت مستحقة المراجعة، near: قريبة (b ≤ 3)، c: عدد آيات السورة */
function onGrade(S,o){const t=today(),x=day(S,t),ay=S.ay||{};x.v=2;x.g=(x.g||0)+1;if(o.mastered)x.m=(x.m||0)+1;
  if(S.doneDay===t&&(S.doneCount||0)>=(S.goal||5))x.h=1;
  if(o.due){let left=0;for(const k in ay){const y=ay[k];if(y.b&&y.due<=t&&((y.b<=3)==!!o.near))left++}if(!left)x[o.near?'n':'r']=1}
  {let left=0;for(const k in ay){const y=ay[k];if(y.b&&y.due<=t)left++}if(left)delete x.z;else x.z=1}
  if(o.c&&!W(S).sb[o.s]){let all=true;for(let i=1;i<=o.c;i++){const y=ay[o.s+':'+i];if(!(y&&y.mem&&!y.prior)){all=false;break}}if(all)S.w.sb[o.s]=t}}
function onQuiz(S){const x=day(S,today());x.v=2;x.f=1;let left=0;for(const k in S.ay||{}){const y=S.ay[k];if(y.b&&y.due<=today())left++}if(!left)x.z=1}
/* الحساب كله من السجل */
function calc(S,counts){counts=counts||CNT;const w=W(S),t=today(),days=Object.keys(w.d).map(Number).filter(n=>n>0&&n<=t).sort((a,b)=>a-b);
  let earned=0,streak=0,frozen=false,lastRest=-99,hist=[];
  const mult=s=>{for(const [n,m] of CFG.mult)if(s>=n)return m;return 1};
  if(days.length){for(let d=days[0];d<=t;d++){const x=w.d[d];
    if(active(x)){streak++;if(streak>=CFG.unfreeze)frozen=false}
    else if(d<t){const rest=(CFG.restDay||w.rest)&&streak>0&&d-lastRest>=7;
      if(rest)lastRest=d;else{if(streak>0)frozen=true;streak=0}}
    if(x){const n2=x.v===2,m=active(x)&&(!n2||x.z)?mult(streak):1,rv=n2?CFG.review:CFG.task,base=(x.l?CFG.login:0)+CFG.task*((x.h?1:0)+(x.f?1:0))+rv*((x.n?1:0)+(x.r?1:0))+(n2?CFG.master*(x.m||0):0),pts=Math.round(base*m);
      earned+=pts;hist.push({d,pts,m,x})}}}
  let bonus=0;const sb=[];for(const s in w.sb){const c=(counts&&counts[s])||0;const p=CFG.surah+c;bonus+=p;sb.push({s:+s,d:w.sb[s],p});if(w.sb[s]){const h=hist.find(y=>y.d==w.sb[s]);if(h)h.sur=(h.sur||0)+p}}
  let spent=0;for(const id in w.own){const it=item(id);if(it)spent+=it.p}
  const tx=w.d[t],act=active(tx),run=act?streak:streak+1;  // run: سلسلته إن عمل اليوم
  const need=frozen?Math.max(0,CFG.unfreeze-streak):0;
  return{earned:earned+bonus,spent,bal:Math.max(0,earned+bonus-spent),frozen,need,streak,actToday:act,mult:mult(run),nextMult:CFG.mult.slice().reverse().find(([n])=>n>run),
    todayPts:(hist.find(y=>y.d==t)||{pts:0}).pts+((hist.find(y=>y.d==t)||{}).sur||0),hist:hist.slice(-14),sb}}
function buy(S,id,counts){counts=counts||CNT;const it=item(id),w=W(S);if(!it)return 'no';if(w.own[id])return 'own';const c=calc(S,counts);
  if(c.frozen)return 'frozen';if(c.bal<it.p)return 'poor';w.own[id]=today();return 'ok'}
/* دمج جهازين: اتحاد الأيام والمشتريات، والأحدث محلياً لما يلبسه */
function merge(L,R){if(!L&&!R)return undefined;L=L||{};R=R||{};const d={},ld=L.d||{},rd=R.d||{};
  for(const k of new Set([...Object.keys(ld),...Object.keys(rd)])){const a=ld[k]||{},b=rd[k]||{},o={};
    for(const f of ['l','h','n','r','f','z'])if(a[f]||b[f])o[f]=1;if(a.v===2||b.v===2)o.v=2;const mm=Math.max(+a.m||0,+b.m||0);if(mm)o.m=mm;const g=Math.max(+a.g||0,+b.g||0);if(g)o.g=g;d[k]=o}
  const un=(a,b)=>{const o=Object.assign({},b||{});for(const k in a||{})o[k]=o[k]?Math.min(o[k],a[k]):a[k];return o};
  const M={d,sb:un(L.sb,R.sb),own:un(L.own,R.own),eq:Object.assign({},R.eq||{},L.eq||{})};if(L.rest||R.rest)M.rest=1;return M}
/* لون صفحة المصحف: [فاتح، ليلي] */
function bg(S){const id=(S&&S.w&&S.w.eq&&S.w.eq.bg)||'';const it=item(id);return it&&S.w.own[id]?it:null}
/* شارة النقاط في الشريط العلوي لكل الصفحات (2026-12-14): للمسجّل باسم أو بحساب */
function owner(){try{const J=k=>JSON.parse(localStorage.getItem(k)||"null"),p=J("qa-profile");if(p&&p.id)return"hifz-proto-v1:"+p.id;
  const C=J("qa-cache");let s=0;for(let i=0;i<localStorage.length;i++)if(/^sb-.*-auth-token$/.test(localStorage.key(i)))s=1;return s&&C&&C.user?"hifz-proto-v1":null}catch(e){return null}}
function badge(){const host=document.querySelector(".qtools");if(!host)return;let b=host.querySelector(".qpts");const k=owner();
  if(!k){if(b)b.remove();return}
  let S={};try{S=JSON.parse(localStorage.getItem(k)||"{}")}catch(e){}const c=calc(S);
  if(!b){b=document.createElement("a");b.className="qpts";b.href="./#shop";host.appendChild(b)}
  b.classList.toggle("fz",c.frozen);
  b.title=c.frozen?`نقاطك مجمّدة: واظب ${c.need==1?"يوماً واحداً":c.need==2?"يومين متتاليين":c.need+" أيام متتالية"} لتعود إليك`:"نقاطي والمتجر";
  b.setAttribute("aria-label",`رصيدك ${c.bal} نقطة${c.frozen?"، مجمّدة":""}. افتح المتجر`);
  b.innerHTML=(c.frozen?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#e0b44c"/><path d="M12 7.5l1.3 2.7 3 .4-2.2 2 .6 2.9-2.7-1.5-2.7 1.5.6-2.9-2.2-2 3-.4z" fill="#fff"/></svg>')+`<b>${c.bal}</b>`}
addEventListener("storage",e=>{if(!e.key||/^(hifz-proto-v1|qa-profile)/.test(e.key))badge()});
return{badge,CFG,ITEMS,item,today,onGrade,onQuiz,calc,buy,merge,bg,W}})();
