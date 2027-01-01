/* ===== ربط الرئيسية بالمصحف وبالتقدّم المحفوظ على الجهاز ===== */
let P0=QA.prog(QA.J('qa-profile',null)?.id||'');   // تقدّم من يحفظ الآن على هذا الجهاز
const SES=QA.session();
/* مراحل نموّ الشجرة بعدد الآيات المحفوظة */
const STAGES=[[0,"بذرة"],[1,"نبتة صغيرة"],[20,"شجيرة"],[100,"شجرة"],[300,"شجرة مثمرة"]];
const stageOf=m=>STAGES.filter(s=>m>=s[0]).pop();
/* الشجرة: ٣٧ ثمرة بعدد سور جزء عمّ، تنضج الثمرة حين تُتقن سورتها */
function drawTree(P){
  const juz=P.surahs.filter(s=>s.n>=78),W=QA.who();let st,ex=false;
  /* عنوان الشجرة: باسم صاحبها ومرحلة نموّها */
  const H=$("#treeH");
  if(W||P.any){const sg=stageOf(P.mem),nx=STAGES[STAGES.indexOf(sg)+1];
    H.innerHTML=`<b>${W?`<span class="av" aria-hidden="true">${QAV.html(W.av)}</span>شجرة ${QA.esc(W.name)}`:"شجرتك"}</b><small>${sg[1]}${!P.mem?" · تنبت حين تحفظ أول آية":nx?` · تكبر حين تحفظ ${QA.count(nx[0]-P.mem,["آية واحدة","آيتين","آيات","آية"])} أخرى`:" · ما شاء الله"}</small>`;H.hidden=false}
  else H.hidden=true;
  /* صاحب اسم لم يحفظ بعد: بذرة تنتظر أول آية */
  if(W&&!P.mem&&!P.any){drawSeed(W);return}
  if(P.any)st=juz.map(s=>s.m===s.c?"r":s.m>0?"g":"u");
  else{ex=true;st=juz.map((_,i)=>i<9?"r":i<12?"g":"u")}   // زائر جديد: مثال توضيحي
  const nR=st.filter(x=>x=="r").length,nG=st.filter(x=>x=="g").length,nU=st.length-nR-nG;
  let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;const sv=$("#treeSvg");
  const k=ex?1:Math.min(1,.5+.5*Math.sqrt(P.mem/600));
  let g=`<ellipse cx="260" cy="420" rx="230" ry="26" fill="color-mix(in srgb,var(--p) 25%,var(--bg))"/><g transform="translate(260 420) scale(${k.toFixed(3)}) translate(-260 -420)"><path d="M246 420c4-60 2-110-18-150l22-6c10 30 14 60 14 80 6-30 20-60 44-84l16 12c-30 30-42 80-40 148z" fill="#8a5a33"/><path d="M256 420c2-50 4-90 8-110" stroke="#6d4425" stroke-width="5" fill="none"/>`;
  const blobs=[[260,190,170,130],[150,230,95,80],[370,230,95,80],[260,110,115,85]];
  g+=blobs.map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--p)"/>`).join("")+blobs.map(([x,y,rx,ry])=>`<ellipse cx="${x-rx*.25}" cy="${y-ry*.3}" rx="${rx*.55}" ry="${ry*.45}" fill="#fff" opacity=".10"/>`).join("");
  const pts=[];let tries=0;while(pts.length<37&&tries<5000){tries++;const x=95+R()*330,y=50+R()*270;const inB=blobs.some(([bx,by,rx,ry])=>((x-bx)/(rx-14))**2+((y-by)/(ry-14))**2<1);if(inB&&pts.every(p=>Math.hypot(p[0]-x,p[1]-y)>36))pts.push([x,y])}
  pts.sort((a,b)=>b[1]-a[1]);
  // الثمار الناضجة أولاً في أسفل الشجرة، ثم ما يُحفظ الآن، ثم ما لم يبدأ
  const order=[...st.keys()].sort((a,b)=>"rgu".indexOf(st[a])-"rgu".indexOf(st[b]));
  g+=pts.map(([x,y],i)=>{const k=order[i];if(k==null)return"";const S=st[k],sr=juz[k];const f=S=="r"?"var(--p2)":S=="g"?"var(--acc)":"color-mix(in srgb,var(--p) 30%,var(--bg))";const r=S=="u"?11:15;
    return `<a href="hifz.html?s=${sr.n}#learn"><title>${QA.esc(sr.name)}${ex?"":`: ${QA.num(sr.m)} من ${QA.num(sr.c)} آية`}</title><path d="M${x} ${y-r}q4-8 10-8" stroke="#3d6b2c" stroke-width="2.5" fill="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S=="u"?'stroke="color-mix(in srgb,var(--p) 60%,var(--bg))" stroke-width="1.5"':''}/>${S!="u"?`<circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.28}" fill="#fff" opacity=".55"/>`:""}</a>`}).join("");
  sv.innerHTML=g+"</g>";
  const top=Math.max(0,Math.round(420-405*k-10));sv.setAttribute("viewBox",`0 ${top} 520 ${450-top}`);
  sv.setAttribute("aria-label",(ex?"مثال لشجرة الحفظ: ":"شجرة حفظك: ")+QA.num(nR)+" ثمرة ناضجة من ٣٧");
  $("#treeKey").innerHTML=`<span><i style="background:var(--p2)"></i>${ex?"حُفظت":"حفظتها"}: ${QA.num(nR)}</span><span><i style="background:var(--acc)"></i>${ex?"تُحفظ الآن":"أحفظها الآن"}: ${QA.num(nG)}</span><span><i style="background:color-mix(in srgb,var(--p) 30%,var(--bg))"></i>لم تبدأ: ${QA.num(nU)}</span>`+(ex?`<span style="flex-basis:100%;text-align:center">مثال توضيحي. <button class="lnk" data-who>ابدأ باسمك</button> فتصير لك شجرة تنمو مع كل آية تحفظها</span>`:"");
}
function drawSeed(W){
  $("#treeSvg").setAttribute("viewBox","0 180 520 270");
  $("#treeSvg").innerHTML=`<ellipse cx="260" cy="420" rx="230" ry="26" fill="color-mix(in srgb,var(--p) 25%,var(--bg))"/><ellipse cx="260" cy="408" rx="60" ry="16" fill="#8a5a33" opacity=".8"/><path d="M260 404c0-30 2-50 6-66" stroke="#3d6b2c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M264 352c-30-4-48-20-50-44 26 0 46 16 50 44z" fill="var(--p)"/><path d="M266 340c10-26 34-38 58-34-4 26-28 38-58 34z" fill="var(--p2)"/>${QAV.inner(W.av)?`<clipPath id="avClip"><circle cx="260" cy="246" r="30"/></clipPath><g clip-path="url(#avClip)"><svg x="230" y="216" width="60" height="60" viewBox="0 0 100 100">${QAV.inner(W.av)}</svg></g>`:`<text x="260" y="262" text-anchor="middle" font-size="52">${QA.esc(W.av)}</text>`}`;
  $("#treeSvg").setAttribute("aria-label",`بذرة ${W.name}: تنبت حين تحفظ أول آية`);
  $("#treeKey").innerHTML=`<span style="flex-basis:100%;text-align:center">احفظ أول آية فتنبت شجرتك، وتنضج فيها ثمرة لكل سورة تتقنها من جزء عمّ.</span><a class="btn" href="hifz.html?s=${(P0.surahs.slice().reverse().find(s=>s.m<s.c&&s.n>=78)||{n:114}).n}#learn">احفظ أول آية</a>`;
}
/* ===== التسجيل باسمك (بلا بريد): الاسم والجنس، ثم العمر والبلد، ثم ما تحفظه، ثم صورتك، ثم خطة مقترحة =====
   يُحفظ على هذا الجهاز فوراً، ويُنقل إلى حساب بالبريد لاحقاً بالدمج. */
const WD=$("#whoDlg");
const COUNTRIES=["الإمارات","السعودية","الكويت","قطر","البحرين","عُمان","اليمن","العراق","سوريا","الأردن","فلسطين","لبنان","مصر","السودان","ليبيا","تونس","الجزائر","المغرب","موريتانيا","الصومال","جيبوتي","جزر القمر","تركيا","ماليزيا","إندونيسيا","باكستان","المملكة المتحدة","ألمانيا","فرنسا","الولايات المتحدة","كندا","أستراليا","بلد آخر"];
let R={};   // بيانات التسجيل الجارية
/* المخاطَبة بحسب صاحب الاسم: R.g في التسجيل، وإلا جنس الاسم المختار أو الداخل. G(للولد، للبنت) */
function rg(){if(R.g)return R.g;const id=R.pick||R.act||R.setpin,l=id?QA.locals().find(x=>x.id==id):null;if(l&&l.g)return l.g;const W=(R.reset||R.setpin)&&QA.who();return W&&W.g||""}
const G=(m,f)=>rg()=="g"?f:m;
const dots=n=>`<div class="wdots" aria-hidden="true">${[1,2,3,4].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</div><p class="wstep">الخطوة ${Math.min(n,4)} من 4</p>`;
function whoList(){
  const W=QA.who(),L=QA.locals(),tiles=[];
  if(SES)tiles.push({pid:"",name:SES.user.name.split(" ")[0],av:QA.ls.get("qa-acct-av")||"⭐",note:"حسابي"});
  if(SES)QA.kids().filter(k=>k.kind=="local").forEach(k=>tiles.push({pid:k.id,name:k.name,av:"🌱",note:"ملف في حسابي",age:k.age}));
  L.forEach(p=>tiles.push({pid:p.id,name:p.name,av:p.av,g:p.g,local:1}));
  /* حسابات باسم مستخدم دخلت من هذا الجهاز من قبل: تُفتح برمزها من الخادم */
  const CL=window.QA_CLOUD&&QA_CLOUD.on?QA_CLOUD:null,myU=SES&&SES.user.username||"";
  if(CL)CL.unames().filter(x=>x.u.toLowerCase()!=myU.toLowerCase()).forEach(x=>tiles.push({uname:x.u,name:x.name,av:x.av||({b:"b1",g:"g1"})[x.g]||"⭐",g:x.g,note:"<i class=ic-globe></i> "+x.u}));
  const cur=W?W.pid:null;
  /* لا أسماء على هذا الجهاز ولا حساب: تسجيل جديد أو دخول بالبريد */
  if(!tiles.length)return `<div class="whi"><span class="av"><i class=ic-key></i></span><h2>أهلاً بك في اقرأ وارتقِ</h2><p>أول مرة هنا؟ سجّل. لديك حساب؟ ادخل.</p></div>
  <div class="wbig"><button class="btn" type="button" data-step="reg">تسجيل جديد</button><button class="btn o" type="button" data-step="login">دخول</button></div>`;
  return `<h2>${W?"تبديل الاسم أو الخروج":"من سيحفظ اليوم؟"}</h2><p class="wsub">${W?"اختر اسمك لتظهر نخلتك ويُحفظ تقدّمك.":"اضغط اسمك، ثم اكتب رمزك السري."}</p>
  <div class="wtiles">${tiles.map(x=>{if(x.uname)return `<button class="wt" data-upick="${QA.esc(x.uname)}"><span class="av">${QAV.html(x.av)}</span><b>${QA.esc(x.name)}</b><small>${QA.esc(x.note)}</small></button>`;const P=QA.prog(x.pid);return `<button class="wt${x.pid===cur?" on":""}" data-pick="${QA.esc(x.pid)}"><span class="av">${QAV.html(x.av)}</span><b>${QA.esc(x.name)}</b><small>${x.local&&QAPIN.has(x.pid)?"<i class=ic-lock></i> ":""}${x.g?QA.hafiz(x)+" · ":""}${x.note||(P.mem?QA.count(P.mem,["آية واحدة","آيتان","آيات","آية"]):"لم يبدأ بعد")}</small></button>`}).join("")}
  <button class="wt add" data-step="name"><span class="av">＋</span><b>تسجيل جديد</b><small>لك أو لأخ أو أخت</small></button></div>
  ${W?`<div class="wacts">${W.acct?`<button class="btn o" type="button" data-chav>غيّر صورتي</button>`:""}${W.local?`<button class="btn o" type="button" data-chav>غيّر صورتي</button><button class="btn o" type="button" data-pinset>${QAPIN.has(W.pid)?"غيّر رمزي":"اختر رمزاً سرياً"}</button>`:""}<button class="btn o" type="button" data-logout>خروج${W.acct?" من الحساب":` (${QA.esc(W.name)})`}</button></div>`:""}
  ${W&&W.local?setupHtml(W,true).replace(/<button type="button" class="seti" data-setup="act">[\s\S]*?<\/button>/,""):""}
  ${W&&W.local&&CL&&!(SES&&!myU)?`<div class="wnote" style="background:var(--tint,#eef7f0);color:inherit"><b><i class=ic-globe></i> تريد أن تكمل من جهاز آخر؟</b> اختر اسم مستخدم ورمزاً من 6 أرقام، فيُحفظ تقدّمك على الخادم وتدخل به من أي جهاز. لا يضيع شيء مما حفظت.<div class="wacts" style="margin-top:8px"><button class="btn" type="button" data-act>فعّل الدخول من أي جهاز</button></div></div>`:""}
  <p class="wfoot">${SES?"":`لك حساب آخر؟ <button class="lnk" type="button" data-step="login">دخول</button> · `}<a href="account.html#names">إدارة الأسماء وإضافة البريد</a></p>`}
/* تسجيل جديد: من يسجّل؟ */
function stReg(){return `<h2>من يسجّل؟</h2><p class="wsub">اختر ما يناسبك.</p>
  <div class="wopt2"><button type="button" data-step="name"><b><i class=ic-sprout></i> أنا أتعلّم</b><small>أحفظ القرآن وأراجعه. تكتب اسمك وعمرك وتختار صورتك، ولا نطلب بريداً.</small></button>
  <a class="wopt" href="account.html#parent"><b><i class=ic-family></i> أنا وليّ أمر</b><small>تسجّل ببريدك، ثم تضيف أبناءك وتتابع حفظهم.</small></a></div>
  <div class="wacts"><button class="btn o" type="button" data-step="list">رجوع</button></div>
  <p class="wfoot">لك حساب؟ <button class="lnk" type="button" data-step="login">دخول</button></p>`}
/* الدخول: تبويبان، باسم المستخدم والرمز (الافتراضي) أو بالبريد */
const ltabs=on=>window.QA_CLOUD&&QA_CLOUD.on?`<div class="ltabs" role="tablist" aria-label="طريقة الدخول"><button type="button" role="tab" data-step="ulogin" aria-selected="${on=="u"}">باسم المستخدم</button><button type="button" role="tab" data-step="elogin" aria-selected="${on=="e"}">بالبريد</button></div>`:"";
function stELogin(){return `<h2>الدخول</h2>${ltabs("e")}<p class="wsub">اكتب بريدك، ونرسل إليك رابطاً تدخل به دون كلمة مرور.</p>
  <form id="wF"><input id="eIn" type="email" autocomplete="email" dir="ltr" placeholder="name@example.com" aria-label="البريد الإلكتروني">
  <p class="werr" id="wErr" role="alert"></p>
  <div class="wacts"><button class="btn" type="submit">أرسل رابط الدخول</button><button class="btn o" type="button" data-step="list">رجوع</button></div></form>
  <p class="wfoot">ليس لك حساب؟ <button class="lnk" type="button" data-step="reg">تسجيل جديد</button></p>`}
function stName(){return `${dots(1)}<h2>ما اسمك؟</h2><p class="wsub">اكتب اسمك الأول أو لقباً تحبه.</p>
  <form id="wF"><input id="wIn" maxlength="30" autocomplete="off" placeholder="مثلاً: محمد أو مريم" aria-label="الاسم" value="${QA.esc(R.name||"")}">
  <div class="wg" role="radiogroup" aria-label="ذكر أم أنثى"><button type="button" data-g="b" aria-pressed="${R.g=="b"}">ذكر</button><button type="button" data-g="g" aria-pressed="${R.g=="g"}">أنثى</button></div>
  <p class="werr" id="wErr" role="alert"></p>
  <div class="wacts"><button class="btn" type="submit">التالي</button><button class="btn o" type="button" data-step="reg">رجوع</button></div></form>
  <p class="wfoot">لا نطلب بريداً. يُحفظ كل شيء على هذا الجهاز، ولا يُرسل اسمك إلى أي مكان.</p>`}
function stAbout(){const ages=[5,6,7,8,9,10,11,12,13,14,15,16,17,18];return `${dots(2)}<h2>كم عمرك يا ${QA.esc(R.name)}؟</h2><p class="wsub">لنقترح لك مقدار حفظ يناسبك، ولنحمي بيانات من هم دون 13 سنة.</p>
  <form id="wF"><div class="wages" role="radiogroup" aria-label="العمر">${ages.map(a=>`<button type="button" data-age2="${a}" aria-pressed="${R.age==a}">${a==18?"18+":a}</button>`).join("")}</div>
  <label class="wlab">من أي بلد؟ (اختياري)<select id="wCountry"><option value="">لا أريد أن أذكره</option>${COUNTRIES.map(c=>`<option ${R.country==c?"selected":""}>${c}</option>`).join("")}</select></label>
  <p class="werr" id="wErr" role="alert"></p>
  <div class="wacts"><button class="btn" type="submit">التالي</button><button class="btn o" type="button" data-step="name">رجوع</button></div></form>`}
function stPrior(){const p=R.prior||{k:"none"};return `${R.priorFor!=null?"":dots(3)}<h2>${G("ماذا تحفظ من القرآن؟","ماذا تحفظين من القرآن؟")}</h2><p class="wsub">نضيفه إلى نخلتك ومراجعتك، ونبدأ الحفظ الجديد بعده.</p>
  <form id="wF"><div class="wopts">${[["none","لم أبدأ بعد"],["surahs","سوراً متفرقة"],["juz","عدداً من الأجزاء"],["all","القرآن كاملاً، ما شاء الله"]].map(([k,n])=>`<button type="button" data-pk="${k}" aria-pressed="${p.k==k}">${n}</button>`).join("")}</div>
  <div id="wPx"></div><p class="werr" id="wErr" role="alert"></p>
  <div class="wacts"><button class="btn" type="submit">${R.priorFor!=null?"احفظ":"التالي"}</button>${R.priorFor!=null?"":`<button class="btn o" type="button" data-step="about">رجوع</button>`}</div></form>`}
function priorExtra(){const p=R.prior||{k:"none"},x=$("#wPx");if(!x)return;
  if(p.k=="surahs"){const set=new Set(p.s||[]);x.innerHTML=`<p class="wsub" style="margin:12px 0 6px">اضغط السور التي تحفظها:</p><div class="wsur">${QA.SUR.slice().reverse().map(([n,name])=>`<button type="button" data-sr="${n}" aria-pressed="${set.has(n)}">${name}</button>`).join("")}</div>`}
  else if(p.k=="juz")x.innerHTML=`<div class="wjuz"><span>عدد الأجزاء:</span><span class="step-n"><button type="button" data-jz="-1">−</button><output id="wJn">${p.n||1}</output><button type="button" data-jz="1">+</button></span></div>
    <div class="wopts sm"><button type="button" data-jd="end" aria-pressed="${p.d!="start"}">من آخر المصحف (عمّ، تبارك…)</button><button type="button" data-jd="start" aria-pressed="${p.d=="start"}">من أول المصحف (البقرة…)</button></div>`;
  else x.innerHTML=""}
function stAv(){return `${dots(3)}<h2>${G("اختر صورتك","اختاري صورتكِ")} يا ${QA.esc(R.name)}</h2><p class="wsub">${R.g=="g"?"اختاري الصورة الأقرب إليكِ.":R.g=="b"?"اختر الصورة الأقرب إليك.":"اضغط الصورة التي تحبها."}</p>
  <div class="wavs">${QAV.list(R.g).map(([e,n])=>`<button data-av="${e}" aria-label="${n}" title="${n}"${R.av==e?' aria-pressed="true"':""}><span>${QAV.svg(e)}</span><small>${n}</small></button>`).join("")}
  <label class="wphoto"${QAV.isPhoto(R.av)?' aria-pressed="true"':""}><input type="file" accept="image/*" id="avFile" hidden><span>${QAV.isPhoto(R.av)?QAV.svg(R.av,"64px"):"<i class=ic-cam></i>"}</span><small>${G("صورة من جهازك","صورة من جهازكِ")}</small></label></div>
  <p class="werr" id="wErr" role="alert"></p>
  <p class="wfoot">${G("الصورة من جهازك تُصغَّر وتبقى خاصة بك: لا يراها إلا أنت","الصورة من جهازكِ تُصغَّر وتبقى خاصة بكِ: لا يراها إلا أنتِ")}${window.QA_CLOUD&&QA_CLOUD.on?G("، ووليّ أمرك إن ربطت حسابك به","، ووليّ أمركِ إن ربطتِ حسابكِ به"):""}. ولمن هو دون 13 سنة ننصح بالصور المرسومة.</p>
  <div class="wacts"><button class="btn o" type="button" data-step="${R.edit||R.eacct?"list":"about"}">رجوع</button></div>`}
/* الخطة المقترحة بحسب العمر وما يحفظه */
function proposePlan(age,priorN){
  const nw=age<=7?2:age<=10?3:age<=13?5:age<=17?7:10;
  return{new:priorN>=6236?0:nw,cycle:age<=10?60:30}}
/* ===== خطتي (2026-12-12): خطوات مرقّمة، وجدول الأيام، ودورة المراجعة، و«هكذا يبدو يومك»، وموعد الإنجاز ===== */
const WDN=["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],WDO=[6,0,1,2,3,4,5];
const CYC={7:"أسبوع",14:"أسبوعين",30:"شهر",60:"شهرين"},TIMES={"":"لم أحدّد بعد",fajr:"بعد الفجر",duha:"في الضحى",asr:"بعد العصر",maghrib:"بعد المغرب",isha:"بعد العشاء"};
const jzT=n=>n>=30?"القرآن كاملاً":QA.count(n,["جزءاً واحداً","جزأين","أجزاء","جزءاً"]);
/* مدّة بالكلمات: أيام ثم أسابيع ثم أشهر ثم سنوات */
function durT(d){d=Math.max(1,Math.ceil(d));if(d<14)return QA.count(d,["يوم واحد","يومين","أيام","يوماً"]);if(d<61)return QA.count(Math.round(d/7),["أسبوع","أسبوعين","أسابيع","أسبوعاً"]);
  if(d<730)return QA.count(Math.round(d/30.4),["شهر","شهرين","أشهر","شهراً"]);return QA.count(Math.round(d/365),["سنة","سنتين","سنوات","سنة"])}
function planCalc(W,P,D){const Z=QA.juzStats(W.pid),done=Z.slice(1).filter(z=>z.t&&z.m==z.t).length,full=P.mem>=6236;
  const start=D.start||QA.suggestStart(W.pid),nx=QA.nextSurah(W.pid,start),hd=D.days.h.filter(Boolean).length,rate=(D.new||0)*hd/7;
  const goal=Math.min(30,Math.max(done+1,D.goal||done+1));
  /* الأجزاء التي سيحفظها بالترتيب حتى يبلغ هدفه */
  const order=QA.planOrder(start),js=[];order.forEach(n=>{const j=QA.surJuz(n);if(!js.includes(j)&&Z[j].m<Z[j].t)js.push(j)});
  const need=js.slice(0,goal-done).reduce((a,j)=>a+Z[j].t-Z[j].m,0);
  const left=nx?SUR_LEFT(P,nx.n):0,jl=nx?Z[QA.surJuz(nx.n)]:null;
  return{Z,done,full,start,nx,hd,rate,goal,need,left,jLeft:jl?jl.t-jl.m:0,rev:QA.planRev(P.mem,D),wd:new Date(QA.today()*864e5).getUTCDay()}}
const SUR_LEFT=(P,n)=>{const s=P.surahs.find(x=>x.n==n);return s?s.c-s.m:0};
let PMO=false;   // هل تفاصيل الخطة مفتوحة؟ (تبقى كذلك عند إعادة الرسم)
function planHtml(W,P,D,first){const h=QA.hafiz(W),C=planCalc(W,P,D),gg=W.g=="g";
  const opt=(v,l,on)=>`<option value="${v}"${on?" selected":""}>${l}</option>`;
  const cb=(k,i)=>`<td><label class="pcb"><input type="checkbox" data-pd="${k}" data-i="${i}"${D.days[k][i]?" checked":""}><span aria-hidden="true"></span><i class="sr">${WDN[i]}</i></label></td>`;
  const wd=C.wd,tH=D.days.h[wd],tT=D.days.t[wd],tR=D.days.r[wd];
  const fahmOk=!!C.nx;
  const todayL=[];
  if(!C.full&&tH&&C.nx&&D.new)todayL.push(`<i class=ic-book></i> احفظ ${QA.count(Math.min(D.new,C.left),["آية واحدة","آيتين","آيات","آية"])} من سورة ${C.nx.name} (${QA.num(C.nx.from)}${D.new>1&&C.left>1?"-"+QA.num(Math.min(C.nx.c,C.nx.from+D.new-1)):""})`);
  if(tT&&P.mem+(tH?1:0)>0)todayL.push(tH?"<i class=ic-mic></i> سمّع حفظ اليوم بصوتك":"<i class=ic-mic></i> سمّع بصوتك ما حفظته هذا الأسبوع");
  if(tR&&P.mem)todayL.push(`<i class=ic-loop></i> راجع ${QA.count(C.rev,["آية واحدة","آيتين","آيات","آية"])} من محفوظك${P.due?`، أوّلها ${QA.count(P.due,["آية","آيتان","آيات","آية"])} حان موعدها`:""}`);
  if(D.fahm&&fahmOk&&tH)todayL.push(`<i class=ic-bulb></i> اقرأ تفسير سورة ${C.nx.name}`);
  return `${first?`<div class="whi"><span class="av">${QAV.html(W.av)}</span><h2>${h?`مرحباً ب${h} ${QA.esc(W.name)}`:`مرحباً يا ${QA.esc(W.name)}`}</h2><p>${gg?"وفّقكِ الله لحفظ كتابه. هذه خطة مقترحة لكِ، ويمكنكِ تعديلها.":"وفّقك الله لحفظ كتابه. هذه خطة مقترحة لك، ويمكنك تعديلها."}</p></div>`:`<h3>خطتي</h3>`}
  <div class="pnow"><i class=ic-book></i> ${P.mem?`محفوظك الآن: <b>${QA.count(P.mem,["آية واحدة","آيتان","آيات","آية"])}</b>${C.done?`، منها <b>${jzT(C.done)}</b> كاملة`:""}`:"لم تبدأ الحفظ بعد. نبدأ معك من أول آية."}</div>
  <div class="ptoday"><b><i class=ic-list></i> هكذا يبدو يومك (${WDN[wd]}${D.time?"، "+TIMES[D.time]:""}):</b>${todayL.length?todayL.map(x=>`<div>${x}</div>`).join(""):`<div><i class=ic-leaf></i> اليوم راحة في خطتك. ${P.mem?"وإن شئت فراجع ما تيسّر.":""}</div>`}</div>
  ${C.full?"":`<div class="peta">${!C.hd||!D.new?"اختر يوماً واحداً على الأقل للحفظ.":`<i class=ic-sprout></i> بهذه الخطة ${C.nx?`تُتمّ سورة ${C.nx.name} بعد نحو <b>${durT(C.left/C.rate)}</b>`:""}${C.need?`، و${C.goal>=30?"القرآن كاملاً":"هدفك ("+jzT(C.goal)+")"} بعد نحو <b>${durT(C.need/C.rate)}</b>`:""} بإذن الله.`}<small>يتغيّر الموعد أمامك كلما غيّرت الأرقام أو الأيام.</small></div>`}
  ${first?"":`<div class="go"><a class="btn" href="hifz.html${C.nx?"?s="+C.nx.n:""}#${C.nx?"learn":"review"}">${C.nx?"احفظ في المصحف":"راجع في المصحف"}</a><a class="lnk2" href="hifz.html#progress">خريطة حفظي</a></div>`}
  <details class="pmore"${PMO?" open":""}><summary>عدّل الخطة: الهدف والمقدار والأيام</summary>
  ${C.full?`<div class="psec"><p class="psub">${gg?"أتممتِ حفظ القرآن، فخطتكِ":"أتممتَ حفظ القرآن، فخطتك"} مراجعة وتثبيت.</p></div>`:`
  <div class="psec"><h4><span class="pnum">1</span> هدفك</h4>
    <select class="psel" data-pk="goal" aria-label="هدفك">${Array.from({length:30-C.done},(_,k)=>C.done+1+k).map(n=>opt(n,n>=30?"أن أحفظ القرآن كاملاً":"أن أحفظ "+jzT(n),n==C.goal)).join("")}</select></div>
  <div class="psec"><h4><span class="pnum">2</span> تبدأ من سورة</h4>
    <select class="psel" data-pk="start" aria-label="سورة البداية">${QA.SUR.map(([n,nm])=>opt(n,`${nm} (${QA.num(n)})${n==QA.suggestStart(W.pid)?"، مقترحة لك":""}`,n==C.start)).join("")}</select>
    <p class="psub">${C.nx?(C.nx.n==C.start?`تبدأ من الآية ${QA.num(C.nx.from)}. `:`أتممت سورة ${QA.SUR[C.start-1][1]}، فتحفظ الآن سورة ${C.nx.name}. `):""}${C.start==1?"وبعد الفاتحة تحفظ سورة الناس ثم الفلق، وهكذا من آخر جزء عمّ إلى أوله.":"وبعد كل سورة تنتقل إلى التي تليها في الجزء نفسه."}</p></div>
  <div class="psec"><div class="prow"><div><h4><span class="pnum">3</span> مقدار حفظك</h4><p class="psub">تحفظ ${QA.count(D.new,["آية واحدة","آيتين","آيات","آية"])} جديدة في كل يوم حفظ</p></div>
    <span class="step-n"><button type="button" data-pn="-1" aria-label="أقل">−</button><output>${QA.num(D.new)}</output><button type="button" data-pn="1" aria-label="أكثر">+</button></span></div></div>`}
  <div class="psec"><h4><span class="pnum">${C.full?1:4}</span> متى تحفظ؟ ومتى تسمّع؟ ومتى تراجع؟</h4>
    <table class="pwk"><thead><tr><td></td>${C.full?"":`<th><i class=ic-book></i> أحفظ</th>`}<th><i class=ic-mic></i> أسمّع</th><th><i class=ic-loop></i> أراجع</th></tr></thead><tbody>
    ${WDO.map(i=>`<tr${i==wd?' class="now"':""}><th>${WDN[i]}${i==wd?" <small>(اليوم)</small>":""}</th>${C.full?"":cb("h",i)}${cb("t",i)}${cb("r",i)}</tr>`).join("")}</tbody></table>
    <div class="plegend">${C.full?"":`<b>أحفظ:</b> آيات جديدة.<br>`}<b>أسمّع:</b> أقرأ غيباً بصوتي أمام معلّمي أو وليّ أمري، أو يستمع إليّ الموقع. وفي يوم التسميع بلا حفظ أسمّع حفظ الأسبوع كله.<br><b>أراجع:</b> أعيد قراءة محفوظي القديم كي لا يُنسى.</div></div>
  <div class="psec"><h4><span class="pnum">${C.full?2:5}</span> مراجعة محفوظك</h4>
    <div class="prow"><span>أراجع محفوظي كله مرة كل</span><select class="psel sm" data-pk="cycle" aria-label="دورة المراجعة">${QA.CYCLES.map(c=>opt(c,CYC[c],c==D.cycle)).join("")}</select></div>
    <p class="psub">${P.mem?`فتراجع <b>${QA.count(C.rev,["آية واحدة","آيتين","آيات","آية"])}</b> في كل يوم مراجعة. ونضيف إليها في يومها الآيات التي بدأت تُنسى.`:"تبدأ المراجعة بعد أول آية تحفظها."}</p></div>
  <div class="psec"><h4><span class="pnum">${C.full?3:6}</span> إضافات تختارها</h4>
    <label class="pchk"><input type="checkbox" data-pk="fahm"${D.fahm?" checked":""}><span aria-hidden="true"></span>اقرأ تفسير ما تحفظ.</label>
    <label class="pchk"><input type="checkbox" data-pk="remind"${D.remind?" checked":""}><span aria-hidden="true"></span>ذكّرني بخطة يومي حين أفتح الموقع.</label>
    <div class="prow"><span><i class=ic-bell></i> ذكّرني من تقويم هاتفي</span><button class="btn o" type="button" data-ics>نزّل التذكير</button></div>
    <div class="prow"><span><i class=ic-clock></i> وقتي المفضّل للحفظ</span><select class="psel sm" data-pk="time" aria-label="الوقت المفضّل">${Object.keys(TIMES).map(k=>opt(k,TIMES[k],k==D.time)).join("")}</select></div></div>
  ${first?"</details>":""}
  <div class="wacts"${first?' style="justify-content:center"':""}><button class="btn" type="button" data-plan-ok>${first?"اعتمد خطتي وابدأ":"احفظ خطتي"}</button>${first?`<button class="btn o" type="button" data-close>لاحقاً</button>`:`<button class="lnk" type="button" data-plan-reset>اقترح لي خطة تناسب عمري</button>`}</div>${first?"":"</details>"}<p class="werr pMsg" role="status"></p>`}
const NEWS=[1,2,3,4,5,7,10,15,20];
function stepIn(arr,v,d){let i=arr.indexOf(v);if(i<0)i=arr.findIndex(x=>x>=v);if(i<0)i=arr.length-1;return arr[Math.max(0,Math.min(arr.length-1,i+d))]}
function wirePlan(box,first){const W=QA.who();if(!W)return;let D=QA.planOf(W.pid);
  const draw=msg=>{const y=box.closest("dialog")?null:window.scrollY;box.innerHTML=planHtml(W,QA.prog(W.pid),D,first);if(y!=null)window.scrollTo(0,y);if(msg){const m=box.querySelector(".pMsg");if(m)m.textContent=msg}};
  box.onclick=e=>{
    const a=e.target.closest("[data-pn]");if(a){D.new=stepIn(NEWS,D.new,+a.dataset.pn);return draw()}
    if(e.target.closest("[data-ics]")){const n=planIcs(D),m=box.querySelector(".pMsg");if(m)m.textContent=n?"نُزّل ملف التذكير. افتحه ليُضاف إلى تقويمك، واحذفه من التقويم متى شئت.":"اختر يوماً واحداً على الأقل.";return}
    if(e.target.closest("[data-plan-reset]")){const P=QA.prog(W.pid),age=+((P.S.prof||{}).age)||W.age||12;D=Object.assign(QA.planOf(W.pid),proposePlan(age,P.mem),{start:0,goal:0,days:{h:[1,1,1,1,1,1,1],t:[1,1,1,1,1,1,1],r:[1,1,1,1,1,1,1]}});return draw("هذه خطة مقترحة. اضغط «احفظ خطتي» لاعتمادها.")}
    if(e.target.closest("[data-plan-ok]")){if(!D.days.h.some(Boolean)&&QA.prog(W.pid).mem<6236){const m=box.querySelector(".pMsg");if(m)m.textContent="ضع ✓ «أحفظ» في يوم واحد على الأقل.";return}
      const C=planCalc(W,QA.prog(W.pid),D);D.start=D.start||C.start;D.goal=D.goal||C.goal;QA.savePlan(W.pid,D);if(window.QA_CLOUD)QA_CLOUD.push(W.pid);
      if(first){const nx=QA.nextSurah(W.pid);location.href=`hifz.html?s=${nx?nx.n:114}#${nx?"learn":"review"}`}
      else{PMO=false;homeRefresh();const m=$("#planCard .pMsg");if(m)m.textContent="حُفظت خطتك."}}};
  box.addEventListener("toggle",e=>{if(e.target.matches("details.pmore"))PMO=e.target.open},true);
  box.onchange=e=>{const t=e.target;
    if(t.dataset.pd){D.days[t.dataset.pd][+t.dataset.i]=t.checked?1:0;return draw()}
    const k=t.dataset.pk;if(!k)return;
    if(k=="fahm"||k=="remind")D[k]=t.checked?1:0;else if(k=="time")D.time=t.value;else D[k]=+t.value;draw()}}
/* تذكير في تقويم الجهاز (ملف .ics): موعد متكرر في أيام الخطة، بلا خادم ولا إشعارات من الموقع */
const TIMEH={"":17,fajr:6,duha:9,asr:16,maghrib:19,isha:20};
function planIcs(D){const on=[0,1,2,3,4,5,6].filter(i=>D.days.h[i]||D.days.t[i]||D.days.r[i]);if(!on.length)return 0;
  const DN=["SU","MO","TU","WE","TH","FR","SA"],d=new Date();while(!on.includes(d.getDay()))d.setDate(d.getDate()+1);const p=n=>String(n).padStart(2,"0"),day=`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`,h=p(TIMEH[D.time]??17);
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//iqra-wartaqi//plan//AR","BEGIN:VEVENT",`UID:qh-plan@iqra-wartaqi`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,"")}`,`DTSTART:${day}T${h}0000`,"DURATION:PT20M",`RRULE:FREQ=WEEKLY;BYDAY=${on.map(i=>DN[i]).join(",")}`,"SUMMARY:ورد القرآن: حفظ ومراجعة",`DESCRIPTION:${QA.CFG.siteUrl}`,`URL:${QA.CFG.siteUrl}`,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:حان وقت وردك","TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"];
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([L.join("\r\n")+"\r\n"],{type:"text/calendar;charset=utf-8"}));a.download="wird.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return on.length}
/* تذكير بخطة اليوم مرة في اليوم، لمن اختاره */
function planRemind(){const W=QA.who();if(!W||document.querySelector(".premind"))return;const D=QA.planOf(W.pid);if(!D.remind)return;const k="qa-remind-"+(W.pid||"me"),t=QA.today();if(+QA.ls.get(k)==t)return;
  const P=QA.prog(W.pid),C=planCalc(W,P,D),wd=C.wd,L=[];
  if(D.days.h[wd]&&C.nx&&D.new&&!C.full)L.push(`احفظ ${QA.count(D.new,["آية واحدة","آيتين","آيات","آية"])} من سورة ${C.nx.name}`);if(D.days.t[wd])L.push("سمّع");if(D.days.r[wd]&&P.mem)L.push(`راجع ${QA.count(C.rev,["آية واحدة","آيتين","آيات","آية"])}`);
  if(!L.length)return;const b=document.createElement("div");b.className="premind";b.setAttribute("role","status");
  b.innerHTML=`<span><i class=ic-list></i> خطتك اليوم${D.time?" ("+TIMES[D.time]+")":""}: ${L.join("، ثم ")}.</span><a class="btn" href="hifz.html?s=${C.nx?C.nx.n:114}#${D.days.h[wd]?"learn":"review"}">ابدأ</a><button type="button" class="lnk" aria-label="إخفاء">✕</button>`;
  b.querySelector("button").onclick=()=>{QA.ls.set(k,String(t));b.remove()};document.body.append(b)}
/* ===== الرمز السري (إلزامي، 2026-12-08): لوحة أرقام كبيرة للأطفال.
   ولاستعادته دون بريد: سؤال أمان يختاره الطفل ويكتب إجابته، ورمز استرداد يُعطى مرة واحدة ويُحفظ مع وليّ الأمر ===== */
function stPin(){const m=R.pm,w=R.pick?QA.locals().find(x=>x.id==R.pick):null,n=R.len||4;R.pv="";
  const T=R.srv?{new:[R.ureset?G("اختر رمزاً جديداً","اختاري رمزاً جديداً"):G("اختر رمزك السري","اختاري رمزكِ السري"),G("6 أرقام تتذكّرها، تدخل بها مع اسم المستخدم من أي جهاز. لا تختر أرقاماً متتالية مثل 123456 ولا متكررة مثل 111111.","6 أرقام تتذكّرينها، تدخلين بها مع اسم المستخدم من أي جهاز. لا تختاري أرقاماً متتالية مثل 123456 ولا متكررة مثل 111111.")],
    confirm:[G("اكتب الرمز مرة أخرى","اكتبي الرمز مرة أخرى"),G("للتأكد من أنك تتذكّره.","للتأكد من أنكِ تتذكّرينه.")]}[m]:{new:[R.reset?`${G("اختر","اختاري")} رمزاً جديداً يا ${QA.esc(R.name)}`:R.setpin&&!R.force?G("اختر رمزك الجديد","اختاري رمزكِ الجديد"):`${G("اختر رمزك السري","اختاري رمزكِ السري")} يا ${QA.esc(R.name)}`,R.force?G("أصبح لكل اسم رمز سري حتى لا يدخل غيرك باسمك. اختر 4 أرقام تتذكّرها.","أصبح لكل اسم رمز سري حتى لا يدخل غيركِ باسمكِ. اختاري 4 أرقام تتذكّرينها."):G("4 أرقام تتذكّرها ولا تخبر بها أحداً. تكتبها كلما دخلت باسمك.","4 أرقام تتذكّرينها ولا تخبرين بها أحداً. تكتبينها كلما دخلتِ باسمكِ.")],
    confirm:[G("اكتب الرمز مرة أخرى","اكتبي الرمز مرة أخرى"),G("للتأكد من أنك تتذكّره.","للتأكد من أنكِ تتذكّرينه.")],
    enter:[`أهلاً ${w?QA.esc(w.name):""}`,G("اكتب رمزك السري.","اكتبي رمزكِ السري.")],
    old:[G("اكتب رمزك الحالي","اكتبي رمزكِ الحالي"),G("قبل أن تغيّره.","قبل أن تغيّريه.")]}[m];
  const reg=!R.setpin&&!R.pick&&!R.act&&!R.ureset;
  return `${reg&&!R.srv?dots(4):""}${m=="enter"&&w?`<div class="pav">${QAV.html(w.av)}</div>`:""}<h2>${T[0]}</h2><p class="wsub">${T[1]}</p>
  ${R.srv&&R.u?`<p class="wsub" style="margin:0">اسم المستخدم: <b dir="auto">${QA.esc(R.u)}</b></p>`:""}
  <div class="pdots" aria-hidden="true">${"<i></i>".repeat(n)}</div><p class="werr" id="wErr" role="alert"></p>
  <div class="ppad" dir="ltr">${[1,2,3,4,5,6,7,8,9].map(d=>`<button type="button" data-pd="${d}">${d}</button>`).join("")}<span></span><button type="button" data-pd="0">0</button><button type="button" data-pd="x" aria-label="امسح">⌫</button></div>
  <div class="wacts">${m=="enter"?`<button class="btn o" type="button" data-forgot>${G("نسيت الرمز؟","نسيتِ الرمز؟")}</button>`:""}${R.force||m=="confirm"?"":`<button class="btn o" type="button" data-step="${R.srv?(R.ureset?"ureset":"uname"):reg?"av":"list"}">رجوع</button>`}</div>
  ${m=="new"&&reg&&!R.srv?`<p class="wfoot">${G("الرمز يمنع إخوتك من الدخول باسمك على هذا الجهاز.","الرمز يمنع إخوتكِ من الدخول باسمكِ على هذا الجهاز.")}</p>`:""}`}
/* سؤال الأمان: واحد على الأقل، وله أن يضيف حتى ثلاثة */
function sqRow(i,q){return `<div class="sq"><select class="sqQ" aria-label="السؤال ${i+1}">${QAPIN.QS.map((t,k)=>`<option value="${k}"${k==q?" selected":""}>${t}</option>`).join("")}</select><input class="sqA" maxlength="40" autocomplete="off" placeholder="${G("اكتب إجابتك","اكتبي إجابتكِ")}" aria-label="إجابة السؤال ${i+1}"></div>`}
function stSec(){return `${R.setpin||R.secOnly?"":dots(5)}<h2>سؤال الأمان</h2><p class="wsub">${G("إن نسيت رمزك يوماً سألناك سؤالك، فإن أجبت اخترت رمزاً جديداً. اختر سؤالاً تعرف جوابه، واكتب إجابتك.","إن نسيتِ رمزكِ يوماً سألناكِ سؤالكِ، فإن أجبتِ اخترتِ رمزاً جديداً. اختاري سؤالاً تعرفين جوابه، واكتبي إجابتكِ.")}</p>
  <form id="wF"><div id="wSq">${sqRow(0,0)}</div>
  <button class="lnk" type="button" data-addq>+ أضف سؤالاً آخر (اختياري)</button>
  <p class="wnote"><i class=ic-warn></i> ${G("احفظ إجابتك جيداً، واكتبها كما ستتذكرها. لن نعرضها عليك مرة أخرى.","احفظي إجابتكِ جيداً، واكتبيها كما ستتذكرينها. لن نعرضها عليكِ مرة أخرى.")}</p>
  <p class="werr" id="wErr" role="alert"></p><div class="wacts"><button class="btn" type="submit">التالي</button></div></form>`}
function stRc(){return `${R.setpin||R.secOnly?"":dots(5)}<h2>رمز الاسترداد</h2><p class="wsub">${G("هذا رمز احتياطي لاسمك من 6 أرقام. إن نسيت رمزك وإجابتك معاً فتحت اسمك به.","هذا رمز احتياطي لاسمكِ من 6 أرقام. إن نسيتِ رمزكِ وإجابتكِ معاً فتحتِ اسمكِ به.")}</p>
  <div class="rcode" dir="ltr">${R.rc.slice(0,3)} ${R.rc.slice(3)}</div>
  <div class="wacts" style="justify-content:center"><button class="btn o" type="button" data-rccopy>انسخه</button><button class="btn o" type="button" data-rcprint>اطبعه</button></div>
  <p class="wnote"><i class=ic-warn></i> ${G("اكتبه في ورقة واحتفظ به مع وليّ أمرك. لن يظهر مرة أخرى.","اكتبيه في ورقة واحتفظي به مع وليّ أمركِ. لن يظهر مرة أخرى.")}</p>
  <p class="werr" id="wErr" role="alert"></p><div class="wacts"><button class="btn" type="button" data-rcdone>كتبته وحفظته</button></div>`}
/* نسيت الرمز: سؤال واحد عشوائي، أو رمز الاسترداد */
function stForgot(){const id=R.pick,w=QA.locals().find(x=>x.id==id)||{},qs=QAPIN.secQs(id),rc=QAPIN.hasRc(id);
  if(R.fm!="rc"&&qs.length){if(R.fq==null||!qs.includes(R.fq))R.fq=qs[Math.floor(Math.random()*qs.length)]}else R.fm=rc?"rc":"none";
  const head=`<div class="pav">${QAV.html(w.av)}</div><h2>نسيت رمزك يا ${QA.esc(w.name||"")}؟</h2>`;
  if(R.fm=="none")return head+`<p class="wsub">لم تُضف لهذا الاسم سؤال أمان ولا رمز استرداد. إن كنت أضفت بريداً فادخل به من صفحة «حسابي». وإلا فلا يمكن فتح هذا الاسم، ويمكنك التسجيل باسم جديد.</p><div class="wacts"><button class="btn o" type="button" data-step="list">رجوع</button></div>`;
  return head+`<p class="wsub">${R.fm=="rc"?"اكتب رمز الاسترداد المكوّن من 6 أرقام، ثم اختر رمزاً جديداً.":"أجب عن سؤالك، ثم اختر رمزاً جديداً. يبقى تقدّمك كما هو."}</p>
  <form id="wF">${R.fm=="rc"?`<input id="fA" inputmode="numeric" maxlength="12" autocomplete="off" dir="ltr" placeholder="000 000" aria-label="رمز الاسترداد">`:`<label class="fq"><b>${QAPIN.QS[R.fq]}</b><input id="fA" maxlength="40" autocomplete="off" placeholder="إجابتك"></label>`}
  <p class="werr" id="wErr" role="alert"></p>
  <div class="wacts"><button class="btn" type="submit">تحقّق</button>${R.fm=="rc"?(qs.length?`<button class="btn o" type="button" data-fm="q">أجيب عن سؤالي</button>`:""):(rc?`<button class="btn o" type="button" data-fm="rc">لديّ رمز الاسترداد</button>`:"")}<button class="btn o" type="button" data-step="list">رجوع</button></div></form>
  ${rc||qs.length?`<p class="wfoot">إن لم تتذكر شيئاً من ذلك: ادخل بالبريد إن كنت أضفته، وإلا فسجّل باسم جديد يبدأ من البداية.</p>`:""}`}
function pinPaint(){$$(".pdots i").forEach((x,i)=>x.classList.toggle("on",i<(R.pv||"").length))}
const pinId=()=>R.pm=="enter"?R.pick:R.setpin;
function lockTick(k,sel){const tick=()=>{const el=$(sel);if(!el)return;const w=QAPIN.wait(k);$$(sel).forEach(b=>b.disabled=!!w);
  if(w){$("#wErr").textContent=`أخطأت عدة مرات. انتظر ${w>90?Math.ceil(w/60)+" دقيقة":w+" ثانية"} ثم حاول.`;setTimeout(tick,1000)}else if(/انتظر/.test($("#wErr").textContent))$("#wErr").textContent=""};tick()}
function pinLock(){lockTick(pinId(),"[data-pd]")}
async function regFinish(){const p=QA.addLocal(R.name,R.av,R.g,{age:R.age,country:R.country});await saveSecrets(p.id);
  QA.savePlan(p.id,proposePlan(R.age||8,0));homeRefresh();whoShow("plan")}
async function saveSecrets(id){await QAPIN.set(id,R.p1);if(R.sec)await QAPIN.setSec(id,R.sec);if(R.rc)await QAPIN.setRc(id,R.rc)}
async function pinLogin(id){const l=QA.locals().find(x=>x.id==id),then=R.then;
  /* حساب باسم مستخدم مفتوح على الجهاز: يُغلق حين يدخل اسم آخر، فلا يفتحه أحد دون رمزه */
  if(window.QA_CLOUD&&QA_CLOUD.isUname()){try{await QA_CLOUD.uLogout()}catch(_){}if(l)QA.use({id,name:l.name,av:l.av,g:l.g,age:l.age,local:1});
    if(then=="act"){location.replace(location.pathname+"#act="+id);location.reload();return}location.replace(location.pathname);return}
  if(l)QA.use({id,name:l.name,av:l.av,g:l.g,age:l.age,local:1});
  if(then=="act"&&l){R={act:id,name:l.name};homeRefresh();return whoShow("uname")}
  R={};WD.close();homeRefresh()}
async function pinFinish(){if(R.secOnly){const id=R.secOnly;await QAPIN.setSec(id,R.sec);await QAPIN.setRc(id,R.rc);R={};WD.close();homeRefresh();return}
  if(!R.setpin)return regFinish();
  await saveSecrets(R.setpin);const id=R.setpin,lg=R.login;R={};if(lg)return pinLogin(id);whoShow("list");homeRefresh()}
async function pinDone(){const v=R.pv,m=R.pm,err=t=>{$("#wErr").textContent=t};
  if(m=="new"&&R.srv&&QA_CLOUD.weakPin(v)){R.pv="";pinPaint();err("هذا الرمز سهل التخمين. اختر 6 أرقام ليست متتالية ولا مكرّرة.");return}
  if(m=="new"&&!R.srv&&(/^(.)\1+$/.test(v)||"01234567890".includes(v)||"09876543210".includes(v))){R.pv="";pinPaint();err("هذا الرمز سهل التخمين. اختر 4 أرقام ليست متتالية ولا مكرّرة.");return}
  if(m=="new"){R.p1=v;R.pm="confirm";return whoShow("pin")}
  if(m=="confirm"&&R.srv){if(v!==R.p1){R.pm="new";whoShow("pin");err("الرمزان مختلفان. اختر الرمز مرة أخرى.");return}return srvFinish()}
  if(m=="confirm"){if(v!==R.p1){R.pm="new";whoShow("pin");err("الرمزان مختلفان. اختر الرمز مرة أخرى.");return}
    if(!R.setpin)return pinFinish();
    if(!QAPIN.hasSec(R.setpin))return whoShow("sec");
    return pinFinish()}
  const id=pinId(),r=await QAPIN.check(id,v);
  if(r.ok){if(m=="old"){R.pm="new";return whoShow("pin")}return pinLogin(id)}
  R.pv="";pinPaint();if(r.wait)pinLock();else err("الرمز غير صحيح. حاول مرة أخرى.")}
function wireSecSteps(step){const err=m=>{$("#wErr").textContent=m};
  if(step=="sec"){$("#wF").onsubmit=e=>{e.preventDefault();const rows=$$("#wSq .sq").map(r=>({q:+r.querySelector(".sqQ").value,a:r.querySelector(".sqA").value.trim()})).filter((x,i)=>i==0||x.a);
      if(QAPIN.norm(rows[0].a).length<2){err("اكتب إجابة السؤال.");$("#wSq .sqA").focus();return}
      if(rows.some(x=>QAPIN.norm(x.a).length<2)){err("اكتب إجابة كل سؤال أضفته، أو اتركه فارغاً.");return}
      if(new Set(rows.map(x=>x.q)).size<rows.length){err("اختر أسئلة مختلفة.");return}
      R.sec=rows;R.rc=QAPIN.newRc();whoShow("rc")};
    setTimeout(()=>$("#wSq .sqA")&&$("#wSq .sqA").focus(),50)}
  if(step=="forgot"&&$("#wF")){const id=R.pick,k=id+(R.fm=="rc"?":rc":":sec");lockTick(k,"#wF [type=submit]");setTimeout(()=>{const f=$("#fA");if(f)f.focus()},50);
    $("#wF").onsubmit=async e=>{e.preventDefault();const v=$("#fA").value;if(!v.trim()){err(R.fm=="rc"?"اكتب رمز الاسترداد.":"اكتب إجابتك.");return}
      const r=R.fm=="rc"?await QAPIN.checkRc(id,v):await QAPIN.checkSec(id,R.fq,v);
      if(r.ok){const l=QA.locals().find(x=>x.id==id)||{};R={setpin:id,reset:1,name:l.name,pm:"new",login:1};return whoShow("pin")}
      $("#fA").value="";if(r.wait)lockTick(k,"#wF [type=submit]");else err(R.fm=="rc"?"الرمز غير صحيح. حاول مرة أخرى.":"الإجابة غير صحيحة. حاول مرة أخرى.")}}}
/* ===== الدخول من أي جهاز: اسم مستخدم ورمز من 6 أرقام على الخادم (2026-12-12) ===== */
const pad6=()=>`<div class="ppad" dir="ltr">${[1,2,3,4,5,6,7,8,9].map(d=>`<button type="button" data-pd="${d}">${d}</button>`).join("")}<span></span><button type="button" data-pd="0">0</button><button type="button" data-pd="x" aria-label="امسح">⌫</button></div>`;
const fmtRc=c=>String(c||"").replace(/(\d{4})(?=\d)/g,"$1 ");
const waitTx=w=>w>5400?Math.ceil(w/3600)+" ساعة":w>90?Math.ceil(w/60)+" دقيقة":w+" ثانية";
/* أين تحفظ تقدّمك؟ (في التسجيل) */
const isKid=a=>!!a&&a<QA.CFG.childAge;
/* الصغير دون 13: على هذا الجهاز، أو ملف داخل حساب وليّ الأمر */
function stGuard(){const act=!!R.act;return `${act?"":dots(5)}<h2>${act?"الدخول من جهاز آخر":`أين نحفظ تقدّمك يا ${QA.esc(R.name)}؟`}</h2>
  <div class="wopt2">${act?"":`<button type="button" data-store="local"><b><i class=ic-phone></i> على هذا الجهاز</b><small>${G("تختار رمزاً من 4 أرقام، وتبدأ الآن. لا نرسل اسمك ولا عمرك إلى أي مكان.","تختارين رمزاً من 4 أرقام، وتبدئين الآن. لا نرسل اسمكِ ولا عمركِ إلى أي مكان.")}</small></button>`}
  <a class="wopt" href="account.html#parent"><b><i class=ic-family></i> في حساب وليّ أمري</b><small>${G("نادِ أباك أو أمك. ينشئ وليّ أمرك حساباً ببريده، ويضيفك إليه من «أضفه إلى أبنائي»، فتكمل من أي جهاز.","نادي أباكِ أو أمكِ. ينشئ وليّ أمركِ حساباً ببريده، ويضيفكِ إليه من «أضفه إلى أبنائي»، فتكملين من أي جهاز.")}</small></a></div>
  <p class="wfoot">الحساب المستقل لمن بلغ 13 سنة. <a href="privacy.html">كيف نحمي بيانات الأطفال</a></p>
  <div class="wacts"><button class="btn o" type="button" data-step="${act?"list":"av"}">رجوع</button></div>`}
/* اسم قديم على الجهاز بلا عمر: نسأل عنه قبل إنشاء حساب على الخادم */
function stAge(){return `<h2>كم عمرك يا ${QA.esc(R.name)}؟</h2><p class="wsub">نسأل قبل حفظ أي شيء على الخادم.</p><div class="wages">${[5,6,7,8,9,10,11,12,13,14,15,16,17,18].map(a=>`<button type="button" data-actage="${a}">${a==18?"18+":a}</button>`).join("")}</div><div class="wacts"><button class="btn o" type="button" data-step="list">رجوع</button></div>`}
function stStore(){return `${dots(5)}<h2>كيف تدخل باسمك يا ${QA.esc(R.name)}؟</h2><p class="wsub">اختر ما يناسبك، ويمكنك أن تغيّره لاحقاً.</p>
  <div class="wopt2"><button type="button" data-store="srv"><b><i class=ic-globe></i> من أي جهاز</b><small>تختار اسم مستخدم ورمزاً من 6 أرقام، فيُحفظ تقدّمك على الخادم، وتدخل به من الهاتف أو الحاسوب أو جهاز المدرسة.</small></button>
  <button type="button" data-store="local"><b><i class=ic-phone></i> على هذا الجهاز فقط</b><small>رمز من 4 أرقام، ويبقى تقدّمك على هذا الجهاز. تستطيع تفعيل الدخول من أي جهاز لاحقاً.</small></button></div>
  <div class="wacts"><button class="btn o" type="button" data-step="av">رجوع</button></div>`}
/* اختيار اسم المستخدم */
function stUname(){const l=R.act?QA.locals().find(x=>x.id==R.act):null;
  return `${R.act?"":dots(5)}${l?`<div class="pav">${QAV.html(l.av)}</div>`:""}<h2>اختر اسم مستخدم${R.act?` لـ ${QA.esc(R.name)}`:""}</h2>
  <p class="wsub">اسم فريد تكتبه مع رمزك حين تدخل من أي جهاز. من 3 إلى 20 حرفاً: حروف وأرقام و _ بلا مسافات. مثل: <bdi>محمد_2015</bdi> أو <bdi dir="ltr">maryam_2016</bdi></p>
  <form id="wF"><input class="uin" id="uIn" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" dir="auto" placeholder="اسم المستخدم" aria-label="اسم المستخدم" value="${QA.esc(R.u||"")}">
  <p class="uav" id="uAv" role="status"></p><div class="uideas" id="uIdeas"></div>
  ${R.act&&uShape(R.name)?`<p class="wsub" style="margin:8px 0 0">اسمك «${QA.esc(R.name)}» يبقى كما هو في الموقع. اسم المستخدم شيء آخر تكتبه عند الدخول فقط، فلا يقبل الرموز مثل ❤ والمسافات.</p>`:""}
  ${R.act?`<p class="wsub" style="margin:8px 0 0">يُنقل تقدّم ${QA.esc(R.name)} كله إلى الخادم، ثم تدخل به من هنا ومن أي جهاز. لا يُنقل رمزك القديم، فتختار رمزاً جديداً من 6 أرقام.</p>`:""}
  <p class="werr" id="wErr" role="alert"></p>
  <div class="wacts"><button class="btn" type="submit">التالي</button><button class="btn o" type="button" data-step="${R.act?"list":"store"}">رجوع</button></div></form>`}
const uShape=v=>{v=QA_CLOUD.digits(v).trim();return v.length<3?"قصير: 3 أحرف على الأقل.":/\s/.test(v)?"بلا مسافات. استعمل _ بدل المسافة.":/^[0-9_.]+$/.test(v)?"أضف حروفاً، لا أرقاماً فقط.":!/^[A-Za-z0-9_.ء-يً-ْٰـ]+$/.test(v)?uBad(v):[...v].length>20?"طويل: 20 حرفاً على الأكثر.":""};
/* الحرف غير المسموح بعينه، ليعرف الطفل ما يحذف */
function uBad(v){const b=[...v].filter(ch=>!/[A-Za-z0-9_.ء-يً-ْٰـ]/.test(ch));const u=[...new Set(b)].slice(0,3).map(ch=>"«"+ch+"»").join(" و");
  return `${u} ${b.length>1?"غير مسموحة":"غير مسموح"} في اسم المستخدم. استعمل حروفاً عربية أو إنجليزية وأرقاماً و _ أو نقطة فقط.`}
/* أسماء مقترحة صالحة من الاسم المكتوب (يُحذف منه ما لا يُسمح به كالرموز والمسافات) */
function uIdeas(name){let b=QA_CLOUD.digits(name||"").toLowerCase().replace(/\s+/g,"_").replace(/[^a-z0-9_.ء-ي]/g,"").replace(/[._]{2,}/g,"_").replace(/^[._]+|[._]+$/g,"").slice(0,14);
  if(!/[a-zء-ي]/.test(b))b=b?"hafiz_"+b:"hafiz";const r=()=>String(100+Math.floor(Math.random()*900));
  const a=[b.length>=3?b:"",b+"_"+r(),b+"_"+r(),b+"."+new Date().getFullYear()];return[...new Set(a.filter(x=>x&&x.length<=20))]}
async function uSuggest(name){const box=$("#uIdeas");if(!box)return;const ok=[];
  for(const x of uIdeas(name)){if(ok.length>=3)break;try{if(await QA_CLOUD.uAvailable(x)=="ok")ok.push(x)}catch(_){break}}
  if(!ok.length||!box.isConnected)return;
  box.innerHTML=`<span>اقتراحات متاحة:</span>${ok.map(x=>`<button type="button" class="uidea" data-uidea="${QA.esc(x)}" dir="auto">${QA.esc(x)}</button>`).join("")}`;
  box.querySelectorAll("[data-uidea]").forEach(bt=>bt.onclick=()=>{const i=$("#uIn");i.value=bt.dataset.uidea;i.dispatchEvent(new Event("input"));i.focus()})}
/* الدخول باسم المستخدم */
function stULogin(){return `<h2>الدخول</h2>${ltabs("u")}<p class="wsub">اكتب اسم المستخدم، ثم رمزك من 6 أرقام. ليس رمز الجهاز ذا الأرقام الأربعة.</p>
  <input class="uin" id="uIn" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" dir="auto" placeholder="اسم المستخدم" aria-label="اسم المستخدم" value="${QA.esc(R.u||"")}">
  <div class="pdots" aria-hidden="true">${"<i></i>".repeat(6)}</div><p class="werr" id="wErr" role="alert"></p>${pad6()}
  <div class="wacts"><button class="btn o" type="button" data-step="ureset">نسيت الرمز؟</button><button class="btn o" type="button" data-step="list">رجوع</button></div>
  <p class="wfoot">ليس لك حساب؟ <button class="lnk" type="button" data-step="reg">تسجيل جديد</button></p>`}
/* نسيت الرمز: اسم المستخدم + رمز الاسترداد، ثم رمز جديد */
function stUReset(){return `<h2>نسيت رمزك؟</h2><p class="wsub">اكتب اسم المستخدم ورمز الاسترداد (12 رقماً) الذي حفظته يوم التسجيل، ثم تختار رمزاً جديداً. يبقى تقدّمك كما هو.</p>
  <form id="wF"><input class="uin" id="uIn" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" dir="auto" placeholder="اسم المستخدم" aria-label="اسم المستخدم" value="${QA.esc(R.u||"")}">
  <input id="fA" inputmode="numeric" maxlength="16" autocomplete="off" dir="ltr" placeholder="0000 0000 0000" aria-label="رمز الاسترداد" style="margin-top:10px" value="${QA.esc(R.rcIn||"")}">
  <p class="werr" id="wErr" role="alert">${QA.esc(R.rerr||"")}</p>
  <div class="wacts"><button class="btn" type="submit">التالي</button><button class="btn o" type="button" data-step="ulogin">رجوع</button></div></form>
  <p class="wfoot">ضاع رمز الاسترداد أيضاً؟ إن كان لحسابك بريد فادخل به من <a href="account.html#login">صفحة الحساب</a>.</p>`}
/* رمز الاسترداد (12 رقماً) يظهر مرة واحدة */
function stURc(){return `<h2>${R.ureset?"تمّ. هذا رمز استردادك الجديد":"رمز الاسترداد"}</h2><p class="wsub">إن نسيت رمزك السري يوماً، فتحت حسابك بهذا الرمز مع اسم المستخدم.${R.ureset?" الرمز القديم لم يعد يعمل، وخرجت الأجهزة الأخرى من حسابك.":""}</p>
  <p class="wsub" style="margin:0">اسم المستخدم:<b class="uname-b" dir="auto">${QA.esc(R.u)}</b></p>
  <div class="rcode l" dir="ltr">${fmtRc(R.rc)}</div>
  <div class="wacts" style="justify-content:center"><button class="btn o" type="button" data-rccopy>انسخه</button><button class="btn o" type="button" data-rcprint>اطبعه</button></div>
  <p class="wnote"><i class=ic-warn></i> اكتبه في ورقة واحتفظ به مع وليّ أمرك. لن يظهر مرة أخرى. ولا تكتب رمزك السري في الورقة نفسها.</p>
  <p class="werr" id="wErr" role="alert"></p><div class="wacts"><button class="btn" type="button" data-urcdone>كتبته وحفظته</button></div>`}
let uT=0;
function wireU(step){const err=m=>{const e=$("#wErr");if(e)e.textContent=m};
  if(step=="uname"){const i=$("#uIn"),av=$("#uAv");setTimeout(()=>{if(i.isConnected)i.focus()},50);
    const chk=async()=>{const v=i.value,bad=uShape(v);av.className="uav";if(!v.trim()){av.textContent="";return}if(bad){av.textContent=bad;av.className="uav no";return}
      av.textContent="نتحقّق…";try{const r=await QA_CLOUD.uAvailable(v);if(i.value!==v)return;av.textContent=r=="ok"?"✓ الاسم متاح":r=="taken"?"هذا الاسم مأخوذ، فاختر غيره.":"اسم غير صالح.";av.className="uav "+(r=="ok"?"ok":"no")}catch(x){av.textContent=x.message;av.className="uav no"}};
    i.oninput=()=>{clearTimeout(uT);uT=setTimeout(chk,450)};if(i.value)chk();uSuggest(R.name);
    $("#wF").onsubmit=async e=>{e.preventDefault();const v=i.value.trim(),bad=uShape(v);if(!v){err("اكتب اسم مستخدم.");return}if(bad){err(bad);return}
      const bt=$("#wF [type=submit]");bt.disabled=true;let r;try{r=await QA_CLOUD.uAvailable(v)}catch(x){err(x.message);bt.disabled=false;return}
      if(r!="ok"){err(r=="taken"?"هذا الاسم مأخوذ، فاختر غيره.":"اسم غير صالح.");bt.disabled=false;return}
      R.u=QA_CLOUD.digits(v);R.srv=1;R.len=6;R.pm="new";whoShow("pin")}}
  if(step=="ulogin"){const i=$("#uIn");if(!i.value)setTimeout(()=>{if(i.isConnected)i.focus()},50);
    i.onkeydown=e=>{if(e.key=="Enter"){e.preventDefault();i.blur()}};R.pv="";R.len=6;R.ul=1}
  if(step=="ureset"){const i=$("#uIn");setTimeout(()=>{const x=i.value?$("#fA"):$("#uIn");if(x)x.focus()},50);R.rerr="";
    $("#wF").onsubmit=e=>{e.preventDefault();const u=i.value.trim(),c=QA_CLOUD.digits($("#fA").value).replace(/\D/g,"");
      if(!u){err("اكتب اسم المستخدم.");return}if(c.length!=12){err("رمز الاسترداد 12 رقماً.");return}
      R={u,rcIn:c,ureset:1,srv:1,len:6,pm:"new"};whoShow("pin")}}}
/* الدخول: يُرسل الاسم والرمز إلى الخادم */
async function uLoginDone(){const u=$("#uIn").value.trim(),v=R.pv,err=m=>{$("#wErr").textContent=m};
  if(!u){R.pv="";pinPaint();err("اكتب اسم المستخدم أولاً.");$("#uIn").focus();return}
  $$("[data-pd]").forEach(b=>b.disabled=true);err("ندخلك…");
  let r;try{if(QA_CLOUD.isUname())await QA_CLOUD.uLogout();else if(SES){r={ok:false,msg:"أنت داخل بحساب البريد. اخرج منه من صفحة «حسابي» أولاً."}}
    if(!r)r=await QA_CLOUD.uLogin(u,v)}catch(x){r={ok:false,msg:x.message}}
  if(r.ok){location.replace(location.pathname);return}
  R.pv="";R.u=u;pinPaint();$$("[data-pd]").forEach(b=>b.disabled=false);
  if(r.msg)return err(r.msg);
  if(r.err=="locked"||r.err=="too_many"){$$("[data-pd]").forEach(b=>b.disabled=true);err(`${r.err=="too_many"?"محاولات كثيرة من هذا الجهاز.":"أخطأت الرمز عدة مرات، فقُفل الدخول مؤقتاً حمايةً لحسابك."} حاول بعد ${waitTx(r.wait||60)}.`);setTimeout(()=>$$("[data-pd]").forEach(b=>b.disabled=false),Math.min(r.wait||60,600)*1000);return}
  err("اسم المستخدم أو الرمز غير صحيح."+(r.left&&r.left<5?` بقيت ${r.left==1?"محاولة واحدة":r.left==2?"محاولتان":r.left+" محاولات"} قبل قفل مؤقت.`:""))}
/* بعد اختيار الرمز وتأكيده: إنشاء الحساب، أو تفعيل اسم محلي، أو رمز جديد بعد النسيان */
async function srvFinish(){const err=m=>{$("#wErr").textContent=m};$$("[data-pd]").forEach(b=>b.disabled=true);err("لحظة…");
  try{
    if(R.ureset){const r=await QA_CLOUD.uReset(R.u,R.rcIn,R.p1);
      if(!r.ok){const m=r.err=="locked"||r.err=="too_many"?`أخطأت رمز الاسترداد عدة مرات. حاول بعد ${waitTx(r.wait||60)}.`:"اسم المستخدم أو رمز الاسترداد غير صحيح.";R={u:R.u,rcIn:"",rerr:m};return whoShow("ureset")}
      R.rc=r.rc;R.after="reload";return whoShow("urc")}
    if(QA_CLOUD.isUname())await QA_CLOUD.uLogout();
    if(R.act){const l=QA.locals().find(x=>x.id==R.act);if(!l)throw new Error("لم نجد هذا الاسم على الجهاز.");
      QA_CLOUD.stashGuest();QA.claim(l.id);err("نُنشئ اسم المستخدم…");const slow=setTimeout(()=>err("ما زلنا ننشئه… الاتصال بطيء، لا تغلق الصفحة."),12000);
      let rc;try{rc=await QA_CLOUD.uRegister({u:R.u,pin:R.p1,name:l.name,country:l.country,age:l.age,av:l.av,g:l.g})}finally{clearTimeout(slow)}
      err("نحفظ تقدّمك في حسابك…");try{await Promise.race([QA_CLOUD.sync(),new Promise(r=>setTimeout(r,20000))])}catch(_){}
      R.rc=rc;R.after="reload";return whoShow("urc")}
    /* تسجيل جديد: الحساب لصاحبه، وتقدّم الزائر على الجهاز له إن لم تكن على الجهاز أسماء أخرى */
    if(QA.locals().length)QA_CLOUD.stashGuest();
    const rc=await QA_CLOUD.uRegister({u:R.u,pin:R.p1,name:R.name,country:R.country,age:R.age,av:R.av,g:R.g});
    QA.use(null);QA.ls.set("qa-acct-av",R.av||"");QA.ls.set("qa-acct-g",R.g||"");
    const S=QA.J(QA.progKey(""),{});S.av=R.av;S.g=R.g;S.prof=Object.assign(S.prof||{},{age:R.age,country:R.country});QA.ls.set(QA.progKey(""),JSON.stringify(S));
    const n=QA.setPrior("",R.prior||{k:"none"});QA.savePlan("",proposePlan(R.age||8,n));QA_CLOUD.push("");
    R.rc=rc;R.after="plan";whoShow("urc")
  }catch(x){const m=x.message||"حدث خطأ، أعد المحاولة.";
    if(/مأخوذ|اسم المستخدم/.test(m)){R.pm="new";whoShow("uname");$("#wErr").textContent=m;return}
    R.pm="new";whoShow("pin");$("#wErr").textContent=m}}
function whoShow(step){
  const b=$("#whoBody");step=step||"list";
  if((step=="store"||step=="uname")&&!R.ureset){const l=R.act?QA.locals().find(x=>x.id==R.act):null,a=R.act?l&&l.age:R.age;if(isKid(a))step="guard";else if(R.act&&!a)step="age"}R.step=step;
  if(step=="login")step=window.QA_CLOUD&&QA_CLOUD.on?"ulogin":"elogin";
  if(/^(store|uname|ulogin|ureset|urc)$/.test(step)&&!(window.QA_CLOUD&&QA_CLOUD.on))step="list";
  b.innerHTML=step=="list"?whoList():step=="about"?stAbout():step=="prior"?stPrior():step=="av"?stAv():step=="pin"?stPin():step=="sec"?stSec():step=="rc"?stRc():step=="forgot"?stForgot():step=="store"?stStore():step=="guard"?stGuard():step=="age"?stAge():step=="uname"?stUname():step=="ulogin"?stULogin():step=="reg"?stReg():step=="elogin"?stELogin():step=="ureset"?stUReset():step=="urc"?stURc():step=="plan"?"":stName();
  if(step=="plan"){const W=QA.who(),P=QA.prog(W.pid);b.innerHTML=planHtml(W,P,QA.planOf(W.pid),true);wirePlan(b,true)}
  const err=m=>{$("#wErr").textContent=m};
  $$("[data-actage]").forEach(x=>x.onclick=()=>{QA.editLocal(R.act,{age:+x.dataset.actage});whoShow("uname")});
  if(step=="elogin"){const i=$("#eIn");setTimeout(()=>{if(i.isConnected)i.focus()},50);
    $("#wF").onsubmit=e=>{e.preventDefault();const v=i.value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){err("اكتب بريداً صحيحاً، مثل name@example.com");i.focus();return}
      try{sessionStorage.setItem("qa-login-email",v)}catch(_){}location.href="account.html#login"}}
  if(step=="name"){const i=$("#wIn");setTimeout(()=>i.focus(),50);
    $$(".wg [data-g]").forEach(x=>x.onclick=()=>{R.g=x.dataset.g;$$(".wg [data-g]").forEach(y=>y.setAttribute("aria-pressed",y==x));err("")});
    $("#wF").onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(!v){err("اكتب اسمك أولاً.");i.focus();return}if(!R.g){err("اختر: ذكر أم أنثى.");return}R.name=v;whoShow("about")}}
  if(step=="about"){
    $$("[data-age2]").forEach(x=>x.onclick=()=>{R.age=+x.dataset.age2;$$("[data-age2]").forEach(y=>y.setAttribute("aria-pressed",y==x));err("")});
    $("#wCountry").onchange=e=>{R.country=e.target.value;err("")};
    $("#wF").onsubmit=e=>{e.preventDefault();R.country=$("#wCountry").value;if(!R.age){err("اختر عمرك.");return}whoShow("av")}}
  if(step=="prior"){R.prior=R.prior||{k:"none"};priorExtra();
    $("#wF").onclick=e=>{const p=R.prior;
      const k=e.target.closest("[data-pk]");if(k){R.prior={k:k.dataset.pk,n:p.n||1,d:p.d||"end",s:p.s||[]};$$("[data-pk]").forEach(y=>y.setAttribute("aria-pressed",y==k));priorExtra();err("");return}
      const s=e.target.closest("[data-sr]");if(s){const n=+s.dataset.sr,set=new Set(p.s||[]);set.has(n)?set.delete(n):set.add(n);p.s=[...set];s.setAttribute("aria-pressed",set.has(n));return}
      const j=e.target.closest("[data-jz]");if(j){p.n=Math.max(1,Math.min(29,(p.n||1)+ +j.dataset.jz));$("#wJn").textContent=p.n;return}
      const d=e.target.closest("[data-jd]");if(d){p.d=d.dataset.jd;$$("[data-jd]").forEach(y=>y.setAttribute("aria-pressed",y==d));return}};
    $("#wF").onsubmit=e=>{e.preventDefault();if(R.prior.k=="surahs"&&!(R.prior.s||[]).length){err("اضغط السور التي تحفظها، أو اختر «لم أبدأ بعد».");return}
      if(R.priorFor!=null){const id=R.priorFor,n=QA.setPrior(id,R.prior);if(R.prior.k=="all"){const W=QA.who();QA.savePlan(id,proposePlan(W&&W.age||18,n))}R={};WD.close();homeRefresh();return}
      whoShow("av")}}
  if(step=="pin"&&(R.pm=="enter"||R.pm=="old"))pinLock();
  wireSecSteps(step);wireU(step);
  if(!WD.open)WD.showModal();
  b.scrollTop=0;
}
function whoOpen(step){R={};whoShow(step)}
WD.addEventListener("click",e=>{
  if(e.target==WD||e.target.closest("[data-close]")){WD.close();return}
  if(e.target.closest("[data-logout]")){logout();return}
  const s=e.target.closest("[data-step]");if(s)return whoShow(s.dataset.step);
  if(e.target.closest("[data-chav]")){const W=QA.who();R={edit:W.pid,eacct:!!W.acct,name:W.name,g:W.g,av:W.av};return whoShow("av")}
  const a=e.target.closest("[data-av]");if(a)return avChosen(a.dataset.av);
  const st=e.target.closest("[data-store]");if(st){if(st.dataset.store=="srv"){R.srv=1;whoShow("uname")}else{R.srv=0;R.len=4;R.pm="new";whoShow("pin")}return}
  const up=e.target.closest("[data-upick]");if(up){R={u:up.dataset.upick};return whoShow("ulogin")}
  if(e.target.closest("[data-act]")){const W=QA.who();if(W&&W.local){R={act:W.pid,name:W.name};return whoShow("uname")}return}
  if(e.target.closest("[data-urcdone]")){const af=R.after;if(af=="plan"){R={};homeRefresh();return whoShow("plan")}location.replace(location.pathname);return}
  if(0){
    const p=QA.addLocal(R.name,a.dataset.av,R.g,{age:R.age,country:R.country});
    const n=QA.setPrior(p.id,R.prior||{k:"none"});
    const pl=proposePlan(R.age||8,n);QA.savePlan(p.id,pl);
    homeRefresh();whoShow("plan");return}
  const pd=e.target.closest("[data-pd]");if(pd){const n=R.step=="ulogin"?6:(R.len||4);if(pd.disabled||(R.pv||"").length>=n&&pd.dataset.pd!="x")return;const d=pd.dataset.pd;R.pv=d=="x"?(R.pv||"").slice(0,-1):(R.pv||"")+d;pinPaint();if(R.pv.length==n)setTimeout(R.step=="ulogin"?uLoginDone:pinDone,120);return}
  if(e.target.closest("[data-forgot]")){R.fm=null;R.fq=null;return whoShow("forgot")}
  const fm=e.target.closest("[data-fm]");if(fm){R.fm=fm.dataset.fm;return whoShow("forgot")}
  if(e.target.closest("[data-addq]")){const n=$$("#wSq .sq").length;if(n<3){const used=$$("#wSq .sqQ").map(x=>+x.value);const q=QAPIN.QS.findIndex((_,k)=>!used.includes(k));$("#wSq").insertAdjacentHTML("beforeend",sqRow(n,q));$$("#wSq .sqA")[n].focus()}if(n>=2)e.target.closest("[data-addq]").hidden=true;return}
  if(e.target.closest("[data-rccopy]")){const t=R.rc.length>6?fmtRc(R.rc):R.rc.slice(0,3)+" "+R.rc.slice(3);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$("#wErr").textContent="نُسخ الرمز."},()=>{$("#wErr").textContent="لم يتيسّر النسخ، اكتبه في ورقة."});return}
  if(e.target.closest("[data-rcprint]")){const w=open("","_blank");if(w){w.document.write(`<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>رمز الاسترداد</title><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>اقرأ وارتقِ: رمز الاسترداد</h2><p>${R.u?`اسم المستخدم: <b>${QA.esc(R.u)}</b>`:`الاسم: ${QA.esc(R.name||"")}`}</p><p style="font-size:42px;letter-spacing:6px;direction:ltr">${R.rc.length>6?fmtRc(R.rc):R.rc.slice(0,3)+" "+R.rc.slice(3)}</p><p>أعطِ هذه الورقة لوليّ أمرك. تحتاجها لفتح اسمك إن نسيت رمزك.</p><script>print()<\/script></body></html>`);w.document.close()}return}
  if(e.target.closest("[data-rcdone]")){pinFinish();return}
  if(e.target.closest("[data-pinset]")){const W=QA.who();R={setpin:W.pid,name:W.name,pm:QAPIN.has(W.pid)?"old":"new"};return whoShow("pin")}
  const p=e.target.closest("[data-pick]");if(p){const id=p.dataset.pick,W0=QA.who();
    if(id&&!(W0&&W0.pid==id)){const l=QA.locals().find(x=>x.id==id);if(l){R=QAPIN.has(id)?{pick:id,pm:"enter"}:{setpin:id,name:l.name,pm:"new",force:1,login:1};return whoShow("pin")}}
    if(!id)QA.use(null);else{const l=QA.locals().find(x=>x.id==id),k=QA.kids().find(x=>x.id==id);QA.use(l?{id,name:l.name,av:l.av,g:l.g,age:l.age,local:1}:{id,name:k.name,age:k.age})}
    WD.close();homeRefresh()}
});
/* لوحة المفاتيح: الأرقام تكتب في لوحة الرمز (إلا داخل حقل نص) */
document.addEventListener("keydown",e=>{if(!WD.open||e.ctrlKey||e.metaKey||e.altKey||(e.target.closest&&e.target.closest("input,select,textarea")))return;
  const k=e.key=="Backspace"?"x":e.key&&e.key.length==1&&/\d/.test(QA_CLOUD.digits(e.key))?QA_CLOUD.digits(e.key):null;
  const b=k&&WD.querySelector(`[data-pd="${k}"]`);if(b){e.preventDefault();b.click()}});
/* اختيار الصورة: مرسومة أو مرفوعة من الجهاز */
function avChosen(v){
  /* صورة صاحب الحساب: تُحفظ مع التقدّم فتظهر على كل أجهزته */
  if(R.eacct){QA.ls.set("qa-acct-av",v);const S=QA.J(QA.progKey(""),{});S.av=v;QA.ls.set(QA.progKey(""),JSON.stringify(S));if(window.QA_CLOUD)QA_CLOUD.push("");R={};homeRefresh();whoShow("list");return}
  if(R.edit){QA.editLocal(R.edit,{av:v});R={};homeRefresh();whoShow("list");return}
  R.av=v;R.pm="new";whoShow("pin")}
WD.addEventListener("change",async e=>{if(e.target.id!="avFile")return;const f=e.target.files&&e.target.files[0];if(!f)return;
  try{avChosen(await QAV.fromFile(f))}catch(_){const x=$("#wErr");if(x)x.textContent="تعذّر فتح هذه الصورة. اختر صورة أخرى (JPG أو PNG)."}});
function logout(){const W=QA.who();
  if(W&&W.acct&&window.QA_CLOUD&&QA_CLOUD.isUname()){$("#whoBody").innerHTML=`<h2>جارٍ الخروج…</h2><p class="wsub">نحفظ تقدّمك أولاً.</p>`;if(!WD.open)WD.showModal();QA_CLOUD.uLogout().finally(()=>location.replace(location.pathname));return}
  if(W&&W.acct){location.href="account.html";return}QA.use(null);R={};homeRefresh();whoShow("list")}
document.addEventListener("click",e=>{if(e.target.closest("[data-who]")){e.preventDefault();whoOpen()}
  if(e.target.closest("[data-who-new]")){e.preventDefault();whoOpen("reg")}
  if(e.target.closest("[data-out]")){e.preventDefault();logout()}
  const s=e.target.closest("[data-setg]");if(s){QA.setG(QA.who(),s.dataset.setg);homeRefresh()}});
/* ===== التبويب: لكل أيقونة صفحتها ===== */
function showView(h,scroll){
  h=(h||"").replace(/^#/,"")||"home";
  /* الأفعال صارت أوضاعاً في المصحف (2026-12-13): الروابط القديمة تفتح المصحف على الوضع نفسه */
  {const M={test:"test",fahm:"understand"};if(M[h]){location.replace("hifz.html#"+M[h]);return true}}
  let v=document.querySelector(`.view[data-v="${CSS.escape(h)}"]`);
  if(!v){const el=document.getElementById(h);v=el&&el.closest(".view");if(!v)return false;
    $$(".view").forEach(x=>x.hidden=x!=v);markTab(v.dataset.v);{const d=el.querySelector(":scope>.in>details.fold");if(d)d.open=true}el.scrollIntoView({block:"start"});return true}
  $$(".view").forEach(x=>x.hidden=x!=v);markTab(v.dataset.v);
  if(scroll!==false)scrollTo({top:0,behavior:"instant"in document.documentElement.style?"instant":"auto"});
  return true}
function markTab(k){$$(".qnav [data-tab]").forEach(a=>{if(a.dataset.tab==k)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  }
addEventListener("hashchange",()=>showView(location.hash));
/* يعيد رسم ما يتعلّق بصاحب الجهاز */
function homeRefresh(){
  P0=QA.prog(QA.J('qa-profile',null)?.id||'');const W=QA.who();
  drawTree(P0);drawToday(P0);try{planRemind()}catch(_){}
  try{drawWallet(W)}catch(_){}
  try{drawMarks(W)}catch(_){}
  /* الشجرة المصغّرة في الرئيسية */
  $("#miniTree").innerHTML=$("#treeSvg").outerHTML.replace('id="treeSvg"','');$("#miniH").innerHTML=$("#treeH").hidden?"":$("#treeH").innerHTML;
  const known=!!W||P0.any,nx0=QA.nextSurah(W?W.pid:"");
  $("#whoStart").hidden=!!W;$("#whoStart").textContent=P0.any?"احفظ تقدّمك باسمك":"سجّل باسمك";/* زر واحد رئيسي: الخطوة نفسها المميّزة في «مهام اليوم» */
  $("#startBtn").textContent=NOW&&NOW.b||(P0.any?"واصل الحفظ":W?"ابدأ الحفظ الآن":"جرّب الآن دون تسجيل");
  $("#startBtn").href=NOW&&NOW.href||`hifz.html${nx0?"?s="+nx0.n:""}#${nx0?"learn":"review"}`;
  $("#nowTx").hidden=!known;$("#nowTx").textContent=known&&NOW?NOW.t:"";
  document.body.classList.toggle("known",known);document.body.classList.toggle("named",!!W);try{drawGarden(W,P0)}catch(e){console.error(e)}{const ml=$("#heroPic .mlink");if(ml)ml.textContent=known?"شجرتي كاملة":"هكذا تنمو شجرتك"}
  drawSetup(W);
  const h=$("#hello");h.className="hello";h.hidden=!W;
  if(W)h.innerHTML=`<span class="av" aria-hidden="true">${QAV.html(W.av)}</span><span>${QA.hafiz(W)?`أهلاً ب${QA.hafiz(W)} <b>${QA.esc(W.name)}</b>`:`أهلاً يا <b>${QA.esc(W.name)}</b>`}</span>${!W.g?`<span class="gask">أنت: <button class="lnk" data-setg="b">ذكر</button> أم <button class="lnk" data-setg="g">أنثى</button>؟</span>`:""}`;
  $("#regAv").innerHTML=W?QAV.html(W.av):'<svg class="qi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>';$("#regTx").textContent=W?(QA.hafiz(W)?QA.hafiz(W)+" ":"")+W.name:"دخول";
  $("#regBtn").title=W?"تبديل الاسم":"ادخل باسمك";$("#newBtn").hidden=!!W;$("#outBtn").hidden=!W;
  /* خطتي في صفحة «احفظ» */
  const pc=$("#planCard");
  if(W){pc.innerHTML=planHtml(W,P0,QA.planOf(W.pid),false);wirePlan(pc,false)}
  else pc.innerHTML=`<h3>خطتي</h3><p class="dsub">سجّل باسمك، فنقترح لك خطة حفظ ومراجعة تناسب عمرك وما تحفظه.</p><button class="btn" type="button" data-who>سجّل وابدأ</button>`;
  /* المراجعة اليوم */
  const t=QA.today(),ay=P0.S.ay||{};let near=0,far=0;for(const k in ay){const x=ay[k];if(x.b&&x.due<=t){if(QH.track(x)!="far")near++;else far++}}
  const pl=W?QA.planOf(W.pid):{rev:0};
  $("#revCard").innerHTML=`<h3>مراجعة اليوم</h3>${P0.mem?`<p class="rev-n">${near+far}</p><p class="dsub">آية حان موعد مراجعتها: ${QA.num(near)} قريبة و${QA.num(far)} بعيدة.${pl.rev?` وخطتك ${QA.num(pl.rev)} آية كل يوم.`:""}</p>`:`<p class="dsub">تبدأ المراجعة بعد أول آية تحفظها، وتأتيك كل آية في وقتها.</p>`}<p class="dsub" style="margin:0">من محفوظك ${QA.count(P0.mem,["آية واحدة","آيتان","آيات","آية"])}.</p>`;
}
/* تحدّي اليوم: من تقدّم المتعلّم الفعلي */
const DAYS=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],DS=["أحد","اثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"];
let NOW=null;   // الخطوة التالية: {t: جملتها، b: نص الزر، href}
function drawToday(P){
  const t=QA.today(),dToday=P.last===t;
  // آخر سبعة أيام تنتهي باليوم؛ «on» داخل السلسلة
  const end=dToday?t:t-1,startOn=end-P.streak+1;let h="";
  for(let d=t-6;d<=t;d++){const wd=new Date(d*864e5).getUTCDay();const on=P.streak&&d>=startOn&&d<=end;h+=`<span class="${on?"on":d==t?"now":""}" title="${DAYS[wd]}">${DS[wd]}</span>`}
  $("#streak").innerHTML=h;
  $("#weekHint").textContent=P.streak?QA.count(P.streak,["يوم واحد","يومان متتاليان","أيام متتالية","يوماً متتالياً"]):"المواظبة والأهداف والنقاط";
  $("#streakTxt").textContent=P.streak?(QA.count(P.streak,["يوم واحد","يومان متتاليان","أيام متتالية","يوماً متتالياً"])+(dToday?". أحسنت، واصل غداً!":". احفظ اليوم ولو آية، حتى لا تنقطع مواظبتك.")):"ابدأ اليوم ولو بآية واحدة.";
  const W2=QA.who(),nx=QA.nextSurah(W2?W2.pid:""),sr=P.surahs.find(s=>s.n==(nx?nx.n:P.surah))||P.surahs[0];   // السورة التي تقترحها الخطة
  /* أربعة أفعال، بأسماء أوضاع المصحف وترتيبها: احفظ، سمّع، افهم، راجع. والمستحق مراجعته يسبق الجديد */
  const ay=P.S.ay||{},dueS=new Set();let near=0,far=0;
  for(const k in ay){const x=ay[k];if(x.b&&x.due<=t){dueS.add(+k.split(":")[0]);if(QH.track(x)!="far")near++;else far++}}
  const due=near+far,ayt=n=>QA.count(n,["آية واحدة","آيتان","آيات","آية"]),dn=[...dueS].map(n=>(P.surahs.find(s=>s.n==n)||{}).name).filter(Boolean);
  const PL=W2?QA.planOf(W2.pid):null,offH=PL&&P.mem<6236&&!PL.days.h[new Date(t*864e5).getUTCDay()],doneN=Math.min(P.doneToday,P.goal),said=((P.S.dy||{})[t]||{}).r||0,url=`hifz.html?s=${sr.n}&a=${nx?nx.from:1}`;
  const tasks=[
    offH?{done:1,pic:PIC.learn,b:"احفظ",t:"لا حفظ جديد اليوم في خطتك",s:"سمّع وراجع ما حفظت",pts:"راحة",href:url+"#learn"}
      :{done:doneN>=P.goal,pic:PIC.learn,b:"احفظ",t:QA.count(P.goal,["آية جديدة","آيتان جديدتان","آيات جديدة","آية جديدة"]),s:`سورة ${sr.name}${nx?`، من الآية ${QA.num(nx.from)}`:""}`,pts:`${QA.num(doneN)}/${QA.num(P.goal)}`,href:url+"#learn"},
    {done:said>0,pic:PIC.say,b:"سمّع",t:"اقرأ من حفظك",s:"بصوتك، أو أمام معلّمك أو أهلك",pts:said?`سمّعت ${ayt(said)}`:"ابدأ",href:url+"#test"},
    {done:(P.S.quiz||{})[sr.n]>=1||(P.S.rt||{})[sr.n]===t,pic:PIC.und,b:"افهم",t:`تفسير سورة ${sr.name}`,s:"التفسير الميسّر",pts:"اقرأ",href:`hifz.html?s=${sr.n}#understand`},
    {done:P.mem>0&&!due,lock:!P.mem,pic:PIC.water,b:"راجع",t:due?`${ayt(due)} حان وقتها`:P.mem?"لا مراجعة اليوم":"تبدأ بعد أول آية تحفظها",s:due?`${dn.slice(0,3).join("، ")}${dn.length>3?" وغيرها":""}${near&&far?`. قريبة ${QA.num(near)}، وبعيدة ${QA.num(far)}`:""}`:P.mem?"كل محفوظك في موعده":"",pts:due?"ابدأ بها":P.mem?"✓":"",href:"hifz.html#review"}
  ];
  const first=due?3:tasks[0].done?said?-1:1:0;
  NOW=first==3?{t:`${ayt(due)} حان وقت ${due==2?"مراجعتهما":"مراجعتها"}. راجعها قبل الجديد.`,b:"راجع الآن",href:tasks[3].href}
    :first==1?{t:offH?"لا حفظ جديد اليوم في خطتك. سمّع ما حفظت.":"أتممت حفظ اليوم. سمّعه الآن من حفظك.",b:"سمّع الآن",href:tasks[1].href}
    :first==0?{t:`حفظ اليوم: ${tasks[0].t}، ${tasks[0].s}.`}
    :{t:"أتممت مهام اليوم، بارك الله فيك."};
  $("#tasks").innerHTML=tasks.map((x,i)=>`<li class="${x.lock?"lock":x.done?"done":""}${i==first?" first":""}"><a href="${x.href}">${x.pic}<span class="tx"><b>${x.b}</b><span>${x.t}</span><small>${x.s}</small></span>${x.pts?`<span class="pts">${x.done&&x.pts!="✓"?"✓ ":""}${x.pts}</span>`:""}</a></li>`).join("");
  QAHelp.show(due?"ابدأ بصورة السقاية: راجع ما حان وقته. ثم احفظ الجديد.":first==0?"اضغط صورة المصحف. استمع إلى الآية وردّدها، ثم سمّعها من حفظك.":first==1?"أتممت حفظ اليوم. اضغط صورة الميكروفون، وسمّع ما حفظته.":"أتممت حفظ اليوم وسمّعته، بارك الله فيك.",!P.mem);
}
/* تقرير وليّ الأمر: حقيقي إذا دخل وليّ أمر له أبناء، وإلا يبقى المثال */
function drawReport(){
  const ks=QA.kids();$("#rep").hidden=!ks.length;$("#repNone").hidden=!!ks.length;if(!ks.length)return;
  let cur=QA.ls.get("repKid");if(!ks.some(k=>k.id==cur))cur=ks[0].id;
  const sel=$("#kidsel");sel.hidden=ks.length<2;
  sel.innerHTML=ks.map(k=>`<button class="chip" data-k="${k.id}" aria-pressed="${k.id==cur}">${QA.esc(k.name)}</button>`).join("");
  sel.onclick=e=>{const b=e.target.closest("[data-k]");if(b){QA.ls.set("repKid",b.dataset.k);drawReport()}};
  const k=ks.find(x=>x.id==cur),P=QA.prog(k.id),tot=P.surahs.length;
  $("#repName").textContent=`تقرير ${k.name}`+(k.age?`، ${QA.ageText(k.age)}`:"");
  $("#repNote").textContent=window.QA_CLOUD&&QA_CLOUD.on?"من حسابه، يُحدَّث تلقائياً":k.kind=="linked"?"من هذا الجهاز، ويكتمل بعد تفعيل المزامنة":"من هذا الجهاز";
  const bar=(lab,v,txt)=>`<div class="row"><span>${lab}</span><div class="bar"><i style="width:${Math.round(Math.min(1,v)*100)}%"></i></div><em>${txt}</em></div>`;
  const lastFull=P.full.length?P.full[P.full.length-1].name:"—";
  $("#repBody").innerHTML=P.any?
    bar("الحفظ",P.full.length/tot,`${QA.num(P.full.length)} من ${QA.num(tot)} سورة`)+
    bar("المراجعة",P.mem?1-P.due/P.mem:0,P.due?`${QA.num(P.due)} تنتظر المراجعة`:"كلها في وقتها")+
    (()=>{const A=Object.values(P.S.ay||{}).filter(x=>x.mem),n4=A.filter(x=>QH.level(x)==4).length,tc=A.filter(x=>x.tc).length;return bar("الإتقان",A.length?n4/A.length:0,`${QA.num(n4)} من ${QA.num(A.length)} آية`)+`<p class="dsub" style="margin:6px 0 10px">الإتقان: سمّعها سليمة في 3 أيام مختلفة خلال أسبوع أو أكثر. اعتمد المعلّم منها ${QA.num(tc)}.</p>`})()+
    `<div class="sum"><div><b>${QA.num(P.streak)}</b><span>أيام متتالية</span></div><div><b>${QA.num(P.mem)}</b><span>آية محفوظة</span></div><div><b>${QA.esc(lastFull)}</b><span>آخر سورة أكملها</span></div></div><div id="repWeek"></div>`
    :`<p class="empty">لم يبدأ ${QA.esc(k.name)} الحفظ على هذا الجهاز بعد. اختر ملفه من «حسابي» ثم افتح المصحف.</p><a class="btn o" href="account.html#profiles">اختيار الملف</a>`;
  if(P.any)drawWeek(k);
}
/* المشاركة */
let shareText="",shareUrl=QA.CFG.siteUrl;
function setShare(n){shareText=`السلام عليكم ورحمة الله وبركاته،\n\nيسرّنا دعوتكم إلى زيارة موقع «اقرأ وارتقِ»، رفيقكم في رحلة مع القرآن الكريم؛ حفظاً، وتسميعاً، وتدبّراً وفهماً.\n\nموقع مجاني، صُمّم ليكون عوناً للصغار والكبار على تعلّم القرآن الكريم، ومراجعته، والارتقاء في رحاب آياته.\n\n🌿 ابدأ رحلتك مع القرآن:`;const full=shareText+"\n"+shareUrl,e=encodeURIComponent;
$("#shMsg").textContent=shareText+"\n";{const u=document.createElement("span");u.dir="ltr";u.style.unicodeBidi="isolate";u.textContent=shareUrl;$("#shMsg").append(u)}$("#shMsg").style.whiteSpace="pre-line";
$("#shWa").href="https://wa.me/?text="+e(full);$("#shTg").href=`https://t.me/share/url?url=${e(shareUrl)}&text=${e(shareText)}`;
$("#shEm").href=`mailto:?subject=${e("موقع «"+n[0]+"» لحفظ القرآن وفهمه")}&body=${e(full)}`;
$("#shFb").href="https://www.facebook.com/sharer/sharer.php?u="+e(shareUrl);$("#shX").href=`https://x.com/intent/post?text=${e(shareText)}&url=${e(shareUrl)}`}
/* بطاقة QR (2026-12-13): تُرسم في المتصفح بمكتبة qrcode-generator المحلية (qr.js، تُحمَّل عند الحاجة)،
   بتصحيح خطأ عالٍ H والشعار في الوسط. صورة PNG واحدة للعرض والتنزيل والإرفاق مع مشاركة الهاتف */
const QRC={p:null,file:null,url:null};
function qrReady(){if(QRC.p)return QRC.p;
  QRC.p=(window.qrcode?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src="qr.js";s.onload=ok;s.onerror=no;document.head.append(s)}))
  .then(qrDraw).then(b=>{QRC.file=new File([b],"iqra-wartaqi-qr.png",{type:"image/png"});QRC.url=URL.createObjectURL(b);
    const a=$("#qrImg");a.innerHTML=`<img src="${QRC.url}" alt="بطاقة QR فيها شعار الموقع واسمه ورابطه">`;a.href=QRC.url;a.target="_blank";return QRC.file})
  .catch(e=>{QRC.p=null;$("#qrImg").innerHTML="<span>تعذّر تجهيز البطاقة</span>";throw e});return QRC.p}
async function qrDraw(){
  const nm=QA.name()[0],W=1080,H=1350,G="#177a41",INK="#1a1d16",c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  try{await Promise.all([document.fonts.load('800 80px "Baloo Bhaijaan 2"',nm),document.fonts.load('500 34px "IBM Plex Sans Arabic"',"رفيقكم امسح"),document.fonts.load('700 34px "IBM Plex Sans Arabic"',"iqra")])}catch(_){}
  const lg=document.querySelector(".logo .qa-logo"),img=new Image();
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(lg.outerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ').replace(/ class="[^"]*"/g,""));
  await img.decode().catch(()=>{});
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)};
  x.fillStyle="#fff";x.fillRect(0,0,W,H);
  x.strokeStyle=G;x.lineWidth=6;rr(24,24,W-48,H-48,44);x.stroke();
  x.direction="rtl";x.textAlign="center";x.textBaseline="alphabetic";
  /* الرأس: الشعار والاسم */
  x.font='800 84px "Baloo Bhaijaan 2","IBM Plex Sans Arabic",sans-serif';const tw=x.measureText(nm).width,ls=104,gap=22,hx=(W-(tw+ls+gap))/2;
  if(img.complete&&img.naturalWidth)x.drawImage(img,hx+tw+gap,78,ls,ls);
  x.fillStyle=G;x.textAlign="right";x.fillText(nm,hx+tw,160);x.textAlign="center";
  x.fillStyle="#4d5547";x.font='500 34px "IBM Plex Sans Arabic",sans-serif';x.fillText("رفيقكم في رحلة مع القرآن الكريم",W/2,228);
  /* الرمز */
  const q=qrcode(0,"H");q.addData(shareUrl);q.make();const N=q.getModuleCount(),S=720,m=Math.floor(S/(N+2)),Q=m*N,ox=Math.round((W-Q)/2),oy=290+Math.round((S-Q)/2);
  const eye=(r,cc)=>(r<7&&cc<7)||(r<7&&cc>=N-7)||(r>=N-7&&cc<7);
  x.fillStyle=INK;for(let r=0;r<N;r++)for(let cc=0;cc<N;cc++)if(q.isDark(r,cc)&&!eye(r,cc))x.fillRect(ox+cc*m,oy+r*m,m,m);
  /* عيون الرمز بلون الشعار، بالشكل القياسي نفسه حتى يقرأها كل ماسح */
  for(const[r,cc]of[[0,0],[0,N-7],[N-7,0]]){const X=ox+cc*m,Y=oy+r*m;x.fillStyle=G;rr(X,Y,7*m,7*m,m*1.6);x.fill();x.fillStyle="#fff";rr(X+m,Y+m,5*m,5*m,m*1.1);x.fill();x.fillStyle=G;rr(X+2*m,Y+2*m,3*m,3*m,m*.8);x.fill()}
  /* الشعار في الوسط: يغطي نحو 6% من الرمز، وتصحيح H يحتمل 30% */
  const L=m*9,lx=W/2-L/2,ly=oy+Q/2-L/2;x.fillStyle="#fff";rr(lx,ly,L,L,m*2);x.fill();
  if(img.complete&&img.naturalWidth)x.drawImage(img,lx+m*.9,ly+m*.7,L-m*1.8,L-m*1.8);
  /* التذييل: التعليمات والرابط */
  x.fillStyle=INK;x.font='700 40px "IBM Plex Sans Arabic",sans-serif';x.fillText("امسح الرمز بكاميرا هاتفك",W/2,1110);
  x.direction="ltr";x.fillStyle=G;x.font='700 34px "IBM Plex Sans Arabic",sans-serif';x.fillText(shareUrl.replace(/^https?:\/\//,"").replace(/\/$/,""),W/2,1170);
  x.direction="rtl";x.fillStyle="#4d5547";x.font='500 30px "IBM Plex Sans Arabic",sans-serif';x.fillText("مجاني للصغار والكبار: حفظ، تسميع، فهم",W/2,1250);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("toBlob")),"image/png"))}
/* تُجهَّز البطاقة حين تظهر صفحة المشاركة، حتى تكون جاهزة قبل الضغط على «شارك» */
if("IntersectionObserver"in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();qrReady().catch(()=>{})}});io.observe($("#qrc"))}else qrReady().catch(()=>{});
$("#qrDl").onclick=async()=>{try{await qrReady();const a=document.createElement("a");a.href=QRC.url;a.download="iqra-wartaqi-qr.png";document.body.append(a);a.click();a.remove()}catch(_){$("#shOk").textContent="تعذّر تجهيز البطاقة، أعد المحاولة.";setTimeout(()=>$("#shOk").textContent="",4000)}};
/* مشاركة الهاتف: ترفق صورة البطاقة مع نص الدعوة حيث يدعم المتصفح مشاركة الملفات، وإلا فالنص والرابط وحدهما */
if(navigator.share){$("#shNative").hidden=false;$("#shNative").onclick=async()=>{
  const f=QRC.file,txt={title:document.title,text:shareText,url:shareUrl};
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:document.title,text:shareText+"\n"+shareUrl});return}catch(e){if(e.name=="AbortError")return}}
  navigator.share(txt).catch(()=>{})}}
$("#shCp").onclick=async()=>{const t=shareText+"\n"+shareUrl;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();try{ok=document.execCommand("copy")}catch(_){}a.remove()}
$("#shOk").textContent=ok?"نُسخت الرسالة، الصقها حيث تشاء.":"لم ينجح النسخ. حدّد نص الرسالة وانسخه بنفسك.";setTimeout(()=>$("#shOk").textContent="",4000)};
/* شاركنا فكرتك: يرسل إلى QA.CFG.ideasEndpoint إن ضُبط، وإلا يحفظ الفكرة على الجهاز */
$("#iform").onsubmit=async e=>{e.preventDefault();const f=e.target;if(!$("#iText").value.trim()){$("#iText").focus();return}
  const d={kind:f.querySelector("[name=kind]:checked").value,text:$("#iText").value.trim(),name:f.querySelector("[type=text]").value.trim(),email:f.querySelector("[type=email]").value.trim(),at:new Date().toISOString(),site:QA.name()[0]};
  let sent=false;const btn=f.querySelector("[type=submit]");btn.disabled=true;
  if(window.QA_CLOUD&&QA_CLOUD.on){try{sent=await QA_CLOUD.sendIdea(d)}catch(_){}}
  else if(QA.CFG.ideasEndpoint){try{const r=await fetch(QA.CFG.ideasEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d)});sent=r.ok}catch(_){}}
  if(!sent){const o=QA.J("qa-ideas-outbox",[]);o.push(d);QA.ls.set("qa-ideas-outbox",JSON.stringify(o))}
  f.innerHTML=`<div class="thanks"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="var(--tint)"/><path d="M20 33l8 8 16-17" stroke="var(--p)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><h3 style="margin:10px 0 6px">جزاك الله خيراً</h3><p style="color:var(--soft)">${sent?"وصلتنا فكرتك، وسنقرؤها بعناية.":"حفظنا فكرتك. (النموذج لم يُربط بعدُ بخدمة استقبال، فلم تُرسل إلى الفريق بعد.)"}</p></div>`};
function homeInit(){
  homeRefresh();drawReport();
  {const W=QA.who();if(W&&W.local&&!QAPIN.has(W.pid)&&!location.hash.match(/^#(who|new)$/)){R={setpin:W.pid,name:W.name,pm:"new",force:1,login:1};whoShow("pin")}}
if(/^#(ulogin|act=.+)$/.test(location.hash)&&window.QA_CLOUD&&QA_CLOUD.on){const h=location.hash.slice(1);history.replaceState(null,"",location.pathname+location.search);
    if(h=="ulogin"){R={};whoShow("ulogin")}else{const id=decodeURIComponent(h.slice(4)),l=QA.locals().find(x=>x.id==id),ap=QA.active();
      if(l&&ap&&ap.id==id&&!QA_CLOUD.isUname()){R={act:id,name:l.name};whoShow("uname")}else if(l&&QAPIN.has(id)){R={pick:id,pm:"enter",then:"act"};whoShow("pin")}else if(l){QA.use({id,name:l.name,av:l.av,g:l.g,age:l.age,local:1});R={act:id,name:l.name};homeRefresh();whoShow("uname")}else whoOpen()}}
  else if(location.hash=="#who"||location.hash=="#new"){const nw=location.hash=="#new";history.replaceState(null,"",location.pathname+location.search);whoOpen(nw?"reg":undefined)}
  else showView(location.hash,false);
  if(SES){$("#accBtn").textContent=SES.user.name.split(" ")[0];$("#accBtn").title="حسابي"}
  if(SES&&SES.user.role=="parent"){$("#parBtn").textContent="ملفات أبنائي";$("#parBtn").href="account.html#parent"}
  /* بعد الدخول: نجلب التقدّم من الحساب ونعيد الرسم إن تغيّر */
  if(window.QA_CLOUD&&QA_CLOUD.hasSession())QA_CLOUD.sync().then(ch=>{if(!ch)return;homeRefresh();drawReport()}).catch(()=>{});
  /* أفكار حُفظت على الجهاز قبل ربط الخادم: نرسلها مرة واحدة */
  if(window.QA_CLOUD&&QA_CLOUD.on){const o=QA.J("qa-ideas-outbox",[]);if(o.length)Promise.all(o.map(d=>QA_CLOUD.sendIdea(d).catch(()=>false))).then(r=>{const left=o.filter((_,i)=>!r[i]);if(left.length)QA.ls.set("qa-ideas-outbox",JSON.stringify(left));else QA.ls.del("qa-ideas-outbox")})}
}

/* مواقيت الصلاة: مختصرة افتراضياً، والجدول بزر «كل المواقيت» (الدفعة 3) */
{const b=document.getElementById("pAll"),x=document.getElementById("pBox");if(b&&x)b.onclick=()=>{const o=x.classList.toggle("pcomp");b.setAttribute("aria-expanded",!o);b.textContent=o?"كل المواقيت":"أخفِ المواقيت"}}

/* «أكمل حسابك» (الدفعة 3، المرحلة 4): التسجيل 4 شاشات، والباقي هنا اختياري حتى يكتمل */
function setupTodo(W){if(!W||!W.local)return[];const P=QA.prog(W.pid),S=P.S||{},out=[];
  if(!(S.prof&&S.prof.prior)&&!P.mem)out.push({k:"prior",t:G2(W,"ماذا تحفظ من القرآن؟","ماذا تحفظين من القرآن؟"),s:"نضيفه إلى نخلتك ومراجعتك"});
  if(!QAPIN.hasSec(W.pid)||!QAPIN.hasRc(W.pid))out.push({k:"sec",t:G2(W,"إن نسيت رمزك","إن نسيتِ رمزكِ"),s:G2(W,"سؤال أمان، ورمز استرداد يحتفظ به وليّ أمرك","سؤال أمان، ورمز استرداد يحتفظ به وليّ أمركِ")});
  if(window.QA_CLOUD&&QA_CLOUD.on)out.push({k:"act",t:"الدخول من أي جهاز",s:"اسم مستخدم ورمز من 6 أرقام، فلا يضيع تقدّمك"});
  return out}
function G2(W,b,g){return W&&W.g=="g"?g:b}
function setupHtml(W,inDlg){const L=setupTodo(W);if(!L.length)return"";
  return `<div class="setup${inDlg?" in":""}"><b>${G2(W,"أكمل حسابك","أكملي حسابكِ")}</b><small>${inDlg?"قبل أن تخرج: ":""}خطوات اختيارية تحمي اسمك وتقدّمك.</small><div class="setl">${L.map(x=>`<button type="button" class="seti" data-setup="${x.k}"><span>${x.t}<small>${x.s}</small></span><i aria-hidden="true">‹</i></button>`).join("")}</div></div>`}
function drawSetup(W){const h=setupHtml(W,false);$("#setupCard").innerHTML=h;$("#setupFold").hidden=!h}
document.addEventListener("click",e=>{const b=e.target.closest("[data-setup]");if(!b)return;e.preventDefault();const W=QA.who();if(!W)return;
  const k=b.dataset.setup;
  if(k=="prior"){R={priorFor:W.pid,g:W.g,prior:{k:"none"}};return whoShow("prior")}
  if(k=="sec"){R={secOnly:W.pid,name:W.name,g:W.g};return whoShow("sec")}
  if(k=="act"){R={act:W.pid,name:W.name};return whoShow("uname")}});

/* عدّاد الزوّار في الرئيسية. يظهر للجميع حين يبلغ VIS_MIN، ولصاحب الموقع (?preview) دائماً. */
{const VIS_MIN=100;
const el=document.getElementById('vCount');
const lbl=n=>{const m=n%100;if(n==1)return'زائر واحد';if(n==2)return'زائران';if(m>=3&&m<=10)return'زوّار';if(m>=11)return'زائراً';return'زائر'};
const ico='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.4" fill="var(--p)"/><path d="M2.8 19.5c.4-3.6 3-5.6 6.2-5.6s5.8 2 6.2 5.6z" fill="var(--p)"/><circle cx="16.8" cy="9" r="2.7" fill="var(--p2)"/><path d="M15.2 14.3c.5-.1 1-.2 1.6-.2 2.6 0 4.6 1.7 4.9 5.4h-4.9" fill="var(--p2)"/></svg>';
const show=n=>{if(!el||!n)return;const own=document.documentElement.classList.contains('preview');
  if(n<VIS_MIN&&!own){el.hidden=true;return}
  el.innerHTML=ico+'<span>زار الموقع '+(n<=2?'':'<b>'+n.toLocaleString('en-US')+'</b> ')+lbl(n)+' حتى الآن'+(n<VIS_MIN?' <small>(يظهر للزوّار من '+VIS_MIN+')</small>':'')+'</span>';el.hidden=false};
if(window.QA_CLOUD&&QA_CLOUD.on){show(QA_CLOUD.visitsCached());QA_CLOUD.visits().then(show)}}
