/* نواة «اقرأ وارتقِ»: منطق الحفظ والمراجعة ومطابقة التسميع، بلا واجهة.
   تُضمَّن في الصفحات (window.QH)، وتُختبر وحدها في tests/ (module.exports).

   مستويات الآية (تُحسب من السجل ولا تُخزَّن):
     0 لم تبدأ · 1 تحتاج إلى حفظ (تعثّر أو نسيها) · 2 حفظ أولي (تسميع سليم من الذاكرة مرة)
     3 تثبيت (تسميع سليم في يومين مختلفين) · 4 إتقان (ثلاثة أيام مختلفة، بين أولها وآخرها 7 أيام فأكثر)
     و«prior» = قال صاحبها إنه يحفظها من قبل، ولم تُختبر في الموقع بعد.
   سجل الآية S.ay["س:آ"]:
     b مرحلة المراجعة 0-6 · due يوم المراجعة القادمة · err عدد مرات النسيان · mem محفوظة الآن · prior
     lg آخر يوم سُمِّعت فيه · at وقت آخر تسميع (للدمج بين الأجهزة) · cd أيام التسميع السليم (آخر 8)
     no آخر يوم نُسيت فيه · hs يوم تردّد فيه وهي محفوظة · fg نُسيت ولم تُستعد بعد · we {رقم الكلمة:[عدد الأخطاء، آخر يوم]} · tc آخر يوم اعتمدها فيه مستمع · ev نوع آخر تسميع */
(function(root,f){const m=f();if(typeof module=='object'&&module.exports)module.exports=m;else root.QH=m})(typeof window!='undefined'?window:globalThis,()=>{
const IV=[0,1,2,4,7,15,30];
const MASTER_DAYS=3,MASTER_SPAN=7;
/* ما يُعدّ تسميعاً من الذاكرة. «رتّب الكلمات» و«أكمل الفراغ» يُظهران كلمات الآية، فهما تدريب فقط */
const EVIDENCE={voice:1,self:1,listener:1};
const LV=['لم تبدأ','تحتاج إلى حفظ','حفظ أولي','تثبيت','إتقان'];

function level(x){
  if(!x)return 0;
  if(!x.mem)return x.b||x.fg?1:0;
  const cd=x.cd||[];
  if(cd.length>=MASTER_DAYS&&cd[cd.length-1]-cd[0]>=MASTER_SPAN)return 4;
  return cd.length>=2?3:2;
}
const untested=x=>!!(x&&x.mem&&x.prior&&!(x.cd||[]).length&&!x.lg);
/* الفاصل يقصر للآية التي يتكرر الخطأ فيها */
function interval(b,x){const n=weakWords(x).reduce((s,w)=>s+w.n,0),f=n>=4?.5:n>=2?.75:1;return Math.max(b?1:0,Math.round(IV[Math.max(0,Math.min(6,b))]*f))}
/* الكلمات التي تكرر الخطأ فيها ولم تُصحَّح بعد، الأكثر أولاً */
function weakWords(x){return Object.entries(x&&x.we||{}).map(([i,[n,d]])=>({i:+i,n,d})).filter(w=>w.n>0).sort((a,b)=>b.n-a.n||b.d-a.d)}

/* نتيجة تسميع آية. q: 2 سليم، 1 بتردد أو تلميح أو تصحيح ذاتي، 0 نسيها.
   o: {mode، t اليوم، now الوقت، errs:[أرقام الكلمات التي أخطأ فيها]، teacher}
   يُرجع {counted هل غيّر المستوى، first أول تسميع لها اليوم، newMem، from، to، why}.
   القاعدة: موعد المراجعة لا يتقدّم إلا مرة في اليوم، والنسيان يُحتسب في أي وقت. */
function grade(x,q,o){
  const t=o.t,from=level(x);
  if(!EVIDENCE[o.mode])return{counted:false,training:true,first:false,newMem:false,from,to:from,why:'training'};
  const same=x.lg===t,due=!!x.b&&x.due<=t,b0=x.b||0,hadMem=!!x.mem;let newMem=false,why='';
  for(const i of o.errs||[]){x.we=x.we||{};const w=x.we[i]||[0,0];x.we[i]=[Math.min(9,w[0]+1),t]}
  if(q===2){
    /* الكلمة الضعيفة تخفّ بتسميع سليم في يوم آخر */
    if(x.we)for(const i in x.we)if(x.we[i][1]<t){x.we[i]=[x.we[i][0]-1,t];if(x.we[i][0]<=0)delete x.we[i]}
    if(x.we&&!Object.keys(x.we).length)delete x.we;
    if(!x.mem){x.mem=1;newMem=true}
    delete x.fg;
    const cd=x.cd||[];if(x.no!==t&&x.hs!==t){if(cd[cd.length-1]!==t)cd.push(t)}x.cd=cd.length>8?[cd[0],...cd.slice(-7)]:cd;
    if(same){why='same-day';if(!x.b){x.b=1;x.due=t+1}}
    else if(!b0||due){x.b=Math.min(6,b0+1);x.due=t+interval(x.b,x);why='advanced'}
    else{x.due=Math.max(x.due||0,t+interval(b0,x));why='early'}   // راجعها قبل موعدها: يوم جديد في الإتقان دون قفز في المرحلة
  }else if(q===1){
    x.b=Math.max(1,b0);if(hadMem)x.hs=t;   // تردّد في محفوظه: إعادته سليماً بعد قليل لا تجعل اليوم يوم إتقان
    const nd=t+Math.max(1,interval(Math.max(1,x.b-1),x));
    x.due=same&&x.due>t?Math.min(x.due,nd):nd;
    if(from===4)x.cd=x.cd.slice(-2);
    why='hesitant';
  }else{
    x.b=1;x.err=(x.err||0)+1;x.due=t+1;x.cd=[];x.no=t;   // يوم النسيان لا يُحتسب يوم تسميع سليم
    if(hadMem){x.mem=0;x.fg=1}
    why='forgot';
  }
  x.lg=t;x.at=o.now||0;x.ev=o.mode[0];
  if(o.teacher&&q===2)x.tc=t;
  if(o.teacher&&q===0)delete x.tc;
  return{counted:true,training:false,first:!same,newMem,from,to:level(x),why};
}

/* مسارات المراجعة: الجديد (حفظ أولي أو منسي)، القريب، البعيد */
function track(x){return level(x)<=1||(level(x)===2&&!x.prior)?'new':x.b<=3?'near':'far'}
/* ترتيب المستحق: المنسي، ثم ما تأخر نسبةً إلى فاصله، ثم كثير الأخطاء، ثم الأقل إتقاناً */
function priority(x,t){const late=(t-x.due)/Math.max(1,IV[x.b]||1);return (x.fg?100:0)+Math.min(20,late*4)+Math.min(12,(x.err||0)*2)+weakWords(x).reduce((s,w)=>s+w.n,0)*2+(4-level(x))}

/* دمج سجلين لآية واحدة من جهازين: الأحدث تسميعاً هو الأصل، فلا يُلغي جهازٌ قديم نسياناً سُجّل بعده */
function betterAyah(a,b){if(!a)return b;if(!b)return a;
  if(a.at||b.at){const n=(a.at||0)>=(b.at||0)?a:b,o=n===a?b:a;
    const M=Object.assign({},n);
    if(n.mem&&o.mem&&o.cd&&n.cd){const lo=n.no||0;M.cd=[...new Set([...n.cd,...o.cd.filter(d=>d>lo&&!(o.no>d))])].sort((p,q)=>p-q).slice(-8)}
    if((o.tc||0)>(n.tc||0)&&n.mem)M.tc=o.tc;
    for(const f of ['mx','f1'])if(o[f]&&!M[f])M[f]=o[f];
    M.err=Math.max(+a.err||0,+b.err||0);
    return M}
  if(!!a.mem!=!!b.mem)return a.mem?a:b;if((a.due||0)!=(b.due||0))return(a.due||0)>(b.due||0)?a:b;
  if((a.b||0)!=(b.b||0))return(a.b||0)>(b.b||0)?a:b;return(a.err||0)<=(b.err||0)?a:b}
/* بعد «مسح التقدم» (S.rs وقت المسح): ما سبق المسح من سجل جهاز آخر لا يعود، وما جاء بعده يبقى */
function afterReset(S,rs){if(!S||!rs||(S.rs||0)>=rs)return S;const M=Object.assign({},S),d0=Math.floor((rs-new Date(rs).getTimezoneOffset()*60000)/864e5),
    pick=(o,f)=>{const r={};for(const k in o||{})if(f(o[k],k))r[k]=o[k];return r};
  M.rs=rs;M.ay=pick(S.ay,x=>(x.at||0)>rs);M.dy=pick(S.dy,(_,d)=>+d>d0);M.wd=pick(S.wd,(_,d)=>+d>d0);
  M.el=(S.el||[]).filter(e=>e[0]>rs);M.al=(S.al||[]).filter(e=>e[0]>rs);M.badges={};M.pts=0;
  if(!((S.last||0)>d0)){M.last=0;M.streak=0}if(!((S.doneDay||0)>d0)){M.doneDay=0;M.doneCount=0}return M}
/* سجل الأخطاء S.el: [وقت، "س:آ"، رقم الكلمة أو -1، نوع، ما سُمع] */
const LOGMAX=300;
/* سجل المحاولات S.al: [وقت، "س:آ"، النتيجة 2/1/0، الطريقة]. يُدمج كسجل الأخطاء */
function mergeLog(a,b){const m=new Map();for(const e of [...(a||[]),...(b||[])])m.set(e[0]+'|'+e[1]+'|'+e[2]+'|'+e[3],e);return[...m.values()].sort((p,q)=>p[0]-q[0]).slice(-LOGMAX)}

/* ===== مطابقة التسميع ===== */
const words=t=>t.split(/\s+/).filter(Boolean);
/* للعرض وحده بخط المجمع (KFGQPC Hafs): نص الملفات بترميز المجمع نفسه. الألف الصغيرة بلا تطويل قبلها، وهمزة البقرة 72 بالرمز الذي يرسمه الخط. لا يُستعمل في التصحيح ولا النسخ */
const show=t=>t.replace('\u0640\u0670\u200C\u0654','\u0670\u0621').replace(/\u0640(?=\u0670)/g,'');
function norm(t){
  t=t.replace(/[ؤئ]/g,'ء').replace(/[يوى]([ً-ْ]*)[ٕٔ]/g,'ء$1').replace(/(?<!ء[ً-ٟ]*)ا[ْ۟]/g,'').replace(/ٱ/g,'ا').replace(/[ىو]ٰ(?=[ً-ٟۖ-ۭ]*[ء-ي])/g,'ا').replace(/ىٰ/g,'ى').replace(/ٰ/g,'ا').normalize('NFKD').replace(/[ً-ٟۖ-ۭـࣰ-ࣲ]/g,'');
  return t.replace(/[أإآٲٳ]/g,'ا').replace(/[ىیۍې]/g,'ي').replace(/ة/g,'ه').replace(/[ؤئء]/g,'').replace(/ک/g,'ك').replace(/[^ء-ي\s]/g,' ').replace(/\s+/g,' ').trim();
}
/* هيكل الكلمة: الحرف المكرّر حرف واحد (الليل = اليل، وما فيه شدّة) */
const KC=new Map();
/* رسم خاص في المصحف يخالف الإملاء: أفإين = أفإن، امرؤا = امرؤ */
const RASM={'افاين':'افان','امرا':'امر','ليكه':'الايكه','والو':'وانلو','اتاني':'اتان'};
const key=t=>{let k=KC.get(t);if(k==null){k=norm(t).replace(/\s/g,'');k=(RASM[k]||k).replace(/(.)\1+/g,'$1').replace(/وا$/,'و').replace(/[اي]$/,'ى');KC.set(t,k)}return k};
/* كلفة الفروق: حروف المدّ (ا و ي) يختلف رسمها بين المصحف والإملاء فكلفتها ربع خطأ،
   والحروف التي يخلط بينها التعرّف الصوتي كثيراً نصف خطأ تقريباً، وغير ذلك خطأ كامل */
const NEAR={};['سصث','زذظ','ضدظ','تط','كق','هح','غخ'].forEach(g=>{for(const a of g)for(const b of g)if(a!==b)NEAR[a+b]=.4});NEAR['عا']=NEAR['اع']=.55;
'اويى'.split('').forEach(a=>'اويى'.split('').forEach(b=>{if(a!==b)NEAR[a+b]=.25}));
/* في الكلمات القصيرة (حرفان غير المدّ أو أقل) كل حرف يفرّق بين كلمتين (ما/وما، لا/إلا، يوم/ما)، فلا تسامح إلا في الألف الوسطى والحروف المتقاربة */
function lev(a,b,st){const D=(c,k)=>c==='ا'?(st&&k===0?1:.25):c==='و'||c==='ي'||c==='ى'?(st?1:.25):c==='ع'||c==='ه'?.6:1,S=(x,y)=>x===y?0:st&&(x+y).replace(/[ويى]/g,'').length<2?1:NEAR[x+y]||1;
  const m=a.length,n=b.length;let p=[0];for(let j=1;j<=n;j++)p[j]=p[j-1]+D(b[j-1],j-1);
  for(let i=1;i<=m;i++){const x=a[i-1],dx=D(x,i-1),c=[p[0]+dx];for(let j=1;j<=n;j++){const y=b[j-1];
    c[j]=Math.min(p[j]+dx,c[j-1]+D(y,j-1),p[j-1]+S(x,y))}p=c}return p[n]}
const cons=k=>k.replace(/[اويى]/g,'').length;
const SC=new Map();
function simK(x,y){if(x===y)return 1;const cx=cons(x),cy=cons(y),L=Math.max(cx,cy);
  if(L>2&&Math.abs(cx-cy)*.6>.3*L)return 0;
  const ck=x+'|'+y;let r=SC.get(ck);if(r!=null)return r;
  const c=lev(x,y,L<=2);r=L<=2?(c<=.5?1:0):1-c/L;
  if(SC.size>200000)SC.clear();SC.set(ck,r);return r}
const sim=(a,b)=>simK(key(a),key(b));
/* كلمتان في المصحف كتبهما التعرّف كلمة واحدة: لا تُقبل إلا مطابقة شبه تامة */
const raw=t=>norm(t).replace(/\s/g,'');
function merged(x,y,ka,kb,ks){if(y.length<x.length-1||y.length>x.length+1||simK(ka,ks)>=.7||simK(kb,ks)>=.7)return false;return lev0(x,y)<=1}
function lev0(a,b){const m=a.length,n=b.length;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=c}return p[n]}
/* الحروف المقطّعة تُقرأ بأسماء حروفها: «الم» = ألف لام ميم */
const LET={'ا':'الف','ل':'لام','م':'ميم','ص':'صاد','ر':'را','ك':'كاف','ه':'ها','ي':'يا','ى':'يا','ع':'عين','ط':'طا','س':'سين','ح':'حا','ق':'قاف','ن':'نون'};
function muq(w){if(/[\u064B-\u0652\u06E1\u0670]/.test(w)||/ّ/.test(w))return'';const r=raw(w);if(!r||r.length>5||[...r].some(c=>!LET[c]))return'';return[...r].map(c=>LET[c]).join('')}
/* محاذاة كلمات الآيات بما سُمع (برمجة ديناميكية). للمقاطع الطويلة نحصر البحث في شريط حول القطر */
function align(T,Sp){
  const n=T.length,m=Sp.length,W=m+1,NEG=-1e9;
  const D=new Float64Array((n+1)*W).fill(NEG),P=new Int32Array((n+1)*W).fill(-1),Ty=new Int8Array((n+1)*W);
  const rT=T.map(raw),rS=Sp.map(raw),kT=T.map(key),kS=Sp.map(key),kS2=Sp.map((w,j)=>j+1<m?key(w+Sp[j+1]):''),kS3=Sp.map((w,j)=>j+2<m?key(w+Sp[j+1]+Sp[j+2]):'');
  const B=n*m>30000?Math.max(60,Math.abs(m-n)+40):1e9;
  const MQ=T.map(muq);
  D[0]=0;
  for(let i=0;i<=n;i++){const lo=Math.max(0,i-B),hi=Math.min(m,i+B);
   for(let j=lo;j<=hi;j++){
    const at=i*W+j,v=D[at];if(v<-1e8)continue;
    const up=(a,b,s,t)=>{const q=a*W+b;if(v+s>D[q]){D[q]=v+s;P[q]=at;Ty[q]=t}};
    if(i<n&&j<m&&MQ[i]){let h='',hit=0;for(let k=0;k<6&&j+k<m;k++){h+=rS[j+k];const g=MQ[i].length;if(h===rT[i]||lev0(h.replace(/[ءه]$/,''),MQ[i].replace(/ه$/,''))<=Math.max(0,Math.floor(g*.25))){up(i+1,j+k+1,2,1);hit=1}}if(!hit)up(i+1,j+1,-1.2,2)}
    else if(i<n&&j<m){const s=simK(kT[i],kS[j]);if(s>=.7)up(i+1,j+1,2,1);else{up(i+1,j+1,-1.2,2);
      if(j+1<m&&simK(kT[i],kS2[j])>=.75)up(i+1,j+2,2,1);
      if(j+2<m&&simK(kT[i],kS3[j])>=.92)up(i+1,j+3,2,1);
      if(i+1<n&&merged(rT[i]+rT[i+1],rS[j],kT[i],kT[i+1],kS[j]))up(i+2,j+1,4,3)}}
    if(i<n)up(i+1,j,-1,0);
    if(j<m)up(i,j+1,-.3,4);
  }}
  const ok=new Array(n).fill(false),said=new Array(n).fill(''),pair=new Array(n).fill(null),extra=[];let q=n*W+m;
  while(q>0&&P[q]>=0){const i=Math.floor(q/W),j=q%W,t=Ty[q];if(t===1){ok[i-1]=true;pair[i-1]=Sp.slice(P[q]%W,j)}else if(t===3){ok[i-1]=ok[i-2]=true}else if(t===2)said[i-1]=Sp[j-1];else if(t===4)extra.unshift({at:i,j:j-1});q=P[q]}
  return {ok,said,pair,extra};
}

/* هل يختلف المسموع عن كلمة الآية اختلافاً قد يكون خطأ حفظ أو نطق، مع أنه قريب منها؟ (يعلمون/تعلمون، وقال/قال، الضالين/الظالين) */
const skel=k=>k.replace(/^ال(?=.{2})/,'').replace(/(?!^)[اويىهع]/g,'');
function doubt(w,h){const a=key(w),b=key(h);if(a===b)return'';
  const nk=k=>k.replace(/(?!^)[اويىهع]/g,'');if(nk(a)===nk(b))return'';
  const x=skel(a),y=skel(b);if(x===y)return(/^ال/.test(a)&&a.length>4)!==(/^ال/.test(b)&&b.length>4)?'word':'';
  if(x.length===y.length){let near=0,oth=0;for(let i=0;i<x.length;i++)if(x[i]!==y[i])(NEAR[x[i]+y[i]]===.4?near++:oth++);if(near&&!oth)return'letter'}
  return'word'}
const LEAD=['اعوذ بالله من الشيطان الرجيم','اعوذ بالله السميع العليم من الشيطان الرجيم','بسم الله الرحمن الرحيم'].map(words),TAIL=[['صدق','الله','العظيم'],['امين']];
/* الاستعاذة والبسملة قبل القراءة، و«صدق الله العظيم» بعدها: ليست زيادة في الآية */
function trimLead(Sp,T){let s=Sp.slice();const eq=(a,b)=>a&&simK(key(a),key(b))>=.7;
  for(let r=0;r<2;r++)for(const L of LEAD)if(s.length>=L.length&&L.every((w,i)=>eq(s[i],w))&&!L.slice(0,3).every((w,i)=>T[i]&&eq(T[i],w)))s=s.slice(L.length);
  for(const L of TAIL)if(s.length>L.length&&L.every((w,i)=>eq(s[s.length-L.length+i],w))&&!L.every((w,i)=>eq(T[T.length-L.length+i]||'',w)))s=s.slice(0,-L.length);
  return s}
/* تحليل تسميع كامل: T كلمات المصحف، heard النص المسموع.
   يُرجع ok[]، said[] (ما قيل بدل الكلمة)، doubt[] ('letter' حرف متقارب، 'word' كلمة قريبة)، doubtSaid[]،
   extra:[{at: قبل الكلمة رقم at، w}]، repeat: عدد الإعادات */
function analyze(T,heard){
  const Sp=trimLead(words(norm(heard||'')),T),r=align(T,Sp),n=T.length;
  const dt=new Array(n).fill(''),ds=new Array(n).fill('');
  r.pair.forEach((p,i)=>{if(p&&!muq(T[i])&&!T[i].includes('\u06DC')){const h=p.join('');const d=doubt(T[i],h);if(d){dt[i]=d;ds[i]=p.join(' ')}}});
  const extra=[];let repeat=0;
  for(let a=0;a<r.extra.length;){let b=a;while(b+1<r.extra.length&&r.extra[b+1].at===r.extra[a].at&&r.extra[b+1].j===r.extra[b].j+1)b++;
    const run=r.extra.slice(a,b+1),at=run[0].at,ws=run.map(e=>Sp[e.j]);
    const near=(w,lo,hi)=>{for(let i=Math.max(0,lo);i<Math.min(n,hi);i++)if(simK(key(T[i]),key(w))>=.7)return true;return false};
    for(const w of ws){
      if(raw(w).length<2||!cons(key(w))||near(w,at-Math.max(6,ws.length+2),at+3)){repeat++;continue}
      if(at<n&&simK(key(T[at]),key(w))>=.6||at>0&&simK(key(T[at-1]),key(w))>=.6){repeat++;continue}   // تعثّر ثم صحّح
      extra.push({at,w})}
    a=b+1}
  return{ok:r.ok,said:r.said,doubt:dt,doubtSaid:ds,extra,repeat}}
/* حكم الآية بعد تسميع صوتي. e: {n كلماتها، ok الصحيحة، extra، doubts لم يؤكدها القارئ، hint، fixed صحّح نفسه، seen أعادها بعد أن ظهر له الصواب} */
function verdict(e){const p=e.n?e.ok/e.n:0;if(p===1&&!e.extra&&!e.doubts&&!e.hint&&!e.fixed&&!e.seen)return 2;return p>=.6?1:0}

/* ===== المتشابهات: مواضع تتشابه لفظاً، تُحسب من نص المصحف نفسه ===== */
/* نصيحة اليوم: قواعد صريحة على سجل القارئ، بلا نموذج لغوي */
function advice(S,t,name){const ay=S.ay||{},out=[];let due=0,fg=0,weak=[],near=0,mem=0,ut=0,ready=0;
  for(const k in ay){const x=ay[k];if(x.mem)mem++;if(x.fg)fg++;if(x.b&&x.due<=t){due++;if(x.b<=3)near++}if(untested(x))ut++;const w=weakWords(x);if(w.length&&w[0].n>=2)weak.push([k,w[0]]);
    if(x.mem&&level(x)===3&&x.due<=t)ready++}
  if(fg)out.push({k:'forgot',n:fg});
  if(due>40)out.push({k:'slow',n:due});else if(near)out.push({k:'near',n:near});
  if(weak.length)out.push({k:'weak',n:weak.length,a:weak.sort((p,q)=>q[1].n-p[1].n)[0][0]});
  if(ready)out.push({k:'ready',n:ready});
  if(ut)out.push({k:'prior',n:ut});
  if(!mem&&!due)out.push({k:'start',n:0});
  if(!out.length)out.push({k:'new',n:0});
  return out}
/* ===== البستان والأهداف: كلها تُحسب من السجل ===== */
/* نبتة السورة: تكبر بمستوى أضعف آية فيها، لا بعدد مرات الدخول ولا بالنقاط.
   0 بذرة (لم تكتمل)، 1 نبتة (حفظ أولي)، 2 شجيرة (تثبيت)، 3 مزهرة (إتقان)، 4 مثمرة (إتقان واعتمدها معلّم)
   وما قال صاحبها إنه يحفظه ولم يسمّعه هنا بعد (un) لا يُنبتها. dry: فيها آية حان موعدها أو نُسيت، فتحتاج إلى مراجعة */
const PLANT=['بذرة','نبتة','شجيرة','شجرة مزهرة','شجرة مثمرة'];
function plant(ay,s,c,t){let started=0,mem=0,min=4,tc=0,due=0,fg=0,ut=0;
  for(let a=1;a<=c;a++){const x=ay[s+':'+a];if(!x)continue;const l=level(x);if(l)started++;if(x.mem){mem++;min=Math.min(min,l);if(x.tc)tc++;if(untested(x))ut++}if(x.fg)fg++;if(x.b&&x.due<=t)due++}
  if(!started)return null;
  const st=mem<c||ut?0:min<=2?1:min===3?2:tc===c?4:3;
  return{s,st,mem,c,due,fg,dry:due>0||fg>0,un:ut,ut:ut===c}}
/* أهداف الأسبوع (من الأحد): أيام حفظ أو مراجعة، وآيات جديدة، ومراجعة في وقتها. والشهر: ما بلغ الإتقان فيه.
   plan: {goal, days أيام الحفظ في الخطة} */
function goals(S,t,plan){const dy=S.dy||{},p=plan||{},dow=((t+4)%7+7)%7,w0=t-dow,sum=(a,b,k)=>{let n=0;for(let d=a;d<=b;d++)n+=(dy[d]||{})[k]||0;return n};
  let days=0;for(let d=w0;d<=t;d++)if((dy[d]||{}).r)days++;
  const hd=(p.days||[1,1,1,1,1,1,1]).filter(Boolean).length,D=new Date(t*864e5),m0=t-D.getUTCDate()+1;let due=0,fg=0;
  for(const k in S.ay||{}){const x=S.ay[k];if(x.b&&x.due<=t)due++;if(x.fg)fg++}
  return{days,daysGoal:Math.min(5,Math.max(3,hd)),fresh:sum(w0,t,'n'),freshGoal:Math.max(1,(p.goal||S.goal||5)*hd),clean:sum(w0,t,'c'),tested:sum(w0,t,'r'),due,fg,
    mastered:sum(m0,t,'g'),monthNew:sum(m0,t,'n'),monthDays:(()=>{let n=0;for(let d=m0;d<=t;d++)if((dy[d]||{}).r)n++;return n})()}}
/* ثبات الحفظ في مدة: من كل ما سُمّع، كم كان سليماً؟ وهل يتحسّن؟ */
function stability(S,t,n){n=n||28;const dy=S.dy||{},part=(a,b)=>{let r=0,c=0,f=0;for(let d=a;d<=b;d++){const x=dy[d]||{};r+=x.r||0;c+=x.c||0;f+=x.f||0}return{r,c,f,p:r?Math.round(100*c/r):null}};
  const now=part(t-n/2+1,t),old=part(t-n+1,t-n/2),all=part(t-n+1,t);
  return{all,now,old,trend:now.r>=10&&old.r>=10?(now.p-old.p>=5?1:old.p-now.p>=5?-1:0):null}}
/* ===== اختبار تحديد المستوى (قبل الخطة) =====
   يتحقق من المحفوظ الذي ذكره صاحبه، ولا يغيّر حفظ آية ولا نقاطاً. نتيجته تقدير أولي تملأ نموذج الخطة، وتعدَّل.
   q في كل موضع: 2 تذكّره، 1 بأخطاء قليلة، 0 لم يتذكّره */
const LVMAX=6,NEWS=[1,2,3,4,5,7,10,15,20],CYC=[7,14,30,60];
/* المواضع: موزّعة بالتساوي على محفوظه من الأقرب عهداً إلى الأبعد، أولها بدايته وآخرها نهايته.
   C عدد آيات السور بالترتيب، fromStart من حفظ من أول المصحف */
function levelRungs(ay,C,fromStart){const L=[];C.forEach((c,i)=>{const s=i+1,g=[];for(let a=1;a<=c;a++)if((ay[s+':'+a]||{}).mem)g.push([s,a]);if(g.length)L.push(g)});if(!fromStart)L.reverse();
  const A=L.flat(),n=A.length,R=Math.min(n,n<20?3:n<100?5:11);return Array.from({length:R},(_,i)=>A[R>1?Math.round(i*(n-1)/(R-1)):0])}
/* الموضع التالي: تذكّره فيقفز موضعين (أو واحداً إن قلّت المواضع)، وبأخطاء قليلة فموضع واحد، وأخفق فينزل إلى منتصف ما بينه وبين آخر ما تذكّره.
   h: [[رقم الموضع، q]]. يُرجع null حين ينتهي */
function levelNext(R,h){if(!R)return null;if(!h.length)return 0;const n=h.length,[i,q]=h[n-1],done=new Set(h.map(x=>x[0]));
  if(n>=LVMAX||(n>1&&!q&&!h[n-2][1]))return null;
  let c;if(q){const hi=Math.min(R,...h.filter(x=>!x[1]&&x[0]>i).map(x=>x[0]));c=Math.min(i+(q===2&&R>3?2:1),hi-1)}
  else{const lo=Math.max(-1,...h.filter(x=>x[1]&&x[0]<i).map(x=>x[0]));c=lo<0?i+1:(lo+i)>>1}
  return c<0||c>=R||done.has(c)?null:c}
/* أقرب آية إلى a يناسب طولها السؤال. len(آية)=عدد كلماتها أو 0 إن لم تصلح. وإلا فأقربها طولاً إلى المطلوب */
function levelPick(len,a,min,max){let best=0,bd=1e9;for(let d=0;d<=12;d++)for(const x of d?[a+d,a-d]:[a]){const n=len(x);if(!n)continue;if(n>=min&&n<=max)return x;const e=n<min?min-n:n-max;if(e<bd){bd=e;best=x}}return best}
/* نتيجة موضع: n الكلمات المطلوبة وok ما سُمع منها. أوسع من حكم التسميع قليلاً لأن السماع الآلي قد يخطئ كلمة */
const levelQ=(ok,n)=>n&&ok/n>=.9?2:n&&ok/n>=.6?1:0;
/* طلاقة القراءة: 2 سلسة، 1 متوسطة، 0 تحتاج إلى تمهّل. الحدّ 35 كلمة في الدقيقة منخفض عمداً كي لا يُظلم من يرتّل */
function fluency(ok,n,sec){const p=n?ok/n:0,w=sec>0?ok*60/sec:0;return p>=.9&&w>=35?2:p<.6||w<15?0:1}
/* الخطة من النتيجة. b: المقترح بحسب العمر {new، cycle}، L: {q:[[س،آ،q]]، flu}، o: {mem، age} */
function levelPlan(b,L,o){const Q=L.q||[],rate=Q.length?Q.reduce((s,x)=>s+x[2],0)/(2*Q.length):null,f=L.flu==null?null:L.flu-1,
    g=rate==null?null:rate>=.85?1:rate>=.7?0:rate>=.5?-1:-2;
  /* الأضعف من الحفظ والقراءة يحدد المقدار، والزيادة لا تكون إلا بقراءة سلسة سُمعت */
  let d=Math.min(g==null?1:g,f==null?0:f),nw=b.new,cy=b.cycle;
  if(nw){let i=NEWS.findIndex(x=>x>=nw);if(i<0)i=NEWS.length-1;nw=NEWS[Math.max(0,Math.min(NEWS.length-1,i+d))]}
  /* الحفظ الأضعف يُراجَع في دورة أقصر، ما لم تثقل المراجعة اليومية */
  if(rate!=null&&rate<.85){const cap=o.age&&o.age<=10?20:40;cy=Math.min(b.cycle,rate<.5?7:14);while(cy<b.cycle&&Math.ceil(o.mem/cy)>cap)cy=CYC[CYC.indexOf(cy)+1]}
  return{new:nw,cycle:cy}}
/* عند اعتماد الخطة: ما تعثّر فيه وما بعده (5 آيات) يُراجَع اليوم. لا يتغيّر مستوى الآية ولا حفظها */
function levelReview(ay,L,t,now){let n=0;for(const [s,a,q] of L.q||[])if(!q)for(let i=a;i<a+5;i++){const x=ay[s+':'+i];if(x&&x.mem&&!(x.due<=t)){x.due=t;x.b=x.b||1;x.at=now;n++}}return n}
return{NEWS,LVMAX,levelRungs,levelNext,levelPick,levelQ,fluency,levelPlan,levelReview,IV,LV,MASTER_DAYS,MASTER_SPAN,EVIDENCE,level,untested,interval,weakWords,grade,track,priority,betterAyah,afterReset,mergeLog,LOGMAX,
  words,show,norm,key,raw,sim,simK,align,analyze,doubt,muq,verdict,advice,PLANT,plant,goals,stability};
});
